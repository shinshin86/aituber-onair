import { AWA_TTS_BASE_URL } from '../constants/voiceEngine.js';
import type { Talk } from '../types/voice.js';
import { float32ToPcm16Wav } from '../utils/wavHeader.js';
import type { VoiceEngine } from './VoiceEngine.js';
import { VoiceEngineError } from './VoiceEngineError.js';
import {
  cachedLoad,
  hasReadableText,
  splitText,
} from './internal/inBrowserSpeech.js';

/** Voice models supported by awa-tts, with the default model first. */
export const AWA_TTS_VOICES = ['2kb', '754b', '500b'] as const;
const voiceFiles = {
  '2kb': 'awa-voice-2kb.k2fn',
  '754b': 'awa-voice-754b.a5v2',
  '500b': 'awa-voice-500b.a5hf',
};

interface Runtime {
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
interface Synth extends Runtime {
  tts_load(ptr: number, length: number): number;
  tts_synth(ptr: number): number;
  tts_pcm_ptr(): number;
}

const LOAD_TIMEOUT_MS = 30_000;
// WASM memory grows with the length of one call and never shrinks.
const MAX_CHARS_PER_CALL = 200;

const readers = new Map<string, Promise<Reader>>();
const voices = new Map<string, Promise<Synth>>();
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

async function loadRuntime<T extends Runtime>(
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

function writeText(runtime: Runtime, text: string) {
  runtime.wasm_reset();
  return write(runtime, new TextEncoder().encode(text + '\0'));
}

function synthesize(reader: Reader, synth: Synth, text: string): Float32Array {
  const length = reader.g2p_convert(writeText(reader, text));
  const reading =
    length > 0
      ? new TextDecoder().decode(
          new Uint8Array(reader.memory.buffer, reader.g2p_out_ptr(), length),
        )
      : text;
  const count = synth.tts_synth(writeText(synth, reading));
  if (count <= 0) return new Float32Array(0);
  const pcm = new Float32Array(
    synth.memory.buffer,
    synth.tts_pcm_ptr(),
    count,
  ).slice();
  // The module does not report a failed allocation. It overwrites its own data
  // and returns only zeros.
  if (pcm.every((sample) => sample === 0))
    throw new Error('awa-tts: synthesis failed, possibly out of memory');
  return pcm;
}

/** Synthesizes Japanese in the browser using the awa-tts WebAssembly modules. */
export class AwaTtsEngine implements VoiceEngine {
  private baseUrl = AWA_TTS_BASE_URL;

  /** Set the folder serving the WASM files and models, or omit it to use jsDelivr. */
  setBaseUrl(url?: string): void {
    this.baseUrl = (url?.trim() || AWA_TTS_BASE_URL).replace(/\/+$/, '') + '/';
  }

  async fetchAudio(input: Talk, speaker: string): Promise<ArrayBuffer> {
    const text = input.message.trim();
    if (!hasReadableText(text)) return new ArrayBuffer(0);
    const base = this.baseUrl;
    const voice =
      AWA_TTS_VOICES.find((v) => v === speaker) ?? AWA_TTS_VOICES[0];
    const model = base + 'models/' + voiceFiles[voice];
    // Each voice owns its WASM memory. Never replace a loaded model in place.
    const [reader, synth] = await Promise.all([
      cachedLoad(readers, base, () =>
        loadRuntime<Reader>(
          base + 'awa_g2p.wasm',
          base + 'models/awa-g2p.ag2u',
          (r, p, n) => r.g2p_load(p, n),
        ),
      ),
      cachedLoad(voices, model, () =>
        loadRuntime<Synth>(base + 'awa_tts.wasm', model, (s, p, n) =>
          s.tts_load(p, n),
        ),
      ),
    ]);

    // Synchronous, so concurrent requests cannot interleave in WASM memory.
    const parts: Float32Array[] = [];
    try {
      for (const part of splitText(text, MAX_CHARS_PER_CALL))
        parts.push(synthesize(reader, synth, part));
    } catch (error) {
      // The memory may be corrupted, so let the next request start clean.
      readers.delete(base);
      voices.delete(model);
      throw error;
    }
    const total = parts.reduce((sum, part) => sum + part.length, 0);
    if (!total) return new ArrayBuffer(0);
    const pcm = new Float32Array(total);
    let offset = 0;
    for (const part of parts) {
      pcm.set(part, offset);
      offset += part.length;
    }
    return float32ToPcm16Wav(pcm, 24000);
  }

  getTestMessage(text?: string): string {
    return text || 'こんにちは、てすとおんせいです。';
  }
}
