import {
  OPENROUTER_MODELS_API_URL,
  OPENROUTER_TTS_API_URL,
} from '@aituber-onair/voice';
import type {
  AniwaffleModel,
  CartesiaLanguage,
  CartesiaOutputContainer,
  ElevenLabsApplyTextNormalization,
  FishAudioFormat,
  FishAudioLatency,
  FishAudioModel,
  GeminiTtsModel,
  GradiumModel,
  GradiumOutputFormat,
  InworldAudioEncoding,
  InworldDeliveryMode,
  MinimaxModel,
  UnrealSpeechCodec,
  XaiBitRate,
  XaiCodec,
  XaiSampleRate,
} from '@aituber-onair/voice';

export const ENGINE_DEFAULTS = {
  openai: {
    apiUrl: 'https://api.openai.com/v1/audio/speech',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'sk-...',
    speaker: 'alloy',
  },
  openRouter: {
    apiUrl: OPENROUTER_TTS_API_URL,
    modelsApiUrl: OPENROUTER_MODELS_API_URL,
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your OpenRouter API key',
    speaker: '',
  },
  xai: {
    apiUrl: 'https://api.x.ai/v1/tts',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'xai-...',
    speaker: 'eve',
    defaultLanguage: 'auto',
    defaultCodec: 'mp3' as XaiCodec,
    defaultSampleRate: 24000 as XaiSampleRate,
    defaultBitRate: 128000 as XaiBitRate,
  },
  unrealSpeech: {
    apiUrl: 'https://api.v8.unrealspeech.com/stream',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your Unreal Speech API key',
    speaker: 'af_bella',
    defaultBitrate: '192k',
    defaultCodec: 'libmp3lame' as UnrealSpeechCodec,
  },
  elevenLabs: {
    apiUrl: 'https://api.elevenlabs.io/v1/text-to-speech',
    voicesApiUrl: 'https://api.elevenlabs.io/v2/voices',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your ElevenLabs API key',
    speaker: '',
    defaultModel: 'eleven_flash_v2_5',
    defaultOutputFormat: 'mp3_44100_128',
  },
  fishAudio: {
    apiUrl: '/api/fish-audio/v1/tts',
    voicesApiUrl: '/api/fish-audio/model',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your Fish Audio API key',
    speaker: '',
    defaultModel: 's2-pro' as FishAudioModel,
    defaultFormat: 'mp3' as FishAudioFormat,
    defaultLatency: 'normal' as FishAudioLatency,
    defaultSampleRate: '44100',
    defaultMp3Bitrate: '128',
  },
  deepgram: {
    apiUrl: '/api/deepgram/v2/speak',
    voicesApiUrl: '/api/deepgram/v2/models',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your Deepgram API key',
    speaker: 'flux-haley-en',
  },
  cartesia: {
    apiUrl: 'https://api.cartesia.ai/tts/bytes',
    voicesApiUrl: 'https://api.cartesia.ai/voices',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your Cartesia API key',
    speaker: '',
    defaultModel: 'sonic-3.6',
    defaultLanguage: 'ja' as CartesiaLanguage,
    defaultOutputContainer: 'wav' as CartesiaOutputContainer,
    defaultSampleRate: '44100',
    defaultMp3Bitrate: '128000',
  },
  inworld: {
    apiUrl: 'https://api.inworld.ai/tts/v1/voice',
    voicesApiUrl: 'https://api.inworld.ai/voices/v1/voices',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your Inworld Basic Base64 credentials',
    speaker: 'Ashley',
    defaultModel: 'inworld-tts-2',
    defaultAudioEncoding: 'MP3' as InworldAudioEncoding,
    defaultSampleRateHertz: 48000,
    defaultLanguage: 'ja-JP',
  },
  gradium: {
    apiUrl: 'https://api.gradium.ai/api/post/speech/tts',
    voicesApiUrl: 'https://api.gradium.ai/api/voices/',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your Gradium API key',
    speaker: 'YTpq7expH9539ERJ',
    defaultModel: 'default' as GradiumModel,
    defaultOutputFormat: 'wav' as GradiumOutputFormat,
  },
  aniwaffle: {
    apiUrl: 'https://aniwaffle.com/v1/tts',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'awp_...',
    speaker: 'builtin_voice_051',
    defaultModel: 'waffle:0.1-preview' as AniwaffleModel,
  },
  geminiTts: {
    apiUrl: 'https://generativelanguage.googleapis.com/v1beta',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your Google API key',
    speaker: 'Zephyr',
    defaultModel: 'gemini-3.8-flash-tts' as GeminiTtsModel,
    defaultLanguageCode: 'ja-JP',
  },
  openaiCompatible: {
    apiUrl: 'http://localhost:8880/v1/audio/speech',
    needsApiKey: false,
    acceptsApiKey: true,
    placeholder: 'Optional API key',
    speaker: '',
  },
  voicevox: {
    apiUrl: 'http://localhost:50021',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: 'No API key needed',
    speaker: '',
  },
  aivisSpeech: {
    apiUrl: 'http://localhost:10101',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: 'No API key needed',
    speaker: '',
  },
  aivisCloud: {
    apiUrl: 'https://api.aivis-project.com/v1/tts/synthesize',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your Aivis Cloud API key',
    speaker: 'a59cb814-0083-4369-8542-f51a29e72af7',
  },
  voicepeak: {
    apiUrl: 'http://localhost:20202',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: 'No API key needed',
    speaker: 'f1',
  },
  minimax: {
    apiUrl: 'https://api.minimax.io/v1/t2a_v2',
    needsApiKey: true,
    acceptsApiKey: true,
    placeholder: 'Your MiniMax API key',
    groupIdPlaceholder: 'Your Group ID',
    speaker: 'Japanese_IntellectualSenior',
    defaultModel: 'speech-2.8-turbo' as MinimaxModel,
  },
  piperPlus: {
    apiUrl: '',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: '',
    speaker: 'default',
  },
  komeTts: {
    apiUrl: '',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: 'No API key needed',
    speaker: 'voice-16kb',
  },
  mameTts: {
    apiUrl: '',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: 'No API key needed',
    speaker: 'yamato',
  },
  tsubuTts: {
    apiUrl: '',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: 'No API key needed',
    speaker: 'sasayaki',
  },
  awaTts: {
    apiUrl: '',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: 'No API key needed',
    speaker: '2kb',
  },
  chibiTts: {
    apiUrl: '',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: 'No API key needed',
    speaker: 'yamato',
  },
  webSpeech: {
    apiUrl: '',
    needsApiKey: false,
    acceptsApiKey: false,
    placeholder: 'No API key needed',
    speaker: '',
  },
} as const;

