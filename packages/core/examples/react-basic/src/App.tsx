import {
  OPENAI_TTS_MODELS,
  getOpenAiSpeakers,
  getTtsModelLabel,
} from './lib/ttsModels';
import React, {
  ChangeEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AITuberOnAirCore,
  OPENROUTER_DEPRECATED_MODELS,
  AITuberOnAirCoreEvent,
  AITuberOnAirCoreOptions,
  type Message as ChatMessage,
  type VisionBlock,
  type VoiceServiceOptions,
  ChatServiceFactory,
  GPT5_PRESETS,
  GPT5PresetKey,
  CHAT_RESPONSE_LENGTH,
  ChatResponseLength,
  MODEL_GEMINI_NANO,
  MODEL_CLAUDE_5_6_OPUS,
  MODEL_CLAUDE_5_6_SONNET,
  MODEL_CLAUDE_5_5_OPUS,
  MODEL_CLAUDE_5_5_HAIKU,
  type VisionSupportLevel,
  type ElevenLabsApplyTextNormalization,
  type VoiceEngineVoice,
  allowsReasoningMax,
  allowsReasoningLow,
  allowsReasoningMinimal,
  allowsReasoningNone,
  allowsReasoningXHigh,
  getClaudeSupportedReasoningEfforts,
  getDefaultClaudeReasoningEffort,
  getDefaultDeepSeekReasoningEffort,
  getDefaultGeminiReasoningEffort,
  getDefaultKimiReasoningEffort,
  getDefaultOpenRouterReasoningEffort,
  getDefaultReasoningEffortForOpenAIModel,
  getDefaultXaiReasoningEffort,
  getDefaultZaiReasoningEffort,
  getDeepSeekSupportedReasoningEfforts,
  getGeminiSupportedReasoningEfforts,
  getKimiSupportedReasoningEfforts,
  getMistralSupportedReasoningEfforts,
  MODEL_MISTRAL_ZAI_GLM_5_3_FLASH,
  normalizeMistralReasoningEffort,
  type MistralReasoningEffort,
  getOpenRouterSupportedReasoningEfforts,
  getXaiSupportedReasoningEfforts,
  getZaiSupportedReasoningEfforts,
  isZaiAlwaysThinkingModel,
  getVoiceEngineVoiceList,
  isClaudeReasoningEffortModel,
  isDeepSeekReasoningEffortModel,
  isOpenAIReasoningModel,
  isGeminiReasoningEffortModel,
  isKimiReasoningEffortModel,
  isResponsesOnlyGPT5Model,
  MODEL_GPT_6_1_SOL,
  MODEL_GPT_6_3_ASTRA,
  isGPT62Model,
  normalizeGPT62ReasoningEffort,
  MODEL_GPT_6_ASTRA,
  isXaiReasoningEffortModel,
  normalizeClaudeReasoningEffort,
  normalizeDeepSeekReasoningEffort,
  normalizeGeminiReasoningEffort,
  normalizeOpenRouterReasoningEffort,
  normalizeXaiReasoningEffort,
  normalizeZaiReasoningEffort,
  type OpenAICompatibleLocalPreset,
  resolveOpenAICompatibleEndpoint,
  resolveOpenAICompatibleSpeechEndpoint,
  type ClaudeReasoningEffort,
  type DeepSeekReasoningEffort,
  type GeminiReasoningEffort,
  type KimiReasoningEffort,
  type OpenRouterReasoningEffort,
  type XaiReasoningEffort,
  type ZaiReasoningEffort,
  type MinimaxModel,
  type MinimaxAudioFormat,
  type UnrealSpeechCodec,
  type InworldAudioEncoding,
  type InworldDeliveryMode,
  type GradiumModel,
  type OpenRouterTtsModel,
  type GradiumOutputFormat,
  type FishAudioModel,
  type FishAudioFormat,
  type FishAudioLatency,
  type CartesiaLanguage,
  type CartesiaOutputContainer,
  type EmotionTypeForVoicepeak,
  type VoicepeakEmotionWeights,
  type VoiceVoxQueryParameterOverrides,
  type AivisSpeechQueryParameterOverrides,
} from '@aituber-onair/core';
import { installOpenRouterRuntimeGuard } from './lib/openRouterRuntime';
import { AniwaffleSettings } from './components/AniwaffleSettings';
import { TtsEngineSettings } from './ttsEngines/TtsEngineSettings';
import { loadAniwaffleSettings, saveAniwaffleSettings } from './lib/aniwaffle';
import { fieldDefaults, findTtsEngine, ttsEngines } from './ttsEngines';
import { LocalLlmSetup } from './components/LocalLlmSetup';
import { LocalTtsSetup } from './components/LocalTtsSetup';

// Constants imports
import {
  openaiModels,
  DEFAULT_CHAT_PROVIDER,
  DEFAULT_MODEL,
  DEFAULT_SYSTEM_PROMPT,
} from './constants/openai';
import { geminiModels, geminiNanoModels } from './constants/gemini';
import { claudeModels } from './constants/claude';
import { zaiModels } from './constants/zai';
import { kimiModels } from './constants/kimi';
import { xaiModels } from './constants/xai';
import { deepseekModelLabels, deepseekModels } from './constants/deepseek';
import { mistralModels } from './constants/mistral';
import { sakanaModels } from './constants/sakana';
import { sarashinaModels } from './constants/sarashina';
import { plamoModels } from './constants/plamo';
import { openrouterModels } from './constants/openrouter';
import {
  OpenRouterModelPicker,
  useOpenRouterCatalog,
  getOpenRouterRequestBlockReason,
  catalogSupportsVision,
  catalogSupportsReasoning,
  catalogSupportedReasoningEfforts,
  catalogSupportsTools,
} from './openrouterCatalog';
import {
  type VoiceEngineType,
  VOICE_ENGINE_CONFIGS,
  DEFAULT_VOICE_ENGINE,
} from './constants/voiceEngines';
import { randomIntTool, randomIntHandler } from './constants/tools';
import { mcpServers } from './constants/mcp';

// Speaker constants
import { OPENAI_TTS_SPEAKERS } from './constants/speakers/openaiTts';
import { VOICEPEAK_SPEAKERS } from './constants/speakers/voicepeak';
import { AIVIS_CLOUD_MODELS } from './constants/speakers/aivisCloud';

// Default icons
import defaultUserIcon from './assets/icons/default-user.svg';
import defaultAvatarIcon from './assets/icons/default-avatar.svg';
import { AIVIS_SPEECH_API_ENDPOINT } from './constants/speakers/aivisSpeech';
import { VOICEVOX_API_ENDPOINT } from './constants/speakers/voicevox';

// Avatar image generation utilities
import {
  generateAvatarImage,
  createAvatarPrompt,
  revokeObjectUrl,
} from './utils/geminiImageGeneration';
import { useGeminiNanoStatus } from './hooks/useGeminiNanoStatus';
import {
  useDeepgramVoices,
  getDeepgramVoiceOptions,
} from './hooks/useDeepgramVoices';
import { usePiperPlusStatus } from './hooks/usePiperPlusStatus';

// when use MCP, uncomment the following line
// import { createMcpToolHandler } from './mcpClient';

// MiniMax model options with descriptions
const MINIMAX_MODELS: Partial<Record<MinimaxModel, string>> = {
  'speech-2.8-hd': 'Current high-fidelity model.',
  'speech-2.8-turbo': 'Current low-latency default model.',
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
};

type ReasoningEffortLevel =
  | 'none'
  | 'minimal'
  | 'low'
  | 'medium'
  | 'high'
  | 'xhigh'
  | 'max';
type ChatProvider = NonNullable<AITuberOnAirCoreOptions['chatProvider']>;

const normalizeReasoningEffortForClaudeModel = (
  targetModel: string | undefined,
  effort?: ReasoningEffortLevel,
): ClaudeReasoningEffort | undefined => {
  if (!targetModel) {
    return undefined;
  }

  const requestedEffort: ClaudeReasoningEffort | undefined =
    effort === 'low' ||
    effort === 'medium' ||
    effort === 'high' ||
    effort === 'xhigh' ||
    effort === 'max'
      ? effort
      : undefined;

  return normalizeClaudeReasoningEffort(targetModel, requestedEffort);
};

const normalizeReasoningEffortForKimiModel = (
  targetModel: string | undefined,
  effort?: ReasoningEffortLevel,
): KimiReasoningEffort | undefined => {
  if (!targetModel) {
    return undefined;
  }

  const supportedEfforts = getKimiSupportedReasoningEfforts(targetModel);
  const requestedEffort: KimiReasoningEffort | undefined =
    effort === 'low' || effort === 'high' || effort === 'max'
      ? effort
      : undefined;

  if (requestedEffort && supportedEfforts.includes(requestedEffort)) {
    return requestedEffort;
  }

  return getDefaultKimiReasoningEffort(targetModel) ?? supportedEfforts[0];
};

const normalizeReasoningEffortForDeepSeekModel = (
  targetModel: string | undefined,
  effort?: ReasoningEffortLevel,
): DeepSeekReasoningEffort | undefined => {
  if (!targetModel) {
    return undefined;
  }

  const requestedEffort: DeepSeekReasoningEffort | undefined =
    effort === 'none' ||
    effort === 'low' ||
    effort === 'high' ||
    effort === 'max'
      ? effort
      : undefined;

  return normalizeDeepSeekReasoningEffort(targetModel, requestedEffort);
};

const normalizeReasoningEffortForOpenRouterModel = (
  targetModel: string | undefined,
  effort?: ReasoningEffortLevel,
): OpenRouterReasoningEffort | undefined => {
  if (!targetModel) {
    return undefined;
  }

  return normalizeOpenRouterReasoningEffort(
    targetModel,
    effort as OpenRouterReasoningEffort | undefined,
  );
};

const normalizeReasoningEffortForZaiModel = (
  targetModel: string | undefined,
  effort?: ReasoningEffortLevel,
): ZaiReasoningEffort | undefined => {
  if (!targetModel) {
    return undefined;
  }

  return normalizeZaiReasoningEffort(
    targetModel,
    effort as ZaiReasoningEffort | undefined,
  );
};

// MiniMax Voice IDs with descriptions
const MINIMAX_VOICES: Record<string, string> = {
  Japanese_IntellectualSenior: 'Japanese - Intellectual Senior',
  Japanese_DecisivePrincess: 'Japanese - Decisive Princess',
  Japanese_LoyalKnight: 'Japanese - Loyal Knight',
  Japanese_DominantMan: 'Japanese - Dominant Man',
  Japanese_DependableWoman: 'Japanese - Dependable Woman',
  Japanese_GentleButler: 'Japanese - Gentle Butler',
  Japanese_KindLady: 'Japanese - Kind Lady',
  Japanese_CalmLady: 'Japanese - Calm Lady',
  Japanese_OptimisticYouth: 'Japanese - Optimistic Youth',
  Japanese_SportyStudent: 'Japanese - Sporty Student',
};

const XAI_TTS_SPEAKERS = ['ara', 'eve', 'leo', 'rex', 'sal'] as const;
const UNREAL_SPEECH_SPEAKERS = [
  'af_bella',
  'af_sarah',
  'am_adam',
  'am_michael',
] as const;
const ELEVENLABS_MODELS = [
  'eleven_v4',
  'eleven_v3',
  'eleven_flash_v2_5',
  'eleven_multilingual_v2',
] as const;
const ELEVENLABS_OUTPUT_FORMATS = [
  'mp3_44100_128',
  'mp3_22050_32',
  'pcm_16000',
  'ulaw_8000',
] as const;
const FISH_AUDIO_MODELS: FishAudioModel[] = [
  's2-pro',
  's2.1-pro-free',
  's2.1-pro',
  's1',
  'drama-3-preview',
  'drama-3',
  's3-pro',
];
const FISH_AUDIO_FORMATS: FishAudioFormat[] = ['mp3', 'wav', 'pcm', 'opus'];
const FISH_AUDIO_LATENCIES: FishAudioLatency[] = ['normal', 'balanced', 'low'];
const CARTESIA_LANGUAGES: CartesiaLanguage[] = [
  'ja',
  'en',
  'zh',
  'ko',
  'fr',
  'de',
  'es',
  'pt',
  'it',
  'hi',
];
const INWORLD_MODELS = ['inworld-tts-2', 'inworld-tts-2-flash'] as const;
const INWORLD_AUDIO_ENCODINGS = [
  'MP3',
  'OGG_OPUS',
  'FLAC',
  'LINEAR16',
  'WAV',
  'PCM',
  'ALAW',
  'MULAW',
] as const;
const INWORLD_DELIVERY_MODES = ['STABLE', 'BALANCED', 'CREATIVE'] as const;
const GRADIUM_VOICES: Record<string, string> = {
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
const GRADIUM_OUTPUT_FORMATS: GradiumOutputFormat[] = [
  'wav',
  'pcm',
  'opus',
  'ulaw_8000',
  'mulaw_8000',
  'alaw_8000',
  'pcm_8000',
  'pcm_16000',
  'pcm_22050',
  'pcm_24000',
  'pcm_44100',
  'pcm_48000',
];

interface ElevenLabsVoice {
  voice_id: string;
  name: string;
  category?: string;
}

interface ElevenLabsVoiceListResponse {
  voices?: ElevenLabsVoice[];
}

interface InworldVoice {
  voiceId: string;
  displayName?: string;
  langCode?: string;
  promptLanguages?: string[];
  gender?: string;
}

interface InworldVoiceListResponse {
  voices?: InworldVoice[];
  nextPageToken?: string;
}

const GEMINI_TTS_MODELS = [
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-pro-preview-tts',
] as const;
const GEMINI_TTS_SPEAKERS = [
  'Zephyr',
  'Puck',
  'Charon',
  'Kore',
  'Fenrir',
  'Leda',
  'Orus',
  'Aoede',
  'Callirrhoe',
  'Autonoe',
  'Enceladus',
  'Iapetus',
  'Umbriel',
  'Algieba',
  'Despina',
  'Erinome',
  'Algenib',
  'Rasalgethi',
  'Laomedeia',
  'Achernar',
  'Alnilam',
  'Schedar',
  'Gacrux',
  'Pulcherrima',
  'Achird',
  'Zubenelgenubi',
  'Vindemiatrix',
  'Sadachbia',
  'Sadaltager',
  'Sulafat',
] as const;
const PIPER_PLUS_BASE_PATH = `${import.meta.env.BASE_URL}piper/`;
const PIPER_PLUS_MODEL_CONFIG_FILE = 'tsukuyomi-config.json';
const PIPER_PLUS_MODEL_FILE = 'tsukuyomi-wavlm-300epoch.onnx';
const PIPER_PLUS_VOICE_FILE = 'mei_normal.htsvoice';

type BaseMessage = { id: string; role: 'user' | 'assistant' };
type TextMessage = BaseMessage & { kind: 'text'; content: string };
type ImageMessage = BaseMessage & { kind: 'image'; dataUrl: string };
type Message = TextMessage | ImageMessage;
type HistoryMessage = Omit<ChatMessage, 'content'> & {
  content: string | VisionBlock[];
};
type LocalSpeaker = {
  name: string;
  speaker_uuid?: string;
  styles?: Array<{ id: string | number; name: string }>;
};

type AivisCloudBooleanOption = 'default' | 'true' | 'false';
type AivisCloudOutputFormatOption =
  | 'default'
  | 'wav'
  | 'flac'
  | 'mp3'
  | 'aac'
  | 'opus';
type AivisCloudOutputSamplingRateOption =
  | 'default'
  | '8000'
  | '11025'
  | '12000'
  | '16000'
  | '22050'
  | '24000'
  | '44100'
  | '48000';
type AivisCloudOutputChannelOption = 'default' | 'mono' | 'stereo';
type VoicePeakEmotionMode = 'single' | 'weighted';
const VOICEPEAK_WEIGHTED_EMOTION_KEYS = [
  'happy',
  'fun',
  'angry',
  'sad',
  'surprised',
] as const;
type VoicePeakWeightedEmotionKey =
  (typeof VOICEPEAK_WEIGHTED_EMOTION_KEYS)[number];
type VoicePeakWeightedEmotionInputs = Record<
  VoicePeakWeightedEmotionKey,
  string
>;

function createInitialVoicePeakEmotionWeights(): VoicePeakWeightedEmotionInputs {
  return {
    happy: '',
    fun: '',
    angry: '',
    sad: '',
    surprised: '',
  };
}

// UI Messages
const DO_NOT_SET_API_KEY_MESSAGE = 'API Keyを入力してください。';
const CORE_SETTINGS_APPLIED_MESSAGE = 'AITuberOnAirCoreの設定を反映しました！';
const DO_NOT_SETTINGS_MESSAGE = 'まずは「設定」を行ってください。';
const CORE_NOT_INITIALIZED_MESSAGE = 'AITuberOnAirCoreが初期化されていません。';
const OPENAI_COMPATIBLE_DEFAULT_MODEL = 'local-model';
const OPENAI_COMPATIBLE_DEFAULT_ENDPOINT =
  'http://localhost:11434/v1/chat/completions';
const OPENAI_COMPATIBLE_TTS_DEFAULT_ENDPOINT =
  'http://localhost:8880/v1/audio/speech';
const OPENAI_COMPATIBLE_ENDPOINT_REQUIRED_MESSAGE =
  'OpenAI-CompatibleのEndpoint URLを入力してください。';
const REACT_BASIC_STORAGE_KEY = 'AITuberOnAirCore_example_react-basic';
const DEFAULT_OPENROUTER_MAX_CANDIDATES = 1;
const RESPONSE_LENGTH_LABELS: Record<ChatResponseLength, string> = {
  [CHAT_RESPONSE_LENGTH.VERY_SHORT]: 'Very Short',
  [CHAT_RESPONSE_LENGTH.SHORT]: 'Short',
  [CHAT_RESPONSE_LENGTH.MEDIUM]: 'Medium',
  [CHAT_RESPONSE_LENGTH.LONG]: 'Long',
  [CHAT_RESPONSE_LENGTH.VERY_LONG]: 'Very Long',
  [CHAT_RESPONSE_LENGTH.DEEP]: 'Deep',
};
const RESPONSE_LENGTH_BASE_TOKENS: Record<ChatResponseLength, number> = {
  [CHAT_RESPONSE_LENGTH.VERY_SHORT]: 40,
  [CHAT_RESPONSE_LENGTH.SHORT]: 100,
  [CHAT_RESPONSE_LENGTH.MEDIUM]: 200,
  [CHAT_RESPONSE_LENGTH.LONG]: 300,
  [CHAT_RESPONSE_LENGTH.VERY_LONG]: 1000,
  [CHAT_RESPONSE_LENGTH.DEEP]: 5000,
};
const GPT5_SAMPLE_PRESET: GPT5PresetKey = 'casual';
const GPT5_SAMPLE_RESPONSE_LENGTH = CHAT_RESPONSE_LENGTH.VERY_SHORT;

interface OpenRouterDynamicFreeModelsState {
  models: string[];
  fetchedAt: number;
  maxCandidates: number;
}

interface ReactBasicStorageShape {
  openRouterDynamicFreeModels?: Partial<OpenRouterDynamicFreeModelsState>;
}

function normalizeOpenRouterModelIds(modelIds: string[]): string[] {
  const normalized: string[] = [];
  const seen = new Set<string>();

  for (const modelId of modelIds) {
    const trimmed = modelId.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    normalized.push(trimmed);
  }

  return normalized;
}

function normalizeMaxCandidates(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_OPENROUTER_MAX_CANDIDATES;
  }
  return Math.max(1, Math.floor(value));
}

function normalizeOpenRouterDynamicState(
  input?: Partial<OpenRouterDynamicFreeModelsState>,
): OpenRouterDynamicFreeModelsState {
  return {
    models: normalizeOpenRouterModelIds(input?.models || []),
    fetchedAt:
      typeof input?.fetchedAt === 'number' && Number.isFinite(input.fetchedAt)
        ? input.fetchedAt
        : 0,
    maxCandidates: normalizeMaxCandidates(input?.maxCandidates),
  };
}

function loadOpenRouterDynamicState(): OpenRouterDynamicFreeModelsState {
  try {
    const raw = localStorage.getItem(REACT_BASIC_STORAGE_KEY);
    if (!raw) {
      return normalizeOpenRouterDynamicState();
    }
    const parsed = JSON.parse(raw) as ReactBasicStorageShape;
    return normalizeOpenRouterDynamicState(parsed.openRouterDynamicFreeModels);
  } catch {
    return normalizeOpenRouterDynamicState();
  }
}

