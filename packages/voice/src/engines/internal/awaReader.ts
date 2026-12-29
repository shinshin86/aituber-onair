import { VoiceEngineError } from '../VoiceEngineError.js';
import { cachedLoad } from './inBrowserSpeech.js';

export interface Runtime {
  memory: WebAssembly.Memory;
  wasm_reset_all(): void;
  wasm_reset(): void;
  wasm_alloc(size: number): number;
}
interface Reader extends Runtime {
  g2p_load(ptr: number, length: number): number;
  g2p_convert(ptr: number): number;
  g2p_out_ptr(): number;
}
const LOAD_TIMEOUT_MS = 30_000;
const readers = new Map<string, Promise<Reader>>();
const env = {
  js_sin: Math.sin,
  js_cos: Math.cos,
  js_exp: Math.exp,
  js_log: Math.log,
  js_log10: Math.log10,
  js_pow: Math.pow,
  js_floor: Math.floor,
  js_round: Math.round,
};

async function asset(url: string) {
  // Keep the timer running until the body is read. Every request shares this
  // load, so a stalled download would otherwise block all of them.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LOAD_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok)
      throw new VoiceEngineError(
        `awa-tts: HTTP ${response.status} loading ${url}`,
        { kind: 'api', statusCode: response.status },
      );
    return await response.arrayBuffer();
  } catch (error) {
    if (error instanceof VoiceEngineError) throw error;
    throw new VoiceEngineError(`awa-tts: network error loading ${url}`, {
      kind: 'network',
      cause: error,
    });
  } finally {
    clearTimeout(timer);
  }
}

function write(runtime: Runtime, bytes: Uint8Array): number {
  const ptr = runtime.wasm_alloc(bytes.length);
  if (!ptr) throw new Error('awa-tts: out of memory');
  // Allocation may grow memory, invalidating earlier views.
  new Uint8Array(runtime.memory.buffer, ptr, bytes.length).set(bytes);
  return ptr;
}

export async function loadRuntime<T extends Runtime>(
  wasmUrl: string,
  modelUrl: string,
  initialize: (runtime: T, ptr: number, length: number) => number,
): Promise<T> {
  const [wasm, model] = await Promise.all([asset(wasmUrl), asset(modelUrl)]);
  const { instance } = await WebAssembly.instantiate(wasm, { env });
  const runtime = instance.exports as unknown as T;
  runtime.wasm_reset_all();
  if (
    !initialize(
      runtime,
      write(runtime, new Uint8Array(model)),
      model.byteLength,
    )
  ) {
    throw new Error(`awa-tts: failed to load ${modelUrl}`);
  }
  return runtime;
}

export function writeText(runtime: Runtime, text: string) {
  runtime.wasm_reset();
  return write(runtime, new TextEncoder().encode(text + '\0'));
}

export async function loadReader(base: string) {
  const pending = cachedLoad(readers, base, () =>
    loadRuntime<Reader>(
      base + 'awa_g2p.wasm',
      base + 'models/awa-g2p.ag2u',
      (r, p, n) => r.g2p_load(p, n),
    ),
  );
  const reader = await pending;
  function invalidate() {
    if (readers.get(base) === pending) readers.delete(base);
  }
  function read(text: string) {
    // Another request may have invalidated this instance while a voice loaded.
    if (readers.get(base) !== pending)
      throw new Error('awa-tts: reader was invalidated');
    try {
      const length = reader.g2p_convert(writeText(reader, text));
      return length > 0
        ? new TextDecoder().decode(
            new Uint8Array(reader.memory.buffer, reader.g2p_out_ptr(), length),
          )
        : text;
    } catch (error) {
      invalidate();
      throw error;
    }
  }
  return { read, invalidate };
}