export type EngineType = keyof typeof ENGINE_DEFAULTS;

export const MINIMAX_MODELS = {
  'speech-2.8-hd': 'Speech 2.8 HD — highest-fidelity current model.',
  'speech-2.8-turbo': 'Speech 2.8 Turbo — current low-latency default model.',
  'speech-2.6-hd':
    'Previous flagship HD model with high fidelity and natural prosody.',
  'speech-2.6-turbo':
    'Previous Turbo model optimized for low latency and real-time responses.',
  'speech-02-hd':
    'Superior rhythm and stability, with outstanding performance in replication similarity and sound quality.',
  'speech-02-turbo':
    'Superior rhythm and stability, with enhanced multilingual capabilities and excellent performance.',
  'speech-01-hd': 'Rich Voices, Expressive Emotions, Authentic Languages',
  'speech-01-turbo': 'Excellent performance and low latency',
} satisfies Partial<Record<MinimaxModel, string>>;

export const MINIMAX_SYSTEM_VOICES: Record<string, string> = {
  Japanese_IntellectualSenior: 'Japanese - Intellectual Senior',
  Japanese_DecisivePrincess: 'Japanese - Decisive Princess',
  Japanese_LoyalKnight: 'Japanese - Loyal Knight',
  Japanese_DominantMan: 'Japanese - Dominant Man',
  Japanese_SeriousCommander: 'Japanese - Serious Commander',
  Japanese_ColdQueen: 'Japanese - Cold Queen',
  Japanese_DependableWoman: 'Japanese - Dependable Woman',
  Japanese_GentleButler: 'Japanese - Gentle Butler',
  Japanese_KindLady: 'Japanese - Kind Lady',
  Japanese_CalmLady: 'Japanese - Calm Lady',
  Japanese_OptimisticYouth: 'Japanese - Optimistic Youth',
  Japanese_GenerousIzakayaOwner: 'Japanese - Generous Izakaya Owner',
  Japanese_SportyStudent: 'Japanese - Sporty Student',
  Japanese_InnocentBoy: 'Japanese - Innocent Boy',
  Japanese_GracefulMaiden: 'Japanese - Graceful Maiden',
  English_expressive_narrator: 'English - Expressive Narrator',
  English_radiant_girl: 'English - Radiant Girl',
  English_magnetic_voiced_man: 'English - Magnetic-voiced Male',
  English_Upbeat_Woman: 'English - Upbeat Woman',
  English_Trustworth_Man: 'English - Trustworthy Man',
  English_CalmWoman: 'English - Calm Woman',
  'Chinese (Mandarin)_Reliable_Executive':
    'Chinese (Mandarin) - Reliable Executive',
  'Chinese (Mandarin)_News_Anchor': 'Chinese (Mandarin) - News Anchor',
  Korean_CalmLady: 'Korean - Calm Lady',
  Korean_OptimisticYouth: 'Korean - Optimistic Youth',
  Spanish_SereneWoman: 'Spanish - Serene Woman',
  French_Male_Speech_New: 'French - Level-Headed Man',
};

