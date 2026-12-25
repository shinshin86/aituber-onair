export type TranscriptionProviderName =
  | 'web-speech'
  | 'openai-realtime'
  | 'gemini-live'
  | 'chibi-asr'
  | 'haas'
  /** @deprecated Use 'haas'. */
  | 'local-haas'
  | 'local-whisper'
  | 'openai-compatible';

export interface TranscriptUpdate {
  utteranceId: string;
  text: string;
  isFinal: boolean;
}

export interface TranscriptionProgress {
  phase: 'download' | 'initialize' | 'ready';
  file?: string;
  loadedBytes?: number;
  totalBytes?: number;
  /** Normalized progress from 0 to 1, when the total size is known. */
  progress?: number;
  message?: string;
}

export interface TranscriptionCapabilities {
  interimResults: boolean;
  multipleLanguages: boolean;
  keywords: boolean;
  configurableDelay: boolean;
}

export type TranscriptionState =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'stopping'
  | 'error'
  | 'disposed';

export type TranscriptionErrorCode =
  | 'unsupported-provider'
  | 'insecure-context'
  | 'permission-denied'
  | 'no-speech'
  | 'authentication-failed'
  | 'client-secret-failed'
  | 'ephemeral-token-failed'
  | 'connection-failed'
  | 'provider-error'
  | 'invalid-configuration'
  | 'session-disposed';

export interface TranscriptionError extends Error {
  code: TranscriptionErrorCode;
  provider: TranscriptionProviderName;
}

export type OpenAIRealtimeAuth =
  | {
      type: 'client-secret';
      getClientSecret: () => Promise<string>;
    }
  | {
      type: 'browser-api-key';
      getApiKey: () => Promise<string>;
      acknowledgeBrowserKeyRisk: true;
    };

export type GeminiLiveAuth =
  | {
      type: 'ephemeral-token';
      getEphemeralToken: () => Promise<string>;
    }
  | {
      type: 'browser-api-key';
      getApiKey: () => Promise<string>;
      acknowledgeBrowserKeyRisk: true;
    };

export type GeminiTranscriptionMode = 'verbatim' | 'smart';

export type TranscriptionDelay =
  | 'minimal'
  | 'low'
  | 'medium'
  | 'high'
  | 'xhigh';

export type LocalWhisperModelSize = 'tiny' | 'base' | 'small';

export interface WebSpeechTranscriptionOptions {
  provider: 'web-speech';
  language: string;
  continuous?: boolean;
}

export interface OpenAIRealtimeTranscriptionOptions {
  provider: 'openai-realtime';
  auth: OpenAIRealtimeAuth;
  languages?: string[];
  keywords?: string[];
  prompt?: string;
  delay?: TranscriptionDelay;
}

export interface GeminiLiveTranscriptionOptions {
  provider: 'gemini-live';
  auth: GeminiLiveAuth;

  /**
   * Optional BCP 47 language hints. An empty or omitted list enables automatic
   * language detection, including code-switching within a session.
   */
  languages?: string[];

  /**
   * Terms used to bias recognition toward names, jargon, and other uncommon
   * vocabulary. Gemini accepts up to 1,000 terms; Google recommends using no
   * more than 100 for best results.
   */
  keywords?: string[];

  /**
   * "verbatim" preserves fillers and false starts. "smart" cleans and formats
   * the transcript for readability.
   *
   * Default: "verbatim"
   */
  mode?: GeminiTranscriptionMode;
}

export interface HaasTranscriptionOptions {
  provider: 'haas' | 'local-haas';
  /** Preserve speech as spoken (default) or smooth fillers and corrections. */
  mode?: 'verbatim' | 'intended';
  /** Prefer WebGPU when available (auto), or run on CPU only. */
  device?: 'auto' | 'wasm';
  /** End-of-utterance silence. Default: 500 ms; minimum: 150 ms. */
  silenceDurationMs?: number;
  /** Override the URL of the packaged local-haas.worker.js module. */
  workerUrl?: string | URL;
}

/** @deprecated Use HaasTranscriptionOptions with provider 'haas'. */
export interface LocalHaasTranscriptionOptions
  extends HaasTranscriptionOptions {
  provider: 'local-haas';
}

export interface ChibiAsrTranscriptionOptions {
  provider: 'chibi-asr';
  /** Default: int8 (30.0 MB). Use int4 for a smaller download (18.0 MB). */
  precision?: 'int8' | 'int4';
  /** End-of-utterance silence. Default: 500 ms; minimum: 150 ms. */
  silenceDurationMs?: number;
  /** Override the URL of the packaged chibi-asr.worker.js module. */
  workerUrl?: string | URL;
}

export interface LocalWhisperTranscriptionOptions {
  provider: 'local-whisper';

