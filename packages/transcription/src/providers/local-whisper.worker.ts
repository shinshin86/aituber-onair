import {
  env,
  pipeline,
  type AutomaticSpeechRecognitionPipeline,
} from '@huggingface/transformers';
import type { LocalWhisperModelSize } from '../types';
import type {
  LocalWorkerRequest,
  LocalWorkerResponse,
} from './localWorkerProtocol';
import { normalizeLocalWhisperDownloadProgress } from './localWhisperProgress';
import {
  LOCAL_WHISPER_MODEL_IDS,
  whisperDtype,
  warmWhisper,
  transcribeWhisper,
} from './whisperPipeline';

interface WorkerScope {
  addEventListener(
    type: 'message',
    listener: (
      event: MessageEvent<LocalWorkerRequest<LocalWhisperModelSize>>
    ) => void
  ): void;
  postMessage(message: LocalWorkerResponse): void;
}

const workerScope = globalThis as unknown as WorkerScope;
env.allowLocalModels = false;

const transcriberPromises = new Map<
  LocalWhisperModelSize,
  Promise<AutomaticSpeechRecognitionPipeline>
>();
let requestQueue = Promise.resolve();

function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

function postResponse(response: LocalWorkerResponse): void {
  workerScope.postMessage(response);
}

function debugTiming(
  enabled: boolean | undefined,
  label: string,
  timings: Record<string, string | number>
): void {
  if (enabled === true) {
    console.debug(`[aituber-onair/transcription] ${label}`, timings);
  }
}

async function createTranscriber(
  model: LocalWhisperModelSize,
  debug: boolean | undefined
): Promise<AutomaticSpeechRecognitionPipeline> {
  const modelLoadStartedAt = performance.now();
  const transcriber = await pipeline(
    'automatic-speech-recognition',
    LOCAL_WHISPER_MODEL_IDS[model],
    {
      device: 'webgpu',
      dtype: whisperDtype,
      progress_callback: (data: unknown) => {
        const progress = normalizeLocalWhisperDownloadProgress(data);
        if (progress) postResponse({ type: 'progress', progress });
      },
    }
  );
  const modelLoadedAt = performance.now();
  postResponse({ type: 'progress', progress: { phase: 'initialize' } });
  await warmWhisper(transcriber);
  const warmUpCompletedAt = performance.now();
  postResponse({ type: 'progress', progress: { phase: 'ready' } });
  debugTiming(debug, 'Local Whisper initialization', {
    model,
    modelLoadMs: modelLoadedAt - modelLoadStartedAt,
    warmUpMs: warmUpCompletedAt - modelLoadedAt,
    totalMs: warmUpCompletedAt - modelLoadStartedAt,
  });
  return transcriber;
}

function getTranscriber(
  model: LocalWhisperModelSize,
  debug: boolean | undefined
): Promise<AutomaticSpeechRecognitionPipeline> {
  const current = transcriberPromises.get(model);
  if (current) return current;

  const transcriber = createTranscriber(model, debug);
  transcriberPromises.set(model, transcriber);
  return transcriber;
}

async function handleRequest(
  request: LocalWorkerRequest<LocalWhisperModelSize>
): Promise<void> {
  if (request.type === 'load') {
    try {
      await getTranscriber(request.model, request.debug);
      postResponse({ type: 'ready', model: request.model });
    } catch (cause) {
      postResponse({
        type: 'error',
        model: request.model,
        message: errorMessage(cause),
      });
    }
    return;
  }

  try {
    const transcriber = await getTranscriber(request.model, request.debug);
    const inferenceStartedAt = performance.now();
    const text = await transcribeWhisper(
      transcriber,
      request.audio,
      request.language,
      request.chunk
    );
    const inferenceCompletedAt = performance.now();
    debugTiming(request.debug, 'Local Whisper inference', {
      model: request.model,
      inferenceMs: inferenceCompletedAt - inferenceStartedAt,
    });
    postResponse({ type: 'result', requestId: request.requestId, text });
  } catch (cause) {
    postResponse({
      type: 'error',
      requestId: request.requestId,
      message: errorMessage(cause),
    });
  }
}

workerScope.addEventListener('message', (event) => {
  requestQueue = requestQueue.then(() => handleRequest(event.data));
});