export const MINIMAX_SYSTEM_VOICE_OPTIONS = Object.entries(
  MINIMAX_SYSTEM_VOICES,
).map(([id, label]) => ({
  id,
  label,
}));

export const GEMINI_TTS_MODELS: Record<string, string> = {
  'gemini-3.8-flash-lite-tts':
    '3.8 Flash-Lite TTS — Fast, cost-efficient speech',
  'gemini-3.8-flash-tts': '3.8 Flash TTS — Expressive, high-fidelity speech',
  'gemini-3.1-flash-tts-preview':
    '3.1 Flash TTS Preview — Deprecated, earliest shutdown 2026-12-18',
  'gemini-2.5-flash-preview-tts':
    'Flash Preview TTS — Deprecated, earliest shutdown 2026-12-18',
  'gemini-2.5-pro-preview-tts':
    'Pro Preview TTS — Deprecated, earliest shutdown 2026-12-18',
};

export const OPENAI_MODELS = ['tts-1', 'tts-1-hd', 'gpt-4o-mini-tts'] as const;
export type OpenAIModel = (typeof OPENAI_MODELS)[number];

export const OPENAI_VOICES: Record<string, string> = {
  alloy: 'Alloy',
  ash: 'Ash',
  ballad: 'Ballad',
  coral: 'Coral',
  echo: 'Echo',
  fable: 'Fable',
  nova: 'Nova',
  onyx: 'Onyx',
  sage: 'Sage',
  shimmer: 'Shimmer',
  verse: 'Verse',
  marin: 'Marin',
  cedar: 'Cedar',
};

export function getOpenAIVoices(model: OpenAIModel): Record<string, string> {
  const miniOnly = new Set(['ballad', 'verse', 'marin', 'cedar']);
  return Object.fromEntries(
    Object.entries(OPENAI_VOICES).filter(
      ([id]) => model === 'gpt-4o-mini-tts' || !miniOnly.has(id),
    ),
  );
}

export const XAI_VOICES: Record<string, string> = {
  ara: 'Ara',
  eve: 'Eve',
  leo: 'Leo',
  rex: 'Rex',
  sal: 'Sal',
};