const App: React.FC = () => {
  const idCounter = useRef(0);
  const nextId = () => (++idCounter.current).toString();

  const [showSettings, setShowSettings] = useState(false);

  // initialized flag (true if configured)
  const [isConfigured, setIsConfigured] = useState(false);

  // Settings modal tab state
  const [activeTab, setActiveTab] = useState<'llm' | 'voice' | 'avatar'>('llm');

  // configuration form states
  const [apiKey, setApiKey] = useState<string>('');
  const [systemPrompt, setSystemPrompt] = useState<string>(
    DEFAULT_SYSTEM_PROMPT,
  );
  const [chatProvider, setChatProvider] = useState<ChatProvider>(
    DEFAULT_CHAT_PROVIDER as ChatProvider,
  );
  const [model, setModel] = useState<string>(DEFAULT_MODEL);
  const [kimiBaseUrl, setKimiBaseUrl] = useState<string>('');
  const [openRouterBaseUrl, setOpenRouterBaseUrl] = useState<string>('');
  const [openRouterDynamicState] = useState<OpenRouterDynamicFreeModelsState>(
    loadOpenRouterDynamicState,
  );
  useOpenRouterCatalog(chatProvider === 'openrouter');
  const lastOpenRouterModel = useRef(openrouterModels[0]);
  const [openAICompatibleReasoningEffort, setOpenAICompatibleReasoningEffort] =
    useState<OpenAICompatibleLocalPreset['defaultReasoningEffort']>();
  const [openAICompatibleEndpoint, setOpenAICompatibleEndpoint] =
    useState<string>(OPENAI_COMPATIBLE_DEFAULT_ENDPOINT);

  // DeepWiki MCP enable flag
  const [enableDeepWikiMcp, setEnableDeepWikiMcp] = useState<boolean>(false);

  // GPT-5 and response settings
  const [responseLength, setResponseLength] = useState<ChatResponseLength>(
    CHAT_RESPONSE_LENGTH.MEDIUM,
  );
  const [gpt5Preset, setGpt5Preset] = useState<GPT5PresetKey | 'custom'>(
    GPT5_SAMPLE_PRESET,
  );
  const [verbosity, setVerbosity] = useState<'low' | 'medium' | 'high'>('low');
  const [reasoning_effort, setReasoningEffort] = useState<ReasoningEffortLevel>(
    getDefaultReasoningEffortForOpenAIModel(DEFAULT_MODEL),
  );
  const [gpt5EndpointPreference, setGpt5EndpointPreference] = useState<
    'chat' | 'responses'
  >('chat');

  const normalizeReasoningEffortForModel = (
    targetModel: string | undefined,
    effort?: ReasoningEffortLevel,
  ): ReasoningEffortLevel => {
    if (!targetModel || !isOpenAIReasoningModel(targetModel)) {
      if (!effort || effort === 'none') {
        return 'medium';
      }
      return effort;
    }

    if (isGPT62Model(targetModel)) {
      return normalizeGPT62ReasoningEffort(effort);
    }
    if (!effort) {
      return getDefaultReasoningEffortForOpenAIModel(targetModel);
    }

    // Round unsupported values to the nearest supported level, matching the
    // normalization performed by the chat package.
    if (
      (effort === 'none' && !allowsReasoningNone(targetModel)) ||
      (effort === 'minimal' && !allowsReasoningMinimal(targetModel))
    ) {
      if (effort === 'minimal' && allowsReasoningNone(targetModel)) {
        return 'none';
      }
      if (effort === 'none' && allowsReasoningMinimal(targetModel)) {
        return 'minimal';
      }
      return allowsReasoningLow(targetModel) ? 'low' : 'medium';
    }
    if (effort === 'low' && !allowsReasoningLow(targetModel)) {
      return 'medium';
    }
    if (effort === 'xhigh' && !allowsReasoningXHigh(targetModel)) {
      return 'high';
    }
    if (effort === 'max' && !allowsReasoningMax(targetModel)) {
      return allowsReasoningXHigh(targetModel) ? 'xhigh' : 'high';
    }
    return effort;
  };

  const normalizeReasoningEffortForXaiModel = (
    targetModel: string | undefined,
    effort?: ReasoningEffortLevel,
  ): XaiReasoningEffort => {
    const defaultEffort = targetModel
      ? getDefaultXaiReasoningEffort(targetModel)
      : undefined;
    if (!effort) {
      return defaultEffort ?? 'none';
    }
    if (effort === 'minimal') {
      return 'low';
    }
    const supportedEffort =
      effort === 'xhigh' || effort === 'max' ? 'high' : effort;
    return (
      normalizeXaiReasoningEffort(targetModel || '', supportedEffort) ??
      defaultEffort ??
      'none'
    );
  };

  // chat messages state
  const [messages, setMessages] = useState<Message[]>([]);
  // reference to the latest messages
  const messagesRef = useRef<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [partialTextBuffer, setPartialTextBuffer] = useState('');

  // image attachment state
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const visionSupportLevel: VisionSupportLevel = model
    ? ChatServiceFactory.getVisionSupportLevelForModel(chatProvider, model)
    : 'unsupported';
  const knownOpenRouterModel =
    ChatServiceFactory.getSupportedModels('openrouter').includes(model);
  const supportsVision =
    visionSupportLevel !== 'unsupported' &&
    (chatProvider !== 'openrouter' ||
      catalogSupportsVision(model, knownOpenRouterModel));

  const isMcpSupportedProvider =
    chatProvider === 'openai' ||
    chatProvider === 'gemini' ||
    chatProvider === 'claude';
  const geminiNano = useGeminiNanoStatus(chatProvider === 'gemini-nano');
  const piperPlus = usePiperPlusStatus();
  const requiresApiKey =
    chatProvider !== 'openai-compatible' && chatProvider !== 'gemini-nano';
  // Voice settings state
  const [selectedVoiceEngine, setSelectedVoiceEngine] =
    useState<VoiceEngineType>(DEFAULT_VOICE_ENGINE);
  const registeredEngine = findTtsEngine(selectedVoiceEngine);
  const showVoiceEngineDetails =
    selectedVoiceEngine !== 'none' &&
    selectedVoiceEngine !== 'aniwaffle' &&
    !registeredEngine;
  const [voiceApiKeys, setVoiceApiKeys] = useState<Record<string, string>>({});
  const [minimaxGroupId, setMinimaxGroupId] = useState<string>('');
  const [minimaxModel, setMinimaxModel] =
    useState<MinimaxModel>('speech-2.8-turbo');
  const [minimaxLanguageBoost, setMinimaxLanguageBoost] =
    useState<string>('Japanese');
  const [minimaxSpeed, setMinimaxSpeed] = useState<string>('');
  const [minimaxVolume, setMinimaxVolume] = useState<string>('');
  const [minimaxPitch, setMinimaxPitch] = useState<string>('');
  const [minimaxSampleRate, setMinimaxSampleRate] = useState<string>('32000');
  const [minimaxBitrate, setMinimaxBitrate] = useState<string>('128000');
  const [minimaxAudioFormat, setMinimaxAudioFormat] =
    useState<MinimaxAudioFormat>('mp3');
  const [minimaxAudioChannel, setMinimaxAudioChannel] = useState<'1' | '2'>(
    '1',
  );
  const [xaiLanguage, setXaiLanguage] = useState<string>('auto');
  const [xaiCodec, setXaiCodec] = useState<string>('mp3');
  const [xaiSampleRate, setXaiSampleRate] = useState<string>('24000');
  const [xaiBitRate, setXaiBitRate] = useState<string>('128000');
  const [unrealSpeechBitrate, setUnrealSpeechBitrate] =
    useState<string>('192k');
  const [unrealSpeechSpeed, setUnrealSpeechSpeed] = useState<string>('');
  const [unrealSpeechPitch, setUnrealSpeechPitch] = useState<string>('');
  const [unrealSpeechCodec, setUnrealSpeechCodec] =
    useState<UnrealSpeechCodec>('libmp3lame');
  const [unrealSpeechTemperature, setUnrealSpeechTemperature] =
    useState<string>('');
  const [elevenLabsModel, setElevenLabsModel] = useState<string>(
    String(
      VOICE_ENGINE_CONFIGS.elevenLabs.defaultParams?.model ||
        ELEVENLABS_MODELS[0],
    ),
  );
  const [elevenLabsOutputFormat, setElevenLabsOutputFormat] = useState<string>(
    String(
      VOICE_ENGINE_CONFIGS.elevenLabs.defaultParams?.outputFormat ||
        ELEVENLABS_OUTPUT_FORMATS[0],
    ),
  );
  const [elevenLabsLanguageCode, setElevenLabsLanguageCode] =
    useState<string>('');
  const [elevenLabsStability, setElevenLabsStability] = useState<string>('');
  const [elevenLabsSimilarityBoost, setElevenLabsSimilarityBoost] =
    useState<string>('');
  const [elevenLabsStyle, setElevenLabsStyle] = useState<string>('');
  const [elevenLabsUseSpeakerBoost, setElevenLabsUseSpeakerBoost] = useState<
    'default' | 'true' | 'false'
  >('default');
  const [elevenLabsSpeed, setElevenLabsSpeed] = useState<string>('');
  const [elevenLabsSeed, setElevenLabsSeed] = useState<string>('');
  const [
    elevenLabsApplyTextNormalization,
    setElevenLabsApplyTextNormalization,
  ] = useState<'default' | ElevenLabsApplyTextNormalization>('default');
  const [fishAudioModel, setFishAudioModel] =
    useState<FishAudioModel>('s2-pro');
  const [fishAudioFormat, setFishAudioFormat] =
    useState<FishAudioFormat>('mp3');
  const [fishAudioSampleRate, setFishAudioSampleRate] =
    useState<string>('44100');
  const [fishAudioMp3Bitrate, setFishAudioMp3Bitrate] = useState<string>('128');
  const [fishAudioLatency, setFishAudioLatency] =
    useState<FishAudioLatency>('normal');
  const [fishAudioSpeed, setFishAudioSpeed] = useState<string>('');
  const [cartesiaModel, setCartesiaModel] = useState<string>('sonic-3.6');
  const [cartesiaLanguage, setCartesiaLanguage] =
    useState<CartesiaLanguage>('ja');
  const [cartesiaOutputContainer, setCartesiaOutputContainer] =
    useState<CartesiaOutputContainer>('wav');
  const [cartesiaSampleRate, setCartesiaSampleRate] = useState<string>('44100');
  const [cartesiaMp3Bitrate, setCartesiaMp3Bitrate] =
    useState<string>('128000');
  const [inworldModel, setInworldModel] = useState<string>(
    String(
      VOICE_ENGINE_CONFIGS.inworld.defaultParams?.model || INWORLD_MODELS[0],
    ),
  );
  const [inworldAudioEncoding, setInworldAudioEncoding] =
    useState<InworldAudioEncoding>(
      (VOICE_ENGINE_CONFIGS.inworld.defaultParams
        ?.audioEncoding as InworldAudioEncoding) || 'MP3',
    );
  const [inworldSampleRateHertz, setInworldSampleRateHertz] = useState<string>(
    String(
      VOICE_ENGINE_CONFIGS.inworld.defaultParams?.sampleRateHertz || 48000,
    ),
  );
  const [inworldBitRate, setInworldBitRate] = useState<string>('');
  const [inworldSpeakingRate, setInworldSpeakingRate] = useState<string>('');
  const [inworldLanguage, setInworldLanguage] = useState<string>(
    String(VOICE_ENGINE_CONFIGS.inworld.defaultParams?.language || 'ja-JP'),
  );
  const [inworldDeliveryMode, setInworldDeliveryMode] = useState<
    'default' | InworldDeliveryMode
  >('default');
  const [inworldTemperature, setInworldTemperature] = useState<string>('');
  const [deepgramSpeed, setDeepgramSpeed] = useState('');
  const deepgram = useDeepgramVoices(
    selectedVoiceEngine === 'deepgram',
    '/api/deepgram/v2/models',
  );
  const [aniwaffleSettings, setAniwaffleSettings] = useState(
    loadAniwaffleSettings,
  );
  const [gradiumModel, setGradiumModel] = useState<GradiumModel>('default');
  const [gradiumOutputFormat, setGradiumOutputFormat] =
    useState<GradiumOutputFormat>('wav');
  const [gradiumTemperature, setGradiumTemperature] = useState<string>('');
  const [gradiumVoiceSimilarity, setGradiumVoiceSimilarity] =
    useState<string>('');
  const [gradiumPaddingBonus, setGradiumPaddingBonus] = useState<string>('');
  const [gradiumRewriteRules, setGradiumRewriteRules] = useState<string>('');
  const [voicevoxSpeedScale, setVoicevoxSpeedScale] = useState<string>('');
  const [voicevoxPitchScale, setVoicevoxPitchScale] = useState<string>('');
  const [voicevoxIntonationScale, setVoicevoxIntonationScale] =
    useState<string>('');
  const [voicevoxVolumeScale, setVoicevoxVolumeScale] = useState<string>('');
  const [voicevoxPrePhonemeLength, setVoicevoxPrePhonemeLength] =
    useState<string>('');
  const [voicevoxPostPhonemeLength, setVoicevoxPostPhonemeLength] =
    useState<string>('');
  const [voicevoxPauseLength, setVoicevoxPauseLength] = useState<string>('');
  const [voicevoxPauseLengthScale, setVoicevoxPauseLengthScale] =
    useState<string>('');
  const [voicevoxOutputSamplingRate, setVoicevoxOutputSamplingRate] =
    useState<string>('default');
  const [voicevoxOutputStereo, setVoicevoxOutputStereo] = useState<
    'default' | 'mono' | 'stereo'
  >('default');
  const [voicevoxEnableKatakanaEnglish, setVoicevoxEnableKatakanaEnglish] =
    useState<'default' | 'true' | 'false'>('default');
  const [
    voicevoxEnableInterrogativeUpspeak,
    setVoicevoxEnableInterrogativeUpspeak,
  ] = useState<'default' | 'true' | 'false'>('default');
  const [voicevoxCoreVersion, setVoicevoxCoreVersion] = useState<string>('');
  const [voicepeakEmotionMode, setVoicepeakEmotionMode] =
    useState<VoicePeakEmotionMode>('single');
  const [voicepeakEmotion, setVoicepeakEmotion] =
    useState<EmotionTypeForVoicepeak>('neutral');
  const [voicepeakEmotionWeights, setVoicepeakEmotionWeights] =
    useState<VoicePeakWeightedEmotionInputs>(
      createInitialVoicePeakEmotionWeights,
    );
  const [voicepeakSpeed, setVoicepeakSpeed] = useState<string>('');
  const [voicepeakPitch, setVoicepeakPitch] = useState<string>('');
  const [openaiTtsModel, setOpenaiTtsModel] = useState('tts-1');
  const [openaiSpeed, setOpenaiSpeed] = useState<string>('');
  const [openaiCompatibleApiUrl, setOpenaiCompatibleApiUrl] = useState<string>(
    OPENAI_COMPATIBLE_TTS_DEFAULT_ENDPOINT,
  );
  const [openaiCompatibleModel, setOpenaiCompatibleModel] = useState<string>(
    OPENAI_COMPATIBLE_DEFAULT_MODEL,
  );
  const [openaiCompatibleSpeed, setOpenaiCompatibleSpeed] =
    useState<string>('');
  const [openaiCompatibleInstructions, setOpenaiCompatibleInstructions] =
    useState<string>('');
  const [geminiTtsModel, setGeminiTtsModel] = useState<string>(
    String(
      VOICE_ENGINE_CONFIGS.geminiTts.defaultParams?.model ||
        GEMINI_TTS_MODELS[0],
    ),
  );
  const [geminiTtsLanguageCode, setGeminiTtsLanguageCode] = useState<string>(
    String(
      VOICE_ENGINE_CONFIGS.geminiTts.defaultParams?.languageCode || 'ja-JP',
    ),
  );
  const [geminiTtsPrompt, setGeminiTtsPrompt] = useState<string>('');
  const [aivisCloudModelUuid, setAivisCloudModelUuid] = useState<string>('');
  const [aivisCloudSpeakerUuid, setAivisCloudSpeakerUuid] =
    useState<string>('');
  const [aivisCloudStyleId, setAivisCloudStyleId] = useState<string>('');
  const [aivisCloudStyleName, setAivisCloudStyleName] = useState<string>('');
  const [aivisCloudUseSsml, setAivisCloudUseSsml] =
    useState<AivisCloudBooleanOption>('default');
  const [aivisCloudLanguage, setAivisCloudLanguage] = useState<string>('ja');
  const [aivisCloudSpeakingRate, setAivisCloudSpeakingRate] =
    useState<string>('');
  const [aivisCloudEmotionalIntensity, setAivisCloudEmotionalIntensity] =
    useState<string>('');
  const [aivisCloudTempoDynamics, setAivisCloudTempoDynamics] =
    useState<string>('');
  const [aivisCloudPitch, setAivisCloudPitch] = useState<string>('');
  const [aivisCloudVolume, setAivisCloudVolume] = useState<string>('');
  const [aivisCloudLeadingSilence, setAivisCloudLeadingSilence] =
    useState<string>('');
  const [aivisCloudTrailingSilence, setAivisCloudTrailingSilence] =
    useState<string>('');
  const [aivisCloudLineBreakSilence, setAivisCloudLineBreakSilence] =
    useState<string>('');
  const [aivisCloudOutputFormat, setAivisCloudOutputFormat] =
    useState<AivisCloudOutputFormatOption>('default');
  const [aivisCloudOutputBitrate, setAivisCloudOutputBitrate] =
    useState<string>('');
  const [aivisCloudOutputSamplingRate, setAivisCloudOutputSamplingRate] =
    useState<AivisCloudOutputSamplingRateOption>('default');
  const [aivisCloudOutputChannels, setAivisCloudOutputChannels] =
    useState<AivisCloudOutputChannelOption>('default');
  const [aivisCloudUserDictionaryUuid, setAivisCloudUserDictionaryUuid] =
    useState<string>('');
  const [aivisCloudEnableBillingLogs, setAivisCloudEnableBillingLogs] =
    useState<AivisCloudBooleanOption>('default');
  const [aivisSpeedScale, setAivisSpeedScale] = useState<string>('');
  const [aivisPitchScale, setAivisPitchScale] = useState<string>('');
  const [aivisIntonationScale, setAivisIntonationScale] = useState<string>('');
  const [aivisTempoDynamicsScale, setAivisTempoDynamicsScale] =
    useState<string>('');
  const [aivisVolumeScale, setAivisVolumeScale] = useState<string>('');
  const [aivisPrePhonemeLength, setAivisPrePhonemeLength] =
    useState<string>('');
  const [aivisPostPhonemeLength, setAivisPostPhonemeLength] =
    useState<string>('');
  const [aivisPauseLength, setAivisPauseLength] = useState<string>('');
  const [aivisPauseLengthScale, setAivisPauseLengthScale] =
    useState<string>('');
  const [aivisOutputSamplingRate, setAivisOutputSamplingRate] =
    useState<string>('default');
  const [aivisOutputStereo, setAivisOutputStereo] = useState<
    'default' | 'mono' | 'stereo'
  >('default');
  const [ttsFields, setTtsFields] = useState(fieldDefaults);
  const [piperPlusSpeed, setPiperPlusSpeed] = useState<string>('');
  const [piperPlusNoiseScale, setPiperPlusNoiseScale] = useState<string>('');
  const [webSpeechRate, setWebSpeechRate] = useState<string>('1');
  const [webSpeechPitch, setWebSpeechPitch] = useState<string>('1');
  const [webSpeechVolume, setWebSpeechVolume] = useState<string>('1');
  const [webSpeechLanguage, setWebSpeechLanguage] = useState<string>('ja-JP');
  const [selectedSpeakers, setSelectedSpeakers] = useState<
    Record<string, string | number>
  >({
    openai: 'alloy',
    geminiTts: 'Zephyr',
    openaiCompatible: '',
    voicevox: '',
    aivisSpeech: '',
    aivisCloud: 'a59cb814-0083-4369-8542-f51a29e72af7',
    voicepeak: 'f1',
    minimax: 'Japanese_IntellectualSenior',
    xai: 'eve',
    unrealSpeech: 'af_bella',
    elevenLabs: '',
    fishAudio: '',
    cartesia: '',
    inworld: '',
    deepgram: 'flux-haley-en',
    gradium: 'YTpq7expH9539ERJ',
    // Preview voices are model-specific and must be chosen explicitly.
    openRouter: '',
    ...Object.fromEntries(ttsEngines.map(({ id, voices }) => [id, voices[0]])),
    piperPlus: 'default',
    webSpeech: '',
  });
  const [availableSpeakers, setAvailableSpeakers] = useState<{
    voicevox?: LocalSpeaker[];
    aivisSpeech?: LocalSpeaker[];
    webSpeech?: VoiceEngineVoice[];
  }>({});
  const [elevenLabsVoices, setElevenLabsVoices] = useState<ElevenLabsVoice[]>(
    [],
  );
  const [isFetchingElevenLabsVoices, setIsFetchingElevenLabsVoices] =
    useState(false);
  const [elevenLabsVoiceFetchError, setElevenLabsVoiceFetchError] =
    useState('');
  const [inworldVoices, setInworldVoices] = useState<InworldVoice[]>([]);
  const [isFetchingInworldVoices, setIsFetchingInworldVoices] = useState(false);
  const [inworldVoiceFetchError, setInworldVoiceFetchError] = useState('');
  const [catalogVoices, setCatalogVoices] = useState<VoiceEngineVoice[]>([]);
  const [isFetchingCatalogVoices, setIsFetchingCatalogVoices] = useState(false);
  const [catalogVoiceFetchError, setCatalogVoiceFetchError] = useState('');
  const [openRouterTtsModel, setOpenRouterTtsModel] = useState<
    '' | OpenRouterTtsModel
  >('');
  const [openRouterVoices, setOpenRouterVoices] = useState<VoiceEngineVoice[]>(
    [],
  );
  const [isFetchingOpenRouterVoices, setIsFetchingOpenRouterVoices] =
    useState(false);
  const [openRouterVoiceFetchError, setOpenRouterVoiceFetchError] =
    useState('');
  // OpenRouter uses one account key for both chat and speech.
  const sharesOpenRouterLlmKey = chatProvider === 'openrouter';
  const openRouterTtsApiKey = sharesOpenRouterLlmKey
    ? apiKey
    : voiceApiKeys.openRouter || '';
  const catalogApiKey =
    selectedVoiceEngine === 'fishAudio' || selectedVoiceEngine === 'cartesia'
      ? voiceApiKeys[selectedVoiceEngine]
      : '';
  const catalogSelectedSpeaker =
    selectedVoiceEngine === 'fishAudio' || selectedVoiceEngine === 'cartesia'
      ? selectedSpeakers[selectedVoiceEngine]
      : '';

  // Voice playback state
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Avatar settings state
  const [avatarImageUrl, setAvatarImageUrl] =
    useState<string>(defaultAvatarIcon);
  const [enableAvatarGeneration, setEnableAvatarGeneration] =
    useState<boolean>(false);
  const [geminiImageApiKey, setGeminiImageApiKey] = useState<string>('');
  const [generatedAvatarImage, setGeneratedAvatarImage] = useState<
    string | null
  >(null);
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState<boolean>(false);

  // AITuberOnAirCore instance reference
  const aituberRef = useRef<AITuberOnAirCore | null>(null);
  const appliedChatRef = useRef<{
    provider: ChatProvider;
    model: string;
    tools: boolean;
    vision: boolean;
    reasoning: boolean;
  } | null>(null);

  /**
   * Fetch speakers for dynamic voice engines
   */
  const fetchSpeakers = useCallback(async (engine: VoiceEngineType) => {
    try {
      switch (engine) {
        case 'voicevox': {
          const response = await fetch(`${VOICEVOX_API_ENDPOINT}/speakers`);
          if (response.ok) {
            const speakers: LocalSpeaker[] = await response.json();
            setAvailableSpeakers((prev) => ({ ...prev, voicevox: speakers }));
            // Auto-select first speaker if none selected
            if (speakers.length > 0) {
              const firstSpeaker = speakers[0];
              const speakerId =
                firstSpeaker.styles?.[0]?.id ?? firstSpeaker.speaker_uuid;
              if (speakerId !== undefined) {
                setSelectedSpeakers((prev) =>
                  prev.voicevox ? prev : { ...prev, voicevox: speakerId },
                );
              }
            }
          }
          break;
        }
        case 'aivisSpeech': {
          const response = await fetch(`${AIVIS_SPEECH_API_ENDPOINT}/speakers`);
          if (response.ok) {
            const speakers: LocalSpeaker[] = await response.json();
            setAvailableSpeakers((prev) => ({
              ...prev,
              aivisSpeech: speakers,
            }));
            // Auto-select first speaker if none selected
            if (speakers.length > 0) {
              const firstStyle = speakers[0]?.styles?.[0];
              if (firstStyle) {
                setSelectedSpeakers((prev) =>
                  prev.aivisSpeech
                    ? prev
                    : { ...prev, aivisSpeech: firstStyle.id },
                );
              }
            }
          }
          break;
        }
        case 'webSpeech': {
          const voices = await getVoiceEngineVoiceList('webSpeech');
          setAvailableSpeakers((prev) => ({ ...prev, webSpeech: voices }));
          if (voices.length > 0) {
            setSelectedSpeakers((prev) =>
              prev.webSpeech ? prev : { ...prev, webSpeech: voices[0].id },
            );
          }
          break;
        }
      }
    } catch (error) {
      console.error(`Failed to fetch speakers for ${engine}:`, error);
    }
  }, []);

  /**
   * when voice engine changes, fetch speakers if needed
   */
  useEffect(() => {
    if (selectedVoiceEngine !== 'none') {
      if (
        ['voicevox', 'aivisSpeech', 'webSpeech'].includes(selectedVoiceEngine)
      ) {
        fetchSpeakers(selectedVoiceEngine);
      }
    }

    if (selectedVoiceEngine === 'voicevox') {
      setVoicevoxSpeedScale('');
      setVoicevoxPitchScale('');
      setVoicevoxIntonationScale('');
      setVoicevoxVolumeScale('');
      setVoicevoxPrePhonemeLength('');
      setVoicevoxPostPhonemeLength('');
      setVoicevoxPauseLength('');
      setVoicevoxPauseLengthScale('');
      setVoicevoxOutputSamplingRate('default');
      setVoicevoxOutputStereo('default');
      setVoicevoxEnableKatakanaEnglish('default');
      setVoicevoxEnableInterrogativeUpspeak('default');
      setVoicevoxCoreVersion('');
    }

    setVoicepeakEmotionMode('single');
    setVoicepeakEmotion('neutral');
    setVoicepeakEmotionWeights(createInitialVoicePeakEmotionWeights());
    setVoicepeakSpeed('');
    setVoicepeakPitch('');

    if (selectedVoiceEngine === 'openai') {
      setOpenaiSpeed('');
    }

    if (selectedVoiceEngine === 'openaiCompatible') {
      setOpenaiCompatibleApiUrl(OPENAI_COMPATIBLE_TTS_DEFAULT_ENDPOINT);
      setOpenaiCompatibleModel(OPENAI_COMPATIBLE_DEFAULT_MODEL);
      setOpenaiCompatibleSpeed('');
      setOpenaiCompatibleInstructions('');
    }

    if (selectedVoiceEngine === 'geminiTts') {
      setGeminiTtsModel(
        String(
          VOICE_ENGINE_CONFIGS.geminiTts.defaultParams?.model ||
            GEMINI_TTS_MODELS[0],
        ),
      );
      setGeminiTtsLanguageCode(
        String(
          VOICE_ENGINE_CONFIGS.geminiTts.defaultParams?.languageCode || 'ja-JP',
        ),
      );
      setGeminiTtsPrompt('');
    }

    if (selectedVoiceEngine === 'aivisCloud') {
      setAivisCloudModelUuid('');
      setAivisCloudSpeakerUuid('');
      setAivisCloudStyleId('');
      setAivisCloudStyleName('');
      setAivisCloudUseSsml('default');
      setAivisCloudLanguage('ja');
      setAivisCloudSpeakingRate('');
      setAivisCloudEmotionalIntensity('');
      setAivisCloudTempoDynamics('');
      setAivisCloudPitch('');
      setAivisCloudVolume('');
      setAivisCloudLeadingSilence('');
      setAivisCloudTrailingSilence('');
      setAivisCloudLineBreakSilence('');
      setAivisCloudOutputFormat('default');
      setAivisCloudOutputBitrate('');
      setAivisCloudOutputSamplingRate('default');
      setAivisCloudOutputChannels('default');
      setAivisCloudUserDictionaryUuid('');
      setAivisCloudEnableBillingLogs('default');
    }

    if (selectedVoiceEngine === 'aivisSpeech') {
      setAivisSpeedScale('');
      setAivisPitchScale('');
      setAivisIntonationScale('');
      setAivisTempoDynamicsScale('');
      setAivisVolumeScale('');
      setAivisPrePhonemeLength('');
      setAivisPostPhonemeLength('');
      setAivisPauseLength('');
      setAivisPauseLengthScale('');
      setAivisOutputSamplingRate('default');
      setAivisOutputStereo('default');
    }

    if (selectedVoiceEngine === 'xai') {
      setXaiLanguage('auto');
      setXaiCodec('mp3');
      setXaiSampleRate('24000');
      setXaiBitRate('128000');
    }

    if (selectedVoiceEngine === 'unrealSpeech') {
      setUnrealSpeechBitrate(
        String(
          VOICE_ENGINE_CONFIGS.unrealSpeech.defaultParams?.bitrate || '192k',
        ),
      );
      setUnrealSpeechSpeed('');
      setUnrealSpeechPitch('');
      setUnrealSpeechCodec(
        (VOICE_ENGINE_CONFIGS.unrealSpeech.defaultParams
          ?.codec as UnrealSpeechCodec) || 'libmp3lame',
      );
      setUnrealSpeechTemperature('');
    }

    if (selectedVoiceEngine === 'elevenLabs') {
      setElevenLabsModel(
        String(
          VOICE_ENGINE_CONFIGS.elevenLabs.defaultParams?.model ||
            ELEVENLABS_MODELS[0],
        ),
      );
      setElevenLabsOutputFormat(
        String(
          VOICE_ENGINE_CONFIGS.elevenLabs.defaultParams?.outputFormat ||
            ELEVENLABS_OUTPUT_FORMATS[0],
        ),
      );
      setElevenLabsLanguageCode('');
      setElevenLabsStability('');
      setElevenLabsSimilarityBoost('');
      setElevenLabsStyle('');
      setElevenLabsUseSpeakerBoost('default');
      setElevenLabsSpeed('');
      setElevenLabsSeed('');
      setElevenLabsApplyTextNormalization('default');
    }

    if (selectedVoiceEngine === 'fishAudio') {
      setFishAudioModel('s2-pro');
      setFishAudioFormat('mp3');
      setFishAudioSampleRate('44100');
      setFishAudioMp3Bitrate('128');
      setFishAudioLatency('normal');
      setFishAudioSpeed('');
    }

    if (selectedVoiceEngine === 'cartesia') {
      setCartesiaModel('sonic-3.6');
      setCartesiaLanguage('ja');
      setCartesiaOutputContainer('wav');
      setCartesiaSampleRate('44100');
      setCartesiaMp3Bitrate('128000');
    }

    if (selectedVoiceEngine === 'inworld') {
      setInworldModel(
        String(
          VOICE_ENGINE_CONFIGS.inworld.defaultParams?.model ||
            INWORLD_MODELS[0],
        ),
      );
      setInworldAudioEncoding(
        (VOICE_ENGINE_CONFIGS.inworld.defaultParams
          ?.audioEncoding as InworldAudioEncoding) || 'MP3',
      );
      setInworldSampleRateHertz(
        String(
          VOICE_ENGINE_CONFIGS.inworld.defaultParams?.sampleRateHertz || 48000,
        ),
      );
      setInworldBitRate('');
      setInworldSpeakingRate('');
      setInworldLanguage(
        String(VOICE_ENGINE_CONFIGS.inworld.defaultParams?.language || 'ja-JP'),
      );
      setInworldDeliveryMode('default');
      setInworldTemperature('');
    }

    if (selectedVoiceEngine === 'deepgram') setDeepgramSpeed('');
    if (selectedVoiceEngine === 'gradium') {
      setGradiumModel('default');
      setGradiumOutputFormat(
        (VOICE_ENGINE_CONFIGS.gradium.defaultParams
          ?.outputFormat as GradiumOutputFormat) || 'wav',
      );
      setGradiumTemperature('');
      setGradiumVoiceSimilarity('');
      setGradiumPaddingBonus('');
      setGradiumRewriteRules('');
    }

    if (selectedVoiceEngine === 'openRouter') {
      // Preview models are opt-in; never carry a model or voice over.
      setOpenRouterTtsModel('');
      setSelectedSpeakers((prev) => ({ ...prev, openRouter: '' }));
    }

    if (selectedVoiceEngine === 'piperPlus') {
      setPiperPlusSpeed('');
      setPiperPlusNoiseScale('');
    }
  }, [selectedVoiceEngine, fetchSpeakers]);

  useEffect(() => {
    if (selectedVoiceEngine !== 'elevenLabs') {
      return;
    }

    const apiKey = voiceApiKeys.elevenLabs?.trim();
    if (!apiKey) {
      queueMicrotask(() => {
        setElevenLabsVoices([]);
        setElevenLabsVoiceFetchError('');
      });
      return;
    }

    const controller = new AbortController();

    const fetchElevenLabsVoices = async () => {
      setIsFetchingElevenLabsVoices(true);
      try {
        const response = await fetch(
          'https://api.elevenlabs.io/v2/voices?page_size=100',
          {
            method: 'GET',
            headers: {
              'xi-api-key': apiKey,
            },
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = (await response.json()) as ElevenLabsVoiceListResponse;
        if (controller.signal.aborted) {
          return;
        }

        const voices = payload.voices || [];
        setElevenLabsVoices(voices);
        setElevenLabsVoiceFetchError('');

        if (
          voices.length > 0 &&
          !voices.some(
            (voice) => voice.voice_id === selectedSpeakers.elevenLabs,
          )
        ) {
          setSelectedSpeakers((prev) => ({
            ...prev,
            elevenLabs: voices[0].voice_id,
          }));
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        setElevenLabsVoices([]);
        setElevenLabsVoiceFetchError(`ElevenLabs接続エラー: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsFetchingElevenLabsVoices(false);
        }
      }
    };

    void fetchElevenLabsVoices();

    return () => {
      controller.abort();
    };
  }, [
    selectedVoiceEngine,
    voiceApiKeys.elevenLabs,
    selectedSpeakers.elevenLabs,
  ]);

  useEffect(() => {
    const engine = selectedVoiceEngine;
    if (engine !== 'fishAudio' && engine !== 'cartesia') {
      return;
    }

    const apiKey = catalogApiKey?.trim();
    if (!apiKey) {
      queueMicrotask(() => {
        setCatalogVoices([]);
        setCatalogVoiceFetchError('');
      });
      return;
    }

    let active = true;
    const fetchCatalogVoices = async () => {
      setIsFetchingCatalogVoices(true);
      try {
        const voices = await getVoiceEngineVoiceList(engine, {
          apiKey,
          voiceListApiUrl: String(
            VOICE_ENGINE_CONFIGS[engine].defaultParams?.voiceListApiUrl || '',
          ),
          language: engine === 'cartesia' ? cartesiaLanguage : undefined,
          limit: engine === 'fishAudio' ? 100 : undefined,
          pageSize: 100,
        });
        if (!active) return;

        setCatalogVoices(voices);
        setCatalogVoiceFetchError('');
        if (
          voices.length > 0 &&
          !voices.some((voice) => voice.id === catalogSelectedSpeaker)
        ) {
          setSelectedSpeakers((prev) => ({
            ...prev,
            [engine]: voices[0].id,
          }));
        }
      } catch (error) {
        if (!active) return;
        const message = error instanceof Error ? error.message : String(error);
        setCatalogVoices([]);
        setCatalogVoiceFetchError(
          `${engine === 'fishAudio' ? 'Fish Audio' : 'Cartesia'}音声一覧エラー: ${message}`,
        );
      } finally {
        if (active) {
          setIsFetchingCatalogVoices(false);
        }
      }
    };

    void fetchCatalogVoices();
    return () => {
      active = false;
    };
  }, [
    selectedVoiceEngine,
    catalogApiKey,
    cartesiaLanguage,
    catalogSelectedSpeaker,
  ]);

  // OpenRouter voices are scoped to the explicitly selected preview model.
  // A chosen voice is kept while listed; otherwise the Japanese preset
  // (ono_anna, offered by Qwen3 TTS), an English voice, or the first one is
  // selected so speech never runs without a valid voice ID.
  useEffect(() => {
    if (selectedVoiceEngine !== 'openRouter') return;
    const apiKey = openRouterTtsApiKey.trim();
    if (!apiKey || !openRouterTtsModel) {
      queueMicrotask(() => {
        setOpenRouterVoices([]);
        setOpenRouterVoiceFetchError('');
      });
      return;
    }

    let active = true;
    const fetchOpenRouterVoices = async () => {
      setIsFetchingOpenRouterVoices(true);
      try {
        const voices = await getVoiceEngineVoiceList('openRouter', {
          apiKey,
          openRouterModel: openRouterTtsModel,
        });
        if (!active) return;
        setOpenRouterVoices(voices);
        setOpenRouterVoiceFetchError('');
        setSelectedSpeakers((prev) => {
          if (voices.some((voice) => voice.id === prev.openRouter)) return prev;
          const preferred =
            voices.find((voice) => voice.id === 'ono_anna') ??
            voices.find((voice) => voice.id.startsWith('en-US-')) ??
            voices[0];
          return { ...prev, openRouter: preferred?.id ?? '' };
        });
      } catch (error) {
        if (!active) return;
        const message = error instanceof Error ? error.message : String(error);
        setOpenRouterVoices([]);
        setOpenRouterVoiceFetchError(`OpenRouter音声一覧エラー: ${message}`);
      } finally {
        if (active) setIsFetchingOpenRouterVoices(false);
      }
    };

    void fetchOpenRouterVoices();
    return () => {
      active = false;
    };
  }, [selectedVoiceEngine, openRouterTtsApiKey, openRouterTtsModel]);

  useEffect(() => {
    if (selectedVoiceEngine !== 'inworld') {
      return;
    }

    const apiKey = voiceApiKeys.inworld?.trim();
    if (!apiKey) {
      queueMicrotask(() => {
        setInworldVoices([]);
        setInworldVoiceFetchError('');
      });
      return;
    }

    const controller = new AbortController();

    const fetchInworldVoices = async () => {
      setIsFetchingInworldVoices(true);
      try {
        const voices: InworldVoice[] = [];
        let pageToken = '';

        do {
          const url = new URL('https://api.inworld.ai/voices/v1/voices');
          url.searchParams.set('orderBy', 'display_name asc');
          url.searchParams.set('pageSize', '2000');
          if (inworldLanguage.trim()) {
            url.searchParams.set('filter', `lang_code = "${inworldLanguage}"`);
          }
          if (pageToken) {
            url.searchParams.set('pageToken', pageToken);
          }

          const response = await fetch(url.toString(), {
            method: 'GET',
            headers: {
              Authorization: `Basic ${apiKey}`,
            },
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const payload = (await response.json()) as InworldVoiceListResponse;
          voices.push(...(payload.voices || []));
          pageToken = payload.nextPageToken || '';
        } while (pageToken);

        if (controller.signal.aborted) {
          return;
        }
        setInworldVoices(voices);
        setInworldVoiceFetchError('');
        if (
          voices.length > 0 &&
          !voices.some((voice) => voice.voiceId === selectedSpeakers.inworld)
        ) {
          setSelectedSpeakers((prev) => ({
            ...prev,
            inworld: voices[0].voiceId,
          }));
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        setInworldVoices([]);
        setInworldVoiceFetchError(`Inworld接続エラー: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsFetchingInworldVoices(false);
        }
      }
    };

    void fetchInworldVoices();

    return () => {
      controller.abort();
    };
  }, [
    selectedVoiceEngine,
    voiceApiKeys.inworld,
    inworldLanguage,
    selectedSpeakers.inworld,
  ]);

  /**
   * when chat provider changes, reset the model to the first one
   */
  useEffect(() => {
    switch (chatProvider) {
      case 'openai':
        setModel(openaiModels[0]);
        setReasoningEffort(
          getDefaultReasoningEffortForOpenAIModel(openaiModels[0]),
        );
        setVerbosity('low');
        break;
      case 'gemini':
        setModel(geminiModels[0]);
        setReasoningEffort(
          getDefaultGeminiReasoningEffort(geminiModels[0]) ?? 'minimal',
        );
        break;
      case 'gemini-nano':
        setModel(MODEL_GEMINI_NANO);
        break;
      case 'claude':
        setModel(claudeModels[0]);
        setReasoningEffort(
          getDefaultClaudeReasoningEffort(claudeModels[0]) ?? 'low',
        );
        break;
      case 'zai':
        setModel(zaiModels[0]);
        setReasoningEffort(
          getDefaultZaiReasoningEffort(zaiModels[0]) ?? 'none',
        );
        break;
      case 'kimi':
        setModel(kimiModels[0]);
        setReasoningEffort(
          getDefaultKimiReasoningEffort(kimiModels[0]) ?? 'low',
        );
        break;
      case 'xai':
        setModel(xaiModels[0]);
        setReasoningEffort(
          getDefaultXaiReasoningEffort(xaiModels[0]) ?? 'none',
        );
        break;
      case 'deepseek':
        setModel(deepseekModels[0]);
        setReasoningEffort(
          getDefaultDeepSeekReasoningEffort(deepseekModels[0]) ?? 'none',
        );
        break;
      case 'mistral':
        setModel(mistralModels[0]);
        setReasoningEffort(
          normalizeMistralReasoningEffort(mistralModels[0]) ?? 'none',
        );
        break;
      case 'sarashina':
        setModel(sarashinaModels[0]);
        break;
      case 'sakana':
        setModel(sakanaModels[0]);
        break;
      case 'plamo':
        setModel(plamoModels[0]);
        break;
      case 'openrouter':
        setModel(lastOpenRouterModel.current);
        setReasoningEffort(
          getDefaultOpenRouterReasoningEffort(lastOpenRouterModel.current) ??
            'none',
        );
        break;
      case 'openai-compatible':
        setModel(OPENAI_COMPATIBLE_DEFAULT_MODEL);
        break;
      default:
        setModel(openaiModels[0]);
        break;
    }
  }, [chatProvider]);

  useEffect(() => {
    if (chatProvider !== 'mistral') return;
    const normalized = normalizeMistralReasoningEffort(model, reasoning_effort);
    if (normalized && normalized !== reasoning_effort)
      setReasoningEffort(normalized);
  }, [chatProvider, model, reasoning_effort]);

  useEffect(() => {
    if (!isMcpSupportedProvider && enableDeepWikiMcp) {
      setEnableDeepWikiMcp(false);
    }
  }, [chatProvider, enableDeepWikiMcp, isMcpSupportedProvider]);

  useEffect(() => {
    if (!supportsVision && imageDataUrl) {
      setImageDataUrl(null);
    }
  }, [supportsVision, imageDataUrl]);

  useEffect(() => {
    if (chatProvider !== 'openai') {
      return;
    }
    if (model && isOpenAIReasoningModel(model)) {
      if (gpt5Preset !== GPT5_SAMPLE_PRESET) {
        setGpt5Preset(GPT5_SAMPLE_PRESET);
      }
      if (responseLength !== GPT5_SAMPLE_RESPONSE_LENGTH) {
        setResponseLength(GPT5_SAMPLE_RESPONSE_LENGTH);
      }
    }
    const normalized = normalizeReasoningEffortForModel(
      model,
      reasoning_effort,
    );
    if (normalized !== reasoning_effort) {
      setReasoningEffort(normalized);
    }
  }, [chatProvider, model, gpt5Preset, reasoning_effort, responseLength]);

  useEffect(() => {
    if (
      chatProvider !== 'claude' ||
      !model ||
      !isClaudeReasoningEffortModel(model)
    ) {
      return;
    }
    const normalized = normalizeReasoningEffortForClaudeModel(
      model,
      reasoning_effort,
    );
    if (normalized && normalized !== reasoning_effort) {
      setReasoningEffort(normalized);
    }
  }, [chatProvider, model, reasoning_effort]);

  useEffect(() => {
    if (
      chatProvider !== 'gemini' ||
      !model ||
      !isGeminiReasoningEffortModel(model)
    ) {
      return;
    }
    const requestedEffort: GeminiReasoningEffort | undefined =
      reasoning_effort === 'minimal' ||
      reasoning_effort === 'low' ||
      reasoning_effort === 'medium' ||
      reasoning_effort === 'high' ||
      reasoning_effort === 'xhigh'
        ? reasoning_effort
        : undefined;
    const normalized = normalizeGeminiReasoningEffort(model, requestedEffort);
    if (normalized && normalized !== reasoning_effort) {
      setReasoningEffort(normalized);
    }
  }, [chatProvider, model, reasoning_effort]);

  useEffect(() => {
    if (chatProvider !== 'zai' || !model) {
      return;
    }
    const normalized = normalizeReasoningEffortForZaiModel(
      model,
      reasoning_effort,
    );
    if (normalized && normalized !== reasoning_effort) {
      setReasoningEffort(normalized);
    }
  }, [chatProvider, model, reasoning_effort]);

  useEffect(() => {
    if (chatProvider !== 'xai' || !model || !isXaiReasoningEffortModel(model)) {
      return;
    }
    const normalized = normalizeReasoningEffortForXaiModel(
      model,
      reasoning_effort,
    );
    if (normalized !== reasoning_effort) {
      setReasoningEffort(normalized);
    }
  }, [chatProvider, model, reasoning_effort]);

  useEffect(() => {
    if (
      chatProvider !== 'kimi' ||
      !model ||
      !isKimiReasoningEffortModel(model)
    ) {
      return;
    }
    const normalized = normalizeReasoningEffortForKimiModel(
      model,
      reasoning_effort,
    );
    if (normalized && normalized !== reasoning_effort) {
      setReasoningEffort(normalized);
    }
  }, [chatProvider, model, reasoning_effort]);

  useEffect(() => {
    if (
      chatProvider !== 'deepseek' ||
      !model ||
      !isDeepSeekReasoningEffortModel(model)
    ) {
      return;
    }
    const normalized = normalizeReasoningEffortForDeepSeekModel(
      model,
      reasoning_effort,
    );
    if (normalized && normalized !== reasoning_effort) {
      setReasoningEffort(normalized);
    }
  }, [chatProvider, model, reasoning_effort]);

  useEffect(() => {
    if (chatProvider !== 'openrouter' || !model) {
      return;
    }
    const normalized = normalizeReasoningEffortForOpenRouterModel(
      model,
      reasoning_effort,
    );
    if (normalized && normalized !== reasoning_effort) {
      setReasoningEffort(normalized);
    }
  }, [chatProvider, model, reasoning_effort]);

  useEffect(() => {
    if (
      chatProvider === 'openai' &&
      (model === MODEL_GPT_6_1_SOL ||
        model === MODEL_GPT_6_3_ASTRA ||
        isGPT62Model(model))
    ) {
      setGpt5EndpointPreference('responses');
    }
  }, [chatProvider, model]);

  useEffect(() => {
    if (chatProvider !== 'openai' || !model) {
      return;
    }
    if (
      (model === MODEL_GPT_6_ASTRA || isResponsesOnlyGPT5Model(model)) &&
      gpt5EndpointPreference !== 'responses'
    ) {
      setGpt5EndpointPreference('responses');
    }
  }, [chatProvider, model, gpt5EndpointPreference]);

  /**
   * when GPT-5 preset changes, update verbosity and reasoning_effort
   */
  useEffect(() => {
    if (
      chatProvider === 'openai' &&
      gpt5Preset !== 'custom' &&
      gpt5Preset in GPT5_PRESETS
    ) {
      const preset = GPT5_PRESETS[gpt5Preset];
      setVerbosity(preset.verbosity);
      setReasoningEffort(
        normalizeReasoningEffortForModel(model, preset.reasoning_effort),
      );
    }
  }, [chatProvider, gpt5Preset, model]);

  useEffect(() => {
    if (chatProvider === 'openrouter') lastOpenRouterModel.current = model;
  }, [chatProvider, model]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  /**
   * convert messages to API format
   */
  const convertMessagesToApiFormat = (msgs: Message[]) => {
    const apiMessages: HistoryMessage[] = [];
    let currentImageUrl: string | null = null;

    for (const msg of msgs) {
      if (msg.role === 'user') {
        if (msg.kind === 'image') {
          // Store image URL for combining with next text message
          currentImageUrl = msg.dataUrl;
        } else if (msg.kind === 'text') {
          if (currentImageUrl) {
            // Combine image and text into a single message with VisionBlock format
            apiMessages.push({
              role: 'user',
              content: [
                { type: 'text', text: msg.content },
                {
                  type: 'image_url',
                  image_url: {
                    url: currentImageUrl,
                    detail: 'low',
                  },
                },
              ],
            });
            currentImageUrl = null;
          } else {
            // Text only message
            apiMessages.push({
              role: 'user',
              content: msg.content,
            });
          }
        }
      } else {
        // Assistant messages are always text
        if (msg.kind === 'text') {
          apiMessages.push({
            role: msg.role,
            content: msg.content,
          });
        }
      }
    }

    // If there's a dangling image without text, add it with default prompt
    if (currentImageUrl) {
      apiMessages.push({
        role: 'user',
        content: [
          { type: 'text', text: 'この画像について説明してください。' },
          {
            type: 'image_url',
            image_url: {
              url: currentImageUrl,
              detail: 'low',
            },
          },
        ],
      });
    }

    return apiMessages as ChatMessage[];
  };

  /**
   * initialize AITuberOnAirCore
   */
  const initializeAITuber = () => {
    const trimmedApiKey = apiKey.trim();
    const trimmedModel = model.trim();

    if (requiresApiKey && !trimmedApiKey) {
      alert(DO_NOT_SET_API_KEY_MESSAGE);
      return;
    }

    if (chatProvider === 'openrouter') {
      const blockReason = getOpenRouterRequestBlockReason(trimmedModel, 'ja');
      if (blockReason) {
        alert(blockReason);
        return;
      }
    }

    if (chatProvider === 'openai-compatible' && !trimmedModel) {
      alert('OpenAI-CompatibleのModelを入力してください。');
      return;
    }

    // if existing instance exists, remove listeners
    if (aituberRef.current) {
      aituberRef.current.removeAllListeners();
    }

    const isOpenAIGPT5Request =
      chatProvider === 'openai' &&
      Boolean(model && isOpenAIReasoningModel(model));
    const effectiveResponseLength = isOpenAIGPT5Request
      ? GPT5_SAMPLE_RESPONSE_LENGTH
      : responseLength;

    // prepare provider options for GPT-5 models
    const providerOptions: Record<string, unknown> = {};
    if (isOpenAIGPT5Request) {
      // Add GPT-5 specific options
      providerOptions.gpt5Preset = GPT5_SAMPLE_PRESET;
      providerOptions.gpt5EndpointPreference =
        model === MODEL_GPT_6_ASTRA || isResponsesOnlyGPT5Model(model)
          ? 'responses'
          : gpt5EndpointPreference;
    }
    if (chatProvider === 'xai' && model && isXaiReasoningEffortModel(model)) {
      providerOptions.reasoning_effort = normalizeReasoningEffortForXaiModel(
        model,
        reasoning_effort,
      );
    }
    if (
      chatProvider === 'claude' &&
      model &&
      isClaudeReasoningEffortModel(model)
    ) {
      providerOptions.reasoning_effort = normalizeReasoningEffortForClaudeModel(
        model,
        reasoning_effort,
      );
    }
    if (
      chatProvider === 'gemini' &&
      model &&
      isGeminiReasoningEffortModel(model)
    ) {
      const requestedEffort: GeminiReasoningEffort | undefined =
        reasoning_effort === 'minimal' ||
        reasoning_effort === 'low' ||
        reasoning_effort === 'medium' ||
        reasoning_effort === 'high' ||
        reasoning_effort === 'xhigh'
          ? reasoning_effort
          : undefined;
      providerOptions.reasoning_effort = normalizeGeminiReasoningEffort(
        model,
        requestedEffort,
      );
    }
    if (chatProvider === 'zai') {
      providerOptions.reasoning_effort = normalizeReasoningEffortForZaiModel(
        model,
        reasoning_effort,
      );
    }
    if (chatProvider === 'kimi') {
      if (model && isKimiReasoningEffortModel(model)) {
        providerOptions.reasoning_effort = normalizeReasoningEffortForKimiModel(
          model,
          reasoning_effort,
        );
      }
      const trimmedBaseUrl = kimiBaseUrl.trim();
      if (trimmedBaseUrl) {
        providerOptions.baseUrl = trimmedBaseUrl;
      }
    }
    if (
      chatProvider === 'deepseek' &&
      model &&
      isDeepSeekReasoningEffortModel(model)
    ) {
      providerOptions.reasoning_effort =
        normalizeReasoningEffortForDeepSeekModel(model, reasoning_effort);
    }
    if (chatProvider === 'mistral') {
      providerOptions.reasoning_effort = normalizeMistralReasoningEffort(
        model,
        reasoning_effort,
      );
    }
    if (chatProvider === 'openrouter') {
      if (catalogSupportsReasoning(model, openrouterModels.includes(model))) {
        const normalized = normalizeReasoningEffortForOpenRouterModel(
          model,
          reasoning_effort,
        );
        const efforts = catalogSupportedReasoningEfforts(
          model,
          getOpenRouterSupportedReasoningEfforts(model),
        );
        if (normalized && efforts.includes(normalized))
          providerOptions.reasoning_effort = normalized;
      }
      const trimmedBaseUrl = openRouterBaseUrl.trim();
      if (trimmedBaseUrl) {
        providerOptions.baseUrl = trimmedBaseUrl;
      }
    }
    if (chatProvider === 'openai-compatible') {
      if (openAICompatibleReasoningEffort) {
        providerOptions.reasoning_effort = openAICompatibleReasoningEffort;
      }
      const trimmedEndpoint = openAICompatibleEndpoint.trim();
      if (!trimmedEndpoint) {
        alert(OPENAI_COMPATIBLE_ENDPOINT_REQUIRED_MESSAGE);
        return;
      }
      try {
        providerOptions.endpoint =
          resolveOpenAICompatibleEndpoint(trimmedEndpoint).chatCompletionsUrl;
      } catch (error) {
        alert(
          error instanceof Error
            ? error.message
            : OPENAI_COMPATIBLE_ENDPOINT_REQUIRED_MESSAGE,
        );
        return;
      }
    }

    // prepare voice options if enabled
    const createVoiceOptions = () => {
      if (selectedVoiceEngine === 'none') {
        return undefined;
      }

      const config = VOICE_ENGINE_CONFIGS[selectedVoiceEngine];
      const selectedSpeaker =
        selectedVoiceEngine === 'aniwaffle'
          ? aniwaffleSettings.speaker
          : selectedSpeakers[selectedVoiceEngine];
      const onComplete = () => {
        console.log('Voice playback completed');
        setIsSpeaking(false);
      };
      const options: Record<string, unknown> = {
        engineType: selectedVoiceEngine,
        onComplete,
      };

      if (
        selectedVoiceEngine !== 'openaiCompatible' ||
        String(selectedSpeaker || '').trim()
      ) {
        options.speaker = selectedSpeaker;
      }

      if (registeredEngine) {
        return {
          ...registeredEngine.toVoiceOptions({
            ...ttsFields,
            speaker: String(selectedSpeaker),
          }),
          onComplete,
        };
      }

      // Add API key if needed
      if (config.needsApiKey) {
        const apiKey =
          selectedVoiceEngine === 'openRouter'
            ? openRouterTtsApiKey
            : voiceApiKeys[selectedVoiceEngine];
        if (apiKey) {
          if (selectedVoiceEngine === 'minimax') {
            options.apiKey = apiKey.trim();
            if (minimaxGroupId) {
              options.groupId = minimaxGroupId.trim();
            }
          } else {
            options.apiKey = apiKey.trim();
          }
        }
      }

      // Add API URL if specified
      if (config.apiUrl) {
        switch (selectedVoiceEngine) {
          case 'voicevox':
            options.voicevoxApiUrl = config.apiUrl;
            break;
          case 'voicepeak':
            options.voicepeakApiUrl = config.apiUrl;
            break;
          case 'aivisSpeech':
            options.aivisSpeechApiUrl = config.apiUrl;
            break;
          case 'unrealSpeech':
            options.unrealSpeechApiUrl = config.apiUrl;
            break;
          case 'elevenLabs':
            options.elevenLabsApiUrl = config.apiUrl;
            break;
          case 'fishAudio':
            options.fishAudioApiUrl = config.apiUrl;
            break;
          case 'cartesia':
            options.cartesiaApiUrl = config.apiUrl;
            break;
          case 'inworld':
            options.inworldApiUrl = config.apiUrl;
            break;
          case 'deepgram':
            options.deepgramApiUrl = config.apiUrl;
            break;
          case 'gradium':
            options.gradiumApiUrl = config.apiUrl;
            break;
          case 'openRouter':
            options.openRouterApiUrl = config.apiUrl;
            break;
        }
      }

      // Add engine-specific options
      switch (selectedVoiceEngine) {
        case 'openai': {
          options.openAiModel = openaiTtsModel;
          const parsedSpeed = Number.parseFloat(openaiSpeed);
          if (!Number.isNaN(parsedSpeed)) {
            options.openAiSpeed = parsedSpeed;
          }
          break;
        }
        case 'openaiCompatible': {
          const trimmedApiUrl = openaiCompatibleApiUrl.trim();
          const trimmedModel = openaiCompatibleModel.trim();
          const trimmedApiKey = voiceApiKeys.openaiCompatible?.trim() || '';
          const trimmedSpeaker = String(selectedSpeaker || '').trim();
          const parsedSpeed = Number.parseFloat(openaiCompatibleSpeed);
          const trimmedInstructions = openaiCompatibleInstructions.trim();

          if (trimmedApiUrl) {
            try {
              options.openAiCompatibleApiUrl =
                resolveOpenAICompatibleSpeechEndpoint(trimmedApiUrl).speechUrl;
            } catch {
              options.openAiCompatibleApiUrl = trimmedApiUrl;
            }
          }
          if (trimmedInstructions) {
            options.openAiCompatibleInstructions = trimmedInstructions;
          }
          if (trimmedModel) {
            options.openAiCompatibleModel = trimmedModel;
          }
          if (trimmedApiKey) {
            options.apiKey = trimmedApiKey;
          }
          if (trimmedSpeaker) {
            options.speaker = trimmedSpeaker;
          } else {
            delete options.speaker;
          }
          if (!Number.isNaN(parsedSpeed)) {
            options.openAiCompatibleSpeed = parsedSpeed;
          }
          break;
        }
        case 'geminiTts': {
          const trimmedModel = geminiTtsModel.trim();
          const trimmedLanguageCode = geminiTtsLanguageCode.trim();
          const trimmedPrompt = geminiTtsPrompt.trim();

          if (trimmedModel) {
            options.geminiTtsModel = trimmedModel;
          }
          if (trimmedLanguageCode) {
            options.geminiTtsLanguageCode = trimmedLanguageCode;
          }
          if (trimmedPrompt) {
            options.geminiTtsPrompt = trimmedPrompt;
          }
          break;
        }
        case 'aivisCloud': {
          const trimmedModelUuid = aivisCloudModelUuid.trim();
          if (trimmedModelUuid) {
            options.aivisCloudModelUuid = trimmedModelUuid;
          } else if (selectedSpeaker) {
            options.aivisCloudModelUuid = String(selectedSpeaker);
          }

          if (aivisCloudSpeakerUuid.trim()) {
            options.aivisCloudSpeakerUuid = aivisCloudSpeakerUuid.trim();
          }

          const parsedStyleId = Number.parseInt(aivisCloudStyleId, 10);
          if (!Number.isNaN(parsedStyleId)) {
            options.aivisCloudStyleId = parsedStyleId;
          } else if (aivisCloudStyleName.trim()) {
            options.aivisCloudStyleName = aivisCloudStyleName.trim();
          }

          if (aivisCloudUseSsml !== 'default') {
            options.aivisCloudUseSSML = aivisCloudUseSsml === 'true';
          }

          if (aivisCloudLanguage.trim()) {
            options.aivisCloudLanguage = aivisCloudLanguage.trim();
          }

          const parsedSpeakingRate = Number.parseFloat(aivisCloudSpeakingRate);
          if (!Number.isNaN(parsedSpeakingRate)) {
            options.aivisCloudSpeakingRate = parsedSpeakingRate;
          }

          const parsedEmotionalIntensity = Number.parseFloat(
            aivisCloudEmotionalIntensity,
          );
          if (!Number.isNaN(parsedEmotionalIntensity)) {
            options.aivisCloudEmotionalIntensity = parsedEmotionalIntensity;
          }

          const parsedTempoDynamics = Number.parseFloat(
            aivisCloudTempoDynamics,
          );
          if (!Number.isNaN(parsedTempoDynamics)) {
            options.aivisCloudTempoDynamics = parsedTempoDynamics;
          }

          const parsedPitch = Number.parseFloat(aivisCloudPitch);
          if (!Number.isNaN(parsedPitch)) {
            options.aivisCloudPitch = parsedPitch;
          }

          const parsedVolume = Number.parseFloat(aivisCloudVolume);
          if (!Number.isNaN(parsedVolume)) {
            options.aivisCloudVolume = parsedVolume;
          }

          const parsedLeadingSilence = Number.parseFloat(
            aivisCloudLeadingSilence,
          );
          if (!Number.isNaN(parsedLeadingSilence)) {
            options.aivisCloudLeadingSilence = parsedLeadingSilence;
          }

          const parsedTrailingSilence = Number.parseFloat(
            aivisCloudTrailingSilence,
          );
          if (!Number.isNaN(parsedTrailingSilence)) {
            options.aivisCloudTrailingSilence = parsedTrailingSilence;
          }

          const parsedLineBreakSilence = Number.parseFloat(
            aivisCloudLineBreakSilence,
          );
          if (!Number.isNaN(parsedLineBreakSilence)) {
            options.aivisCloudLineBreakSilence = parsedLineBreakSilence;
          }

          if (aivisCloudOutputFormat !== 'default') {
            options.aivisCloudOutputFormat = aivisCloudOutputFormat as Exclude<
              AivisCloudOutputFormatOption,
              'default'
            >;
          }

          if (aivisCloudOutputBitrate.trim()) {
            const parsedBitrate = Number.parseInt(aivisCloudOutputBitrate, 10);
            if (!Number.isNaN(parsedBitrate)) {
              options.aivisCloudOutputBitrate = parsedBitrate;
            }
          }

          if (aivisCloudOutputSamplingRate !== 'default') {
            options.aivisCloudOutputSamplingRate = Number(
              aivisCloudOutputSamplingRate,
            ) as 8000 | 11025 | 12000 | 16000 | 22050 | 24000 | 44100 | 48000;
          }

          if (aivisCloudOutputChannels !== 'default') {
            options.aivisCloudOutputChannels = aivisCloudOutputChannels as
              | 'mono'
              | 'stereo';
          }

          if (aivisCloudUserDictionaryUuid.trim()) {
            options.aivisCloudUserDictionaryUuid =
              aivisCloudUserDictionaryUuid.trim();
          }

          if (aivisCloudEnableBillingLogs !== 'default') {
            options.aivisCloudEnableBillingLogs =
              aivisCloudEnableBillingLogs === 'true';
          }
          break;
        }
        case 'voicepeak': {
          if (voicepeakEmotionMode === 'weighted') {
            const weightedEmotion: VoicepeakEmotionWeights = {};

            for (const key of VOICEPEAK_WEIGHTED_EMOTION_KEYS) {
              const parsedWeight = Number.parseInt(
                voicepeakEmotionWeights[key],
                10,
              );
              if (
                !Number.isNaN(parsedWeight) &&
                parsedWeight >= 0 &&
                parsedWeight <= 100
              ) {
                weightedEmotion[key] = parsedWeight;
              }
            }

            options.voicepeakEmotion = weightedEmotion;
          } else {
            options.voicepeakEmotion = voicepeakEmotion;
          }

          const parsedSpeed = Number.parseInt(voicepeakSpeed, 10);
          if (!Number.isNaN(parsedSpeed)) {
            options.voicepeakSpeed = parsedSpeed;
          }

          const parsedPitch = Number.parseInt(voicepeakPitch, 10);
          if (!Number.isNaN(parsedPitch)) {
            options.voicepeakPitch = parsedPitch;
          }
          break;
        }
        case 'voicevox': {
          const voicevoxOverrides: VoiceVoxQueryParameterOverrides = {};

          const parsedSpeedScale = Number.parseFloat(voicevoxSpeedScale);
          if (!Number.isNaN(parsedSpeedScale)) {
            options.voicevoxSpeedScale = parsedSpeedScale;
            voicevoxOverrides.speedScale = parsedSpeedScale;
          }

          const parsedPitchScale = Number.parseFloat(voicevoxPitchScale);
          if (!Number.isNaN(parsedPitchScale)) {
            options.voicevoxPitchScale = parsedPitchScale;
            voicevoxOverrides.pitchScale = parsedPitchScale;
          }

          const parsedIntonationScale = Number.parseFloat(
            voicevoxIntonationScale,
          );
          if (!Number.isNaN(parsedIntonationScale)) {
            options.voicevoxIntonationScale = parsedIntonationScale;
            voicevoxOverrides.intonationScale = parsedIntonationScale;
          }

          const parsedVolumeScale = Number.parseFloat(voicevoxVolumeScale);
          if (!Number.isNaN(parsedVolumeScale)) {
            options.voicevoxVolumeScale = parsedVolumeScale;
            voicevoxOverrides.volumeScale = parsedVolumeScale;
          }

          const parsedPrePhonemeLength = Number.parseFloat(
            voicevoxPrePhonemeLength,
          );
          if (!Number.isNaN(parsedPrePhonemeLength)) {
            options.voicevoxPrePhonemeLength = parsedPrePhonemeLength;
            voicevoxOverrides.prePhonemeLength = parsedPrePhonemeLength;
          }

          const parsedPostPhonemeLength = Number.parseFloat(
            voicevoxPostPhonemeLength,
          );
          if (!Number.isNaN(parsedPostPhonemeLength)) {
            options.voicevoxPostPhonemeLength = parsedPostPhonemeLength;
            voicevoxOverrides.postPhonemeLength = parsedPostPhonemeLength;
          }

          const parsedPauseLength = Number.parseFloat(voicevoxPauseLength);
          if (!Number.isNaN(parsedPauseLength)) {
            options.voicevoxPauseLength = parsedPauseLength;
            voicevoxOverrides.pauseLength = parsedPauseLength;
          }

          const parsedPauseLengthScale = Number.parseFloat(
            voicevoxPauseLengthScale,
          );
          if (!Number.isNaN(parsedPauseLengthScale)) {
            options.voicevoxPauseLengthScale = parsedPauseLengthScale;
            voicevoxOverrides.pauseLengthScale = parsedPauseLengthScale;
          }

          if (voicevoxOutputSamplingRate !== 'default') {
            const parsedSamplingRate = Number.parseInt(
              voicevoxOutputSamplingRate,
              10,
            );
            if (!Number.isNaN(parsedSamplingRate)) {
              options.voicevoxOutputSamplingRate = parsedSamplingRate;
              voicevoxOverrides.outputSamplingRate = parsedSamplingRate;
            }
          }

          if (voicevoxOutputStereo !== 'default') {
            const stereo = voicevoxOutputStereo === 'stereo';
            options.voicevoxOutputStereo = stereo;
            voicevoxOverrides.outputStereo = stereo;
          }

          if (voicevoxEnableKatakanaEnglish !== 'default') {
            options.voicevoxEnableKatakanaEnglish =
              voicevoxEnableKatakanaEnglish === 'true';
          }

          if (voicevoxEnableInterrogativeUpspeak !== 'default') {
            options.voicevoxEnableInterrogativeUpspeak =
              voicevoxEnableInterrogativeUpspeak === 'true';
          }

          if (voicevoxCoreVersion.trim()) {
            options.voicevoxCoreVersion = voicevoxCoreVersion.trim();
          }

          if (Object.keys(voicevoxOverrides).length > 0) {
            options.voicevoxQueryParameters = voicevoxOverrides;
          }

          break;
        }
        case 'aivisSpeech': {
          const aivisOverrides: AivisSpeechQueryParameterOverrides = {};

          const parsedSpeedScale = Number.parseFloat(aivisSpeedScale);
          if (!Number.isNaN(parsedSpeedScale)) {
            options.aivisSpeechSpeedScale = parsedSpeedScale;
            aivisOverrides.speedScale = parsedSpeedScale;
          }

          const parsedPitchScale = Number.parseFloat(aivisPitchScale);
          if (!Number.isNaN(parsedPitchScale)) {
            options.aivisSpeechPitchScale = parsedPitchScale;
            aivisOverrides.pitchScale = parsedPitchScale;
          }

          const parsedIntonationScale = Number.parseFloat(aivisIntonationScale);
          if (!Number.isNaN(parsedIntonationScale)) {
            options.aivisSpeechIntonationScale = parsedIntonationScale;
            aivisOverrides.intonationScale = parsedIntonationScale;
          }

          const parsedTempoDynamicsScale = Number.parseFloat(
            aivisTempoDynamicsScale,
          );
          if (!Number.isNaN(parsedTempoDynamicsScale)) {
            options.aivisSpeechTempoDynamicsScale = parsedTempoDynamicsScale;
            aivisOverrides.tempoDynamicsScale = parsedTempoDynamicsScale;
          }

          const parsedVolumeScale = Number.parseFloat(aivisVolumeScale);
          if (!Number.isNaN(parsedVolumeScale)) {
            options.aivisSpeechVolumeScale = parsedVolumeScale;
            aivisOverrides.volumeScale = parsedVolumeScale;
          }

          const parsedPrePhonemeLength = Number.parseFloat(
            aivisPrePhonemeLength,
          );
          if (!Number.isNaN(parsedPrePhonemeLength)) {
            options.aivisSpeechPrePhonemeLength = parsedPrePhonemeLength;
            aivisOverrides.prePhonemeLength = parsedPrePhonemeLength;
          }

          const parsedPostPhonemeLength = Number.parseFloat(
            aivisPostPhonemeLength,
          );
          if (!Number.isNaN(parsedPostPhonemeLength)) {
            options.aivisSpeechPostPhonemeLength = parsedPostPhonemeLength;
            aivisOverrides.postPhonemeLength = parsedPostPhonemeLength;
          }

          const parsedPauseLength = Number.parseFloat(aivisPauseLength);
          if (!Number.isNaN(parsedPauseLength)) {
            options.aivisSpeechPauseLength = parsedPauseLength;
            aivisOverrides.pauseLength = parsedPauseLength;
          }

          const parsedPauseLengthScale = Number.parseFloat(
            aivisPauseLengthScale,
          );
          if (!Number.isNaN(parsedPauseLengthScale)) {
            options.aivisSpeechPauseLengthScale = parsedPauseLengthScale;
            aivisOverrides.pauseLengthScale = parsedPauseLengthScale;
          }

          if (aivisOutputSamplingRate !== 'default') {
            const parsedSamplingRate = Number.parseInt(
              aivisOutputSamplingRate,
              10,
            );
            if (!Number.isNaN(parsedSamplingRate)) {
              options.aivisSpeechOutputSamplingRate = parsedSamplingRate;
              aivisOverrides.outputSamplingRate = parsedSamplingRate;
            }
          }

          if (aivisOutputStereo !== 'default') {
            const stereo = aivisOutputStereo === 'stereo';
            options.aivisSpeechOutputStereo = stereo;
            aivisOverrides.outputStereo = stereo;
          }

          if (Object.keys(aivisOverrides).length > 0) {
            options.aivisSpeechQueryParameters = aivisOverrides;
          }

          break;
        }
        case 'minimax': {
          if (config.defaultParams?.endpoint) {
            options.endpoint = config.defaultParams.endpoint;
          }
          options.minimaxModel = minimaxModel;

          if (minimaxLanguageBoost.trim()) {
            options.minimaxLanguageBoost = minimaxLanguageBoost.trim();
          }

          const voiceSettings: {
            speed?: number;
            vol?: number;
            pitch?: number;
          } = {};

          const parsedSpeed = Number.parseFloat(minimaxSpeed);
          if (!Number.isNaN(parsedSpeed)) {
            options.minimaxSpeed = parsedSpeed;
            voiceSettings.speed = parsedSpeed;
          }

          const parsedVolume = Number.parseFloat(minimaxVolume);
          if (!Number.isNaN(parsedVolume)) {
            options.minimaxVolume = parsedVolume;
            voiceSettings.vol = parsedVolume;
          }

          const parsedPitch = Number.parseFloat(minimaxPitch);
          if (!Number.isNaN(parsedPitch)) {
            options.minimaxPitch = parsedPitch;
            voiceSettings.pitch = parsedPitch;
          }

          if (Object.keys(voiceSettings).length > 0) {
            options.minimaxVoiceSettings = voiceSettings;
          }

          const audioSettings: {
            sampleRate?: number;
            bitrate?: number;
            format?: MinimaxAudioFormat;
            channel?: 1 | 2;
          } = {};

          const parsedSampleRate = Number.parseInt(minimaxSampleRate, 10);
          if (!Number.isNaN(parsedSampleRate)) {
            options.minimaxSampleRate = parsedSampleRate;
            audioSettings.sampleRate = parsedSampleRate;
          }

          const parsedBitrate = Number.parseInt(minimaxBitrate, 10);
          if (!Number.isNaN(parsedBitrate)) {
            options.minimaxBitrate = parsedBitrate;
            audioSettings.bitrate = parsedBitrate;
          }

          if (minimaxAudioFormat) {
            options.minimaxAudioFormat = minimaxAudioFormat;
            audioSettings.format = minimaxAudioFormat;
          }

          const parsedChannel = Number.parseInt(minimaxAudioChannel, 10);
          if (
            !Number.isNaN(parsedChannel) &&
            (parsedChannel === 1 || parsedChannel === 2)
          ) {
            options.minimaxAudioChannel = parsedChannel as 1 | 2;
            audioSettings.channel = parsedChannel as 1 | 2;
          }

          if (Object.keys(audioSettings).length > 0) {
            options.minimaxAudioSettings = audioSettings;
          }

          break;
        }
        case 'xai': {
          if (xaiLanguage.trim()) {
            options.xaiLanguage = xaiLanguage.trim();
          }

          if (xaiCodec) {
            options.xaiCodec = xaiCodec;
          }

          const parsedSampleRate = Number.parseInt(xaiSampleRate, 10);
          if (!Number.isNaN(parsedSampleRate)) {
            options.xaiSampleRate = parsedSampleRate;
          }

          if (xaiCodec === 'mp3') {
            const parsedBitRate = Number.parseInt(xaiBitRate, 10);
            if (!Number.isNaN(parsedBitRate)) {
              options.xaiBitRate = parsedBitRate;
            }
          }

          break;
        }
        case 'unrealSpeech': {
          if (unrealSpeechBitrate.trim()) {
            options.unrealSpeechBitrate = unrealSpeechBitrate.trim();
          }

          const parsedSpeed = Number.parseFloat(unrealSpeechSpeed);
          if (!Number.isNaN(parsedSpeed)) {
            options.unrealSpeechSpeed = parsedSpeed;
          }

          const parsedPitch = Number.parseFloat(unrealSpeechPitch);
          if (!Number.isNaN(parsedPitch)) {
            options.unrealSpeechPitch = parsedPitch;
          }

          options.unrealSpeechCodec = unrealSpeechCodec;

          const parsedTemperature = Number.parseFloat(unrealSpeechTemperature);
          if (!Number.isNaN(parsedTemperature)) {
            options.unrealSpeechTemperature = parsedTemperature;
          }

          break;
        }
        case 'elevenLabs': {
          if (elevenLabsModel.trim()) {
            options.elevenLabsModel = elevenLabsModel.trim();
          }
          if (elevenLabsOutputFormat.trim()) {
            options.elevenLabsOutputFormat = elevenLabsOutputFormat.trim();
          }
          if (elevenLabsLanguageCode.trim()) {
            options.elevenLabsLanguageCode = elevenLabsLanguageCode.trim();
          }

          const parsedStability = Number.parseFloat(elevenLabsStability);
          if (!Number.isNaN(parsedStability)) {
            options.elevenLabsStability = parsedStability;
          }

          const parsedSimilarityBoost = Number.parseFloat(
            elevenLabsSimilarityBoost,
          );
          if (!Number.isNaN(parsedSimilarityBoost)) {
            options.elevenLabsSimilarityBoost = parsedSimilarityBoost;
          }

          const parsedStyle = Number.parseFloat(elevenLabsStyle);
          if (elevenLabsModel !== 'eleven_v4' && !Number.isNaN(parsedStyle)) {
            options.elevenLabsStyle = parsedStyle;
          }

          if (
            elevenLabsModel !== 'eleven_v4' &&
            elevenLabsUseSpeakerBoost !== 'default'
          ) {
            options.elevenLabsUseSpeakerBoost =
              elevenLabsUseSpeakerBoost === 'true';
          }

          const parsedSpeed = Number.parseFloat(elevenLabsSpeed);
          if (elevenLabsModel !== 'eleven_v4' && !Number.isNaN(parsedSpeed)) {
            options.elevenLabsSpeed = parsedSpeed;
          }

          const parsedSeed = Number.parseInt(elevenLabsSeed, 10);
          if (!Number.isNaN(parsedSeed)) {
            options.elevenLabsSeed = parsedSeed;
          }

          if (elevenLabsApplyTextNormalization !== 'default') {
            options.elevenLabsApplyTextNormalization =
              elevenLabsApplyTextNormalization;
          }

          break;
        }
        case 'fishAudio': {
          options.fishAudioModel = fishAudioModel;
          options.fishAudioFormat = fishAudioFormat;
          options.fishAudioLatency = fishAudioLatency;

          const parsedSampleRate = Number.parseInt(fishAudioSampleRate, 10);
          if (!Number.isNaN(parsedSampleRate)) {
            options.fishAudioSampleRate = parsedSampleRate;
          }

          const parsedMp3Bitrate = Number.parseInt(fishAudioMp3Bitrate, 10);
          if (!Number.isNaN(parsedMp3Bitrate)) {
            options.fishAudioMp3Bitrate = parsedMp3Bitrate;
          }

          const parsedSpeed = Number.parseFloat(fishAudioSpeed);
          if (!Number.isNaN(parsedSpeed)) {
            options.fishAudioSpeed = parsedSpeed;
          }
          break;
        }
        case 'cartesia': {
          options.cartesiaModel = cartesiaModel.trim() || 'sonic-3.6';
          options.cartesiaLanguage = cartesiaLanguage;
          options.cartesiaOutputContainer = cartesiaOutputContainer;

          const parsedSampleRate = Number.parseInt(cartesiaSampleRate, 10);
          if (!Number.isNaN(parsedSampleRate)) {
            options.cartesiaSampleRate = parsedSampleRate;
          }

          const parsedMp3Bitrate = Number.parseInt(cartesiaMp3Bitrate, 10);
          if (!Number.isNaN(parsedMp3Bitrate)) {
            options.cartesiaMp3Bitrate = parsedMp3Bitrate;
          }
          break;
        }
        case 'inworld': {
          if (inworldModel.trim()) {
            options.inworldModel = inworldModel.trim();
          }
          options.inworldAudioEncoding = inworldAudioEncoding;

          const parsedSampleRate = Number.parseInt(inworldSampleRateHertz, 10);
          if (!Number.isNaN(parsedSampleRate)) {
            options.inworldSampleRateHertz = parsedSampleRate;
          }

          const parsedBitRate = Number.parseInt(inworldBitRate, 10);
          if (!Number.isNaN(parsedBitRate)) {
            options.inworldBitRate = parsedBitRate;
          }

          const parsedSpeakingRate = Number.parseFloat(inworldSpeakingRate);
          if (!Number.isNaN(parsedSpeakingRate)) {
            options.inworldSpeakingRate = parsedSpeakingRate;
          }

          if (inworldLanguage.trim()) {
            options.inworldLanguage = inworldLanguage.trim();
          }

          if (
            inworldModel !== 'inworld-tts-2-flash' &&
            inworldDeliveryMode !== 'default'
          ) {
            options.inworldDeliveryMode = inworldDeliveryMode;
          }

          const parsedTemperature = Number.parseFloat(inworldTemperature);
          if (!Number.isNaN(parsedTemperature)) {
            options.inworldTemperature = parsedTemperature;
          }

          break;
        }
        case 'deepgram': {
          const speed = Number.parseFloat(deepgramSpeed);
          if (Number.isFinite(speed)) options.deepgramSpeed = speed;
          break;
        }
        case 'aniwaffle':
          options.aniwaffleModel = aniwaffleSettings.model;
          options.aniwaffleApiUrl =
            aniwaffleSettings.apiUrl.trim() || undefined;
          break;
        case 'gradium': {
          options.gradiumModel = gradiumModel;
          options.gradiumOutputFormat = gradiumOutputFormat;

          const parsedTemperature = Number.parseFloat(gradiumTemperature);
          if (!Number.isNaN(parsedTemperature)) {
            options.gradiumTemperature = parsedTemperature;
          }

          const parsedVoiceSimilarity = Number.parseFloat(
            gradiumVoiceSimilarity,
          );
          if (!Number.isNaN(parsedVoiceSimilarity)) {
            options.gradiumVoiceSimilarity = parsedVoiceSimilarity;
          }

          const parsedPaddingBonus = Number.parseFloat(gradiumPaddingBonus);
          if (!Number.isNaN(parsedPaddingBonus)) {
            options.gradiumPaddingBonus = parsedPaddingBonus;
          }

          if (gradiumRewriteRules.trim()) {
            options.gradiumRewriteRules = gradiumRewriteRules.trim();
          }

          break;
        }
        case 'openRouter': {
          if (openRouterTtsModel) {
            options.openRouterModel = openRouterTtsModel;
          }
          break;
        }
        case 'piperPlus': {
          options.piperPlusBasePath = PIPER_PLUS_BASE_PATH;
          options.piperPlusModelConfigFile = PIPER_PLUS_MODEL_CONFIG_FILE;
          options.piperPlusModelFile = PIPER_PLUS_MODEL_FILE;
          options.piperPlusVoiceFile = PIPER_PLUS_VOICE_FILE;

          const parsedSpeed = Number.parseFloat(piperPlusSpeed);
          if (!Number.isNaN(parsedSpeed)) {
            options.piperPlusSpeed = parsedSpeed;
          }

          const parsedNoiseScale = Number.parseFloat(piperPlusNoiseScale);
          if (!Number.isNaN(parsedNoiseScale)) {
            options.piperPlusNoiseScale = parsedNoiseScale;
          }

          break;
        }
        case 'webSpeech': {
          const parsedRate = Number.parseFloat(webSpeechRate);
          const parsedPitch = Number.parseFloat(webSpeechPitch);
          const parsedVolume = Number.parseFloat(webSpeechVolume);
          if (!Number.isNaN(parsedRate)) {
            options.webSpeechRate = parsedRate;
          }
          if (!Number.isNaN(parsedPitch)) {
            options.webSpeechPitch = parsedPitch;
          }
          if (!Number.isNaN(parsedVolume)) {
            options.webSpeechVolume = parsedVolume;
          }
          options.webSpeechLanguage = webSpeechLanguage.trim() || undefined;
          break;
        }
      }

      // The selected engine determines the option shape built by the switch.
      return options as unknown as VoiceServiceOptions;
    };

    const voiceOptions = createVoiceOptions();

    // create options
    const shouldEnableTools =
      chatProvider !== 'openai-compatible' &&
      chatProvider !== 'gemini-nano' &&
      (chatProvider !== 'openrouter' ||
        catalogSupportsTools(model, knownOpenRouterModel));
    const aituberOptions: AITuberOnAirCoreOptions = {
      chatProvider,
      apiKey: trimmedApiKey,
      model: trimmedModel,
      chatOptions: {
        systemPrompt: systemPrompt.trim() || DEFAULT_SYSTEM_PROMPT,
        responseLength: effectiveResponseLength,
      },
      providerOptions: providerOptions as NonNullable<
        AITuberOnAirCoreOptions['providerOptions']
      >,
      tools: shouldEnableTools
        ? [{ definition: randomIntTool, handler: randomIntHandler }]
        : undefined,
      mcpServers: enableDeepWikiMcp ? mcpServers : [],
      voiceOptions,
      speechChunking: {
        enabled: true,
        minWords: 40,
        locale: 'all',
      },
      debug: true,
    };

    // create new instance
    if (chatProvider === 'openrouter') installOpenRouterRuntimeGuard();
    const newAITuber = new AITuberOnAirCore(aituberOptions);

    // register event listeners
    setupEventListeners(newAITuber);

    // store the instance
    aituberRef.current = newAITuber;
    appliedChatRef.current = {
      provider: chatProvider,
      model: trimmedModel,
      tools: shouldEnableTools,
      vision: supportsVision,
      reasoning: Boolean(providerOptions.reasoning_effort),
    };

    // if there is existing chat history, set it
    if (messagesRef.current.length > 0) {
      newAITuber.setChatHistory(
        convertMessagesToApiFormat(messagesRef.current),
      );
    }

    // set the configured flag to true
    if (selectedVoiceEngine === 'aniwaffle') {
      saveAniwaffleSettings(aniwaffleSettings);
    }
    setIsConfigured(true);

    console.log('AITuberOnAirCore initialized with options:', aituberOptions);
    alert(CORE_SETTINGS_APPLIED_MESSAGE);
  };

  /**
   * register event listeners
   */
  const setupEventListeners = (instance: AITuberOnAirCore) => {
    instance.on(AITuberOnAirCoreEvent.PROCESSING_START, (data: unknown) => {
      console.log('Processing started:', data);
    });

    instance.on(AITuberOnAirCoreEvent.PROCESSING_END, () => {
      console.log('Processing completed');

      // if processing is completed, get the latest chat history
      if (aituberRef.current) {
        const updatedHistory = aituberRef.current.getChatHistory();
        console.log('Updated chat history:', updatedHistory);
      }
    });

    instance.on(
      AITuberOnAirCoreEvent.ASSISTANT_PARTIAL,
      (partialText: string) => {
        console.log('Assistant partial:', partialText);
        updateAssistantPartial(partialText);
      },
    );

    instance.on(
      AITuberOnAirCoreEvent.ASSISTANT_RESPONSE,
      async (data: { message: { content: string } }) => {
        const { message } = data;
        console.log('Assistant response completed:', message.content);
        removeAssistantPartial();

        addMessageToUI({
          id: nextId(),
          role: 'assistant',
          kind: 'text',
          content: message.content,
        });

        // Generate avatar image if enabled
        if (enableAvatarGeneration && geminiImageApiKey.trim()) {
          try {
            setIsGeneratingAvatar(true);
            const prompt = createAvatarPrompt(message.content);
            const imageUrl = await generateAvatarImage({
              apiKey: geminiImageApiKey,
              prompt,
              baseImageUrl: avatarImageUrl, // Pass the current avatar image as the base
            });

            // Clean up previous generated image
            if (generatedAvatarImage) {
              revokeObjectUrl(generatedAvatarImage);
            }

            setGeneratedAvatarImage(imageUrl);
            setAvatarImageUrl(imageUrl); // Automatically update the avatar image
            console.log('Avatar image generated and updated successfully');
          } catch (error) {
            console.error('Failed to generate avatar image:', error);
          } finally {
            setIsGeneratingAvatar(false);
          }
        }
      },
    );

    instance.on(AITuberOnAirCoreEvent.ERROR, (error: unknown) => {
      console.error('An error occurred:', error);
      alert(`An error occurred:: ${error}`);
    });

    instance.on(AITuberOnAirCoreEvent.TOOL_USE, (data: unknown) => {
      console.log('Tool use:', data);
    });

    instance.on(AITuberOnAirCoreEvent.TOOL_RESULT, (data: unknown) => {
      console.log('Tool result:', data);
    });

    instance.on(AITuberOnAirCoreEvent.SPEECH_START, (data: unknown) => {
      console.log('Speech started:', data);
      setIsSpeaking(true);
    });

    instance.on(AITuberOnAirCoreEvent.SPEECH_END, () => {
      console.log('Speech ended');
      setIsSpeaking(false);
    });
  };

  /**
   * send message
   */
  const handleSendMessage = async () => {
    // if not configured, return
    if (!isConfigured) {
      alert(DO_NOT_SETTINGS_MESSAGE);
      return;
    }
    if (!aituberRef.current) {
      alert(CORE_NOT_INITIALIZED_MESSAGE);
      return;
    }

    const applied = appliedChatRef.current;
    if (applied?.provider === 'openrouter') {
      const blockReason = getOpenRouterRequestBlockReason(applied.model, 'ja');
      if (blockReason) {
        alert(blockReason);
        return;
      }
      if (
        (applied.tools && !catalogSupportsTools(applied.model, true)) ||
        (applied.vision && !catalogSupportsVision(applied.model, true)) ||
        (applied.reasoning &&
          !catalogSupportsReasoning(
            applied.model,
            openrouterModels.includes(applied.model),
          ))
      ) {
        alert(
          'OpenRouter capabilities changed. Apply the settings again before sending.',
        );
        return;
      }
    }
    if (
      applied &&
      (applied.provider !== chatProvider || applied.model !== model)
    ) {
      alert('選択したモデル設定を反映してから送信してください。');
      return;
    }

    // get user input and image data URL
    const userMessage = userInput.trim();
    const attachedImageUrl = imageDataUrl;

    if (!userMessage && !attachedImageUrl) return;

    const canUseVision = Boolean(attachedImageUrl && supportsVision);
    if (attachedImageUrl && !supportsVision) {
      alert('選択中のモデルは画像入力に対応していません。');
      setImageDataUrl(null);
      if (!userMessage) {
        return;
      }
    }

    const drafts: Message[] = [];
    if (canUseVision && attachedImageUrl)
      drafts.push({
        id: nextId(),
        role: 'user',
        kind: 'image',
        dataUrl: attachedImageUrl,
      });
    if (userMessage)
      drafts.push({
        id: nextId(),
        role: 'user',
        kind: 'text',
        content: userMessage,
      });

    setMessages((prev) => {
      const newMessages = [...prev, ...drafts];
      aituberRef.current!.setChatHistory(
        convertMessagesToApiFormat(newMessages),
      );
      return newMessages;
    });

    setUserInput('');
    setPartialTextBuffer('');
    setImageDataUrl(null);

    // if image is attached, call vision API
    // if only text, call normal chat API
    if (canUseVision && attachedImageUrl) {
      // send image to AITuberOnAirCore (Vision API)
      console.log('Calling processVisionChat with image...');
      await aituberRef.current.processVisionChat(attachedImageUrl, userMessage);
    } else {
      // send text to AITuberOnAirCore
      console.log('Calling processChat with text...');
      await aituberRef.current.processChat(userMessage);
    }
  };

  /**
   * clear chat history
   */
  const clearChatHistory = () => {
    if (aituberRef.current) {
      aituberRef.current.setChatHistory([]);
      setMessages([]);
      messagesRef.current = [];
      console.log('Chat history cleared');
    }
  };

  /**
   * add message to UI
   */
  const addMessageToUI = (msg: Message) =>
    setMessages((prev) => [...prev, msg]);

  const updateAssistantPartial = (partialText: string) => {
    setPartialTextBuffer((prev) => prev + partialText);
  };

  const removeAssistantPartial = () => {
    setPartialTextBuffer('');
  };

  /**
   * file input onChange: convert selected image to DataURL and store it in state
   */
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageDataUrl(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setImageDataUrl(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  /**
   * avatar image upload onChange: convert selected image to DataURL and store it in state
   */
  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setAvatarImageUrl(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  /**
   * apply settings
   */
  const handleApplySettings = () => {
    initializeAITuber();
    setShowSettings(false);
  };

  const handleCancelSettings = () => {
    setShowSettings(false);
  };

  const isOpenAIGPT5ModelSelected = Boolean(
    chatProvider === 'openai' && model && isOpenAIReasoningModel(model),
  );
  const isResponsesOnlyOpenAIGPT5ModelSelected = Boolean(
    chatProvider === 'openai' &&
      model &&
      (model === MODEL_GPT_6_ASTRA || isResponsesOnlyGPT5Model(model)),
  );
  const allowsNoneReasoningEffort = Boolean(
    chatProvider === 'openai' && model && allowsReasoningNone(model),
  );
  const allowsMinimalReasoningEffort = Boolean(
    chatProvider === 'openai' && model && allowsReasoningMinimal(model),
  );
  const allowsLowReasoningEffort = Boolean(
    chatProvider === 'openai' && model && allowsReasoningLow(model),
  );
  const allowsXHighReasoningEffort = Boolean(
    chatProvider === 'openai' && model && allowsReasoningXHigh(model),
  );
  const allowsMaxReasoningEffort = Boolean(
    chatProvider === 'openai' && model && allowsReasoningMax(model),
  );
  const xaiSupportedReasoningEfforts =
    chatProvider === 'xai' && model
      ? getXaiSupportedReasoningEfforts(model)
      : [];
  const isXaiReasoningEffortModelSelected = Boolean(
    chatProvider === 'xai' && model && isXaiReasoningEffortModel(model),
  );
  const xaiReasoningEffortValue: XaiReasoningEffort =
    isXaiReasoningEffortModelSelected
      ? normalizeReasoningEffortForXaiModel(model, reasoning_effort)
      : 'none';
  const claudeApiDefaultEffort = [
    MODEL_CLAUDE_5_6_OPUS,
    MODEL_CLAUDE_5_6_SONNET,
    MODEL_CLAUDE_5_5_OPUS,
    MODEL_CLAUDE_5_5_HAIKU,
  ].includes(model)
    ? 'medium'
    : 'high';
  const claudeSupportedReasoningEfforts =
    chatProvider === 'claude' && model
      ? getClaudeSupportedReasoningEfforts(model)
      : [];
  const isClaudeReasoningEffortModelSelected =
    claudeSupportedReasoningEfforts.length > 0;
  const claudeReasoningEffortValue = normalizeReasoningEffortForClaudeModel(
    model,
    reasoning_effort,
  );
  const geminiSupportedReasoningEfforts =
    chatProvider === 'gemini' && model
      ? getGeminiSupportedReasoningEfforts(model)
      : [];
  const isGeminiReasoningEffortModelSelected =
    geminiSupportedReasoningEfforts.length > 0;
  const requestedGeminiReasoningEffort: GeminiReasoningEffort | undefined =
    reasoning_effort === 'minimal' ||
    reasoning_effort === 'low' ||
    reasoning_effort === 'medium' ||
    reasoning_effort === 'high' ||
    reasoning_effort === 'xhigh'
      ? reasoning_effort
      : undefined;
  const geminiReasoningEffortValue = model
    ? normalizeGeminiReasoningEffort(model, requestedGeminiReasoningEffort)
    : undefined;
  const mistralSupportedReasoningEfforts =
    chatProvider === 'mistral'
      ? getMistralSupportedReasoningEfforts(model)
      : [];
  const mistralReasoningEffortValue = normalizeMistralReasoningEffort(
    model,
    reasoning_effort,
  );
  const kimiSupportedReasoningEfforts =
    chatProvider === 'kimi' && model
      ? getKimiSupportedReasoningEfforts(model)
      : [];
  const isKimiReasoningEffortModelSelected =
    kimiSupportedReasoningEfforts.length > 0;
  const kimiReasoningEffortValue: KimiReasoningEffort =
    normalizeReasoningEffortForKimiModel(model, reasoning_effort) ?? 'low';
  const deepSeekSupportedReasoningEfforts =
    chatProvider === 'deepseek' && model
      ? getDeepSeekSupportedReasoningEfforts(model)
      : [];
  const deepSeekReasoningEffortValue: DeepSeekReasoningEffort =
    normalizeReasoningEffortForDeepSeekModel(model, reasoning_effort) ?? 'none';
  const openRouterSupportedReasoningEfforts =
    chatProvider === 'openrouter' &&
    model &&
    catalogSupportsReasoning(model, openrouterModels.includes(model))
      ? catalogSupportedReasoningEfforts(
          model,
          getOpenRouterSupportedReasoningEfforts(model),
        )
      : [];
  const openRouterReasoningEffortValue: OpenRouterReasoningEffort =
    normalizeReasoningEffortForOpenRouterModel(model, reasoning_effort) ??
    'none';
  const zaiSupportedReasoningEfforts =
    chatProvider === 'zai' && model
      ? getZaiSupportedReasoningEfforts(model)
      : [];
  const isZaiReasoningEffortModelSelected =
    zaiSupportedReasoningEfforts.length > 0;
  const zaiReasoningEffortValue: ZaiReasoningEffort =
    normalizeReasoningEffortForZaiModel(model, reasoning_effort) ?? 'none';
  const getResponseLengthOptionLabel = (length: ChatResponseLength): string => {
    const label = RESPONSE_LENGTH_LABELS[length];
    const baseTokens = RESPONSE_LENGTH_BASE_TOKENS[length];

    if (!isOpenAIGPT5ModelSelected) {
      return `${label} (${baseTokens} tokens)`;
    }

    return `${label} (OpenAI reasoning auto, starts at ${baseTokens})`;
  };

  return (
    <>
      <header>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h1>Simple AI Chat</h1>
          <div>
            <button
              onClick={() => setShowSettings(true)}
              style={{
                backgroundColor: '#2e997d',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '4px',
                marginRight: '8px',
              }}
            >
              設定
            </button>
            <button
              onClick={clearChatHistory}
              style={{
                backgroundColor: '#e01e5a',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '4px',
              }}
            >
              履歴クリア
            </button>
          </div>
        </div>
      </header>

      <div className="container">
        <div id="chat-container" className="section">
          <h2>チャット</h2>
          <div>
            選択中のモデル：{chatProvider} / {model}
          </div>
          {visionSupportLevel === 'unknown' && (
            <div style={{ color: '#6b7280' }}>
              この endpoint / model
              の画像対応は事前判定できません。画像送信は試せますが、実行時に失敗する場合があります。
            </div>
          )}
          {selectedVoiceEngine !== 'none' && (
            <div style={{ color: '#2e997d' }}>
              音声合成: 有効 ({VOICE_ENGINE_CONFIGS[selectedVoiceEngine].name})
            </div>
          )}
          {enableAvatarGeneration && geminiImageApiKey && (
            <div style={{ color: '#28a745' }}>
              AI画像生成: 有効 (Gemini-2.5-Flash-Image)
            </div>
          )}
          {isSpeaking && (
            <div style={{ color: '#1e90ff', fontWeight: 'bold' }}>
              🔊 音声再生中...
            </div>
          )}
          {isGeneratingAvatar && (
            <div style={{ color: '#28a745', fontWeight: 'bold' }}>
              🎨 アバター画像を生成中...
            </div>
          )}
          {requiresApiKey && !apiKey && (
            <div style={{ color: '#e01e5a' }}>
              API Keyが設定されていません。
            </div>
          )}

          {/* チャットメッセージの表示 */}
          <div id="messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`message ${msg.role}`}>
                <img
                  src={msg.role === 'user' ? defaultUserIcon : avatarImageUrl}
                  alt={`${msg.role} avatar`}
                  className="message-avatar"
                />
                <div className="message-content">
                  {msg.kind === 'text' && <div>{msg.content}</div>}
                  {msg.kind === 'image' && (
                    <img
                      src={msg.dataUrl}
                      alt="Attached"
                      style={{
                        maxWidth: '200px',
                        display: 'block',
                        marginTop: '8px',
                        borderRadius: '8px',
                      }}
                    />
                  )}
                </div>
              </div>
            ))}
            {/* assistant's partial response */}
            {partialTextBuffer && (
              <div className="message assistant assistant-partial">
                <img
                  src={avatarImageUrl}
                  alt="assistant avatar"
                  className="message-avatar"
                />
                <div className="message-content">{partialTextBuffer}</div>
              </div>
            )}
          </div>

          <div className="input-area" style={{ marginTop: '1rem' }}>
            <input
              type="text"
              id="user-input"
              placeholder={
                isConfigured ? 'メッセージを入力...' : '設定を完了してください'
              }
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={!isConfigured}
            />

            {/* 画像添付 */}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={!isConfigured || !supportsVision}
              style={{ width: '180px' }}
            />

            {/* 送信ボタン */}
            <button
              id="send-btn"
              onClick={handleSendMessage}
              disabled={!isConfigured}
            >
              送信
            </button>
          </div>
          {imageDataUrl && <img src={imageDataUrl} alt="preview" />}
        </div>
      </div>

      {showSettings && (
        <div className="modal-overlay">
          <div
            className="modal-content"
            style={{
              height: '80vh',
              maxHeight: '90vh',
              minHeight: '500px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <h2 style={{ marginBottom: '16px' }}>設定</h2>

            {/* Tab Headers */}
            <div
              style={{
                display: 'flex',
                borderBottom: '2px solid #ddd',
                marginBottom: '20px',
              }}
            >
              <button
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor:
                    activeTab === 'llm' ? '#2e997d' : 'transparent',
                  color: activeTab === 'llm' ? '#fff' : '#333',
                  border: 'none',
                  borderBottom:
                    activeTab === 'llm' ? '3px solid #2e997d' : 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: activeTab === 'llm' ? 'bold' : 'normal',
                  transition: 'all 0.3s ease',
                }}
                onClick={() => setActiveTab('llm')}
              >
                LLM設定
              </button>
              <button
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor:
                    activeTab === 'voice' ? '#2e997d' : 'transparent',
                  color: activeTab === 'voice' ? '#fff' : '#333',
                  border: 'none',
                  borderBottom:
                    activeTab === 'voice' ? '3px solid #2e997d' : 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: activeTab === 'voice' ? 'bold' : 'normal',
                  transition: 'all 0.3s ease',
                }}
                onClick={() => setActiveTab('voice')}
              >
                音声設定
              </button>
              <button
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor:
                    activeTab === 'avatar' ? '#2e997d' : 'transparent',
                  color: activeTab === 'avatar' ? '#fff' : '#333',
                  border: 'none',
                  borderBottom:
                    activeTab === 'avatar' ? '3px solid #2e997d' : 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: activeTab === 'avatar' ? 'bold' : 'normal',
                  transition: 'all 0.3s ease',
                }}
                onClick={() => setActiveTab('avatar')}
              >
                アバター設定
              </button>
            </div>

            {/* Tab Content */}
            <div
              style={{
                flex: '1 1 auto',
                overflowY: 'auto',
                paddingRight: '8px',
                minHeight: '0',
              }}
            >
              {activeTab === 'llm' ? (
                <div>
                  {/* LLM Settings */}
                  {chatProvider === 'gemini-nano' ? (
                    <div style={{ marginBottom: '12px', color: '#495057' }}>
                      Gemini Nano はブラウザ内蔵 AI を使うため API Key
                      は不要です。
                    </div>
                  ) : (
                    <>
                      <label htmlFor="apiKey">
                        {requiresApiKey ? 'API Key:' : 'API Key (optional):'}
                      </label>
                      <input
                        type="password"
                        id="apiKey"
                        placeholder={
                          requiresApiKey ? '...' : '未入力で送信可能'
                        }
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                      />
                    </>
                  )}

                  <label htmlFor="systemPrompt">System Prompt:</label>
                  <textarea
                    id="systemPrompt"
                    placeholder={DEFAULT_SYSTEM_PROMPT}
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                  />

                  <label htmlFor="chatProvider">Chat Provider:</label>
                  <select
                    id="chatProvider"
                    value={chatProvider}
                    onChange={(e) =>
                      setChatProvider(e.target.value as ChatProvider)
                    }
                  >
                    <option value="openai">OpenAI</option>
                    <option value="gemini">Gemini</option>
                    <option value="gemini-nano">Gemini Nano</option>
                    <option value="claude">Claude</option>
                    <option value="zai">Z.ai</option>
                    <option value="kimi">Kimi</option>
                    <option value="xai">xAI</option>
                    <option value="deepseek">DeepSeek</option>
                    <option value="mistral">Mistral</option>
                    <option value="sakana" disabled>
                      Sakana AI (Node/backend only)
                    </option>
                    <option value="sarashina" disabled>
                      Sarashina (Node/backend only)
                    </option>
                    <option value="plamo">PLaMo</option>
                    <option value="openrouter">OpenRouter</option>
                    <option value="openai-compatible">OpenAI-Compatible</option>
                  </select>

                  {chatProvider === 'openai-compatible' ? (
                    <LocalLlmSetup
                      effort={openAICompatibleReasoningEffort}
                      onEffortChange={setOpenAICompatibleReasoningEffort}
                      endpoint={openAICompatibleEndpoint}
                      onEndpointChange={setOpenAICompatibleEndpoint}
                      model={model}
                      onModelChange={setModel}
                      apiKey={apiKey}
                    />
                  ) : chatProvider === 'openrouter' ? (
                    <OpenRouterModelPicker
                      hiddenModelIds={OPENROUTER_DEPRECATED_MODELS}
                      value={model}
                      onChange={setModel}
                      curatedModels={[
                        ...new Set([
                          ...openrouterModels,
                          ...openRouterDynamicState.models,
                        ]),
                      ].map((id) => ({ id }))}
                      locale="ja"
                    />
                  ) : (
                    <>
                      <label htmlFor="model">Model:</label>
                      <select
                        id="model"
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                      >
                        {chatProvider === 'openai' &&
                          openaiModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        {chatProvider === 'gemini' &&
                          geminiModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        {chatProvider === 'gemini-nano' &&
                          geminiNanoModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        {chatProvider === 'claude' &&
                          claudeModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        {chatProvider === 'zai' &&
                          zaiModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        {chatProvider === 'kimi' &&
                          !kimiModels.includes(model) && (
                            <option value={model}>{model} (deprecated)</option>
                          )}
                        {chatProvider === 'kimi' &&
                          kimiModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        {chatProvider === 'xai' &&
                          xaiModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        {chatProvider === 'deepseek' &&
                          deepseekModels.map((m) => (
                            <option key={m} value={m}>
                              {deepseekModelLabels[m] ?? m}
                            </option>
                          ))}
                        {chatProvider === 'mistral' &&
                          !mistralModels.includes(model) && (
                            <option value={model}>{model} (deprecated)</option>
                          )}
                        {chatProvider === 'mistral' &&
                          mistralModels.map((m) => (
                            <option key={m} value={m}>
                              {m === 'deepseek-v4-1-flash-1017' ? `${m} (preview)` : m}
                            </option>
                          ))}
                        {chatProvider === 'sarashina' &&
                          sarashinaModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        {chatProvider === 'sakana' &&
                          sakanaModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        {chatProvider === 'plamo' &&
                          plamoModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                      </select>
                    </>
                  )}

                  {chatProvider === 'gemini-nano' && (
                    <div
                      style={{
                        marginTop: '8px',
                        padding: '12px',
                        borderRadius: '8px',
                        backgroundColor: '#f8f9fa',
                      }}
                    >
                      <div style={{ fontWeight: 600, marginBottom: '6px' }}>
                        Chrome Built-in AI
                      </div>
                      <div style={{ fontSize: '0.95rem', marginBottom: '8px' }}>
                        API Key は不要です。Chrome 138+ で Built-in AI
                        を有効化して利用します。
                      </div>
                      <div style={{ fontSize: '0.95rem', marginBottom: '8px' }}>
                        {geminiNano.statusText ||
                          'Built-in AI の状態を確認中です。'}
                      </div>
                      {geminiNano.status === 'downloadable' && (
                        <button
                          type="button"
                          onClick={geminiNano.prepareModel}
                          disabled={geminiNano.isPreparing}
                        >
                          Prepare Model
                        </button>
                      )}
                      {geminiNano.status === 'downloading' &&
                        geminiNano.downloadProgress != null && (
                          <div style={{ marginTop: '8px' }}>
                            Download progress: {geminiNano.downloadProgress}%
                          </div>
                        )}
                      <div style={{ marginTop: '8px', fontSize: '0.9rem' }}>
                        Chrome 138+ が必要です。`chrome://flags` を開き、
                        `#optimization-guide-on-device-model` と
                        `#prompt-api-for-gemini-nano` を `Enabled`
                        に設定してから Chrome を再起動してください。
                      </div>
                      <div style={{ marginTop: '8px', fontSize: '0.9rem' }}>
                        フラグ有効化後に `Prepare Model` を押すとモデルの
                        ダウンロードが始まります。初回ダウンロードには数分かかる
                        場合があります。
                      </div>
                    </div>
                  )}

                  {chatProvider === 'zai' && (
                    <div style={{ marginTop: '16px' }}>
                      <label htmlFor="zaiReasoningEffort">
                        Z.ai Reasoning Effort:
                      </label>
                      <select
                        id="zaiReasoningEffort"
                        value={zaiReasoningEffortValue}
                        disabled={!isZaiReasoningEffortModelSelected}
                        onChange={(e) =>
                          setReasoningEffort(
                            e.target.value as ZaiReasoningEffort,
                          )
                        }
                      >
                        {!isZaiReasoningEffortModelSelected && (
                          <option value="none">Not available</option>
                        )}
                        {zaiSupportedReasoningEfforts.map((effort) => (
                          <option key={effort} value={effort}>
                            {effort === 'none'
                              ? 'None (fastest)'
                              : effort === 'xhigh'
                                ? 'XHigh'
                                : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                          </option>
                        ))}
                      </select>
                      <div
                        style={{
                          marginTop: '6px',
                          marginBottom: '12px',
                          color: '#666',
                          fontSize: '12px',
                        }}
                      >
                        {model && isZaiAlwaysThinkingModel(model)
                          ? 'Thinking is required. The default effort is Low.'
                          : isZaiReasoningEffortModelSelected
                            ? 'GLM-5.2 defaults to None. Aliases are normalized to the effective API effort.'
                            : 'This model has no configurable reasoning effort.'}
                      </div>
                    </div>
                  )}

                  {chatProvider === 'kimi' && (
                    <>
                      {isKimiReasoningEffortModelSelected && (
                        <>
                          <label htmlFor="kimiReasoningEffort">
                            Kimi Reasoning Effort:
                          </label>
                          <select
                            id="kimiReasoningEffort"
                            value={kimiReasoningEffortValue}
                            onChange={(e) =>
                              setReasoningEffort(
                                e.target.value as KimiReasoningEffort,
                              )
                            }
                          >
                            {kimiSupportedReasoningEfforts.map((effort) => (
                              <option key={effort} value={effort}>
                                {effort === 'max'
                                  ? 'Max (API default)'
                                  : effort.charAt(0).toUpperCase() +
                                    effort.slice(1)}
                              </option>
                            ))}
                          </select>
                          <div
                            style={{
                              marginTop: '6px',
                              marginBottom: '12px',
                              color: '#666',
                              fontSize: '12px',
                            }}
                          >
                            Kimi K3 and K3.1 Pro always reason. Use Low for
                            shorter reasoning, or Max to keep the API default.
                          </div>
                        </>
                      )}
                      <label htmlFor="kimiBaseUrl">Base URL (optional):</label>
                      <input
                        id="kimiBaseUrl"
                        type="text"
                        placeholder="https://api.moonshot.ai/v1"
                        value={kimiBaseUrl}
                        onChange={(e) => setKimiBaseUrl(e.target.value)}
                      />
                    </>
                  )}

                  {chatProvider === 'mistral' &&
                    mistralSupportedReasoningEfforts.length > 0 && (
                      <div>
                        <label htmlFor="mistralReasoningEffort">
                          Mistral Reasoning Effort:
                        </label>
                        <select
                          id="mistralReasoningEffort"
                          value={mistralReasoningEffortValue ?? ''}
                          onChange={(e) =>
                            setReasoningEffort(
                              e.target.value as MistralReasoningEffort,
                            )
                          }
                        >
                          {mistralSupportedReasoningEfforts.map((effort) => (
                            <option key={effort} value={effort}>
                              {effort === 'none'
                                ? 'None (fastest)'
                                : effort.charAt(0).toUpperCase() +
                                  effort.slice(1)}
                            </option>
                          ))}
                        </select>
                        {model === MODEL_MISTRAL_ZAI_GLM_5_3_FLASH && (
                          <p>
                            GLM-5.3
                            Flashは思考を無効にできません。初期値はLowです。
                          </p>
                        )}
                      </div>
                    )}

                  {chatProvider === 'deepseek' && (
                    <>
                      <label htmlFor="deepSeekReasoningEffort">
                        DeepSeek Reasoning Effort:
                      </label>
                      <select
                        id="deepSeekReasoningEffort"
                        value={deepSeekReasoningEffortValue}
                        onChange={(e) =>
                          setReasoningEffort(
                            e.target.value as DeepSeekReasoningEffort,
                          )
                        }
                      >
                        {deepSeekSupportedReasoningEfforts.map((effort) => (
                          <option key={effort} value={effort}>
                            {effort === 'none'
                              ? 'None (fastest)'
                              : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                          </option>
                        ))}
                      </select>
                      <div
                        style={{
                          marginTop: '6px',
                          marginBottom: '12px',
                          color: '#666',
                          fontSize: '12px',
                        }}
                      >
                        None disables thinking for responsive chat. Thinking
                        with tool calling is not supported yet.
                      </div>
                    </>
                  )}

                  {chatProvider === 'openrouter' && (
                    <>
                      <label htmlFor="openRouterBaseUrl">
                        Base URL (optional):
                      </label>
                      <input
                        id="openRouterBaseUrl"
                        type="text"
                        placeholder="https://openrouter.ai/api/v1"
                        value={openRouterBaseUrl}
                        onChange={(e) => setOpenRouterBaseUrl(e.target.value)}
                      />
                      {catalogSupportsReasoning(
                        model,
                        openrouterModels.includes(model),
                      ) &&
                        openRouterSupportedReasoningEfforts.length > 0 && (
                          <>
                            <label htmlFor="openRouterReasoningEffort">
                              Reasoning Effort:
                            </label>
                            <select
                              id="openRouterReasoningEffort"
                              value={openRouterReasoningEffortValue}
                              disabled={
                                openRouterSupportedReasoningEfforts.length === 0
                              }
                              onChange={(e) =>
                                setReasoningEffort(
                                  e.target.value as OpenRouterReasoningEffort,
                                )
                              }
                            >
                              {openRouterSupportedReasoningEfforts.length ===
                                0 && (
                                <option value="none">Not available</option>
                              )}
                              {openRouterSupportedReasoningEfforts.map(
                                (effort) => (
                                  <option key={effort} value={effort}>
                                    {effort === 'none'
                                      ? 'None (fastest)'
                                      : effort === 'xhigh'
                                        ? 'XHigh'
                                        : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                                  </option>
                                ),
                              )}
                            </select>
                            <div
                              style={{
                                marginTop: '6px',
                                marginBottom: '12px',
                                color: '#666',
                                fontSize: '12px',
                              }}
                            >
                              {openRouterSupportedReasoningEfforts.includes('none')
                                ? 'Choose None to disable reasoning.'
                                : 'Choose a supported reasoning effort for this model.'}
                            </div>
                          </>
                        )}
                      <p>
                        モデル一覧はOpenRouter公式のカタログから取得しています。カスタムのBase
                        URL経由で利用できるかどうかは確認していません。
                      </p>
                      {!catalogSupportsReasoning(
                        model,
                        openrouterModels.includes(model),
                      ) && (
                        <p>
                          カタログとSDKの両方で対応を確認できないモデルでは、推論の設定を使えません。
                        </p>
                      )}
                    </>
                  )}

                  <label htmlFor="responseLength">Response Length:</label>
                  <select
                    id="responseLength"
                    value={responseLength}
                    disabled={isOpenAIGPT5ModelSelected}
                    onChange={(e) =>
                      setResponseLength(e.target.value as ChatResponseLength)
                    }
                  >
                    <option value={CHAT_RESPONSE_LENGTH.VERY_SHORT}>
                      {getResponseLengthOptionLabel(
                        CHAT_RESPONSE_LENGTH.VERY_SHORT,
                      )}
                    </option>
                    <option value={CHAT_RESPONSE_LENGTH.SHORT}>
                      {getResponseLengthOptionLabel(CHAT_RESPONSE_LENGTH.SHORT)}
                    </option>
                    <option value={CHAT_RESPONSE_LENGTH.MEDIUM}>
                      {getResponseLengthOptionLabel(
                        CHAT_RESPONSE_LENGTH.MEDIUM,
                      )}
                    </option>
                    <option value={CHAT_RESPONSE_LENGTH.LONG}>
                      {getResponseLengthOptionLabel(CHAT_RESPONSE_LENGTH.LONG)}
                    </option>
                    <option value={CHAT_RESPONSE_LENGTH.VERY_LONG}>
                      {getResponseLengthOptionLabel(
                        CHAT_RESPONSE_LENGTH.VERY_LONG,
                      )}
                    </option>
                    <option value={CHAT_RESPONSE_LENGTH.DEEP}>
                      {getResponseLengthOptionLabel(CHAT_RESPONSE_LENGTH.DEEP)}
                    </option>
                  </select>
                  {isOpenAIGPT5ModelSelected && (
                    <div
                      style={{
                        marginTop: '6px',
                        color: '#666',
                        fontSize: '12px',
                      }}
                    >
                      OpenAI推論モデルではこのサンプルは Very Short と Casual
                      に固定し、最小 reasoning で一言に近い応答を優先します。
                    </div>
                  )}

                  {chatProvider === 'xai' && (
                    <div style={{ marginTop: '16px' }}>
                      <label htmlFor="xaiReasoningEffort">
                        xAI Reasoning Effort:
                      </label>
                      <select
                        id="xaiReasoningEffort"
                        value={xaiReasoningEffortValue}
                        disabled={!isXaiReasoningEffortModelSelected}
                        onChange={(e) =>
                          setReasoningEffort(
                            e.target.value as ReasoningEffortLevel,
                          )
                        }
                      >
                        {xaiSupportedReasoningEfforts.map((effort) => (
                          <option key={effort} value={effort}>
                            {effort === 'none'
                              ? 'None'
                              : effort === 'xhigh'
                                ? 'XHigh'
                                : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                          </option>
                        ))}
                      </select>
                      <div
                        style={{
                          marginTop: '6px',
                          color: '#666',
                          fontSize: '12px',
                        }}
                      >
                        {isXaiReasoningEffortModelSelected
                          ? model === 'grok-4.6' || model === 'grok-4.7'
                            ? 'Grok 4.6 and 4.7 use low by default and also support xhigh.'
                            : model === 'grok-4.5'
                              ? 'Grok 4.5 uses low by default; none is not supported.'
                              : 'Grok 4.3 uses none by default for lower latency.'
                          : 'This xAI model does not support reasoning_effort.'}
                      </div>
                    </div>
                  )}

                  {chatProvider === 'claude' && (
                    <div style={{ marginTop: '16px' }}>
                      <label htmlFor="claudeReasoningEffort">
                        Claude Reasoning Effort:
                      </label>
                      <select
                        id="claudeReasoningEffort"
                        value={claudeReasoningEffortValue ?? ''}
                        disabled={!isClaudeReasoningEffortModelSelected}
                        onChange={(e) =>
                          setReasoningEffort(
                            e.target.value as ClaudeReasoningEffort,
                          )
                        }
                      >
                        {!isClaudeReasoningEffortModelSelected && (
                          <option value="">Not available</option>
                        )}
                        {claudeSupportedReasoningEfforts.map((effort) => (
                          <option key={effort} value={effort}>
                            {effort === 'low'
                              ? 'Low (fastest)'
                              : effort === claudeApiDefaultEffort
                                ? claudeApiDefaultEffort === 'medium'
                                  ? 'Medium (API default)'
                                  : 'High (API default)'
                                : effort === 'xhigh'
                                  ? 'XHigh'
                                  : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                          </option>
                        ))}
                      </select>
                      <div
                        style={{
                          marginTop: '6px',
                          color: '#666',
                          fontSize: '12px',
                        }}
                      >
                        {isClaudeReasoningEffortModelSelected
                          ? 'Mapped to Claude output_config.effort. Lower effort prioritizes latency and token efficiency.'
                          : 'The selected Claude model does not expose configurable effort.'}
                      </div>
                    </div>
                  )}

                  {chatProvider === 'gemini' && (
                    <div style={{ marginTop: '16px' }}>
                      <label htmlFor="geminiReasoningEffort">
                        Gemini Reasoning Effort:
                      </label>
                      <select
                        id="geminiReasoningEffort"
                        value={geminiReasoningEffortValue ?? ''}
                        disabled={!isGeminiReasoningEffortModelSelected}
                        onChange={(e) =>
                          setReasoningEffort(
                            e.target.value as GeminiReasoningEffort,
                          )
                        }
                      >
                        {!isGeminiReasoningEffortModelSelected && (
                          <option value="">Not available</option>
                        )}
                        {geminiSupportedReasoningEfforts.map((effort) => (
                          <option key={effort} value={effort}>
                            {effort === 'minimal'
                              ? 'Minimal (fastest)'
                              : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                          </option>
                        ))}
                      </select>
                      <div
                        style={{
                          marginTop: '6px',
                          color: '#666',
                          fontSize: '12px',
                        }}
                      >
                        {isGeminiReasoningEffortModelSelected
                          ? geminiSupportedReasoningEfforts.includes('minimal')
                            ? 'Mapped to Gemini thinkingLevel. Minimal is optimized for chat latency.'
                            : 'Mapped to Gemini thinkingLevel. Low is the minimum supported level for this model.'
                          : 'Gemini 2.5 uses thinkingBudget; other models may not expose configurable thinkingLevel.'}
                      </div>
                    </div>
                  )}

                  {/* GPT-5 specific settings */}
                  {isOpenAIGPT5ModelSelected && (
                    <div style={{ marginTop: '16px' }}>
                      <hr />
                      <div style={{ marginTop: '16px', marginBottom: '16px' }}>
                        <h3 style={{ marginTop: 0 }}>
                          OpenAI Reasoning Settings
                        </h3>

                        <label htmlFor="gpt5Preset">Preset:</label>
                        <select
                          id="gpt5Preset"
                          value={gpt5Preset}
                          disabled
                          onChange={(e) =>
                            setGpt5Preset(
                              e.target.value as GPT5PresetKey | 'custom',
                            )
                          }
                        >
                          <option value="casual">
                            Casual - Lowest supported reasoning for quick chats
                          </option>
                          <option value="balanced">
                            Balanced - For business tasks and problem solving
                          </option>
                          <option value="expert">
                            Expert - Deep reasoning for complex analysis
                          </option>
                          <option value="custom">
                            Custom - Configure manually
                          </option>
                        </select>

                        {gpt5Preset === 'custom' && (
                          <>
                            <label htmlFor="verbosity">Verbosity:</label>
                            <select
                              id="verbosity"
                              value={verbosity}
                              onChange={(e) =>
                                setVerbosity(
                                  e.target.value as 'low' | 'medium' | 'high',
                                )
                              }
                            >
                              <option value="low">Low</option>
                              <option value="medium">Medium</option>
                              <option value="high">High</option>
                            </select>

                            <label htmlFor="reasoning_effort">
                              Reasoning Effort:
                            </label>
                            <select
                              id="reasoning_effort"
                              value={reasoning_effort}
                              onChange={(e) =>
                                setReasoningEffort(
                                  e.target.value as ReasoningEffortLevel,
                                )
                              }
                            >
                              {allowsNoneReasoningEffort ? (
                                <option value="none">None</option>
                              ) : allowsMinimalReasoningEffort ? (
                                <option value="minimal">Minimal</option>
                              ) : null}
                              {allowsLowReasoningEffort && (
                                <option value="low">Low</option>
                              )}
                              <option value="medium">Medium</option>
                              {!isGPT62Model(model) && (
                                <option value="high">High</option>
                              )}
                              {allowsXHighReasoningEffort && (
                                <option value="xhigh">XHigh</option>
                              )}
                              {allowsMaxReasoningEffort && (
                                <option value="max">Max</option>
                              )}
                            </select>
                          </>
                        )}

                        <label htmlFor="gpt5EndpointPreference">
                          Endpoint Preference:
                        </label>
                        <select
                          id="gpt5EndpointPreference"
                          value={
                            isResponsesOnlyOpenAIGPT5ModelSelected
                              ? 'responses'
                              : gpt5EndpointPreference
                          }
                          onChange={(e) =>
                            setGpt5EndpointPreference(
                              e.target.value as 'chat' | 'responses',
                            )
                          }
                          disabled={isResponsesOnlyOpenAIGPT5ModelSelected}
                        >
                          <option value="chat">Chat Completions API</option>
                          <option value="responses">Responses API</option>
                        </select>
                        {model === MODEL_GPT_6_1_SOL && (
                          <p>
                            Responses API is the default and is required for
                            tools. Tool-free Chat Completions supports low,
                            medium, high, xhigh, and max reasoning.
                          </p>
                        )}
                        {model === MODEL_GPT_6_3_ASTRA && (
                          <p>
                            Responses API is the default and is used for tools.
                            GPT-6.3 Astra exposes low, medium, high, xhigh, and
                            max reasoning; none and minimal map to low.
                          </p>
                        )}
                        {isGPT62Model(model) && (
                          <p>
                            Responses API is the default and is required for
                            tools. GPT-6.2 exposes Low and Medium reasoning;
                            other levels are normalized to this range.
                          </p>
                        )}
                        {isResponsesOnlyOpenAIGPT5ModelSelected && (
                          <div
                            style={{
                              marginTop: '6px',
                              color: '#666',
                              fontSize: '12px',
                            }}
                          >
                            このモデルではResponses APIを使用します。
                          </div>
                        )}
                      </div>
                      <hr />
                    </div>
                  )}

                  <div style={{ marginTop: '8px' }}>
                    <label htmlFor="enableDeepWikiMcp">
                      DeepWiki MCPを有効にする:
                    </label>
                    <input
                      type="checkbox"
                      id="enableDeepWikiMcp"
                      checked={enableDeepWikiMcp}
                      onChange={(e) => setEnableDeepWikiMcp(e.target.checked)}
                      disabled={!isMcpSupportedProvider}
                      style={{ marginLeft: '8px' }}
                    />
                    {!isMcpSupportedProvider && (
                      <div style={{ color: '#e01e5a', marginTop: '4px' }}>
                        現在のプロバイダーはMCP非対応のため使用できません。
                      </div>
                    )}
                  </div>
                </div>
              ) : activeTab === 'voice' ? (
                <div>
                  {/* Voice Settings */}
                  <h3 style={{ marginTop: '0', marginBottom: '16px' }}>
                    音声設定
                  </h3>

                  <label
                    htmlFor="voiceEngine"
                    style={{ marginTop: '16px', display: 'block' }}
                  >
                    音声エンジン:
                  </label>
                  <select
                    id="voiceEngine"
                    value={selectedVoiceEngine}
                    onChange={(e) =>
                      setSelectedVoiceEngine(e.target.value as VoiceEngineType)
                    }
                    style={{ width: '100%', marginBottom: '12px' }}
                  >
                    {Object.entries(VOICE_ENGINE_CONFIGS).map(
                      ([key, config]) => (
                        <option key={key} value={key}>
                          {config.name}
                        </option>
                      ),
                    )}
                  </select>

                  {selectedVoiceEngine !== 'none' &&
                    selectedVoiceEngine !== 'aniwaffle' &&
                    VOICE_ENGINE_CONFIGS[selectedVoiceEngine].needsApiKey && (
                      <>
                        <label
                          htmlFor="voiceApiKey"
                          style={{ marginTop: '16px', display: 'block' }}
                        >
                          {selectedVoiceEngine === 'minimax'
                            ? 'MiniMax API Key:'
                            : `${VOICE_ENGINE_CONFIGS[selectedVoiceEngine].name} API Key:`}
                        </label>
                        <input
                          type="password"
                          id="voiceApiKey"
                          placeholder={
                            selectedVoiceEngine === 'minimax'
                              ? 'xxx...'
                              : VOICE_ENGINE_CONFIGS[selectedVoiceEngine]
                                  .placeholder
                          }
                          value={
                            selectedVoiceEngine === 'openRouter'
                              ? openRouterTtsApiKey
                              : voiceApiKeys[selectedVoiceEngine] || ''
                          }
                          onChange={(e) => {
                            // The OpenRouter field edits the LLM key while
                            // the chat provider is OpenRouter.
                            if (
                              selectedVoiceEngine === 'openRouter' &&
                              sharesOpenRouterLlmKey
                            ) {
                              setApiKey(e.target.value);
                              return;
                            }
                            setVoiceApiKeys((prev) => ({
                              ...prev,
                              [selectedVoiceEngine]: e.target.value,
                            }));
                          }}
                          style={{ width: '100%', marginBottom: '8px' }}
                        />

                        {selectedVoiceEngine === 'minimax' && (
                          <>
                            <label
                              htmlFor="minimaxGroupId"
                              style={{ marginTop: '8px', display: 'block' }}
                            >
                              MiniMax Group ID:
                            </label>
                            <input
                              type="password"
                              id="minimaxGroupId"
                              placeholder="1234567890"
                              value={minimaxGroupId}
                              onChange={(e) =>
                                setMinimaxGroupId(e.target.value)
                              }
                              style={{ width: '100%', marginBottom: '8px' }}
                            />

                            <label
                              htmlFor="minimaxModel"
                              style={{ marginTop: '8px', display: 'block' }}
                            >
                              MiniMax Model:
                            </label>
                            <select
                              id="minimaxModel"
                              value={minimaxModel}
                              onChange={(e) =>
                                setMinimaxModel(e.target.value as MinimaxModel)
                              }
                              style={{ width: '100%', marginBottom: '8px' }}
                            >
                              {Object.entries(MINIMAX_MODELS).map(([model]) => (
                                <option key={model} value={model}>
                                  {getTtsModelLabel(model)}
                                </option>
                              ))}
                            </select>
                            <div
                              style={{
                                fontSize: '0.85em',
                                color: '#666',
                                marginBottom: '8px',
                              }}
                            >
                              {MINIMAX_MODELS[minimaxModel]}
                            </div>

                            <div
                              style={{
                                marginTop: '12px',
                                padding: '12px',
                                backgroundColor: '#f8f9ff',
                                borderRadius: '8px',
                                border: '1px solid #dbe4ff',
                              }}
                            >
                              <div
                                style={{
                                  fontWeight: 'bold',
                                  marginBottom: '8px',
                                  color: '#3b5bdb',
                                }}
                              >
                                MiniMax 音声パラメータ
                              </div>

                              <label
                                htmlFor="minimaxLanguageBoost"
                                style={{
                                  marginTop: '4px',
                                  display: 'block',
                                }}
                              >
                                Language Boost:
                              </label>
                              <input
                                type="text"
                                id="minimaxLanguageBoost"
                                placeholder="例: Japanese（未入力で既定のまま）"
                                value={minimaxLanguageBoost}
                                onChange={(e) =>
                                  setMinimaxLanguageBoost(e.target.value)
                                }
                                style={{ width: '100%', marginBottom: '8px' }}
                              />

                              <label
                                htmlFor="minimaxSpeed"
                                style={{ marginTop: '4px', display: 'block' }}
                              >
                                スピード (1.0 = 標準):
                              </label>
                              <input
                                type="number"
                                id="minimaxSpeed"
                                step="0.05"
                                min="0.1"
                                max="3.0"
                                placeholder="未指定でスタイルに応じた自動値"
                                value={minimaxSpeed}
                                onChange={(e) =>
                                  setMinimaxSpeed(e.target.value)
                                }
                                style={{ width: '100%', marginBottom: '8px' }}
                              />

                              <label
                                htmlFor="minimaxVolume"
                                style={{ marginTop: '4px', display: 'block' }}
                              >
                                ボリューム (1.0 = 標準):
                              </label>
                              <input
                                type="number"
                                id="minimaxVolume"
                                step="0.05"
                                min="0.1"
                                max="3.0"
                                placeholder="未指定で1.0"
                                value={minimaxVolume}
                                onChange={(e) =>
                                  setMinimaxVolume(e.target.value)
                                }
                                style={{ width: '100%', marginBottom: '8px' }}
                              />

                              <label
                                htmlFor="minimaxPitch"
                                style={{ marginTop: '4px', display: 'block' }}
                              >
                                ピッチ (半音単位):
                              </label>
                              <input
                                type="number"
                                id="minimaxPitch"
                                step="1"
                                min="-12"
                                max="12"
                                placeholder="未指定で0"
                                value={minimaxPitch}
                                onChange={(e) =>
                                  setMinimaxPitch(e.target.value)
                                }
                                style={{ width: '100%', marginBottom: '8px' }}
                              />

                              <div
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns: '1fr 1fr',
                                  gap: '8px',
                                }}
                              >
                                <div>
                                  <label
                                    htmlFor="minimaxSampleRate"
                                    style={{
                                      marginTop: '4px',
                                      display: 'block',
                                    }}
                                  >
                                    サンプルレート:
                                  </label>
                                  <select
                                    id="minimaxSampleRate"
                                    value={minimaxSampleRate}
                                    onChange={(e) =>
                                      setMinimaxSampleRate(e.target.value)
                                    }
                                    style={{
                                      width: '100%',
                                      marginBottom: '8px',
                                    }}
                                  >
                                    <option value="8000">8,000 Hz</option>
                                    <option value="16000">16,000 Hz</option>
                                    <option value="22050">22,050 Hz</option>
                                    <option value="24000">24,000 Hz</option>
                                    <option value="32000">32,000 Hz</option>
                                    <option value="44100">44,100 Hz</option>
                                  </select>
                                </div>
                                <div>
                                  <label
                                    htmlFor="minimaxBitrate"
                                    style={{
                                      marginTop: '4px',
                                      display: 'block',
                                    }}
                                  >
                                    ビットレート (bps):
                                  </label>
                                  <select
                                    id="minimaxBitrate"
                                    value={minimaxBitrate}
                                    onChange={(e) =>
                                      setMinimaxBitrate(e.target.value)
                                    }
                                    style={{
                                      width: '100%',
                                      marginBottom: '8px',
                                    }}
                                  >
                                    <option value="32000">32,000</option>
                                    <option value="64000">64,000</option>
                                    <option value="128000">128,000</option>
                                    <option value="256000">256,000</option>
                                  </select>
                                </div>
                                <div>
                                  <label
                                    htmlFor="minimaxAudioFormat"
                                    style={{
                                      marginTop: '4px',
                                      display: 'block',
                                    }}
                                  >
                                    オーディオ形式:
                                  </label>
                                  <select
                                    id="minimaxAudioFormat"
                                    value={minimaxAudioFormat}
                                    onChange={(e) =>
                                      setMinimaxAudioFormat(
                                        e.target.value as MinimaxAudioFormat,
                                      )
                                    }
                                    style={{
                                      width: '100%',
                                      marginBottom: '8px',
                                    }}
                                  >
                                    <option value="mp3">MP3</option>
                                    <option value="wav">WAV</option>
                                    <option value="aac">AAC</option>
                                    <option value="pcm">PCM</option>
                                    <option value="flac">FLAC</option>
                                    <option value="ogg">OGG</option>
                                  </select>
                                </div>
                                <div>
                                  <label
                                    htmlFor="minimaxAudioChannel"
                                    style={{
                                      marginTop: '4px',
                                      display: 'block',
                                    }}
                                  >
                                    チャンネル:
                                  </label>
                                  <select
                                    id="minimaxAudioChannel"
                                    value={minimaxAudioChannel}
                                    onChange={(e) =>
                                      setMinimaxAudioChannel(
                                        e.target.value === '2' ? '2' : '1',
                                      )
                                    }
                                    style={{
                                      width: '100%',
                                      marginBottom: '8px',
                                    }}
                                  >
                                    <option value="1">モノラル (1ch)</option>
                                    <option value="2">ステレオ (2ch)</option>
                                  </select>
                                </div>
                              </div>

                              <div
                                style={{
                                  fontSize: '0.8em',
                                  color: '#5c677d',
                                }}
                              >
                                値を空欄にすると MiniMax
                                の既定値（または感情に応じた自動調整）
                                が利用されます。
                              </div>
                            </div>
                          </>
                        )}

                        {selectedVoiceEngine === 'xai' && (
                          <div
                            style={{
                              marginTop: '12px',
                              padding: '12px',
                              backgroundColor: '#f8f9ff',
                              borderRadius: '8px',
                              border: '1px solid #dbe4ff',
                            }}
                          >
                            <div
                              style={{
                                fontWeight: 'bold',
                                marginBottom: '8px',
                                color: '#3b5bdb',
                              }}
                            >
                              xAI TTS parameters
                            </div>

                            <label
                              htmlFor="xaiLanguage"
                              style={{ marginTop: '4px', display: 'block' }}
                            >
                              Language:
                            </label>
                            <input
                              type="text"
                              id="xaiLanguage"
                              placeholder="auto"
                              value={xaiLanguage}
                              onChange={(e) => setXaiLanguage(e.target.value)}
                              style={{ width: '100%', marginBottom: '8px' }}
                            />

                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '8px',
                              }}
                            >
                              <div>
                                <label
                                  htmlFor="xaiCodec"
                                  style={{
                                    marginTop: '4px',
                                    display: 'block',
                                  }}
                                >
                                  Codec:
                                </label>
                                <select
                                  id="xaiCodec"
                                  value={xaiCodec}
                                  onChange={(e) => setXaiCodec(e.target.value)}
                                  style={{
                                    width: '100%',
                                    marginBottom: '8px',
                                  }}
                                >
                                  <option value="mp3">MP3</option>
                                  <option value="wav">WAV</option>
                                  <option value="pcm">PCM</option>
                                  <option value="mulaw">Mu-Law</option>
                                  <option value="alaw">A-Law</option>
                                </select>
                              </div>
                              <div>
                                <label
                                  htmlFor="xaiSampleRate"
                                  style={{
                                    marginTop: '4px',
                                    display: 'block',
                                  }}
                                >
                                  Sample Rate:
                                </label>
                                <select
                                  id="xaiSampleRate"
                                  value={xaiSampleRate}
                                  onChange={(e) =>
                                    setXaiSampleRate(e.target.value)
                                  }
                                  style={{
                                    width: '100%',
                                    marginBottom: '8px',
                                  }}
                                >
                                  <option value="8000">8,000 Hz</option>
                                  <option value="16000">16,000 Hz</option>
                                  <option value="22050">22,050 Hz</option>
                                  <option value="24000">24,000 Hz</option>
                                  <option value="44100">44,100 Hz</option>
                                  <option value="48000">48,000 Hz</option>
                                </select>
                              </div>
                            </div>

                            {xaiCodec === 'mp3' && (
                              <>
                                <label
                                  htmlFor="xaiBitRate"
                                  style={{
                                    marginTop: '4px',
                                    display: 'block',
                                  }}
                                >
                                  Bit Rate (bps):
                                </label>
                                <select
                                  id="xaiBitRate"
                                  value={xaiBitRate}
                                  onChange={(e) =>
                                    setXaiBitRate(e.target.value)
                                  }
                                  style={{
                                    width: '100%',
                                    marginBottom: '8px',
                                  }}
                                >
                                  <option value="32000">32,000</option>
                                  <option value="64000">64,000</option>
                                  <option value="96000">96,000</option>
                                  <option value="128000">128,000</option>
                                  <option value="192000">192,000</option>
                                </select>
                              </>
                            )}
                          </div>
                        )}
                      </>
                    )}

                  {selectedVoiceEngine === 'unrealSpeech' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#fff4e6',
                        borderRadius: '8px',
                        border: '1px solid #ffd8a8',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#d9480f',
                        }}
                      >
                        Unreal Speech パラメータ
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="unrealSpeechBitrate"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Bitrate:
                          </label>
                          <input
                            id="unrealSpeechBitrate"
                            type="text"
                            value={unrealSpeechBitrate}
                            onChange={(e) =>
                              setUnrealSpeechBitrate(e.target.value)
                            }
                            placeholder="192k"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="unrealSpeechCodec"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Codec:
                          </label>
                          <select
                            id="unrealSpeechCodec"
                            value={unrealSpeechCodec}
                            onChange={(e) =>
                              setUnrealSpeechCodec(
                                e.target.value as UnrealSpeechCodec,
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="libmp3lame">MP3</option>
                            <option value="pcm_mulaw">PCM μ-law</option>
                            <option value="pcm_s16le">PCM 16-bit</option>
                          </select>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="unrealSpeechSpeed"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Speed:
                          </label>
                          <input
                            id="unrealSpeechSpeed"
                            type="number"
                            step="0.05"
                            value={unrealSpeechSpeed}
                            onChange={(e) =>
                              setUnrealSpeechSpeed(e.target.value)
                            }
                            placeholder="既定値"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="unrealSpeechPitch"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Pitch:
                          </label>
                          <input
                            id="unrealSpeechPitch"
                            type="number"
                            step="0.05"
                            value={unrealSpeechPitch}
                            onChange={(e) =>
                              setUnrealSpeechPitch(e.target.value)
                            }
                            placeholder="既定値"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="unrealSpeechTemperature"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Temperature:
                          </label>
                          <input
                            id="unrealSpeechTemperature"
                            type="number"
                            step="0.05"
                            value={unrealSpeechTemperature}
                            onChange={(e) =>
                              setUnrealSpeechTemperature(e.target.value)
                            }
                            placeholder="既定値"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine === 'elevenLabs' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#f3f0ff',
                        borderRadius: '8px',
                        border: '1px solid #d0bfff',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#5f3dc4',
                        }}
                      >
                        ElevenLabs パラメータ
                      </div>

                      <label
                        htmlFor="elevenLabsSpeaker"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Voice:
                      </label>
                      <select
                        id="elevenLabsSpeaker"
                        value={String(selectedSpeakers.elevenLabs || '')}
                        onChange={(e) =>
                          setSelectedSpeakers((prev) => ({
                            ...prev,
                            elevenLabs: e.target.value,
                          }))
                        }
                        disabled={
                          !voiceApiKeys.elevenLabs ||
                          isFetchingElevenLabsVoices ||
                          elevenLabsVoices.length === 0
                        }
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        {!voiceApiKeys.elevenLabs && (
                          <option value="">API Keyを入力してください</option>
                        )}
                        {voiceApiKeys.elevenLabs &&
                          isFetchingElevenLabsVoices && (
                            <option value="">取得中...</option>
                          )}
                        {voiceApiKeys.elevenLabs &&
                          !isFetchingElevenLabsVoices &&
                          elevenLabsVoices.length === 0 && (
                            <option value="">
                              音声一覧を取得できませんでした
                            </option>
                          )}
                        {elevenLabsVoices.map((voice) => (
                          <option key={voice.voice_id} value={voice.voice_id}>
                            {voice.category
                              ? `${voice.name} (${voice.category})`
                              : voice.name}
                          </option>
                        ))}
                      </select>
                      {elevenLabsVoiceFetchError && (
                        <div
                          style={{
                            fontSize: '0.8em',
                            color: '#c92a2a',
                            marginBottom: '8px',
                          }}
                        >
                          {elevenLabsVoiceFetchError}
                        </div>
                      )}

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="elevenLabsModel"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Model:
                          </label>
                          <select
                            id="elevenLabsModel"
                            value={elevenLabsModel}
                            onChange={(e) => setElevenLabsModel(e.target.value)}
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            {ELEVENLABS_MODELS.map((ttsModel) => (
                              <option key={ttsModel} value={ttsModel}>
                                {getTtsModelLabel(ttsModel)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="elevenLabsOutputFormat"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Output Format:
                          </label>
                          <select
                            id="elevenLabsOutputFormat"
                            value={elevenLabsOutputFormat}
                            onChange={(e) =>
                              setElevenLabsOutputFormat(e.target.value)
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            {ELEVENLABS_OUTPUT_FORMATS.map((format) => (
                              <option key={format} value={format}>
                                {format}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <label
                        htmlFor="elevenLabsLanguageCode"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Language Code:
                      </label>
                      <input
                        id="elevenLabsLanguageCode"
                        type="text"
                        value={elevenLabsLanguageCode}
                        onChange={(e) =>
                          setElevenLabsLanguageCode(e.target.value)
                        }
                        placeholder="ja"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <input
                          type="number"
                          min="0"
                          max="1"
                          step="0.05"
                          value={elevenLabsStability}
                          onChange={(e) =>
                            setElevenLabsStability(e.target.value)
                          }
                          placeholder="Stability"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <input
                          type="number"
                          min="0"
                          max="1"
                          step="0.05"
                          value={elevenLabsSimilarityBoost}
                          onChange={(e) =>
                            setElevenLabsSimilarityBoost(e.target.value)
                          }
                          placeholder="Similarity"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <input
                          type="number"
                          min="0"
                          max="1"
                          step="0.05"
                          disabled={elevenLabsModel === 'eleven_v4'}
                          value={elevenLabsStyle}
                          onChange={(e) => setElevenLabsStyle(e.target.value)}
                          placeholder="Style"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <input
                          type="number"
                          min="0.7"
                          max="1.2"
                          step="0.01"
                          disabled={elevenLabsModel === 'eleven_v4'}
                          value={elevenLabsSpeed}
                          onChange={(e) => setElevenLabsSpeed(e.target.value)}
                          placeholder="Speed"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <input
                          type="number"
                          value={elevenLabsSeed}
                          onChange={(e) => setElevenLabsSeed(e.target.value)}
                          placeholder="Seed"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <select
                          disabled={elevenLabsModel === 'eleven_v4'}
                          value={elevenLabsUseSpeakerBoost}
                          onChange={(e) =>
                            setElevenLabsUseSpeakerBoost(
                              e.target.value as 'default' | 'true' | 'false',
                            )
                          }
                          style={{ width: '100%', marginBottom: '8px' }}
                        >
                          <option value="default">Speaker boost default</option>
                          <option value="true">Speaker boost on</option>
                          <option value="false">Speaker boost off</option>
                        </select>
                      </div>

                      <select
                        value={elevenLabsApplyTextNormalization}
                        onChange={(e) =>
                          setElevenLabsApplyTextNormalization(
                            e.target.value as
                              | 'default'
                              | ElevenLabsApplyTextNormalization,
                          )
                        }
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        <option value="default">
                          Text normalization default
                        </option>
                        <option value="auto">auto</option>
                        <option value="on">on</option>
                        <option value="off">off</option>
                      </select>
                    </div>
                  )}

                  {selectedVoiceEngine === 'fishAudio' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                      }}
                    >
                      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
                        Fish Audio Parameters
                      </div>
                      <label htmlFor="fishAudioSpeaker">Reference Voice:</label>
                      <select
                        id="fishAudioSpeaker"
                        value={String(selectedSpeakers.fishAudio || '')}
                        onChange={(e) =>
                          setSelectedSpeakers((prev) => ({
                            ...prev,
                            fishAudio: e.target.value,
                          }))
                        }
                        disabled={
                          !voiceApiKeys.fishAudio ||
                          isFetchingCatalogVoices ||
                          catalogVoices.length === 0
                        }
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        {!voiceApiKeys.fishAudio && (
                          <option value="">API Keyを入力してください</option>
                        )}
                        {voiceApiKeys.fishAudio && isFetchingCatalogVoices && (
                          <option value="">取得中...</option>
                        )}
                        {voiceApiKeys.fishAudio &&
                          !isFetchingCatalogVoices &&
                          catalogVoices.length === 0 && (
                            <option value="">
                              音声一覧を取得できませんでした
                            </option>
                          )}
                        {catalogVoices.map((voice) => (
                          <option key={voice.id} value={voice.id}>
                            {voice.label}
                          </option>
                        ))}
                      </select>
                      {catalogVoiceFetchError && (
                        <div style={{ color: '#d9534f', marginBottom: '8px' }}>
                          {catalogVoiceFetchError}
                        </div>
                      )}
                      <label htmlFor="fishAudioModel">Model:</label>
                      <select
                        id="fishAudioModel"
                        value={fishAudioModel}
                        onChange={(e) =>
                          setFishAudioModel(e.target.value as FishAudioModel)
                        }
                      >
                        {FISH_AUDIO_MODELS.map((model) => (
                          <option key={model} value={model}>
                            {getTtsModelLabel(model)}
                          </option>
                        ))}
                      </select>
                      <label htmlFor="fishAudioFormat">Format:</label>
                      <select
                        id="fishAudioFormat"
                        value={fishAudioFormat}
                        onChange={(e) =>
                          setFishAudioFormat(e.target.value as FishAudioFormat)
                        }
                      >
                        {FISH_AUDIO_FORMATS.map((format) => (
                          <option key={format} value={format}>
                            {format}
                          </option>
                        ))}
                      </select>
                      <label htmlFor="fishAudioLatency">Latency:</label>
                      <select
                        id="fishAudioLatency"
                        value={fishAudioLatency}
                        onChange={(e) =>
                          setFishAudioLatency(
                            e.target.value as FishAudioLatency,
                          )
                        }
                      >
                        {FISH_AUDIO_LATENCIES.map((latency) => (
                          <option key={latency} value={latency}>
                            {latency}
                          </option>
                        ))}
                      </select>
                      <label htmlFor="fishAudioSampleRate">Sample Rate:</label>
                      <input
                        id="fishAudioSampleRate"
                        type="number"
                        value={fishAudioSampleRate}
                        onChange={(e) => setFishAudioSampleRate(e.target.value)}
                      />
                      <label htmlFor="fishAudioMp3Bitrate">
                        MP3 Bitrate (kbps):
                      </label>
                      <select
                        id="fishAudioMp3Bitrate"
                        value={fishAudioMp3Bitrate}
                        onChange={(e) => setFishAudioMp3Bitrate(e.target.value)}
                      >
                        <option value="64">64</option>
                        <option value="128">128</option>
                        <option value="192">192</option>
                      </select>
                      <label htmlFor="fishAudioSpeed">Speed:</label>
                      <input
                        id="fishAudioSpeed"
                        type="number"
                        min="0.5"
                        max="2"
                        step="0.05"
                        value={fishAudioSpeed}
                        onChange={(e) => setFishAudioSpeed(e.target.value)}
                        placeholder="default"
                      />
                      <p style={{ color: '#666', fontSize: '12px' }}>
                        Development and preview use the Vite Fish Audio proxy.
                        Production must provide equivalent backend routes and
                        keep the API key server-side.
                      </p>
                    </div>
                  )}

                  {selectedVoiceEngine === 'openRouter' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                      }}
                    >
                      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
                        OpenRouter Parameters
                      </div>
                      {sharesOpenRouterLlmKey && (
                        <div
                          style={{
                            fontSize: '0.85em',
                            color: '#666',
                            marginBottom: '8px',
                          }}
                        >
                          LLM設定のOpenRouter API Keyを使います。
                        </div>
                      )}
                      <label htmlFor="openRouterTtsModel">Model:</label>
                      <select
                        id="openRouterTtsModel"
                        value={openRouterTtsModel}
                        onChange={(e) => {
                          setOpenRouterTtsModel(
                            e.target.value as '' | OpenRouterTtsModel,
                          );
                          // A voice belongs to one preview model.
                          setSelectedSpeakers((prev) => ({
                            ...prev,
                            openRouter: '',
                          }));
                        }}
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        <option value="">モデルを選択してください</option>
                        <option value="microsoft/mai-voice-2.1">
                          MAI Voice 2.1（プレビュー）
                        </option>
                        <option value="microsoft/mai-voice-2.1-flash">
                          MAI Voice 2.1 Flash（プレビュー）
                        </option>
                        <option value="elevenlabs/eleven-v4">
                          ElevenLabs v4
                        </option>
                        <option value="elevenlabs/eleven-v4-turbo">
                          ElevenLabs v4 Turbo
                        </option>
                        <option value="qwen/qwen3-tts-1.7b">
                          Qwen3 TTS 1.7B
                        </option>
                        <option value="mistralai/voxtral-mini-tts-3-0">
                          Voxtral TTS 3
                        </option>
                        <option value="mistralai/voxtral-mini-tts-3-1">
                          Voxtral Mini TTS 3.1（プレビュー）
                        </option>
                        <option value="inworld/inworld-tts-2">
                          Inworld TTS-2
                        </option>
                        <option value="inworld/inworld-tts-2-flash">
                          Inworld TTS-2 Flash
                        </option>
                        <option value="resembleai/chatterbox-turbo">
                          Chatterbox Turbo（英語のみ）
                        </option>
                        <option value="resembleai/chatterbox-multilingual">
                          Chatterbox Multilingual
                        </option>
                        <option value="assemblyai/assemblyai-tts-1-1">
                          AssemblyAI TTS 1.1
                        </option>
                      </select>
                      <div
                        style={{
                          fontSize: '0.85em',
                          color: '#666',
                          marginBottom: '8px',
                        }}
                      >
                        MAIモデルは公開プレビュー版で、SLAはなく本番利用は推奨されていません。
                        現時点では日本語の音声がありません。PCM音声をWAV形式で返します。
                        ElevenLabsモデルはMP3形式で返します。
                        Qwen3 TTS 1.7BもMP3形式で、プリセット音声のみ使えます。
                        日本語にはono_annaを選んでください。速度・指示文・参照音声は設定できません。
                        Voxtral TTS 3とVoxtral Mini TTS 3.1の日本語音声にはHarutoを選べます。
                        Voxtral Mini TTS 3.1は公開プレビュー版です。
                        Inworld TTS-2とTTS-2 FlashはOpenRouterのAPI Keyで使えます。
                        Chatterbox Turboは英語専用、Chatterbox Multilingualは日本語を含む23言語に対応し、音声はどちらもdefaultだけです。
                        AssemblyAI TTS 1.1はMP3形式で、どの音声でも対応する25言語を話せます。
                        音声は選択したモデルのカタログから選んでください。
                      </div>
                      <label htmlFor="openRouterSpeaker">Voice:</label>
                      <select
                        id="openRouterSpeaker"
                        value={String(selectedSpeakers.openRouter || '')}
                        onChange={(e) =>
                          setSelectedSpeakers((prev) => ({
                            ...prev,
                            openRouter: e.target.value,
                          }))
                        }
                        disabled={
                          !openRouterTtsApiKey ||
                          !openRouterTtsModel ||
                          isFetchingOpenRouterVoices ||
                          openRouterVoices.length === 0
                        }
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        {!openRouterTtsApiKey ? (
                          <option value="">API Keyを入力してください</option>
                        ) : !openRouterTtsModel ? (
                          <option value="">モデルを選択してください</option>
                        ) : isFetchingOpenRouterVoices ? (
                          <option value="">取得中...</option>
                        ) : openRouterVoices.length === 0 ? (
                          <option value="">
                            音声一覧を取得できませんでした
                          </option>
                        ) : (
                          <option value="">音声を選択してください</option>
                        )}
                        {openRouterVoices.map((voice) => (
                          <option key={voice.id} value={voice.id}>
                            {(openRouterTtsModel === 'mistralai/voxtral-mini-tts-3-0' ||
                              openRouterTtsModel === 'mistralai/voxtral-mini-tts-3-1') &&
                            voice.id === 'voice_3133'
                              ? 'Haruto (Japanese, voice_3133)'
                              : voice.label}
                          </option>
                        ))}
                      </select>
                      {openRouterVoiceFetchError && (
                        <div style={{ color: '#d9534f', marginBottom: '8px' }}>
                          {openRouterVoiceFetchError}
                        </div>
                      )}
                    </div>
                  )}

                  {selectedVoiceEngine === 'cartesia' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                      }}
                    >
                      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
                        Cartesia Parameters
                      </div>
                      <label htmlFor="cartesiaSpeaker">Voice:</label>
                      <select
                        id="cartesiaSpeaker"
                        value={String(selectedSpeakers.cartesia || '')}
                        onChange={(e) =>
                          setSelectedSpeakers((prev) => ({
                            ...prev,
                            cartesia: e.target.value,
                          }))
                        }
                        disabled={
                          !voiceApiKeys.cartesia ||
                          isFetchingCatalogVoices ||
                          catalogVoices.length === 0
                        }
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        {!voiceApiKeys.cartesia && (
                          <option value="">API Keyを入力してください</option>
                        )}
                        {voiceApiKeys.cartesia && isFetchingCatalogVoices && (
                          <option value="">取得中...</option>
                        )}
                        {voiceApiKeys.cartesia &&
                          !isFetchingCatalogVoices &&
                          catalogVoices.length === 0 && (
                            <option value="">
                              音声一覧を取得できませんでした
                            </option>
                          )}
                        {catalogVoices.map((voice) => (
                          <option key={voice.id} value={voice.id}>
                            {voice.label}
                          </option>
                        ))}
                      </select>
                      {catalogVoiceFetchError && (
                        <div style={{ color: '#d9534f', marginBottom: '8px' }}>
                          {catalogVoiceFetchError}
                        </div>
                      )}
                      <label htmlFor="cartesiaModel">Model:</label>
                      <input
                        id="cartesiaModel"
                        list="cartesia-models"
                        type="text"
                        value={cartesiaModel}
                        onChange={(e) => setCartesiaModel(e.target.value)}
                      />
                      <datalist id="cartesia-models">
                        <option value="sonic-3.5" />
                        <option value="sonic-3.6" />
                        <option value="sonic-3.6-2026-08-27" />
                      </datalist>
                      <label htmlFor="cartesiaLanguage">Language:</label>
                      <select
                        id="cartesiaLanguage"
                        value={cartesiaLanguage}
                        onChange={(e) =>
                          setCartesiaLanguage(
                            e.target.value as CartesiaLanguage,
                          )
                        }
                      >
                        {CARTESIA_LANGUAGES.map((language) => (
                          <option key={language} value={language}>
                            {language}
                          </option>
                        ))}
                      </select>
                      <label htmlFor="cartesiaOutputContainer">
                        Output Container:
                      </label>
                      <select
                        id="cartesiaOutputContainer"
                        value={cartesiaOutputContainer}
                        onChange={(e) =>
                          setCartesiaOutputContainer(
                            e.target.value as CartesiaOutputContainer,
                          )
                        }
                      >
                        <option value="wav">wav</option>
                        <option value="mp3">mp3</option>
                      </select>
                      <label htmlFor="cartesiaSampleRate">Sample Rate:</label>
                      <input
                        id="cartesiaSampleRate"
                        type="number"
                        value={cartesiaSampleRate}
                        onChange={(e) => setCartesiaSampleRate(e.target.value)}
                      />
                      <label htmlFor="cartesiaMp3Bitrate">
                        MP3 Bitrate (bps):
                      </label>
                      <input
                        id="cartesiaMp3Bitrate"
                        type="number"
                        value={cartesiaMp3Bitrate}
                        onChange={(e) => setCartesiaMp3Bitrate(e.target.value)}
                      />
                    </div>
                  )}

                  {selectedVoiceEngine === 'inworld' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#e7f5ff',
                        borderRadius: '8px',
                        border: '1px solid #a5d8ff',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#1864ab',
                        }}
                      >
                        Inworld パラメータ
                      </div>

                      <label
                        htmlFor="inworldSpeaker"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Voice:
                      </label>
                      <select
                        id="inworldSpeaker"
                        value={String(selectedSpeakers.inworld || '')}
                        onChange={(e) =>
                          setSelectedSpeakers((prev) => ({
                            ...prev,
                            inworld: e.target.value,
                          }))
                        }
                        disabled={
                          !voiceApiKeys.inworld ||
                          isFetchingInworldVoices ||
                          inworldVoices.length === 0
                        }
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        {!voiceApiKeys.inworld && (
                          <option value="">API Keyを入力してください</option>
                        )}
                        {voiceApiKeys.inworld && isFetchingInworldVoices && (
                          <option value="">取得中...</option>
                        )}
                        {voiceApiKeys.inworld &&
                          !isFetchingInworldVoices &&
                          inworldVoices.length === 0 && (
                            <option value="">
                              音声一覧を取得できませんでした
                            </option>
                          )}
                        {inworldVoices.map((voice) => (
                          <option key={voice.voiceId} value={voice.voiceId}>
                            {voice.displayName || voice.voiceId}
                            {voice.langCode ? ` (${voice.langCode})` : ''}
                          </option>
                        ))}
                      </select>
                      {inworldVoiceFetchError && (
                        <div
                          style={{
                            fontSize: '0.8em',
                            color: '#c92a2a',
                            marginBottom: '8px',
                          }}
                        >
                          {inworldVoiceFetchError}
                        </div>
                      )}

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="inworldModel"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Model:
                          </label>
                          <select
                            id="inworldModel"
                            value={inworldModel}
                            onChange={(e) => setInworldModel(e.target.value)}
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            {INWORLD_MODELS.map((ttsModel) => (
                              <option key={ttsModel} value={ttsModel}>
                                {getTtsModelLabel(ttsModel)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="inworldAudioEncoding"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Audio Encoding:
                          </label>
                          <select
                            id="inworldAudioEncoding"
                            value={inworldAudioEncoding}
                            onChange={(e) =>
                              setInworldAudioEncoding(
                                e.target.value as InworldAudioEncoding,
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            {INWORLD_AUDIO_ENCODINGS.map((encoding) => (
                              <option key={encoding} value={encoding}>
                                {encoding}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <input
                          type="number"
                          value={inworldSampleRateHertz}
                          onChange={(e) =>
                            setInworldSampleRateHertz(e.target.value)
                          }
                          placeholder="Sample rate"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <input
                          type="number"
                          value={inworldBitRate}
                          onChange={(e) => setInworldBitRate(e.target.value)}
                          placeholder="Bit rate"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <input
                          type="number"
                          step="0.05"
                          value={inworldSpeakingRate}
                          onChange={(e) =>
                            setInworldSpeakingRate(e.target.value)
                          }
                          placeholder="Speaking rate"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <input
                          type="text"
                          value={inworldLanguage}
                          onChange={(e) => setInworldLanguage(e.target.value)}
                          placeholder="ja-JP"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <select
                          value={inworldDeliveryMode}
                          disabled={inworldModel === 'inworld-tts-2-flash'}
                          aria-label="Delivery Mode"
                          onChange={(e) =>
                            setInworldDeliveryMode(
                              e.target.value as 'default' | InworldDeliveryMode,
                            )
                          }
                          style={{ width: '100%', marginBottom: '8px' }}
                        >
                          <option value="default">Delivery mode default</option>
                          {INWORLD_DELIVERY_MODES.map((mode) => (
                            <option key={mode} value={mode}>
                              {mode}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          step="0.05"
                          value={inworldTemperature}
                          onChange={(e) =>
                            setInworldTemperature(e.target.value)
                          }
                          placeholder="Temperature"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine === 'deepgram' && (
                    <div>
                      <label htmlFor="deepgramSpeed">Speed (0.5–1.5):</label>
                      <input
                        id="deepgramSpeed"
                        type="number"
                        min="0.5"
                        max="1.5"
                        step="0.05"
                        value={deepgramSpeed}
                        onChange={(e) => setDeepgramSpeed(e.target.value)}
                        placeholder="1.0"
                      />
                      <button
                        type="button"
                        onClick={deepgram.refresh}
                        disabled={deepgram.loading}
                      >
                        {deepgram.loading
                          ? 'Loading voices...'
                          : 'Refresh voices'}
                      </button>
                      <p>
                        English / Japanese one-shot Flux TTS (MP3). Japanese MP3
                        output and speed are documented but not live-verified.
                        Dev/preview uses a Vite proxy; production needs an
                        authenticated backend route.
                      </p>
                      {deepgram.error && <p role="alert">{deepgram.error}</p>}
                    </div>
                  )}
                  {selectedVoiceEngine === 'aniwaffle' && (
                    <div className="aniwaffle-settings">
                      <AniwaffleSettings
                        {...aniwaffleSettings}
                        apiKey={voiceApiKeys.aniwaffle}
                        onApiKeyChange={(value) =>
                          setVoiceApiKeys((prev) => ({
                            ...prev,
                            aniwaffle: value,
                          }))
                        }
                        onApiUrlChange={(apiUrl) =>
                          setAniwaffleSettings((prev) => ({ ...prev, apiUrl }))
                        }
                        onModelChange={(model) =>
                          setAniwaffleSettings((prev) => ({ ...prev, model }))
                        }
                        onSpeakerChange={(speaker) =>
                          setAniwaffleSettings((prev) => ({ ...prev, speaker }))
                        }
                      />
                    </div>
                  )}

                  {selectedVoiceEngine === 'gradium' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#fff4e6',
                        borderRadius: '8px',
                        border: '1px solid #ffd8a8',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#d9480f',
                        }}
                      >
                        Gradium パラメータ
                      </div>

                      <label htmlFor="gradiumModel">Gradium Model:</label>
                      <select
                        id="gradiumModel"
                        value={gradiumModel}
                        onChange={(e) =>
                          setGradiumModel(e.target.value as GradiumModel)
                        }
                      >
                        <option value="default">Production (default)</option>
                        <option value="gradium-tts-beta">
                          現在はdefaultの別名・今後のベータ版を利用（任意）
                        </option>
                      </select>
                      <label
                        htmlFor="gradiumOutputFormat"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Output Format:
                      </label>
                      <select
                        id="gradiumOutputFormat"
                        value={gradiumOutputFormat}
                        onChange={(e) =>
                          setGradiumOutputFormat(
                            e.target.value as GradiumOutputFormat,
                          )
                        }
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        {GRADIUM_OUTPUT_FORMATS.map((format) => (
                          <option key={format} value={format}>
                            {format}
                          </option>
                        ))}
                      </select>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <input
                          type="number"
                          min="0"
                          max="1.4"
                          step="0.05"
                          value={gradiumTemperature}
                          onChange={(e) =>
                            setGradiumTemperature(e.target.value)
                          }
                          placeholder="Temperature"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <input
                          type="number"
                          min="1"
                          max="4"
                          step="0.05"
                          value={gradiumVoiceSimilarity}
                          onChange={(e) =>
                            setGradiumVoiceSimilarity(e.target.value)
                          }
                          placeholder="音声類似度（非推奨・設定は無視されます）"
                          aria-label="音声類似度（非推奨・設定は無視されます）"
                          disabled
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <input
                          type="number"
                          min="-2"
                          max="2"
                          step="0.05"
                          value={gradiumPaddingBonus}
                          onChange={(e) =>
                            setGradiumPaddingBonus(e.target.value)
                          }
                          placeholder="Padding"
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                      </div>

                      <input
                        type="text"
                        value={gradiumRewriteRules}
                        onChange={(e) => setGradiumRewriteRules(e.target.value)}
                        placeholder="Rewrite rules"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />
                    </div>
                  )}

                  {selectedVoiceEngine === 'openai' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#e6f6ff',
                        borderRadius: '8px',
                        border: '1px solid #b5e3f5',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#0b7285',
                        }}
                      >
                        OpenAI TTS パラメータ
                      </div>
                      <p>
                        OpenAI Speech
                        APIのモデルは2027-01-06に提供終了予定です。
                        後継モデルにはRealtime
                        APIが必要で、この画面では利用できません。
                      </p>
                      <label htmlFor="openaiTtsModel">モデル:</label>
                      <select
                        id="openaiTtsModel"
                        value={openaiTtsModel}
                        onChange={(e) => {
                          const next = e.target.value;
                          setOpenaiTtsModel(next);
                          setSelectedSpeakers((prev) => ({
                            ...prev,
                            openai: getOpenAiSpeakers(next).includes(
                              String(prev.openai),
                            )
                              ? prev.openai
                              : 'alloy',
                          }));
                        }}
                      >
                        {OPENAI_TTS_MODELS.map((model) => (
                          <option key={model} value={model}>
                            {getTtsModelLabel(model)}
                          </option>
                        ))}
                      </select>

                      <label
                        htmlFor="openaiSpeed"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Speed (0.25 - 4.0):
                      </label>
                      <input
                        id="openaiSpeed"
                        type="number"
                        min="0.25"
                        max="4"
                        step="0.05"
                        value={openaiSpeed}
                        onChange={(e) => setOpenaiSpeed(e.target.value)}
                        placeholder="例: 1.25（未入力で既定値1.0）"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <div style={{ fontSize: '0.8em', color: '#0b7285' }}>
                        速度以外は `gpt-4o-mini-tts` の instructions
                        で自然言語指定するか、 生成後に加工してください。
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine === 'geminiTts' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#eef7ff',
                        borderRadius: '8px',
                        border: '1px solid #cfe8ff',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#1864ab',
                        }}
                      >
                        Gemini TTS パラメータ
                      </div>

                      <label
                        htmlFor="geminiTtsModel"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Model:
                      </label>
                      <select
                        id="geminiTtsModel"
                        value={geminiTtsModel}
                        onChange={(e) => setGeminiTtsModel(e.target.value)}
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        {GEMINI_TTS_MODELS.map((ttsModel) => (
                          <option key={ttsModel} value={ttsModel}>
                            {getTtsModelLabel(ttsModel)}
                          </option>
                        ))}
                      </select>

                      <label
                        htmlFor="geminiTtsLanguageCode"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Language Code:
                      </label>
                      <input
                        id="geminiTtsLanguageCode"
                        type="text"
                        disabled={geminiTtsModel.startsWith('gemini-3.8-')}
                        value={geminiTtsLanguageCode}
                        onChange={(e) =>
                          setGeminiTtsLanguageCode(e.target.value)
                        }
                        placeholder="ja-JP"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="geminiTtsPrompt"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Style / Audio-tag Prompt (optional):
                      </label>
                      <input
                        id="geminiTtsPrompt"
                        type="text"
                        value={geminiTtsPrompt}
                        onChange={(e) => setGeminiTtsPrompt(e.target.value)}
                        placeholder="明るく元気な声で話してください"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <div style={{ fontSize: '0.8em', color: '#1864ab' }}>
                        Google の Gemini TTS API を利用します。音声は下の
                        Speaker から選択でき、style / audio-tag 指示も渡せます。
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine === 'openaiCompatible' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#fff3bf',
                        borderRadius: '8px',
                        border: '1px solid #ffe066',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#e67700',
                        }}
                      >
                        OpenAI-Compatible TTS パラメータ
                      </div>

                      <label
                        htmlFor="openaiCompatibleApiKey"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        API Key (optional):
                      </label>
                      <input
                        id="openaiCompatibleApiKey"
                        type="password"
                        value={voiceApiKeys.openaiCompatible || ''}
                        onChange={(e) =>
                          setVoiceApiKeys((prev) => ({
                            ...prev,
                            openaiCompatible: e.target.value,
                          }))
                        }
                        placeholder="未入力なら Authorization ヘッダーなし"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <LocalTtsSetup
                        endpoint={openaiCompatibleApiUrl}
                        onEndpointChange={setOpenaiCompatibleApiUrl}
                        model={openaiCompatibleModel}
                        onModelChange={setOpenaiCompatibleModel}
                        voice={String(selectedSpeakers.openaiCompatible || '')}
                        onVoiceChange={(voice) =>
                          setSelectedSpeakers((prev) => ({
                            ...prev,
                            openaiCompatible: voice,
                          }))
                        }
                        instructions={openaiCompatibleInstructions}
                        onInstructionsChange={setOpenaiCompatibleInstructions}
                        speed={openaiCompatibleSpeed}
                        apiKey={voiceApiKeys.openaiCompatible || ''}
                      />

                      <label
                        htmlFor="openaiCompatibleSpeed"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Speed (0.25 - 4.0):
                      </label>
                      <input
                        id="openaiCompatibleSpeed"
                        type="number"
                        min="0.25"
                        max="4"
                        step="0.05"
                        value={openaiCompatibleSpeed}
                        onChange={(e) =>
                          setOpenaiCompatibleSpeed(e.target.value)
                        }
                        placeholder="例: 1.10（未入力で既定値1.0）"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <div style={{ fontSize: '0.8em', color: '#99582a' }}>
                        `/v1/audio/speech` 互換のローカル・セルフホスト TTS
                        サーバーを想定しています。
                      </div>
                    </div>
                  )}

                  {registeredEngine && (
                    <div className="registered-tts-settings">
                      <TtsEngineSettings
                        engine={registeredEngine}
                        tts={{
                          ...ttsFields,
                          speaker: String(selectedSpeakers[registeredEngine.id]),
                        }}
                        onSpeakerChange={(speaker) =>
                          setSelectedSpeakers((prev) => ({
                            ...prev,
                            [registeredEngine.id]: speaker,
                          }))
                        }
                        onFieldChange={(key, value) =>
                          setTtsFields((prev) => ({ ...prev, [key]: value }))
                        }
                      />
                    </div>
                  )}

                  {selectedVoiceEngine === 'piperPlus' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#f3f0ff',
                        borderRadius: '8px',
                        border: '1px solid #d0bfff',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#5f3dc4',
                        }}
                      >
                        Piper Plus パラメータ
                      </div>

                      <label
                        htmlFor="piperPlusSpeed"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Speed:
                      </label>
                      <input
                        id="piperPlusSpeed"
                        type="number"
                        min="0.5"
                        max="2"
                        step="0.05"
                        value={piperPlusSpeed}
                        onChange={(e) => setPiperPlusSpeed(e.target.value)}
                        placeholder="例: 1.10"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="piperPlusNoiseScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Noise Scale:
                      </label>
                      <input
                        id="piperPlusNoiseScale"
                        type="number"
                        min="0"
                        max="2"
                        step="0.05"
                        value={piperPlusNoiseScale}
                        onChange={(e) => setPiperPlusNoiseScale(e.target.value)}
                        placeholder="例: 0.667"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <div style={{ fontSize: '0.8em', color: '#5f3dc4' }}>
                        Assets path: <code>{PIPER_PLUS_BASE_PATH}</code>
                      </div>
                      <div style={{ fontSize: '0.8em', color: '#5f3dc4' }}>
                        {piperPlus.loading
                          ? 'Piper Plus assets を確認中です...'
                          : piperPlus.available
                            ? 'Piper Plus assets を検出しました。'
                            : `Piper Plus assets が未検出です。public/piper/ を配置してください。${piperPlus.error ? ` (${piperPlus.error})` : ''}`}
                      </div>
                      <div style={{ fontSize: '0.8em', color: '#5f3dc4' }}>
                        Runtime assets
                        はサイズとサードパーティライセンスの都合で
                        同梱していません。README の Piper Plus Setup を参照し、
                        `public/piper/` 配下に `dist/`, `src/`, `assets/`,
                        `models/` を配置してください。
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine === 'webSpeech' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#f3f8ff',
                        borderRadius: '8px',
                        border: '1px solid #b6d4fe',
                      }}
                    >
                      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
                        Web Speech パラメータ
                      </div>
                      <label htmlFor="webSpeechLanguage">Language:</label>
                      <input
                        id="webSpeechLanguage"
                        type="text"
                        value={webSpeechLanguage}
                        onChange={(e) => setWebSpeechLanguage(e.target.value)}
                        placeholder="ja-JP"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />
                      <label htmlFor="webSpeechRate">Rate (0.1–10):</label>
                      <input
                        id="webSpeechRate"
                        type="number"
                        min="0.1"
                        max="10"
                        step="0.1"
                        value={webSpeechRate}
                        onChange={(e) => setWebSpeechRate(e.target.value)}
                        style={{ width: '100%', marginBottom: '8px' }}
                      />
                      <label htmlFor="webSpeechPitch">Pitch (0–2):</label>
                      <input
                        id="webSpeechPitch"
                        type="number"
                        min="0"
                        max="2"
                        step="0.1"
                        value={webSpeechPitch}
                        onChange={(e) => setWebSpeechPitch(e.target.value)}
                        style={{ width: '100%', marginBottom: '8px' }}
                      />
                      <label htmlFor="webSpeechVolume">Volume (0–1):</label>
                      <input
                        id="webSpeechVolume"
                        type="number"
                        min="0"
                        max="1"
                        step="0.1"
                        value={webSpeechVolume}
                        onChange={(e) => setWebSpeechVolume(e.target.value)}
                        style={{ width: '100%', marginBottom: '8px' }}
                      />
                      <div style={{ fontSize: '0.8em', color: '#5c677d' }}>
                        ブラウザが直接再生するため音声バッファを取得できず、
                        リップシンクには対応していません。
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine === 'voicevox' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#f4f5ff',
                        borderRadius: '8px',
                        border: '1px solid #dbe4ff',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#364fc7',
                        }}
                      >
                        VOICEVOX パラメータ
                      </div>

                      <label
                        htmlFor="voicevoxSpeedScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        スピード倍率:
                      </label>
                      <input
                        id="voicevoxSpeedScale"
                        type="number"
                        step="0.05"
                        value={voicevoxSpeedScale}
                        onChange={(e) => setVoicevoxSpeedScale(e.target.value)}
                        placeholder="未指定でAPI既定値"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="voicevoxPitchScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        ピッチ倍率:
                      </label>
                      <input
                        id="voicevoxPitchScale"
                        type="number"
                        step="0.05"
                        value={voicevoxPitchScale}
                        onChange={(e) => setVoicevoxPitchScale(e.target.value)}
                        placeholder="未指定でAPI既定値"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="voicevoxIntonationScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        抑揚倍率:
                      </label>
                      <input
                        id="voicevoxIntonationScale"
                        type="number"
                        step="0.05"
                        value={voicevoxIntonationScale}
                        onChange={(e) =>
                          setVoicevoxIntonationScale(e.target.value)
                        }
                        placeholder="未指定でAPI既定値"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="voicevoxVolumeScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        音量倍率:
                      </label>
                      <input
                        id="voicevoxVolumeScale"
                        type="number"
                        step="0.05"
                        value={voicevoxVolumeScale}
                        onChange={(e) => setVoicevoxVolumeScale(e.target.value)}
                        placeholder="未指定でAPI既定値"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="voicevoxPrePhonemeLength"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            前無音 (秒):
                          </label>
                          <input
                            id="voicevoxPrePhonemeLength"
                            type="number"
                            step="0.01"
                            value={voicevoxPrePhonemeLength}
                            onChange={(e) =>
                              setVoicevoxPrePhonemeLength(e.target.value)
                            }
                            placeholder="例: 0.1"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="voicevoxPostPhonemeLength"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            後無音 (秒):
                          </label>
                          <input
                            id="voicevoxPostPhonemeLength"
                            type="number"
                            step="0.01"
                            value={voicevoxPostPhonemeLength}
                            onChange={(e) =>
                              setVoicevoxPostPhonemeLength(e.target.value)
                            }
                            placeholder="例: 0.1"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="voicevoxPauseLength"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            ポーズ長 (秒):
                          </label>
                          <input
                            id="voicevoxPauseLength"
                            type="number"
                            step="0.05"
                            value={voicevoxPauseLength}
                            onChange={(e) =>
                              setVoicevoxPauseLength(e.target.value)
                            }
                            placeholder="未指定で自動"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="voicevoxPauseLengthScale"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            ポーズ倍率:
                          </label>
                          <input
                            id="voicevoxPauseLengthScale"
                            type="number"
                            step="0.05"
                            value={voicevoxPauseLengthScale}
                            onChange={(e) =>
                              setVoicevoxPauseLengthScale(e.target.value)
                            }
                            placeholder="未指定で1.0"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="voicevoxOutputSamplingRate"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            サンプリングレート:
                          </label>
                          <select
                            id="voicevoxOutputSamplingRate"
                            value={voicevoxOutputSamplingRate}
                            onChange={(e) =>
                              setVoicevoxOutputSamplingRate(e.target.value)
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">既定値を使用</option>
                            <option value="8000">8,000 Hz</option>
                            <option value="11025">11,025 Hz</option>
                            <option value="16000">16,000 Hz</option>
                            <option value="22050">22,050 Hz</option>
                            <option value="24000">24,000 Hz</option>
                            <option value="44100">44,100 Hz</option>
                            <option value="48000">48,000 Hz</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="voicevoxOutputStereo"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            出力チャンネル:
                          </label>
                          <select
                            id="voicevoxOutputStereo"
                            value={voicevoxOutputStereo}
                            onChange={(e) =>
                              setVoicevoxOutputStereo(
                                e.target.value as 'default' | 'mono' | 'stereo',
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">既定値を使用</option>
                            <option value="mono">モノラル (false)</option>
                            <option value="stereo">ステレオ (true)</option>
                          </select>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="voicevoxEnableKatakanaEnglish"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            カタカナ英語化:
                          </label>
                          <select
                            id="voicevoxEnableKatakanaEnglish"
                            value={voicevoxEnableKatakanaEnglish}
                            onChange={(e) =>
                              setVoicevoxEnableKatakanaEnglish(
                                e.target.value as 'default' | 'true' | 'false',
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">既定値 (true)</option>
                            <option value="true">有効</option>
                            <option value="false">無効</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="voicevoxEnableInterrogativeUpspeak"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            疑問文語尾調整:
                          </label>
                          <select
                            id="voicevoxEnableInterrogativeUpspeak"
                            value={voicevoxEnableInterrogativeUpspeak}
                            onChange={(e) =>
                              setVoicevoxEnableInterrogativeUpspeak(
                                e.target.value as 'default' | 'true' | 'false',
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">既定値 (true)</option>
                            <option value="true">有効</option>
                            <option value="false">無効</option>
                          </select>
                        </div>
                      </div>

                      <label
                        htmlFor="voicevoxCoreVersion"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Core Version:
                      </label>
                      <input
                        id="voicevoxCoreVersion"
                        type="text"
                        value={voicevoxCoreVersion}
                        onChange={(e) => setVoicevoxCoreVersion(e.target.value)}
                        placeholder="例: 0.15.0（任意）"
                        style={{ width: '100%', marginBottom: '4px' }}
                      />

                      <div style={{ fontSize: '0.8em', color: '#5c677d' }}>
                        空欄の項目はVOICEVOX API側の既定値が利用されます。
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine === 'voicepeak' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#f4f5ff',
                        borderRadius: '8px',
                        border: '1px solid #dbe4ff',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#364fc7',
                        }}
                      >
                        VOICEPEAK パラメータ
                      </div>

                      <label
                        htmlFor="voicepeakEmotionMode"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Emotion Input:
                      </label>
                      <select
                        id="voicepeakEmotionMode"
                        value={voicepeakEmotionMode}
                        onChange={(e) =>
                          setVoicepeakEmotionMode(
                            e.target.value as VoicePeakEmotionMode,
                          )
                        }
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        <option value="single">single tag</option>
                        <option value="weighted">weighted map</option>
                      </select>

                      {voicepeakEmotionMode === 'single' ? (
                        <>
                          <label
                            htmlFor="voicepeakEmotion"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Emotion Override:
                          </label>
                          <select
                            id="voicepeakEmotion"
                            value={voicepeakEmotion}
                            onChange={(e) =>
                              setVoicepeakEmotion(
                                e.target.value as EmotionTypeForVoicepeak,
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="neutral">neutral</option>
                            <option value="happy">happy</option>
                            <option value="fun">fun</option>
                            <option value="angry">angry</option>
                            <option value="sad">sad</option>
                            <option value="surprised">surprised</option>
                          </select>
                        </>
                      ) : (
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '8px',
                            marginBottom: '12px',
                          }}
                        >
                          {VOICEPEAK_WEIGHTED_EMOTION_KEYS.map((emotionKey) => (
                            <div key={emotionKey}>
                              <label
                                htmlFor={`voicepeakWeight-${emotionKey}`}
                                style={{
                                  display: 'block',
                                  marginBottom: '6px',
                                  textTransform: 'capitalize',
                                }}
                              >
                                {emotionKey} (0-100):
                              </label>
                              <input
                                id={`voicepeakWeight-${emotionKey}`}
                                type="number"
                                min={0}
                                max={100}
                                step={1}
                                value={voicepeakEmotionWeights[emotionKey]}
                                onChange={(e) =>
                                  setVoicepeakEmotionWeights((prev) => ({
                                    ...prev,
                                    [emotionKey]: e.target.value,
                                  }))
                                }
                                placeholder="未入力で送信しない"
                                style={{ width: '100%' }}
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      <label
                        htmlFor="voicepeakSpeed"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Speed (50-200):
                      </label>
                      <input
                        id="voicepeakSpeed"
                        type="number"
                        min={50}
                        max={200}
                        step={1}
                        value={voicepeakSpeed}
                        onChange={(e) => setVoicepeakSpeed(e.target.value)}
                        placeholder="整数のみ（未入力で既定値）"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="voicepeakPitch"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Pitch (-300〜300):
                      </label>
                      <input
                        id="voicepeakPitch"
                        type="number"
                        min={-300}
                        max={300}
                        step={1}
                        value={voicepeakPitch}
                        onChange={(e) => setVoicepeakPitch(e.target.value)}
                        placeholder="整数のみ（未入力で既定値）"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <div style={{ fontSize: '0.8em', color: '#364fc7' }}>
                        {voicepeakEmotionMode === 'single'
                          ? 'single tag は従来どおり 1 つの感情をそのまま vpeakserver へ送信します。'
                          : 'weighted map は vpeakserver v0.2.0 以降で利用できます。neutral は送信対象外で、未入力キーは送信されません。'}{' '}
                        Speed と Pitch を空欄にすると vpeakserver
                        のデフォルト値が利用されます。
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine === 'aivisCloud' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#f4f5ff',
                        borderRadius: '8px',
                        border: '1px solid #dbe4ff',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#364fc7',
                        }}
                      >
                        Aivis Cloud パラメータ
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                          marginBottom: '12px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="aivisCloudModelUuid"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Model UUID (override):
                          </label>
                          <input
                            id="aivisCloudModelUuid"
                            type="text"
                            value={aivisCloudModelUuid}
                            onChange={(e) =>
                              setAivisCloudModelUuid(e.target.value)
                            }
                            placeholder="空欄なら選択中のモデルを使用"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudSpeakerUuid"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Speaker UUID:
                          </label>
                          <input
                            id="aivisCloudSpeakerUuid"
                            type="text"
                            value={aivisCloudSpeakerUuid}
                            onChange={(e) =>
                              setAivisCloudSpeakerUuid(e.target.value)
                            }
                            placeholder="複数話者モデルで指定 (任意)"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                          marginBottom: '12px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="aivisCloudStyleId"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Style ID (0-31):
                          </label>
                          <input
                            id="aivisCloudStyleId"
                            type="number"
                            min="0"
                            max="31"
                            step="1"
                            value={aivisCloudStyleId}
                            onChange={(e) =>
                              setAivisCloudStyleId(e.target.value)
                            }
                            placeholder="スタイルIDを使用する場合"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudStyleName"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Style Name:
                          </label>
                          <input
                            id="aivisCloudStyleName"
                            type="text"
                            value={aivisCloudStyleName}
                            onChange={(e) =>
                              setAivisCloudStyleName(e.target.value)
                            }
                            placeholder="スタイル名を直接指定 (IDと併用不可)"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudUseSsml"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Use SSML:
                          </label>
                          <select
                            id="aivisCloudUseSsml"
                            value={aivisCloudUseSsml}
                            onChange={(e) =>
                              setAivisCloudUseSsml(
                                e.target.value as AivisCloudBooleanOption,
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">API既定値（true）</option>
                            <option value="true">有効</option>
                            <option value="false">無効</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudLanguage"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Language:
                          </label>
                          <input
                            id="aivisCloudLanguage"
                            type="text"
                            value={aivisCloudLanguage}
                            onChange={(e) =>
                              setAivisCloudLanguage(e.target.value)
                            }
                            placeholder="例: ja （現状日本語のみ）"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                          marginBottom: '12px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="aivisCloudSpeakingRate"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Speaking Rate:
                          </label>
                          <input
                            id="aivisCloudSpeakingRate"
                            type="number"
                            min="0.5"
                            max="2"
                            step="0.05"
                            value={aivisCloudSpeakingRate}
                            onChange={(e) =>
                              setAivisCloudSpeakingRate(e.target.value)
                            }
                            placeholder="例: 1.05"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudEmotionalIntensity"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Emotional Intensity:
                          </label>
                          <input
                            id="aivisCloudEmotionalIntensity"
                            type="number"
                            min="0"
                            max="2"
                            step="0.05"
                            value={aivisCloudEmotionalIntensity}
                            onChange={(e) =>
                              setAivisCloudEmotionalIntensity(e.target.value)
                            }
                            placeholder="例: 1.2"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudTempoDynamics"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Tempo Dynamics:
                          </label>
                          <input
                            id="aivisCloudTempoDynamics"
                            type="number"
                            min="0"
                            max="2"
                            step="0.05"
                            value={aivisCloudTempoDynamics}
                            onChange={(e) =>
                              setAivisCloudTempoDynamics(e.target.value)
                            }
                            placeholder="話速の緩急"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudPitch"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Pitch:
                          </label>
                          <input
                            id="aivisCloudPitch"
                            type="number"
                            min="-1"
                            max="1"
                            step="0.05"
                            value={aivisCloudPitch}
                            onChange={(e) => setAivisCloudPitch(e.target.value)}
                            placeholder="例: 0.1"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudVolume"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Volume:
                          </label>
                          <input
                            id="aivisCloudVolume"
                            type="number"
                            min="0"
                            max="2"
                            step="0.05"
                            value={aivisCloudVolume}
                            onChange={(e) =>
                              setAivisCloudVolume(e.target.value)
                            }
                            placeholder="例: 1.0"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                          marginBottom: '12px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="aivisCloudLeadingSilence"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Leading Silence (sec):
                          </label>
                          <input
                            id="aivisCloudLeadingSilence"
                            type="number"
                            min="0"
                            max="60"
                            step="0.05"
                            value={aivisCloudLeadingSilence}
                            onChange={(e) =>
                              setAivisCloudLeadingSilence(e.target.value)
                            }
                            placeholder="0.0〜60.0"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudTrailingSilence"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Trailing Silence (sec):
                          </label>
                          <input
                            id="aivisCloudTrailingSilence"
                            type="number"
                            min="0"
                            max="60"
                            step="0.05"
                            value={aivisCloudTrailingSilence}
                            onChange={(e) =>
                              setAivisCloudTrailingSilence(e.target.value)
                            }
                            placeholder="0.0〜60.0"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudLineBreakSilence"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Line Break Silence (sec):
                          </label>
                          <input
                            id="aivisCloudLineBreakSilence"
                            type="number"
                            min="0"
                            max="60"
                            step="0.05"
                            value={aivisCloudLineBreakSilence}
                            onChange={(e) =>
                              setAivisCloudLineBreakSilence(e.target.value)
                            }
                            placeholder="改行毎の無音"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                          marginBottom: '12px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="aivisCloudOutputFormat"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Output Format:
                          </label>
                          <select
                            id="aivisCloudOutputFormat"
                            value={aivisCloudOutputFormat}
                            onChange={(e) =>
                              setAivisCloudOutputFormat(
                                e.target.value as AivisCloudOutputFormatOption,
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">API既定値（mp3）</option>
                            <option value="wav">wav</option>
                            <option value="flac">flac</option>
                            <option value="mp3">mp3</option>
                            <option value="aac">aac</option>
                            <option value="opus">opus</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudOutputBitrate"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Output Bitrate (kbps):
                          </label>
                          <input
                            id="aivisCloudOutputBitrate"
                            type="number"
                            min="8"
                            max="320"
                            step="8"
                            value={aivisCloudOutputBitrate}
                            onChange={(e) =>
                              setAivisCloudOutputBitrate(e.target.value)
                            }
                            placeholder="例: 192（mp3/aac/opusのみ）"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudOutputSamplingRate"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Output Sampling Rate:
                          </label>
                          <select
                            id="aivisCloudOutputSamplingRate"
                            value={aivisCloudOutputSamplingRate}
                            onChange={(e) =>
                              setAivisCloudOutputSamplingRate(
                                e.target
                                  .value as AivisCloudOutputSamplingRateOption,
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">API既定値</option>
                            <option value="8000">8,000 Hz</option>
                            <option value="11025">11,025 Hz</option>
                            <option value="12000">12,000 Hz</option>
                            <option value="16000">16,000 Hz</option>
                            <option value="22050">22,050 Hz</option>
                            <option value="24000">24,000 Hz</option>
                            <option value="44100">44,100 Hz</option>
                            <option value="48000">48,000 Hz</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudOutputChannels"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Output Channels:
                          </label>
                          <select
                            id="aivisCloudOutputChannels"
                            value={aivisCloudOutputChannels}
                            onChange={(e) =>
                              setAivisCloudOutputChannels(
                                e.target.value as AivisCloudOutputChannelOption,
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">API既定値（mono）</option>
                            <option value="mono">モノラル</option>
                            <option value="stereo">ステレオ</option>
                          </select>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                          marginBottom: '12px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="aivisCloudUserDictionaryUuid"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            User Dictionary UUID:
                          </label>
                          <input
                            id="aivisCloudUserDictionaryUuid"
                            type="text"
                            value={aivisCloudUserDictionaryUuid}
                            onChange={(e) =>
                              setAivisCloudUserDictionaryUuid(e.target.value)
                            }
                            placeholder="適用するユーザー辞書がある場合"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisCloudEnableBillingLogs"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            Billing Logs:
                          </label>
                          <select
                            id="aivisCloudEnableBillingLogs"
                            value={aivisCloudEnableBillingLogs}
                            onChange={(e) =>
                              setAivisCloudEnableBillingLogs(
                                e.target.value as AivisCloudBooleanOption,
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">API既定値（false）</option>
                            <option value="true">ログを出力する</option>
                            <option value="false">ログを出力しない</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.8em', color: '#5c677d' }}>
                        スタイル ID
                        とスタイル名はどちらか片方のみ指定してください。 SSML
                        を有効にすると改行や &lt;break&gt;
                        タグに応じて音声が分割されます。
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine === 'aivisSpeech' && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#f4f5ff',
                        borderRadius: '8px',
                        border: '1px solid #dbe4ff',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#364fc7',
                        }}
                      >
                        AivisSpeech パラメータ
                      </div>

                      <label
                        htmlFor="aivisSpeedScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Speed Scale:
                      </label>
                      <input
                        id="aivisSpeedScale"
                        type="number"
                        step="0.05"
                        value={aivisSpeedScale}
                        onChange={(e) => setAivisSpeedScale(e.target.value)}
                        placeholder="未指定でAPI既定値"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="aivisPitchScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        ピッチ倍率:
                      </label>
                      <input
                        id="aivisPitchScale"
                        type="number"
                        step="0.05"
                        value={aivisPitchScale}
                        onChange={(e) => setAivisPitchScale(e.target.value)}
                        placeholder="未指定でAPI既定値"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="aivisIntonationScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Intonation Scale (0.0 ~ 2.0):
                      </label>
                      <input
                        id="aivisIntonationScale"
                        type="number"
                        step="0.05"
                        value={aivisIntonationScale}
                        onChange={(e) =>
                          setAivisIntonationScale(e.target.value)
                        }
                        placeholder="感情の強さ"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="aivisTempoDynamicsScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        Tempo Dynamics Scale:
                      </label>
                      <input
                        id="aivisTempoDynamicsScale"
                        type="number"
                        step="0.05"
                        value={aivisTempoDynamicsScale}
                        onChange={(e) =>
                          setAivisTempoDynamicsScale(e.target.value)
                        }
                        placeholder="話速の緩急"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <label
                        htmlFor="aivisVolumeScale"
                        style={{ display: 'block', marginBottom: '6px' }}
                      >
                        音量倍率:
                      </label>
                      <input
                        id="aivisVolumeScale"
                        type="number"
                        step="0.05"
                        value={aivisVolumeScale}
                        onChange={(e) => setAivisVolumeScale(e.target.value)}
                        placeholder="未指定でAPI既定値"
                        style={{ width: '100%', marginBottom: '8px' }}
                      />

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="aivisPrePhonemeLength"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            前無音 (秒):
                          </label>
                          <input
                            id="aivisPrePhonemeLength"
                            type="number"
                            step="0.01"
                            value={aivisPrePhonemeLength}
                            onChange={(e) =>
                              setAivisPrePhonemeLength(e.target.value)
                            }
                            placeholder="例: 0.15"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisPostPhonemeLength"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            後無音 (秒):
                          </label>
                          <input
                            id="aivisPostPhonemeLength"
                            type="number"
                            step="0.01"
                            value={aivisPostPhonemeLength}
                            onChange={(e) =>
                              setAivisPostPhonemeLength(e.target.value)
                            }
                            placeholder="例: 0.1"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="aivisPauseLength"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            ポーズ長 (秒):
                          </label>
                          <input
                            id="aivisPauseLength"
                            type="number"
                            step="0.05"
                            value={aivisPauseLength}
                            onChange={(e) =>
                              setAivisPauseLength(e.target.value)
                            }
                            placeholder="例: 0.4"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="aivisPauseLengthScale"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            ポーズ倍率:
                          </label>
                          <input
                            id="aivisPauseLengthScale"
                            type="number"
                            step="0.05"
                            value={aivisPauseLengthScale}
                            onChange={(e) =>
                              setAivisPauseLengthScale(e.target.value)
                            }
                            placeholder="例: 1.1"
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <label
                            htmlFor="aivisOutputSamplingRate"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            サンプリングレート:
                          </label>
                          <select
                            id="aivisOutputSamplingRate"
                            value={aivisOutputSamplingRate}
                            onChange={(e) =>
                              setAivisOutputSamplingRate(e.target.value)
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">既定値を使用</option>
                            <option value="8000">8,000 Hz</option>
                            <option value="11025">11,025 Hz</option>
                            <option value="16000">16,000 Hz</option>
                            <option value="22050">22,050 Hz</option>
                            <option value="24000">24,000 Hz</option>
                            <option value="44100">44,100 Hz</option>
                            <option value="48000">48,000 Hz</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="aivisOutputStereo"
                            style={{ display: 'block', marginBottom: '6px' }}
                          >
                            出力チャンネル:
                          </label>
                          <select
                            id="aivisOutputStereo"
                            value={aivisOutputStereo}
                            onChange={(e) =>
                              setAivisOutputStereo(
                                e.target.value as 'default' | 'mono' | 'stereo',
                              )
                            }
                            style={{ width: '100%', marginBottom: '8px' }}
                          >
                            <option value="default">既定値を使用</option>
                            <option value="mono">モノラル (false)</option>
                            <option value="stereo">ステレオ (true)</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.8em', color: '#5c677d' }}>
                        tempoDynamicsScale はテンポの緩急、Intonation Scale
                        は感情表現の強さを制御します。空欄の場合は既定値が利用されます。
                      </div>
                    </div>
                  )}

                  {selectedVoiceEngine !== 'none' &&
                    VOICE_ENGINE_CONFIGS[selectedVoiceEngine].apiUrl && (
                      <div
                        style={{
                          fontSize: '0.9em',
                          color: '#666',
                          marginBottom: '12px',
                        }}
                      >
                        <strong>API URL:</strong>{' '}
                        {VOICE_ENGINE_CONFIGS[selectedVoiceEngine].apiUrl}
                      </div>
                    )}

                  {/* Speaker Selection */}
                  {selectedVoiceEngine !== 'none' &&
                    selectedVoiceEngine !== 'openaiCompatible' &&
                    selectedVoiceEngine !== 'elevenLabs' &&
                    selectedVoiceEngine !== 'fishAudio' &&
                    selectedVoiceEngine !== 'cartesia' &&
                    selectedVoiceEngine !== 'inworld' &&
                    selectedVoiceEngine !== 'openRouter' &&
                    selectedVoiceEngine !== 'aniwaffle' &&
                    !registeredEngine && (
                      <>
                        <label
                          htmlFor="voiceSpeaker"
                          style={{ marginTop: '16px', display: 'block' }}
                        >
                          音声:
                        </label>
                        <select
                          id="voiceSpeaker"
                          value={String(
                            selectedSpeakers[selectedVoiceEngine] || '',
                          )}
                          onChange={(e) => {
                            const value =
                              selectedVoiceEngine === 'voicevox' ||
                              selectedVoiceEngine === 'aivisSpeech'
                                ? Number(e.target.value)
                                : e.target.value;
                            setSelectedSpeakers((prev) => ({
                              ...prev,
                              [selectedVoiceEngine]: value,
                            }));
                          }}
                          style={{ width: '100%', marginBottom: '12px' }}
                        >
                          {/* OpenAI TTS */}
                          {selectedVoiceEngine === 'openai' &&
                            OPENAI_TTS_SPEAKERS.filter((speaker) =>
                              getOpenAiSpeakers(openaiTtsModel).includes(
                                speaker.id,
                              ),
                            ).map((speaker) => (
                              <option key={speaker.id} value={speaker.id}>
                                {speaker.name}{' '}
                                {speaker.description &&
                                  `- ${speaker.description}`}
                              </option>
                            ))}

                          {selectedVoiceEngine === 'geminiTts' &&
                            GEMINI_TTS_SPEAKERS.map((speaker) => (
                              <option key={speaker} value={speaker}>
                                {speaker}
                              </option>
                            ))}

                          {/* VOICEVOX */}
                          {selectedVoiceEngine === 'voicevox' &&
                          availableSpeakers.voicevox
                            ? availableSpeakers.voicevox.flatMap(
                                (speaker) =>
                                  speaker.styles?.map((style) => (
                                    <option
                                      key={`${speaker.speaker_uuid}-${style.id}`}
                                      value={style.id}
                                    >
                                      {speaker.name} - {style.name}
                                    </option>
                                  )) || [],
                              )
                            : selectedVoiceEngine === 'voicevox' && (
                                <option value="">
                                  ローカルサーバーから取得中...
                                </option>
                              )}

                          {/* Aivis Speech */}
                          {selectedVoiceEngine === 'aivisSpeech' &&
                          availableSpeakers.aivisSpeech
                            ? availableSpeakers.aivisSpeech.flatMap(
                                (speaker) =>
                                  speaker.styles?.map((style) => (
                                    <option
                                      key={`${speaker.speaker_uuid}-${style.id}`}
                                      value={style.id}
                                    >
                                      {speaker.name} - {style.name}
                                    </option>
                                  )) || [],
                              )
                            : selectedVoiceEngine === 'aivisSpeech' && (
                                <option value="">
                                  ローカルサーバーから取得中...
                                </option>
                              )}

                          {/* Aivis Cloud */}
                          {selectedVoiceEngine === 'aivisCloud' &&
                            AIVIS_CLOUD_MODELS.map((model) => (
                              <option
                                key={model.aivm_model_uuid}
                                value={model.aivm_model_uuid}
                              >
                                {model.name}
                              </option>
                            ))}

                          {/* VoicePeak */}
                          {selectedVoiceEngine === 'voicepeak' &&
                            VOICEPEAK_SPEAKERS.map((speaker) => (
                              <option key={speaker.id} value={speaker.id}>
                                {speaker.name}
                              </option>
                            ))}

                          {/* MiniMax */}
                          {selectedVoiceEngine === 'minimax' &&
                            Object.entries(MINIMAX_VOICES).map(
                              ([voiceId, description]) => (
                                <option key={voiceId} value={voiceId}>
                                  {description}
                                </option>
                              ),
                            )}

                          {selectedVoiceEngine === 'xai' &&
                            XAI_TTS_SPEAKERS.map((speaker) => (
                              <option key={speaker} value={speaker}>
                                {speaker}
                              </option>
                            ))}

                          {selectedVoiceEngine === 'unrealSpeech' &&
                            UNREAL_SPEECH_SPEAKERS.map((speaker) => (
                              <option key={speaker} value={speaker}>
                                {speaker}
                              </option>
                            ))}

                          {selectedVoiceEngine === 'deepgram' && (
                            <>
                              {getDeepgramVoiceOptions(
                                deepgram.voices,
                                String(selectedSpeakers.deepgram),
                              ).map((voice) => (
                                <option key={voice.id} value={voice.id}>
                                  {voice.label}
                                </option>
                              ))}
                            </>
                          )}
                          {selectedVoiceEngine === 'gradium' &&
                            Object.entries(GRADIUM_VOICES).map(
                              ([voiceId, label]) => (
                                <option key={voiceId} value={voiceId}>
                                  {label}
                                </option>
                              ),
                            )}

                          {selectedVoiceEngine === 'piperPlus' && (
                            <option value="default">default</option>
                          )}

                          {selectedVoiceEngine === 'webSpeech' &&
                            (
                              availableSpeakers.webSpeech as
                                | VoiceEngineVoice[]
                                | undefined
                            )?.map((voice) => (
                              <option key={voice.id} value={voice.id}>
                                {voice.label}
                              </option>
                            ))}
                        </select>
                      </>
                    )}

                  {showVoiceEngineDetails && (
                    <div
                      style={{
                        fontSize: '0.9em',
                        color: '#666',
                        marginBottom: '12px',
                      }}
                    >
                      {selectedVoiceEngine === 'minimax'
                        ? 'MiniMaxでは速度・音質のパラメータを調整できます'
                        : selectedVoiceEngine === 'geminiTts'
                          ? 'Gemini TTSでは model / language code / style prompt / audio-tag prompt を設定できます'
                          : selectedVoiceEngine === 'xai'
                            ? 'xAI TTSでは language / codec / sample rate / bit rate を設定できます'
                            : selectedVoiceEngine === 'unrealSpeech'
                              ? 'Unreal Speechでは v8 /stream endpoint の bitrate / codec / speed / pitch / temperature を設定できます'
                              : selectedVoiceEngine === 'elevenLabs'
                                ? 'ElevenLabsでは voice ID / model / output format / voice settings を設定できます'
                                : selectedVoiceEngine === 'fishAudio'
                                  ? 'Fish Audioでは reference voice / model / format / latency / speed を設定できます'
                                  : selectedVoiceEngine === 'cartesia'
                                    ? 'Cartesiaでは voice / model / language / output format を設定できます'
                                    : selectedVoiceEngine === 'inworld'
                                      ? 'Inworldでは voice / model / audio config / delivery mode を設定できます'
                                      : selectedVoiceEngine === 'openRouter'
                                        ? 'OpenRouterではプレビュー版のMAI Voiceモデルと、そのモデルの音声を選んで使います'
                                        : selectedVoiceEngine === 'gradium'
                                          ? 'Gradiumではプリセット音声と output format / temperature / similarity を設定できます'
                                          : selectedVoiceEngine === 'voicevox'
                                            ? 'VOICEVOXでは話速や抑揚・無音長などを細かく調整できます'
                                            : selectedVoiceEngine === 'openai'
                                              ? 'OpenAI TTSでは speed（0.25〜4.0）のみ数値指定が可能です'
                                              : selectedVoiceEngine ===
                                                  'openaiCompatible'
                                                ? 'OpenAI-Compatible TTSでは endpoint / model / 任意voice / 任意instructions / speed を設定できます'
                                                : selectedVoiceEngine ===
                                                    'piperPlus'
                                                  ? 'Piper Plusでは public/piper/ 配下のWASM assetsを使ってブラウザ内で音声合成します'
                                                  : selectedVoiceEngine ===
                                                      'webSpeech'
                                                    ? 'Web Speech APIはブラウザが直接再生します。音声バッファを取得できないためリップシンク非対応です'
                                                    : selectedVoiceEngine ===
                                                        'aivisCloud'
                                                      ? 'Aivis CloudではモデルUUIDや各種出力パラメータを任意に指定できます'
                                                      : selectedVoiceEngine ===
                                                          'aivisSpeech'
                                                        ? 'AivisSpeechでは抑揚やテンポ緩急など独自パラメータを設定できます'
                                                        : '※ 音声パラメータは最適な値に固定されています'}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  {/* Avatar Settings */}
                  <h3 style={{ marginTop: '0', marginBottom: '16px' }}>
                    アバター設定
                  </h3>

                  <div style={{ marginBottom: '24px' }}>
                    <img
                      src={avatarImageUrl}
                      alt="Avatar preview"
                      style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid #e0e0e0',
                        display: 'block',
                        marginBottom: '12px',
                      }}
                    />
                    <div style={{ fontSize: '0.9em', color: '#666' }}>
                      現在のアバター画像
                    </div>
                  </div>

                  <label
                    htmlFor="avatarUpload"
                    style={{ marginTop: '16px', display: 'block' }}
                  >
                    アバター画像をアップロード:
                  </label>
                  <input
                    type="file"
                    id="avatarUpload"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    style={{ marginBottom: '8px', width: '100%' }}
                  />
                  <div
                    style={{
                      fontSize: '0.9em',
                      color: '#666',
                      marginBottom: '16px',
                    }}
                  >
                    ※ 画像は自動的に円形にクロップされます
                  </div>

                  <div
                    style={{
                      padding: '12px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px',
                      marginTop: '16px',
                    }}
                  >
                    <div style={{ fontSize: '0.9em', color: '#495057' }}>
                      <strong>ヒント：</strong>
                      <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                        <li>正方形に近い画像がベストです</li>
                        <li>推奨サイズ：200px × 200px 以上</li>
                        <li>対応形式：JPG、PNG、WebP</li>
                      </ul>
                    </div>
                  </div>

                  {/* Avatar Image Generation Settings */}
                  <div
                    style={{
                      marginTop: '24px',
                      padding: '16px',
                      backgroundColor: '#fff3cd',
                      borderRadius: '8px',
                      border: '1px solid #ffeaa7',
                    }}
                  >
                    <h4
                      style={{
                        marginTop: '0',
                        marginBottom: '12px',
                        color: '#856404',
                      }}
                    >
                      AI画像生成機能
                    </h4>

                    <div style={{ marginBottom: '16px' }}>
                      <label>
                        <input
                          type="checkbox"
                          checked={enableAvatarGeneration}
                          onChange={(e) =>
                            setEnableAvatarGeneration(e.target.checked)
                          }
                          style={{ marginRight: '8px' }}
                        />
                        アシスタントの返答に基づいてアバター画像を自動生成する
                      </label>
                    </div>

                    {enableAvatarGeneration && (
                      <div>
                        <label
                          htmlFor="geminiImageApiKey"
                          style={{ display: 'block', marginBottom: '8px' }}
                        >
                          Gemini API Key（画像生成用）:
                        </label>
                        <input
                          type="password"
                          id="geminiImageApiKey"
                          placeholder="Gemini API Key for image generation..."
                          value={geminiImageApiKey}
                          onChange={(e) => setGeminiImageApiKey(e.target.value)}
                          style={{ width: '100%', marginBottom: '8px' }}
                        />
                        <div
                          style={{
                            fontSize: '0.85em',
                            color: '#6c757d',
                            marginBottom: '12px',
                          }}
                        >
                          ※ この機能にはGemini-2.5-Flash-Image-Preview
                          APIが使用されます
                        </div>

                        {generatedAvatarImage && (
                          <div>
                            <div
                              style={{
                                fontSize: '0.9em',
                                marginBottom: '8px',
                                fontWeight: 'bold',
                              }}
                            >
                              最後に生成された画像:
                            </div>
                            <img
                              src={generatedAvatarImage}
                              alt="Generated avatar"
                              style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '3px solid #28a745',
                                display: 'block',
                                marginBottom: '8px',
                              }}
                            />
                            <button
                              onClick={() => {
                                setAvatarImageUrl(generatedAvatarImage);
                                alert(
                                  '生成された画像をアバターに設定しました！',
                                );
                              }}
                              style={{
                                backgroundColor: '#28a745',
                                color: '#fff',
                                border: 'none',
                                padding: '6px 12px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.85em',
                              }}
                            >
                              この画像をアバターに設定
                            </button>
                          </div>
                        )}

                        {isGeneratingAvatar && (
                          <div
                            style={{
                              color: '#28a745',
                              fontWeight: 'bold',
                              marginTop: '8px',
                            }}
                          >
                            🎨 アバター画像を生成中...
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                marginTop: '16px',
                textAlign: 'right',
                borderTop: '1px solid #ccc',
                paddingTop: '16px',
                flexShrink: 0,
              }}
            >
              <button
                style={{ marginRight: '8px', backgroundColor: '#666' }}
                onClick={handleCancelSettings}
              >
                キャンセル
              </button>
              <button
                onClick={handleApplySettings}
                style={{ backgroundColor: '#2e997d' }}
              >
                設定を反映
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default App;
