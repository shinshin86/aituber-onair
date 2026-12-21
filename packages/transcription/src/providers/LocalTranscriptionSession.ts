import { BaseRealtimeTranscriptionSession } from '../BaseRealtimeTranscriptionSession';
import { TranscriptionSessionError } from '../errors';
import { isHaasProvider } from '../support';
import { chibiModel, type LocalModel } from './localWorkerProtocol';
import type {
  ChibiAsrTranscriptionOptions,
  HaasTranscriptionOptions,
  LocalWhisperModelSize,
  LocalWhisperTranscriptionOptions,
  TranscriptionProgress,
} from '../types';
import {
  BrowserPcmTurnCapture,
  type BrowserPcmTurnCaptureOptions,
} from './BrowserPcmTurnCapture';
import {
  LocalWorkerClient,
  type LocalTranscriptionInput,
} from './LocalWorkerClient';
import type { CapturedAudioTurn } from './PcmTurnAssembler';
import { resampleTo16k } from './resampleTo16k';
import {
  isLikelyWhisperHallucination,
  normalizeWhisperLanguage,
} from './whisperText';
export {
  isLikelyWhisperHallucination,
  normalizeWhisperLanguage,
} from './whisperText';

const DEFAULT_SILENCE_DURATION_MS = 500;
const MIN_SILENCE_DURATION_MS = 150;
const MIN_UTTERANCE_MS = 300;
const DEFAULT_MODEL: LocalWhisperModelSize = 'tiny';
const LOCAL_WHISPER_MODEL_SIZES: readonly LocalWhisperModelSize[] = [
  'tiny',
  'base',
  'small',
];

type LocalOptions =
  | ChibiAsrTranscriptionOptions
  | HaasTranscriptionOptions
  | LocalWhisperTranscriptionOptions;

interface LocalWorker {
  readonly hasFailed: boolean;
  load(model: LocalModel, device?: 'auto' | 'wasm'): Promise<void>;
  onProgress(listener: (progress: TranscriptionProgress) => void): () => void;
  transcribe(input: LocalTranscriptionInput): Promise<string>;
  dispose(): void;
}

interface LocalCapture {
  start(): Promise<void>;
  stop(): Promise<void>;
}

interface LocalSessionDependencies {
  createWorkerClient(workerUrl?: string | URL): LocalWorker;
  createCapture(
    stream: MediaStream,
    options: BrowserPcmTurnCaptureOptions
  ): LocalCapture;
}

interface LocalNavigator extends Navigator {
  gpu?: unknown;
}

interface LocalWindow extends Window {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

class SessionOperationCancelled extends Error {}

const DEFAULT_DEPENDENCIES: LocalSessionDependencies = {
  createWorkerClient: (workerUrl) =>
    workerUrl ? new LocalWorkerClient(workerUrl) : new LocalWorkerClient(),
  createCapture: (stream, options) =>
    new BrowserPcmTurnCapture(stream, options),
};

function isHaas(options: LocalOptions): options is HaasTranscriptionOptions {
  return isHaasProvider(options.provider);
}

function validateOptions(options: LocalOptions): void {
  if (
    options.provider === 'chibi-asr' &&
    options.precision !== undefined &&
    options.precision !== 'int8' &&
    options.precision !== 'int4'
  ) {
    throw new TranscriptionSessionError(
      'invalid-configuration',
      options.provider,
      'Chibi ASR precision must be int8 or int4.'
    );
  }
  if (
    isHaas(options) &&
    options.mode !== undefined &&
    options.mode !== 'verbatim' &&
    options.mode !== 'intended'
  ) {
    throw new TranscriptionSessionError(
      'invalid-configuration',
      options.provider,
      'Local Haas mode must be verbatim or intended.'
    );
  }
  if (
    isHaas(options) &&
    options.device !== undefined &&
    options.device !== 'auto' &&
    options.device !== 'wasm'
  ) {
    throw new TranscriptionSessionError(
      'invalid-configuration',
      options.provider,
      'Local Haas device must be auto or wasm.'
    );
  }
  if (
    options.provider === 'local-whisper' &&
    options.model !== undefined &&
    !LOCAL_WHISPER_MODEL_SIZES.includes(options.model)
  ) {
    throw new TranscriptionSessionError(
      'invalid-configuration',
      'local-whisper',
      'Local Whisper model must be tiny, base, or small.'
    );
  }

  if (
    options.provider === 'local-whisper' &&
    options.language !== undefined &&
    !options.language.trim()
  ) {
    throw new TranscriptionSessionError(
      'invalid-configuration',
      'local-whisper',
      'The local Whisper language code cannot be empty.'
    );
  }

  if (
    options.silenceDurationMs !== undefined &&
    (!Number.isFinite(options.silenceDurationMs) ||
      options.silenceDurationMs < MIN_SILENCE_DURATION_MS)
  ) {
    throw new TranscriptionSessionError(
      'invalid-configuration',
      options.provider,
      `Local transcription silenceDurationMs must be at least ${MIN_SILENCE_DURATION_MS}.`
    );
  }
}

function isPermissionDenied(cause: unknown): boolean {
  return (
    cause instanceof DOMException &&
    (cause.name === 'NotAllowedError' || cause.name === 'SecurityError')
  );
}

export class LocalTranscriptionSession extends BaseRealtimeTranscriptionSession {
  private readonly model: LocalModel;
  private readonly language: string | undefined;
  private readonly silenceDurationMs: number;
  private startPromise: Promise<void> | null = null;
  private stopPromise: Promise<void> | null = null;
  private operationId = 0;
  private workerClient: LocalWorker | null = null;
  private workerProgressUnsubscribe: (() => void) | null = null;
  private capture: LocalCapture | null = null;
  private transcriptionQueue = Promise.resolve();
  private utteranceSequence = 0;