export const XAI_VOICE_OPTIONS = Object.entries(XAI_VOICES).map(
  ([id, label]) => ({
    id,
    label,
  }),
);

/** Documented Flux voices offered without a catalog lookup. */
export const DEEPGRAM_PRESET_VOICE_OPTIONS: SpeakerOption[] = [
  { id: 'flux-haley-en', label: 'Haley (English, preset)' },
  { id: 'flux-ayumi-ja', label: 'Ayumi (Japanese, preset)' },
  { id: 'flux-hayato-ja', label: 'Hayato (Japanese, preset)' },
  { id: 'flux-nozomi-ja', label: 'Nozomi (Japanese, preset)' },
  { id: 'flux-sayaka-ja', label: 'Sayaka (Japanese, preset)' },
];

export const UNREAL_SPEECH_CODECS: Record<UnrealSpeechCodec, string> = {
  libmp3lame: 'MP3 (libmp3lame)',
  pcm_mulaw: 'PCM mu-law',
  pcm_s16le: 'PCM signed 16-bit',
};

export const ELEVENLABS_MODELS: Record<string, string> = {
  eleven_v4: 'v4 — highest quality, Stability and Similarity only',
  eleven_v3: 'v3 — expressive previous generation',
  eleven_multilingual_v2: 'Multilingual v2 — high quality',
  eleven_flash_v2_5: 'Flash v2.5 — low latency',
};

export const FISH_AUDIO_MODELS: Record<FishAudioModel, string> = {
  's3-pro': 'S3 Pro — production model',
  's2.1-pro': 'S2.1 Pro — production model',
  's2.1-pro-free': 'S2.1 Pro Free — free through 2026-11-30, no SLA',
  's2-pro': 'S2 Pro — production model',
  s1: 'S1 — deprecated, retires 2026-12-31; migrate tags to brackets',
  'drama-3-preview': 'Drama 3 Preview — behavior and availability may change',
  'drama-3': 'Drama 3 — released model for directed voice performances',
};

export const FISH_AUDIO_FORMATS: Record<FishAudioFormat, string> = {
  mp3: 'MP3',
  wav: 'WAV',
  pcm: 'PCM',
  opus: 'Opus',
};

export const FISH_AUDIO_LATENCIES: Record<FishAudioLatency, string> = {
  normal: 'Normal',
  balanced: 'Balanced',
  low: 'Low',
};

export const CARTESIA_MODELS: Record<string, string> = {
  'sonic-3.6':
    'Sonic 3.6 — multilingual quality and pronunciation improvements',
  'sonic-3.6-2026-08-27': 'Sonic 3.6 — pinned August 27, 2026 snapshot',
  'sonic-3.5': 'Sonic 3.5 — previous stable model',
};

export const CARTESIA_LANGUAGES: Partial<Record<CartesiaLanguage, string>> = {
  ja: 'Japanese',
  en: 'English',
  zh: 'Chinese',
  ko: 'Korean',
  fr: 'French',
  de: 'German',
  es: 'Spanish',
  pt: 'Portuguese',
  it: 'Italian',
  hi: 'Hindi',
};

export const CARTESIA_OUTPUT_CONTAINERS: Record<
  CartesiaOutputContainer,
  string
> = {
  wav: 'WAV (PCM signed 16-bit)',
  mp3: 'MP3',
};

export const ELEVENLABS_OUTPUT_FORMATS: Record<string, string> = {
  mp3_44100_128: 'MP3 44.1kHz 128kbps',
  mp3_22050_32: 'MP3 22.05kHz 32kbps',
  mp3_44100_192: 'MP3 44.1kHz 192kbps',
  pcm_16000: 'PCM 16kHz',
  pcm_22050: 'PCM 22.05kHz',
  pcm_24000: 'PCM 24kHz',
  pcm_44100: 'PCM 44.1kHz',
  ulaw_8000: 'u-law 8kHz',
};

