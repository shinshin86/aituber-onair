/*! Includes chibi-runtime (Apache-2.0). See THIRD_PARTY_NOTICES.md and licenses/. */
import { createRecognizer } from './chibi/recognizer';
import type {
  ChibiModel,
  LocalWorkerRequest,
  LocalWorkerResponse,
} from './localWorkerProtocol';

function send(message: LocalWorkerResponse<ChibiModel>) {
  self.postMessage(message);
}

// Each session owns a worker and uses one precision for its lifetime.
let recognizer: ReturnType<typeof createRecognizer> | undefined;
self.addEventListener(
  'message',
  async ({ data }: MessageEvent<LocalWorkerRequest<ChibiModel>>) => {
    try {
      recognizer ??= createRecognizer(data.model, (progress) =>
        send({ type: 'progress', progress })
      );
      const recognize = await recognizer;
      if (data.type === 'load') {
        send({ type: 'ready', model: data.model });
      } else {
        send({
          type: 'result',
          requestId: data.requestId,
          text: recognize(data.audio),
        });
      }
    } catch (error) {
      send({
        type: 'error',
        model: data.model,
        requestId: data.type === 'transcribe' ? data.requestId : undefined,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
);
