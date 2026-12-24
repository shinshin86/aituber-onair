/*!
 * Includes a TypeScript adaptation of StudioYebisu's Haas-ja-v1.5-Ternary-4bit
 * inference scripts (Apache-2.0). See THIRD_PARTY_NOTICES.md and licenses/.
 */
import type { HaasTranscriptionOptions } from '../types';
import { env } from 'onnxruntime-web/webgpu';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url';
import type {
  LocalWorkerRequest,
  LocalWorkerResponse,
} from './localWorkerProtocol';
import { loadWeights } from './haas/weights';
import { browserCompiler, createEncoder } from './haas/encoder';
import { createDecoder } from './haas/decoder';

env.wasm.wasmPaths = { wasm: new URL(wasmUrl, import.meta.url).href };
env.wasm.numThreads = 1;

function send(message: LocalWorkerResponse<'haas-ja'>) {
  self.postMessage(message);
}

async function initialize(device: 'auto' | 'wasm' = 'auto') {
  const weights = await loadWeights((progress) =>
    send({ type: 'progress', progress })
  );
  const encode = await createEncoder(
    weights,
    browserCompiler(device === 'auto' && 'gpu' in navigator)
  );
  const decode = createDecoder(weights);
  weights.release();
  send({ type: 'progress', progress: { phase: 'ready' } });
  return async (audio: Float32Array, mode: HaasTranscriptionOptions['mode']) =>
    decode(await encode(audio), mode);
}

let model: ReturnType<typeof initialize> | undefined;
let queue = Promise.resolve();
self.addEventListener(
  'message',
  (event: MessageEvent<LocalWorkerRequest<'haas-ja'>>) => {
    const request = event.data;
    queue = queue.then(async () => {
      try {
        model ??= initialize(
          request.type === 'load' ? request.device : undefined
        );
        const transcribe = await model;
        if (request.type === 'load') {
          send({ type: 'ready', model: request.model });
          return;
        }
        const start = performance.now();
        const text = await transcribe(request.audio, request.mode);
        if (request.debug)
          console.debug('[aituber-onair/transcription] Local Haas inference', {
            inferenceMs: performance.now() - start,
          });
        send({ type: 'result', requestId: request.requestId, text });
      } catch (error) {
        send({
          type: 'error',
          model: request.model,
          requestId:
            request.type === 'transcribe' ? request.requestId : undefined,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    });
  }
);