export const INWORLD_MODELS: Record<string, string> = {
  'inworld-tts-2': 'TTS-2 — highest quality for expressive speech',
  'inworld-tts-2-flash': 'TTS-2 Flash — lower latency and cost',
};

export const INWORLD_AUDIO_ENCODINGS: Record<InworldAudioEncoding, string> = {
  MP3: 'MP3',
  OGG_OPUS: 'OGG Opus',
  FLAC: 'FLAC',
  LINEAR16: 'Linear 16-bit PCM',
  WAV: 'WAV',
  PCM: 'PCM',
  ALAW: 'A-law',
  MULAW: 'Mu-law',
};

export const INWORLD_DELIVERY_MODES: Record<InworldDeliveryMode, string> = {
  STABLE: 'Stable',
  BALANCED: 'Balanced',
  CREATIVE: 'Creative',
};

export const GRADIUM_VOICES: Record<string, string> = {
  YTpq7expH9539ERJ: 'Emma - English (US, feminine)',
  LFZvm12tW_z0xfGo: 'Kent - English (US, masculine)',
  jtEKaLYNn6iif5PR: 'Sydney - English (US, feminine)',
  KWJiFWu2O9nMPYcR: 'John - English (US, masculine)',
  ubuXFxVQwVYnZQhy: 'Eva - English (GB, feminine)',
  m86j6D7UZpGzHsNu: 'Jack - English (GB, masculine)',
  b35yykvVppLXyw_l: 'Elise - French (FR, feminine)',
  axlOaUiFyOZhy4nv: 'Leo - French (FR, masculine)',
  '-uP9MuGtBqAvEyxI': 'Mia - German (DE, feminine)',
  '0y1VZjPabOBU3rWy': 'Maximilian - German (DE, masculine)',
  B36pbz5_UoWn4BDl: 'Valentina - Spanish (MX, feminine)',
  xu7iJ_fn2ElcWp2s: 'Sergio - Spanish (ES, masculine)',
  pYcGZz9VOo4n2ynh: 'Alice - Portuguese (BR, feminine)',
  'M-FvVo9c-jGR4PgP': 'Davi - Portuguese (BR, masculine)',
};

export const GRADIUM_VOICE_OPTIONS = Object.entries(GRADIUM_VOICES).map(
  ([id, label]) => ({
    id,
    label,
  }),
);

export const GRADIUM_MODELS: Record<GradiumModel, string> = {
  default: 'default — Production (default)',
  'gradium-tts-beta':
    'gradium-tts-beta — currently default alias, tracks future betas (opt-in)',
};

export const ANIWAFFLE_MODELS: Record<AniwaffleModel, string> = {
  'waffle:0.1-preview': 'Waffle Mono 0.1 Preview (default)',
  'waffle:0.1-flash-preview': 'Waffle Mono 0.1 Flash Preview',
  'waffle:0.1-stereo-preview': 'Waffle Stereo 0.1 Preview',
};

/** Built-in Aniwaffle voices, available in every workspace. */
export const ANIWAFFLE_VOICE_OPTIONS: SpeakerOption[] = [
  { id: 'builtin_voice_051', label: '茉希 (Maki)' },
  { id: 'builtin_voice_062', label: '凪 (Nagi)' },
  { id: 'builtin_voice_065', label: '雪乃 (Yukino)' },
  { id: 'builtin_voice_066', label: '麗華 (Reika)' },
  { id: 'builtin_voice_048', label: '律香 (Ritsuka)' },
  { id: 'builtin_voice_040', label: '直人 (Naoto)' },
  { id: 'builtin_voice_041', label: '悠真 (Yuma)' },
  { id: 'builtin_voice_046', label: '樹 (Itsuki)' },
  { id: 'builtin_voice_052', label: '航生 (Kosei)' },
  { id: 'builtin_voice_054', label: '岳 (Gaku)' },
  { id: 'builtin_voice_056', label: '大悟 (Daigo)' },
  { id: 'builtin_voice_058', label: '怜司 (Reiji)' },
  { id: 'builtin_voice_059', label: '宗介 (Sosuke)' },
  { id: 'builtin_voice_061', label: '健太 (Kenta)' },
  { id: 'builtin_voice_039', label: 'Ellis (English)' },
  { id: 'builtin_voice_053', label: 'Poppy (English)' },
  { id: 'builtin_voice_057', label: 'Julian (English)' },
  { id: 'builtin_voice_063', label: 'Indie (English)' },
];