  constructor(
    private readonly options: LocalOptions,
    private readonly dependencies: LocalSessionDependencies = DEFAULT_DEPENDENCIES
  ) {
    super(options.provider, {
      interimResults: false,
      multipleLanguages: false,
      keywords: false,
      configurableDelay: true,
    });
    validateOptions(options);
    this.model = isHaas(options)
      ? 'haas-ja'
      : options.provider === 'chibi-asr'
        ? chibiModel(options.precision)
        : (options.model ?? DEFAULT_MODEL);
    this.language =
      options.provider === 'local-whisper'
        ? normalizeWhisperLanguage(options.language)
        : undefined;
    this.silenceDurationMs =
      options.silenceDurationMs ?? DEFAULT_SILENCE_DURATION_MS;
  }

  private get engine() {
    if (this.provider === 'chibi-asr') return 'Chibi ASR';
    return isHaasProvider(this.provider) ? 'Haas' : 'Whisper';
  }

  start(): Promise<void> {
    this.assertNotDisposed();
    if (this.startPromise) return this.startPromise;
    if (this.state === 'listening') return Promise.resolve();

    const promise = this.startWhenReady();
    this.startPromise = promise;
    void promise.then(
      () => {
        if (this.startPromise === promise) this.startPromise = null;
      },
      () => {
        if (this.startPromise === promise) this.startPromise = null;
      }
    );
    return promise;
  }

  private async startWhenReady(): Promise<void> {
    if (this.stopPromise) await this.stopPromise;
    this.assertNotDisposed();
    if (this.state === 'listening') return;

    this.operationId += 1;
    const operationId = this.operationId;
    this.changeState('connecting');
    await this.connect(operationId);
  }

