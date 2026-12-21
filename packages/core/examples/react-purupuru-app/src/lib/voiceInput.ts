import {
  type LocalWhisperModelSize,
  type RealtimeTranscriptionSession,
  createRealtimeTranscriptionSession,
} from '@aituber-onair/transcription';

export const VOICE_INPUT_MODES = ['once', 'continuous'] as const;
export type VoiceInputMode = (typeof VOICE_INPUT_MODES)[number];

export const VOICE_INPUT_SERVICES = [
  'browser',
  'openai',
  'gemini',
  'local',
  'haas',
  'chibi-asr',
  'local-whisper',
] as const;
export type VoiceInputService = (typeof VOICE_INPUT_SERVICES)[number];
export type CloudVoiceInputService = 'openai' | 'gemini';

export interface LocalVoiceInputSettings {
  baseUrl: string;
  model: string;
  apiKey: string;
  chibiPrecision?: 'int8' | 'int4';
  haasDevice?: 'auto' | 'wasm';
  haasMode?: 'verbatim' | 'intended';
  whisperModel?: LocalWhisperModelSize;
  whisperLanguage?: 'ja' | 'auto';
}

export const DEFAULT_LOCAL_VOICE_INPUT: LocalVoiceInputSettings = {
  baseUrl: '',
  model: '',
  apiKey: '',
};

export const isWhisperModel = (
  model: unknown,
): model is LocalWhisperModelSize =>
  model === 'tiny' || model === 'base' || model === 'small';

export const normalizeLocalVoiceInputSettings = (
  value: unknown,
): LocalVoiceInputSettings => {
  const saved = value as Partial<LocalVoiceInputSettings> | null | undefined;
  return {
    chibiPrecision:
      saved?.chibiPrecision === 'int4' || saved?.chibiPrecision === 'int8'
        ? saved.chibiPrecision
        : undefined,
    haasDevice:
      saved?.haasDevice === 'wasm' || saved?.haasDevice === 'auto'
        ? saved.haasDevice
        : undefined,
    haasMode:
      saved?.haasMode === 'intended' || saved?.haasMode === 'verbatim'
        ? saved.haasMode
        : undefined,
    whisperLanguage:
      saved?.whisperLanguage === 'auto' || saved?.whisperLanguage === 'ja'
        ? saved.whisperLanguage
        : undefined,
    whisperModel: isWhisperModel(saved?.whisperModel)
      ? saved.whisperModel
      : undefined,
    baseUrl: typeof saved?.baseUrl === 'string' ? saved.baseUrl : '',
    model: typeof saved?.model === 'string' ? saved.model : '',
    apiKey: typeof saved?.apiKey === 'string' ? saved.apiKey : '',
  };
};

/**
 * `connecting` covers the time between pressing the mic and the service
 * accepting audio. Cloud services need a network handshake first, so speech
 * during this phase is not transcribed.
 */
export type VoiceInputPhase = 'idle' | 'connecting' | 'listening';

export type VoiceInputNotice =
  | { type: 'missing-key'; service: CloudVoiceInputService }
  | { type: 'permission' }
  | { type: 'auth'; service: Exclude<VoiceInputService, 'browser'> }
  | { type: 'on-device'; service: OnDeviceService }
  | { type: 'unsupported' }
  | { type: 'configuration' }
  | { type: 'connection'; service?: 'local' };

/** Wait before listening again so the tail of the reply is not picked up. */
export const VOICE_INPUT_RESTART_DELAY_MS = 800;

/** Continuous mode reconnects this many times after a dropped connection. */
export const VOICE_INPUT_RETRY_LIMIT = 2;

const FATAL_ERROR_CODES = new Set([
  'unsupported-provider',
  'insecure-context',
  'permission-denied',
  'authentication-failed',
  'client-secret-failed',
  'ephemeral-token-failed',
  'invalid-configuration',
  'session-disposed',
]);

export const isVoiceInputMode = (value: unknown): value is VoiceInputMode =>
  value === 'once' || value === 'continuous';

export const isVoiceInputService = (
  value: unknown,
): value is VoiceInputService =>
  VOICE_INPUT_SERVICES.some((service) => service === value);

export function normalizeVoiceInputService(
  value: unknown,
  fallback: VoiceInputService,
): VoiceInputService {
  if (value === 'local-haas') return 'haas';
  return isVoiceInputService(value) ? value : fallback;
}

const workerFiles = {
  haas: 'local-haas.worker.js',
  'chibi-asr': 'chibi-asr.worker.js',
  'local-whisper': 'local-whisper.worker.js',
};
type OnDeviceService = keyof typeof workerFiles;

export const isOnDevice = (
  service: VoiceInputService,
): service is OnDeviceService => Object.hasOwn(workerFiles, service);

export const isCloudVoiceInputService = (
  service: VoiceInputService,
): service is CloudVoiceInputService =>
  service === 'openai' || service === 'gemini';

const labels: Record<VoiceInputService, string> = {
  browser: 'ブラウザ',
  openai: 'OpenAI',
  gemini: 'Gemini',
  local: 'ローカルサーバー（OpenAI 互換）',
  haas: 'Haas',
  'chibi-asr': 'chibi-asr',
  'local-whisper': 'Local Whisper',
};

export const voiceInputServiceLabel = (service: VoiceInputService) =>
  labels[service];

export function voiceInputLoadingText(
  service: VoiceInputService,
  downloaded: number | null,
) {
  if (!isOnDevice(service))
    return '接続しています。少し待ってから話してください';
  if (downloaded !== null) {
    const size = Math.floor(downloaded / 1_000_000);
    return labels[service] + ' をダウンロード中（' + size + ' MB）';
  }
  return labels[service] + ' を準備中です。聞き取り開始までお待ちください';
}