export const GRADIUM_OUTPUT_FORMATS: Record<GradiumOutputFormat, string> = {
  wav: 'WAV',
  pcm: 'PCM 48kHz',
  opus: 'Opus / Ogg',
  ulaw_8000: 'u-law 8kHz',
  mulaw_8000: 'mu-law 8kHz',
  alaw_8000: 'A-law 8kHz',
  pcm_8000: 'PCM 8kHz',
  pcm_16000: 'PCM 16kHz',
  pcm_22050: 'PCM 22.05kHz',
  pcm_24000: 'PCM 24kHz',
  pcm_44100: 'PCM 44.1kHz',
  pcm_48000: 'PCM 48kHz',
};

export const INWORLD_VOICE_LANGUAGE_OPTIONS = {
  all: 'All languages (Japanese first)',
  'ja-JP': 'Japanese (ja-JP)',
  en: 'English (en)',
  'es-ES': 'Spanish (es-ES)',
  'fr-FR': 'French (fr-FR)',
  'de-DE': 'German (de-DE)',
  'ko-KR': 'Korean (ko-KR)',
  'zh-CN': 'Chinese (zh-CN)',
  'pt-BR': 'Portuguese (pt-BR)',
  'it-IT': 'Italian (it-IT)',
} as const;

export const WEB_SPEECH_VOICE_LANGUAGE_OPTIONS = {
  all: 'All languages',
  ja: 'Japanese',
  en: 'English',
  zh: 'Chinese',
  ko: 'Korean',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese',
  it: 'Italian',
} as const;

export const VOICEPEAK_WEIGHT_KEYS = [
  'happy',
  'fun',
  'angry',
  'sad',
  'surprised',
] as const;

export const GEMINI_TTS_VOICES: Record<string, string> = {
  Zephyr: 'Zephyr — Bright',
  Puck: 'Puck — Upbeat',
  Charon: 'Charon — Informative',
  Kore: 'Kore — Firm',
  Fenrir: 'Fenrir — Excitable',
  Leda: 'Leda — Youthful',
  Orus: 'Orus — Firm',
  Aoede: 'Aoede — Breezy',
  Callirrhoe: 'Callirrhoe — Easy-going',
  Autonoe: 'Autonoe — Bright',
  Enceladus: 'Enceladus — Breathy',
  Iapetus: 'Iapetus — Clear',
  Umbriel: 'Umbriel — Easy-going',
  Algieba: 'Algieba — Smooth',
  Despina: 'Despina — Smooth',
  Erinome: 'Erinome — Clear',
  Algenib: 'Algenib — Gravelly',
  Rasalgethi: 'Rasalgethi — Informative',
  Laomedeia: 'Laomedeia — Upbeat',
  Achernar: 'Achernar — Soft',
  Alnilam: 'Alnilam — Firm',
  Schedar: 'Schedar — Even',
  Gacrux: 'Gacrux — Mature',
  Pulcherrima: 'Pulcherrima — Forward',
  Achird: 'Achird — Friendly',
  Zubenelgenubi: 'Zubenelgenubi — Casual',
  Vindemiatrix: 'Vindemiatrix — Gentle',
  Sadachbia: 'Sadachbia — Lively',
  Sadaltager: 'Sadaltager — Knowledgeable',
  Sulafat: 'Sulafat — Warm',
};

export interface SpeakerOption {
  id: string;
  label: string;
  language?: string;
}

export interface SliderConfig {
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  suffix?: string;
}

