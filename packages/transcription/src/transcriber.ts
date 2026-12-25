import { TranscriptionSessionError } from './errors';
import { LocalWorkerClient } from './providers/LocalWorkerClient';
import {
  DEFAULT_WHISPER_MODEL,
  validateWhisper,
  normalizeWhisperLanguage,
  isLikelyWhisperHallucination,
} from './providers/whisperText';
import { chibiModel } from './providers/localWorkerProtocol';
import { OpenAICompatibleRequest } from './providers/OpenAICompatibleRequest';
import { resampleTo16k } from './providers/resampleTo16k';
import type {
  Transcriber,
  TranscriberOptions,
  TranscriptionProgress,
} from './types';

type NodeLoader = (
  options: Exclude<TranscriberOptions, { provider: 'openai-compatible' }>,
  progress: (event: TranscriptionProgress) => void
) => Promise<
  ((audio: Float32Array) => string | Promise<string>) & {
    free(): void | Promise<void>;
  }
>;

export function makeTranscriber(
  options: TranscriberOptions,
  loadNode?: NodeLoader
): Transcriber {
  const provider = options?.provider;
  if (
    provider !== 'local-whisper' &&
    provider !== 'haas' &&
    provider !== 'chibi-asr' &&
    provider !== 'openai-compatible'
  )
    throw new TranscriptionSessionError(
      'invalid-configuration',
      provider,
      'createTranscriber supports only local-whisper, haas, chibi-asr and openai-compatible.'
    );
  if (
    options.provider === 'chibi-asr' &&
    options.precision !== undefined &&
    options.precision !== 'int4' &&
    options.precision !== 'int8'
  )
    throw new TranscriptionSessionError(
      'invalid-configuration',
      provider,
      'Chibi ASR precision must be int8 or int4.'
    );

  if (options.provider === 'haas') {
    if (
      options.mode !== undefined &&
      options.mode !== 'verbatim' &&
      options.mode !== 'intended'
    )
      throw new TranscriptionSessionError(
        'invalid-configuration',
        provider,
        'Haas mode must be verbatim or intended.'
      );
    if (
      options.device !== undefined &&
      options.device !== 'auto' &&
      options.device !== 'wasm'
    )
      throw new TranscriptionSessionError(
        'invalid-configuration',
        provider,
        'Haas device must be auto or wasm.'
      );
  }
  const local =
    options.provider === 'openai-compatible' ? undefined : { ...options };
  const whisper = local?.provider === 'local-whisper' ? local : undefined;
  if (whisper) {
    validateWhisper(whisper);
    whisper.language = normalizeWhisperLanguage(whisper.language);
  }
  const haas = local?.provider === 'haas' ? local : undefined;
  const model =
    local?.provider === 'chibi-asr'
      ? chibiModel(local.precision)
      : whisper
        ? (whisper.model ?? DEFAULT_WHISPER_MODEL)
        : 'haas-ja';
  const request =
    options.provider === 'openai-compatible'
      ? new OpenAICompatibleRequest(
          options,
          (...args) => fetch(...args),
          loadNode && typeof window === 'undefined' ? 'node' : 'browser'
        )
      : undefined;
  const listeners = new Set<(progress: TranscriptionProgress) => void>();
  const progress = (event: TranscriptionProgress) => {
    for (const listener of listeners) listener(event);
  };
  let worker: LocalWorkerClient | undefined;
  let recognize: Awaited<ReturnType<NodeLoader>> | undefined;
  let queue = Promise.resolve();
  let disposing: Promise<void> | undefined;
  const pending = new Set<(error: Error) => void>();
  const disposed = new TranscriptionSessionError(
    'session-disposed',
    provider,
    'The transcriber has been disposed.'
  );

  function enqueue<T>(operation: () => Promise<T>): Promise<T> {
    if (disposing) return Promise.reject(disposed);
    return new Promise<T>((resolve, reject) => {
      pending.add(reject);
      queue = queue.then(async () => {
        if (disposing) return;
        try {
          resolve(await operation());
        } catch (cause) {
          reject(
            cause instanceof TranscriptionSessionError
              ? cause
              : new TranscriptionSessionError(
                  'provider-error',
                  provider,
                  'Audio transcription failed.',
                  { cause }
                )
          );
        } finally {
          pending.delete(reject);
        }
      });
    });
  }

  async function load() {
    if (!local || recognize) return;
    if (loadNode) {
      recognize = await loadNode(local, progress);
      return;
    }
    if (worker && !worker.hasFailed) return;
    worker?.dispose();
    if (
      whisper &&
      !(globalThis.navigator as { gpu?: unknown } | undefined)?.gpu
    )
      throw new TranscriptionSessionError(
        'unsupported-provider',
        provider,
        'Local Whisper requires WebGPU.'
      );
    if (typeof Worker === 'undefined')
      throw new TranscriptionSessionError(
        'unsupported-provider',
        provider,
        `${provider} requires Web Workers.`
      );
    worker = new LocalWorkerClient(
      local.workerUrl ??
        (whisper
          ? undefined
          : haas
            ? new URL(
                /* @vite-ignore */ './local-haas.worker.js',
                import.meta.url
              )
            : new URL(
                /* @vite-ignore */ './chibi-asr.worker.js',
                import.meta.url
              ))
    );
    worker.onProgress(progress);
    try {
      await worker.load(model, haas ? (haas.device ?? 'auto') : undefined);
    } catch (cause) {
      worker.dispose();
      worker = undefined;
      throw cause;
    }
  }

  return {
    onProgress(listener) {
      if (!disposing) listeners.add(listener);
      return () => listeners.delete(listener);
    },
    load: () => enqueue(load),
    async transcribe(pcm, input) {
      if (disposing) throw disposed;
      const sampleRate = input?.sampleRate;
      if (
        !(pcm instanceof Float32Array || pcm instanceof Int16Array) ||
        !Number.isFinite(sampleRate) ||
        sampleRate <= 0
      )
        throw new TranscriptionSessionError(
          'invalid-configuration',
          provider,
          'Expected mono Float32Array or Int16Array and a positive finite sampleRate.'
        );

      // Capture the utterance before returning control to a streaming producer.
      const samples = new Float32Array(pcm.length);
      const scale = pcm instanceof Int16Array ? 1 / 32768 : 1;
      for (let i = 0; i < pcm.length; i++) {
        const value = pcm[i] * scale;
        if (!Number.isFinite(value))
          throw new TranscriptionSessionError(
            'invalid-configuration',
            provider,
            'PCM samples must be finite.'
          );
        samples[i] = Math.max(-1, Math.min(1, value));
      }
      const audio =
        sampleRate === 16000 ? samples : resampleTo16k(samples, sampleRate);
      return enqueue(async () => {
        if (!audio.length) return { text: '' };
        if (request) return { text: await request.transcribe(audio) };
        await load();
        if (disposing) throw disposed;
        let text: string;
        if (recognize) text = await recognize(audio);
        else if (worker)
          text = await worker.transcribe({
            model,
            audio,
            ...(whisper
              ? {
                  language: whisper.language,
                  chunk: audio.length > 30 * 16_000,
                }
              : {}),
            ...(haas ? { mode: haas.mode ?? 'verbatim' } : {}),
          });
        else throw disposed;
        return {
          text: whisper && isLikelyWhisperHallucination(text) ? '' : text,
        };
      });
    },
    dispose() {
      if (!disposing) {
        disposing = queue.then(async () => {
          const current = recognize;
          recognize = undefined;
          worker = undefined;
          await current?.free();
        });
        listeners.clear();
        for (const reject of pending) reject(disposed);
        pending.clear();
        worker?.dispose();
        request?.abort();
      }
      return disposing;
    },
  };
}