  /**
   * Whisper model size.
   *
   * Default: "tiny". Larger models download more data on first use and infer
   * more slowly, but can improve recognition quality.
   */
  model?: LocalWhisperModelSize;

  /**
   * Optional language hint.
   *
   * Accepts BCP 47-style input such as "ja-JP" or "en-US". The
   * implementation normalizes this before passing it to Whisper. Set it for
   * any language other than English: the runtime cannot detect the language
   * and assumes English when this is omitted.
   */
  language?: string;

  /**
   * Amount of silence used to detect the end of an utterance.
   *
   * Default: 500
   * Minimum: 150
   */
  silenceDurationMs?: number;

  /**
   * Advanced: override the URL of the local Whisper worker asset.
   * Use this when your bundler cannot resolve the worker file that ships with
   * this package (for example when the package is pre-bundled by a dev server).
   * The URL must point to the `local-whisper.worker.js` asset built by this
   * package or an equivalent module worker.
   */
  workerUrl?: string | URL;
}

/** Optional bearer authentication for endpoints called directly from a browser. */
export interface OpenAICompatibleTranscriptionAuth {
  type: 'browser-api-key';
  getApiKey: () => Promise<string>;
  acknowledgeBrowserKeyRisk: true;
}

export interface OpenAICompatibleTranscriptionOptions {
  provider: 'openai-compatible';
  /** HTTP(S) origin, API base URL, or full /audio/transcriptions endpoint. */
  baseUrl: string;
  /** Sent only when nonempty. Some servers use their loaded model by default. */
  model?: string;
  /** Optional BCP 47 hint, normalized to its primary language subtag. */
  language?: string;
  prompt?: string;
  /** Omit for servers that do not require authentication. */
  auth?: OpenAICompatibleTranscriptionAuth;
  /** End-of-utterance silence. Default: 500 ms; minimum: 150 ms. */
  silenceDurationMs?: number;
  /** Timeout per request, including authentication and response body. Default: 30000 ms. */
  timeoutMs?: number;
}

export type RealtimeTranscriptionOptions =
  | WebSpeechTranscriptionOptions
  | OpenAIRealtimeTranscriptionOptions
  | GeminiLiveTranscriptionOptions
  | HaasTranscriptionOptions
  | ChibiAsrTranscriptionOptions
  | LocalWhisperTranscriptionOptions
  | OpenAICompatibleTranscriptionOptions;

export interface RealtimeTranscriptionSession {
  readonly provider: TranscriptionProviderName;
  readonly capabilities: TranscriptionCapabilities;
  readonly state: TranscriptionState;
  start(): Promise<void>;
  stop(): Promise<void>;
  dispose(): Promise<void>;
  onTranscript(listener: (update: TranscriptUpdate) => void): () => void;
  onProgress(listener: (progress: TranscriptionProgress) => void): () => void;
  onStateChange(listener: (state: TranscriptionState) => void): () => void;
  onError(listener: (error: TranscriptionError) => void): () => void;
}

export interface ChibiAsrTranscriberOptions
  extends Omit<ChibiAsrTranscriptionOptions, 'silenceDurationMs'> {
  /** Node only. Set false to skip the on-disk model cache. */
  cacheDir?: string | false;
}

export interface OpenAICompatibleTranscriberOptions
  extends Omit<
    OpenAICompatibleTranscriptionOptions,
    'silenceDurationMs' | 'auth'
  > {
  auth?:
    | OpenAICompatibleTranscriptionAuth
    | {
        type: 'api-key';
        getApiKey: () => Promise<string>;
      };
}

export interface HaasTranscriberOptions
  extends Omit<HaasTranscriptionOptions, 'silenceDurationMs'> {
  provider: 'haas';
  /** Node only. Set false to skip the on-disk model cache. */
  cacheDir?: string | false;
}

export interface LocalWhisperTranscriberOptions
  extends Omit<LocalWhisperTranscriptionOptions, 'silenceDurationMs'> {
  /** Node only. Set false to use temporary storage for this load. */
  cacheDir?: string | false;
}

export type TranscriberOptions =
  | LocalWhisperTranscriberOptions
  | HaasTranscriberOptions
  | ChibiAsrTranscriberOptions
  | OpenAICompatibleTranscriberOptions;

export interface TranscribeInputOptions {
  sampleRate: number;
}

export interface TranscriptionResult {
  text: string;
}

export interface Transcriber {
  onProgress(listener: (progress: TranscriptionProgress) => void): () => void;
  load(): Promise<void>;
  transcribe(
    pcm: Float32Array | Int16Array,
    options: TranscribeInputOptions
  ): Promise<TranscriptionResult>;
  dispose(): Promise<void>;
}