  private async connect(operationId: number): Promise<void> {
    let localStream: MediaStream | null = null;
    let localCapture: LocalCapture | null = null;
    let localWorkerClient: LocalWorker | null = null;

    try {
      this.assertBrowserSupport();
      const openMicrophone = async () => {
        try {
          return await navigator.mediaDevices.getUserMedia({
            audio: {
              channelCount: 1,
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
        } catch (cause) {
          throw isPermissionDenied(cause)
            ? new TranscriptionSessionError(
                'permission-denied',
                this.provider,
                'Microphone permission was denied.',
                { cause }
              )
            : new TranscriptionSessionError(
                'provider-error',
                this.provider,
                `The microphone could not be opened for local ${this.engine}.`,
                { cause }
              );
        }
      };
      if (this.provider === 'local-whisper') {
        localStream = await openMicrophone();
        this.assertOperation(operationId);
      }
      if (this.workerClient) {
        localWorkerClient = this.workerClient;
      } else {
        localWorkerClient = this.dependencies.createWorkerClient(
          this.options.workerUrl ??
            (this.provider === 'chibi-asr'
              ? new URL(
                  /* @vite-ignore */ './chibi-asr.worker.js',
                  import.meta.url
                )
              : isHaasProvider(this.provider)
                ? new URL(
                    /* @vite-ignore */ './local-haas.worker.js',
                    import.meta.url
                  )
                : undefined)
        );
        this.workerClient = localWorkerClient;
        this.workerProgressUnsubscribe = localWorkerClient.onProgress(
          (progress) => {
            if (this.state === 'connecting') this.emitProgress(progress);
          }
        );
      }
      const attachCapture = (stream: MediaStream) => {
        const capture = this.dependencies.createCapture(stream, {
          silenceDurationMs: this.silenceDurationMs,
          onTurn: (turn) => this.queueTurn(turn),
        });
        this.capture = capture;
        return capture;
      };
      if (localStream) localCapture = attachCapture(localStream);
      try {
        if (isHaas(this.options)) {
          await localWorkerClient.load(
            this.model,
            this.options.device ?? 'auto'
          );
        } else await localWorkerClient.load(this.model);
      } catch (cause) {
        throw new TranscriptionSessionError(
          'provider-error',
          this.provider,
          `Failed to initialize the local ${this.engine} model.`,
          { cause }
        );
      }
      this.assertOperation(operationId);

      if (!localCapture) {
        localStream = await openMicrophone();
        this.assertOperation(operationId);
        localCapture = attachCapture(localStream);
      }
      try {
        await localCapture.start();
      } catch (cause) {
        throw new TranscriptionSessionError(
          'provider-error',
          this.provider,
          `Failed to start local ${this.engine} audio capture.`,
          { cause }
        );
      }
      this.assertOperation(operationId);
      this.changeState('listening');
    } catch (cause) {
      if (localCapture) await localCapture.stop().catch(() => undefined);
      else for (const track of localStream?.getTracks() ?? []) track.stop();
      if (this.capture === localCapture) this.capture = null;

      if (
        cause instanceof SessionOperationCancelled ||
        operationId !== this.operationId
      ) {
        if (this.state === 'disposed') {
          throw new TranscriptionSessionError(
            'session-disposed',
            this.provider,
            'The transcription session was disposed while connecting.'
          );
        }
        return;
      }

      if (this.workerClient === localWorkerClient) {
        this.workerProgressUnsubscribe?.();
        this.workerProgressUnsubscribe = null;
        this.workerClient = null;
      }
      localWorkerClient?.dispose();
      const error =
        cause instanceof TranscriptionSessionError
          ? cause
          : new TranscriptionSessionError(
              'provider-error',
              this.provider,
              `Local ${this.engine} transcription could not start.`,
              { cause }
            );
      this.changeState('error');
      this.emitError(error);
      throw error;
    }
  }

  stop(): Promise<void> {
    if (this.state === 'disposed' || this.state === 'idle') {
      return Promise.resolve();
    }
    if (this.stopPromise) return this.stopPromise;

    this.operationId += 1;
    const pendingStart = this.startPromise;
    if (this.state === 'connecting' && this.provider !== 'local-whisper') {
      this.workerClient?.dispose();
      this.workerClient = null;
      this.workerProgressUnsubscribe?.();
      this.workerProgressUnsubscribe = null;
    }
    this.changeState('stopping');
    const promise = this.stopAndFlush(pendingStart);
    this.stopPromise = promise;
    void promise.then(
      () => {
        if (this.stopPromise === promise) this.stopPromise = null;
      },
      () => {
        if (this.stopPromise === promise) this.stopPromise = null;
      }
    );
    return promise;
  }

  private async stopAndFlush(
    pendingStart: Promise<void> | null
  ): Promise<void> {
    const capture = this.capture;
    this.capture = null;
    await capture?.stop().catch(() => undefined);
    await pendingStart?.catch(() => undefined);
    await this.transcriptionQueue;
    if (this.state === 'stopping') this.changeState('idle');
  }

  async dispose(): Promise<void> {
    if (this.state === 'disposed') return;

    this.operationId += 1;
    this.changeState('disposed');
    const capture = this.capture;
    this.capture = null;
    await capture?.stop().catch(() => undefined);

    const workerClient = this.workerClient;
    this.workerClient = null;
    this.workerProgressUnsubscribe?.();
    this.workerProgressUnsubscribe = null;
    workerClient?.dispose();
    await this.transcriptionQueue.catch(() => undefined);
    this.clearListeners();
  }

  private queueTurn(turn: CapturedAudioTurn): void {
    if (this.state !== 'listening' && this.state !== 'stopping') return;
    if (turn.confirmedSpeechDurationMs < MIN_UTTERANCE_MS) return;

    const workerClient = this.workerClient;
    if (!workerClient) return;
    const utteranceId = `${this.provider}:${++this.utteranceSequence}`;
    const audio = resampleTo16k(turn.audio, turn.sampleRate);
    const operation = this.transcriptionQueue.then(async () => {
      if (this.state === 'disposed') return;

      let text: string;
      try {
        text = await workerClient.transcribe({
          audio,
          model: this.model,
          ...(isHaas(this.options)
            ? { mode: this.options.mode ?? 'verbatim' }
            : {}),
          ...(this.language ? { language: this.language } : {}),
        });
      } catch (cause) {
        this.handleInferenceFailure(workerClient, cause);
        return;
      }

      const normalizedText = text.trim();
      if (this.shouldSuppressTranscript(normalizedText)) return;
      this.emitTranscript({
        utteranceId,
        text: normalizedText,
        isFinal: true,
      });
    });
    this.transcriptionQueue = operation.catch(() => undefined);
  }

  private shouldSuppressTranscript(text: string): boolean {
    return (
      this.state === 'disposed' ||
      !text ||
      (this.provider === 'local-whisper' && isLikelyWhisperHallucination(text))
    );
  }

  private handleInferenceFailure(
    workerClient: LocalWorker,
    cause: unknown
  ): void {
    if (this.state === 'disposed') return;

    const error = new TranscriptionSessionError(
      'provider-error',
      this.provider,
      `Local ${this.engine} transcription failed.`,
      { cause }
    );
    if (workerClient.hasFailed && workerClient === this.workerClient) {
      this.operationId += 1;
      this.workerClient = null;
      this.workerProgressUnsubscribe?.();
      this.workerProgressUnsubscribe = null;
      workerClient.dispose();
      const capture = this.capture;
      this.capture = null;
      this.changeState('error');
      void capture?.stop().catch(() => undefined);
    }
    this.emitError(error);
  }

  private assertBrowserSupport(): void {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        this.provider,
        `Local ${this.engine} transcription requires a browser.`
      );
    }
    if (window.isSecureContext === false) {
      throw new TranscriptionSessionError(
        'insecure-context',
        this.provider,
        `Local ${this.engine} transcription requires HTTPS or localhost.`
      );
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        this.provider,
        `Local ${this.engine} transcription requires microphone access.`
      );
    }
    const browser = window as LocalWindow;
    if (!(browser.AudioContext ?? browser.webkitAudioContext)) {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        this.provider,
        `Local ${this.engine} transcription requires the Web Audio API.`
      );
    }
    if (typeof AudioWorkletNode === 'undefined') {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        this.provider,
        `Local ${this.engine} transcription requires AudioWorklet support.`
      );
    }
    if (typeof Worker === 'undefined') {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        this.provider,
        `Local ${this.engine} transcription requires Web Worker support.`
      );
    }
    if (
      this.provider !== 'local-whisper' &&
      (typeof WebAssembly === 'undefined' ||
        !globalThis.crypto?.subtle ||
        typeof fetch === 'undefined')
    ) {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        this.provider,
        `Local ${this.engine} requires WebAssembly, fetch and Web Crypto.`
      );
    }
    if (
      this.provider === 'local-whisper' &&
      !(navigator as LocalNavigator).gpu
    ) {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        this.provider,
        `Local ${this.engine} transcription requires WebGPU support.`
      );
    }
  }

  private assertOperation(operationId: number): void {
    if (operationId !== this.operationId || this.state === 'disposed') {
      throw new SessionOperationCancelled();
    }
  }
}