/**
 * Creates a transcription session for the selected service. Cloud services
 * use the end user's own API key directly from the browser.
 */
export const createVoiceInputSession = (
  service: VoiceInputService,
  getApiKey: () => Promise<string>,
  local: LocalVoiceInputSettings = DEFAULT_LOCAL_VOICE_INPUT,
): RealtimeTranscriptionSession => {
  if (isOnDevice(service)) {
    const workerUrl =
      import.meta.env.BASE_URL + 'transcription/' + workerFiles[service];
    if (service === 'chibi-asr') {
      return createRealtimeTranscriptionSession({
        provider: service,
        precision: local.chibiPrecision ?? 'int8',
        workerUrl,
      });
    }
    return createRealtimeTranscriptionSession(
      service === 'haas'
        ? {
            provider: service,
            mode: local.haasMode ?? 'verbatim',
            device: local.haasDevice ?? 'auto',
            workerUrl,
          }
        : {
            provider: service,
            model: local.whisperModel ?? 'tiny',
            language: local.whisperLanguage === 'auto' ? undefined : 'ja',
            workerUrl,
          },
    );
  }
  if (service === 'local') {
    return createRealtimeTranscriptionSession({
      provider: 'openai-compatible',
      baseUrl: local.baseUrl.trim(),
      model: local.model.trim() || undefined,
      language: 'ja-JP',
      ...(local.apiKey.trim()
        ? {
            auth: {
              type: 'browser-api-key' as const,
              getApiKey: async () => local.apiKey.trim(),
              acknowledgeBrowserKeyRisk: true as const,
            },
          }
        : {}),
    });
  }
  if (service === 'openai') {
    return createRealtimeTranscriptionSession({
      provider: 'openai-realtime',
      auth: {
        type: 'browser-api-key',
        getApiKey,
        acknowledgeBrowserKeyRisk: true,
      },
      languages: ['ja'],
      delay: 'low',
    });
  }
  if (service === 'gemini') {
    return createRealtimeTranscriptionSession({
      provider: 'gemini-live',
      auth: {
        type: 'browser-api-key',
        getApiKey,
        acknowledgeBrowserKeyRisk: true,
      },
      languages: ['ja-JP'],
      mode: 'verbatim',
    });
  }
  return createRealtimeTranscriptionSession({
    provider: 'web-speech',
    language: 'ja-JP',
    // Stop after one utterance so the reply can be generated and spoken.
    continuous: false,
  });
};

/**
 * Only a continuous session that is still waiting for speech retries.
 * Permission, key, and browser support errors stop listening instead.
 */
export const shouldRetryVoiceInput = (input: {
  code: string;
  mode: VoiceInputMode;
  sessionActive: boolean;
  awaitingReply: boolean;
  retryCount: number;
}): boolean =>
  !FATAL_ERROR_CODES.has(input.code) &&
  input.mode === 'continuous' &&
  input.sessionActive &&
  !input.awaitingReply &&
  input.retryCount < VOICE_INPUT_RETRY_LIMIT;

export const voiceInputNoticeForError = (
  code: string,
  service: VoiceInputService,
): VoiceInputNotice => {
  if (code === 'permission-denied') return { type: 'permission' };
  if (isOnDevice(service) && code !== 'insecure-context')
    return { type: 'on-device', service };
  if (code === 'unsupported-provider' || code === 'insecure-context') {
    return { type: 'unsupported' };
  }
  if (service === 'local') {
    if (code === 'invalid-configuration') return { type: 'configuration' };
    if (code === 'authentication-failed') return { type: 'auth', service };
    return { type: 'connection', service };
  }
  if (
    isCloudVoiceInputService(service) &&
    (code === 'authentication-failed' ||
      code === 'client-secret-failed' ||
      code === 'ephemeral-token-failed' ||
      code === 'invalid-configuration')
  ) {
    return { type: 'auth', service };
  }
  return { type: 'connection' };
};

export const voiceInputNoticeText = (notice: VoiceInputNotice): string => {
  switch (notice.type) {
    case 'missing-key':
      return `${voiceInputServiceLabel(notice.service)} の API キーがありません。音声入力の設定から入力してください。`;
    case 'permission':
      return 'マイクが許可されていないため、聞き取りを止めました。';
    case 'auth':
      if (notice.service === 'local') {
        return 'ローカルサーバーに接続できませんでした。API キーと、サーバーの CORS 設定でこのページの Origin が許可されているか確認してください。';
      }
      return `${voiceInputServiceLabel(notice.service)} に接続できませんでした。API キーを確認してください。`;
    case 'on-device':
      if (notice.service === 'chibi-asr')
        return 'chibi-asr で認識できません。通信環境とブラウザの対応状況を確認してください。';
      return notice.service === 'haas'
        ? 'Haas で認識できません。通信環境を確認し、CPU（WASM）もお試しください。'
        : 'Local Whisper には WebGPU が必要です。ブラウザの対応状況と通信環境を確認してください。';
    case 'unsupported':
      return 'このブラウザでは選んだ音声入力を使えません。';
    case 'connection':
      if (notice.service === 'local') {
        return 'ローカルサーバーへの接続に失敗しました。サーバーの起動状態、URL、CORS 設定を確認してください。';
      }
      return '聞き取りの接続が切れたため、止めました。';
    case 'configuration':
      return '音声入力の設定で有効なサーバー URL（http:// または https://）を入力してください。認証情報・クエリ・フラグメントは含められません。';
  }
};