export const SLIDER_CONFIG: Record<string, SliderConfig> = {
  deepgramSpeed: {
    min: 0.5,
    max: 1.5,
    step: 0.05,
    defaultValue: 1,
  },
  openaiSpeed: {
    min: 0.25,
    max: 1.75,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  voicepeakEmotionWeight: { min: 0, max: 100, step: 1, defaultValue: 0 },
  voicepeakSpeed: { min: 50, max: 150, step: 1, defaultValue: 100 },
  voicepeakPitch: { min: -300, max: 300, step: 1, defaultValue: 0 },
  voicevoxSpeedScale: {
    min: 0.5,
    max: 1.5,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  voicevoxPitchScale: { min: -0.3, max: 0.3, step: 0.01, defaultValue: 0 },
  voicevoxIntonationScale: { min: 0.5, max: 1.5, step: 0.05, defaultValue: 1 },
  voicevoxVolumeScale: { min: 0.5, max: 1.5, step: 0.05, defaultValue: 1 },
  voicevoxPrePhonemeLength: {
    min: 0,
    max: 0.2,
    step: 0.005,
    defaultValue: 0.1,
    suffix: 's',
  },
  voicevoxPostPhonemeLength: {
    min: 0,
    max: 0.2,
    step: 0.005,
    defaultValue: 0.1,
    suffix: 's',
  },
  voicevoxPauseLength: {
    min: 0,
    max: 0.6,
    step: 0.05,
    defaultValue: 0.3,
    suffix: 's',
  },
  voicevoxPauseLengthScale: { min: 0.5, max: 1.5, step: 0.05, defaultValue: 1 },
  minimaxSpeed: {
    min: 0.1,
    max: 1.9,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  minimaxVolume: {
    min: 0.1,
    max: 1.9,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  minimaxPitch: { min: -12, max: 12, step: 1, defaultValue: 0 },
  unrealSpeechSpeed: {
    min: -1,
    max: 1,
    step: 0.05,
    defaultValue: 0,
  },
  unrealSpeechPitch: {
    min: 0.5,
    max: 1.5,
    step: 0.05,
    defaultValue: 1,
  },
  unrealSpeechTemperature: {
    min: 0.1,
    max: 0.8,
    step: 0.05,
    defaultValue: 0.25,
  },
  elevenLabsStability: { min: 0, max: 1, step: 0.05, defaultValue: 0.5 },
  elevenLabsSimilarityBoost: {
    min: 0,
    max: 1,
    step: 0.05,
    defaultValue: 0.75,
  },
  elevenLabsStyle: { min: 0, max: 1, step: 0.05, defaultValue: 0 },
  elevenLabsSpeed: {
    min: 0.7,
    max: 1.2,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  inworldSpeakingRate: {
    min: 0.5,
    max: 1.5,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  inworldTemperature: {
    min: 0.1,
    max: 2,
    step: 0.05,
    defaultValue: 1,
  },
  gradiumTemperature: { min: 0, max: 1.4, step: 0.05, defaultValue: 0.7 },
  gradiumVoiceSimilarity: { min: 1, max: 4, step: 0.05, defaultValue: 2 },
  gradiumPaddingBonus: {
    min: -4,
    max: 4,
    step: 0.05,
    defaultValue: 0,
  },
  aivisSpeedScale: {
    min: 0.5,
    max: 1.5,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  aivisPitchScale: { min: -0.3, max: 0.3, step: 0.01, defaultValue: 0 },
  aivisIntonationScale: { min: 0.5, max: 1.5, step: 0.05, defaultValue: 1 },
  aivisTempoDynamicsScale: { min: 0.5, max: 1.5, step: 0.05, defaultValue: 1 },
  aivisVolumeScale: { min: 0.5, max: 1.5, step: 0.05, defaultValue: 1 },
  aivisPrePhonemeLength: {
    min: 0,
    max: 0.2,
    step: 0.005,
    defaultValue: 0.1,
    suffix: 's',
  },
  aivisPostPhonemeLength: {
    min: 0,
    max: 0.2,
    step: 0.005,
    defaultValue: 0.1,
    suffix: 's',
  },
  aivisPauseLength: {
    min: 0,
    max: 0.6,
    step: 0.05,
    defaultValue: 0.3,
    suffix: 's',
  },
  aivisPauseLengthScale: { min: 0.5, max: 1.5, step: 0.05, defaultValue: 1 },
  aivisCloudSpeakingRate: {
    min: 0.5,
    max: 1.5,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  aivisCloudEmotionalIntensity: { min: 0, max: 2, step: 0.05, defaultValue: 1 },
  aivisCloudTempoDynamics: { min: 0, max: 2, step: 0.05, defaultValue: 1 },
  aivisCloudPitch: { min: -1, max: 1, step: 0.05, defaultValue: 0 },
  aivisCloudVolume: { min: 0, max: 2, step: 0.05, defaultValue: 1 },
  aivisCloudLeadingSilence: {
    min: 0,
    max: 0.6,
    step: 0.05,
    defaultValue: 0.3,
    suffix: 's',
  },
  aivisCloudTrailingSilence: {
    min: 0,
    max: 0.6,
    step: 0.05,
    defaultValue: 0.3,
    suffix: 's',
  },
  aivisCloudLineBreakSilence: {
    min: 0,
    max: 0.6,
    step: 0.05,
    defaultValue: 0.3,
    suffix: 's',
  },
  piperPlusSpeed: {
    min: 0.5,
    max: 2.0,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  tsubuTtsSpeed: {
    min: 0.6,
    max: 1.6,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  tsubuTtsPitch: { min: -6, max: 6, step: 0.5, defaultValue: 0 },
  komeTtsSpeed: { min: 0.25, max: 4, step: 0.05, defaultValue: 1, suffix: 'x' },
  mameTtsSpeed: { min: 0.25, max: 4, step: 0.05, defaultValue: 1, suffix: 'x' },
  mameTtsPitch: { min: -12, max: 12, step: 0.5, defaultValue: 0 },
  mameTtsIntonation: {
    min: 0,
    max: 3,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  chibiTtsSpeed: {
    min: 0.5,
    max: 2.0,
    step: 0.05,
    defaultValue: 1,
    suffix: 'x',
  },
  piperPlusNoiseScale: {
    min: 0,
    max: 2.0,
    step: 0.05,
    defaultValue: 1,
  },
};

export type DefaultBooleanOption = 'default' | 'true' | 'false';
export type InworldDeliveryModeOption = 'default' | InworldDeliveryMode;
export type InworldVoiceLanguageOption =
  keyof typeof INWORLD_VOICE_LANGUAGE_OPTIONS;
export type WebSpeechVoiceLanguageOption =
  keyof typeof WEB_SPEECH_VOICE_LANGUAGE_OPTIONS;
export type ElevenLabsApplyTextNormalizationOption =
  | 'default'
  | ElevenLabsApplyTextNormalization;
export type OutputStereoOption = 'default' | 'mono' | 'stereo';
export type LocalOutputSamplingRateOption =
  | 'default'
  | '8000'
  | '11025'
  | '16000'
  | '22050'
  | '24000'
  | '44100'
  | '48000';
export type AivisCloudBooleanOption = DefaultBooleanOption;
export type AivisCloudOutputFormatOption =
  | 'default'
  | 'wav'
  | 'flac'
  | 'mp3'
  | 'aac'
  | 'opus';
export type AivisCloudOutputSamplingRateOption =
  | 'default'
  | '8000'
  | '11025'
  | '12000'
  | '16000'
  | '22050'
  | '24000'
  | '44100'
  | '48000';
export type AivisCloudOutputChannelOption = 'default' | 'mono' | 'stereo';
export type VoicepeakEmotionMode = 'single' | 'weighted';
export type VoicePeakEmotionOption =
  | 'neutral'
  | 'happy'
  | 'fun'
  | 'angry'
  | 'sad'
  | 'surprised';
