import { useMemo } from 'react';
import {
  OpenRouterModelPicker,
  catalogSupportsReasoning,
  catalogSupportedReasoningEfforts,
  catalogSupportsVision,
} from '../openrouterCatalog';
import { Provider } from '../App';
import LocalLlmSetup from './LocalLlmSetup';
import {
  type OpenAICompatibleLocalPreset,
  OPENROUTER_DEPRECATED_MODELS,
  MODEL_OPENAI_GPT_LUNA_LATEST,
  MODEL_OPENAI_GPT_TERRA_LATEST,
  MODEL_OPENROUTER_DEEPSEEK_FLASH_LATEST,
  MODEL_ZAI_GLM_FLASH_LATEST,
  MODEL_XIAOMI_MIMO_V2_6_PRO,
  MODEL_TENCENT_HY4,
  MODEL_TENCENT_HY4_FLASH,
  MODEL_TENCENT_HY4_1_FLASH,
  MODEL_STEPFUN_STEP_5,
  MODEL_COHERE_COMMAND_A_PLUS,
  MODEL_BYTEDANCE_SEED_2_1_TURBO,
  MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL,
  MODEL_OPENROUTER_SAKANA_NAMAZU,
  MODEL_ANTHROPIC_CLAUDE_HAIKU_5_5,
  MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1017,
  MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1214,
  MODEL_MOONSHOTAI_KIMI_K3_1_PRO,
  MODEL_MINIMAX_M3_1_FLASH,
  MODEL_MINIMAX_M4,
  MODEL_INCLUSIONAI_LING_3_2_FLASH,
  MODEL_KIMI_K3_1_PRO,
  MODEL_KIMI_K3_1_PRO_HIGHSPEED,
  MODEL_GPT_6_1_TERRA,
  MODEL_OPENAI_GPT_6_1_TERRA,
  ChatServiceFactory,
  type ChatResponseLength,
  type GPT5PresetKey,
  type VisionSupportLevel,
  OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET,
  allowsReasoningLow,
  allowsReasoningMax,
  allowsReasoningMinimal,
  allowsReasoningNone,
  allowsReasoningXHigh,
  getClaudeSupportedReasoningEfforts,
  getDefaultReasoningEffortForOpenAIModel,
  getDefaultXaiReasoningEffort,
  getXaiSupportedReasoningEfforts,
  getGeminiSupportedReasoningEfforts,
  getDeepSeekSupportedReasoningEfforts,
  getDefaultOpenRouterReasoningEffort,
  getOpenRouterSupportedReasoningEfforts,
  getDefaultZaiReasoningEffort,
  getZaiSupportedReasoningEfforts,
  isZaiAlwaysThinkingModel,
  isOpenAIReasoningModel,
  isResponsesOnlyGPT5Model,
  normalizeClaudeReasoningEffort,
  normalizeGeminiReasoningEffort,
  normalizeOpenRouterReasoningEffort,
  normalizeXaiReasoningEffort,
  type ClaudeReasoningEffort,
  type GeminiReasoningEffort,
  type DeepSeekReasoningEffort,
  type OpenRouterReasoningEffort,
  type XaiReasoningEffort,
  type ZaiReasoningEffort,
  // OpenAI models
  MODEL_GPT_5_4,
  MODEL_GPT_5_5,
  MODEL_GPT_5_6,
  MODEL_OPENAI_GPT_6_ASTRA,
  MODEL_OPENAI_GPT_6_ASTRA_PRO,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5_1,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5_2,
  MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH,
  MODEL_GOOGLE_GEMINI_3_8_FLASH,
  MODEL_GOOGLE_GEMINI_4_ARGON,
  MODEL_GOOGLE_GEMINI_4_CARBON,
  MODEL_GOOGLE_GEMINI_4_HYDROGEN,
  MODEL_GOOGLE_GEMINI_HELIUM,
  MODEL_GOOGLE_GEMINI_4_NEON,
  MODEL_GEMINI_4_CARBON,
  MODEL_GEMINI_4_HYDROGEN,
  MODEL_GEMINI_HELIUM,
  MODEL_GEMINI_4_NEON,
  MODEL_QWEN_QWEN_3_8_MAX_0902,
  MODEL_QWEN_QWEN_4_MAX,
  MODEL_QWEN_QWEN_4_35B_A3B,
  MODEL_META_MUSE_SPARK_1_3,
  MODEL_META_MUSE_EMBER,
  MODEL_META_MUSE_EMBER_1_1_FREE,
  MODEL_THINKINGMACHINES_INKLING_2_SMALL,
  MODEL_THINKINGMACHINES_INKLING_2_MINI,
  MODEL_NVIDIA_NEMOTRON_3_5_LIGHTNING,
  MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
  MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL_FREE,
  MODEL_QWEN_QWEN_3_8_27B,
  MODEL_QWEN_QWEN_3_8_OMNI_FLASH,
  MODEL_MISTRAL_ZAI_GLM_5_3,
  MODEL_MISTRAL_DEEPSEEK_V4_1_FLASH_1017,
  MODEL_MISTRAL_ZAI_GLM_5_3_FLASH,
  getMistralSupportedReasoningEfforts,
  normalizeMistralReasoningEffort,
  MODEL_GPT_6_1_SOL,
  MODEL_GPT_6_2_SOL,
  MODEL_GPT_6_2_ASTRA,
  MODEL_GPT_6_3_ASTRA,
  isGPT62Model,
  normalizeGPT62ReasoningEffort,
  MODEL_GPT_6_ASTRA,
  MODEL_GPT_6_LUNA,
  MODEL_GPT_6_SOL,
  MODEL_CLAUDE_5_1_FABLE,
  MODEL_CLAUDE_5_2_FABLE,
  MODEL_DEEPSEEK_FLASH,
  MODEL_GPT_5_6_SOL,
  MODEL_GPT_5_6_TERRA,
  MODEL_GPT_5_6_LUNA,
  MODEL_GPT_5_4_MINI,
  MODEL_GPT_5_4_PRO,
  // Claude models
  MODEL_CLAUDE_4_5_HAIKU,
  MODEL_CLAUDE_4_5_OPUS,
  MODEL_CLAUDE_4_6_SONNET,
  MODEL_CLAUDE_4_6_OPUS,
  MODEL_CLAUDE_4_7_OPUS,
  MODEL_CLAUDE_4_8_OPUS,
  MODEL_CLAUDE_5_FABLE,
  MODEL_CLAUDE_5_SONNET,
  MODEL_CLAUDE_5_OPUS,
  MODEL_CLAUDE_5_6_OPUS,
  MODEL_CLAUDE_5_6_SONNET,
  MODEL_CLAUDE_5_5_OPUS,
  MODEL_CLAUDE_5_5_SONNET,
  MODEL_CLAUDE_5_5_HAIKU,
  // Gemini models
  MODEL_GEMMA_4_31B_IT,
  MODEL_GEMMA_4_26B_A4B_IT,
  MODEL_GEMINI_3_8_FLASH,
  MODEL_GEMINI_3_6_FLASH,
  MODEL_GEMINI_3_5_FLASH,
  MODEL_GEMINI_3_5_FLASH_LITE,
  MODEL_GEMINI_3_1_PRO_PREVIEW,
  MODEL_GEMINI_3_1_FLASH_LITE,
  MODEL_GEMINI_3_1_FLASH_LITE_PREVIEW,
  MODEL_GEMINI_3_PRO_PREVIEW,
  MODEL_GEMINI_3_FLASH_PREVIEW,
  MODEL_GEMINI_2_5_FLASH_LITE,
  MODEL_GEMINI_2_5_FLASH_LITE_PREVIEW_06_17,
  MODEL_GEMINI_3_7_FLASH,
  // OpenRouter models
  MODEL_OPENROUTER_MISTRAL_LARGE_4_0,
  MODEL_INCLUSIONAI_LING_3_1_FLASH,
  MODEL_UPSTAGE_SOLAR_PRO4,
  MODEL_UPSTAGE_SOLAR_MINI_4_5,
  MODEL_XIAOMI_MIMO_V2_6_FLASH,
  MODEL_XIAOMI_MIMO_V2_6_FLASH_MOPD,
  MODEL_OPENAI_GPT_6_1_SOL,
  MODEL_OPENAI_GPT_6_2_SOL,
  MODEL_OPENAI_GPT_6_2_ASTRA,
  MODEL_OPENAI_GPT_6_3_ASTRA,
  MODEL_OPENAI_GPT_6_SOL,
  MODEL_OPENAI_GPT_6_LUNA,
  MODEL_ANTHROPIC_CLAUDE_SONNET_5_6,
  MODEL_ANTHROPIC_CLAUDE_OPUS_5_6,
  MODEL_ANTHROPIC_CLAUDE_SONNET_5_5,
  MODEL_ANTHROPIC_CLAUDE_OPUS_5_5,
  MODEL_XAI_GROK_4_7,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5,
  MODEL_ANTHROPIC_CLAUDE_SONNET_5,
  MODEL_ANTHROPIC_CLAUDE_OPUS_5,
  MODEL_ANTHROPIC_CLAUDE_OPUS_4_8,
  MODEL_GOOGLE_GEMINI_3_5_FLASH_LITE,
  MODEL_GOOGLE_GEMINI_3_7_FLASH,
  MODEL_GOOGLE_GEMINI_3_6_FLASH,
  MODEL_MOONSHOTAI_KIMI_K3,
  MODEL_MOONSHOTAI_KIMI_K2_6,
  MODEL_MOONSHOTAI_KIMI_LATEST,
  MODEL_OPENROUTER_AUTO,
  MODEL_OPENROUTER_AUTO_BETA,
  MODEL_OPENROUTER_FUSION,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
  MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_VISION_EXP,
  MODEL_QWEN_QWEN_3_8_FLASH,
  MODEL_OPENAI_GPT_MINI_LATEST,
  MODEL_OPENAI_GPT_5_6_SOL,
  MODEL_OPENAI_GPT_5_6_TERRA,
  MODEL_OPENAI_GPT_5_6_LUNA,
  MODEL_OPENAI_GPT_5_5_PRO,
  MODEL_OPENAI_GPT_5_5,
  MODEL_OPENAI_GPT_5_1_CODEX,
  MODEL_OPENAI_GPT_4O,
  MODEL_OPENAI_GPT_4_1_MINI,
  MODEL_OPENAI_GPT_4_1_NANO,
  MODEL_ANTHROPIC_CLAUDE_SONNET_LATEST,
  MODEL_ANTHROPIC_CLAUDE_HAIKU_LATEST,
  MODEL_ANTHROPIC_CLAUDE_4_5_HAIKU,
  MODEL_GOOGLE_GEMINI_PRO_LATEST,
  MODEL_GOOGLE_GEMINI_FLASH_LATEST,
  MODEL_ZAI_GLM_5_2,
  MODEL_ZAI_GLM_5_4,
  MODEL_ZAI_GLM_5_3,
  MODEL_ZAI_GLM_5_3_FLASH,
  MODEL_ZAI_GLM_5_3_FLASHX,
  MODEL_ZAI_GLM_4_7_FLASH,
  MODEL_ZAI_GLM_4_5_AIR,
  MODEL_MOONSHOTAI_KIMI_K2_7_CODE,
  MODEL_XAI_GROK_4_5,
  MODEL_XAI_GROK_4_6,
  MODEL_XAI_GROK_LATEST,
  // Z.ai models
  MODEL_GLM_5_4,
  MODEL_GLM_5_3,
  MODEL_GLM_5_3_FLASH,
  MODEL_GLM_5_3_FLASHX,
  MODEL_GLM_5_2,
  MODEL_GLM_5_1,
  MODEL_GLM_5,
  MODEL_GLM_5_TURBO,
  MODEL_GLM_5V_TURBO,
  MODEL_GLM_4_7,
  MODEL_GLM_4_7_FLASHX,
  MODEL_GLM_4_7_FLASH,
  MODEL_GLM_4_6,
  MODEL_GLM_4_6V,
  MODEL_GLM_4_6V_FLASHX,
  MODEL_GLM_4_6V_FLASH,
  // xAI models
  MODEL_GROK_4_6,
  MODEL_GROK_4_7,
  MODEL_GROK_4_5,
  MODEL_GROK_4_3,
  MODEL_GROK_4_20_REASONING,
  MODEL_GROK_4_20_NON_REASONING,
  // Kimi models
  MODEL_KIMI_K3,
  // DeepSeek models
  MODEL_DEEPSEEK_V4_PRO,
  // Mistral models
  MODEL_MINISTRAL_3B_2512,
  MODEL_MINISTRAL_8B_2512,
  MODEL_MINISTRAL_14B_2512,
  MODEL_MISTRAL_SMALL_LATEST,
  MODEL_MISTRAL_LARGE_LATEST,
  MODEL_MISTRAL_LARGE_4_0,
  MODEL_MISTRAL_SMALL_2603,
  // Sarashina models
  MODEL_SARASHINA_3_NANO,
  MODEL_SARASHINA_3_MINI,
  MODEL_SARASHINA_3_2_MINI_THINKING,
  // Sakana models
  MODEL_FUGU,
  MODEL_FUGU_ULTRA_V1_1,
  MODEL_SAKANA_NAMAZU,
  // PLaMo models
  MODEL_PLAMO_3_1_PRIME,
  MODEL_PLAMO_3_0_PRIME,
  // Gemini Nano models
  MODEL_GEMINI_NANO,
  isKimiReasoningEffortModel,
} from '@aituber-onair/chat';

interface ProviderSelectorProps {
  provider: Provider;
  onProviderChange: (provider: Provider) => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  responseLength: ChatResponseLength;
  onResponseLengthChange: (length: ChatResponseLength) => void;
  selectedModel: string;
  onModelChange: (model: string) => void;
  gpt5Preset?: GPT5PresetKey;
  onGpt5PresetChange?: (preset: GPT5PresetKey | undefined) => void;
  reasoning_effort?:
    | 'none'
    | 'minimal'
    | 'low'
    | 'medium'
    | 'high'
    | 'xhigh'
    | 'max';
  onReasoningEffortChange?: (
    effort: 'none' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max',
  ) => void;
  verbosity?: 'low' | 'medium' | 'high';
  onVerbosityChange?: (verbosity: 'low' | 'medium' | 'high') => void;
  gpt5EndpointPreference?: 'chat' | 'responses' | 'auto';
  onGpt5EndpointPreferenceChange?: (
    preference: 'chat' | 'responses' | 'auto',
  ) => void;
  compatibleEffort?: OpenAICompatibleLocalPreset['defaultReasoningEffort'];
  onCompatibleEffortChange?: (
    effort: OpenAICompatibleLocalPreset['defaultReasoningEffort'],
  ) => void;
  openaiCompatibleEndpoint?: string;
  onOpenaiCompatibleEndpointChange?: (endpoint: string) => void;
  enableReasoningSummary?: boolean;
  onEnableReasoningSummaryChange?: (enabled: boolean) => void;
  openrouterReasoningEffort?: OpenRouterReasoningEffort;
  onOpenrouterReasoningEffortChange?: (
    effort: OpenRouterReasoningEffort,
  ) => void;
  openrouterIncludeReasoning?: boolean;
  onOpenrouterIncludeReasoningChange?: (enabled: boolean) => void;
  openrouterReasoningMaxTokens?: string;
  onOpenrouterReasoningMaxTokensChange?: (value: string) => void;
  openrouterAppName?: string;
  onOpenrouterAppNameChange?: (value: string) => void;
  openrouterAppUrl?: string;
  onOpenrouterAppUrlChange?: (value: string) => void;
  zaiThinkingType?: 'enabled' | 'disabled';
  onZaiThinkingTypeChange?: (value: 'enabled' | 'disabled') => void;
  zaiClearThinking?: boolean;
  onZaiClearThinkingChange?: (enabled: boolean) => void;
  zaiResponseFormatType?: 'text' | 'json_object' | 'json_schema';
  onZaiResponseFormatTypeChange?: (
    value: 'text' | 'json_object' | 'json_schema',
  ) => void;
  zaiResponseSchema?: string;
  onZaiResponseSchemaChange?: (value: string) => void;
  kimiThinkingType?: 'enabled' | 'disabled';
  onKimiThinkingTypeChange?: (value: 'enabled' | 'disabled') => void;
  kimiBaseUrl?: string;
  onKimiBaseUrlChange?: (value: string) => void;
  geminiNanoStatus?: string;
  geminiNanoStatusText?: string;
  geminiNanoDownloadProgress?: number | null;
  geminiNanoIsPreparing?: boolean;
  onGeminiNanoPrepare?: () => void;
  disabled: boolean;
}

type ProviderModel = {
  id: string;
  name: string;
  provider: Provider;
  default: boolean;
  dynamic?: boolean;
};

type ProviderInfo = {
  name: string;
  placeholder: string;
  disabled?: boolean;
  disabledReason?: string;
};

const providerInfo: Record<Provider, ProviderInfo> = {
  openai: {
    name: 'OpenAI',
    placeholder: 'sk-...',
  },
  'openai-compatible': {
    name: 'OpenAI-Compatible',
    placeholder: 'xxx...',
  },
  claude: {
    name: 'Claude',
    placeholder: 'sk-ant-...',
  },
  gemini: {
    name: 'Gemini',
    placeholder: 'AI...',
  },
  openrouter: {
    name: 'OpenRouter',
    placeholder: 'sk-or-...',
  },
  zai: {
    name: 'Z.ai',
    placeholder: 'xxx...',
  },
  xai: {
    name: 'xAI',
    placeholder: 'xai-...',
  },
  kimi: {
    name: 'Kimi',
    placeholder: 'xxx...',
  },
  deepseek: {
    name: 'DeepSeek',
    placeholder: 'sk-...',
  },
  mistral: {
    name: 'Mistral',
    placeholder: 'xxx...',
  },
  sakana: {
    name: 'Sakana AI',
    placeholder: 'xxx...',
    disabled: true,
    disabledReason:
      'Disabled: browser CORS unsupported. Use Node.js or a backend proxy.',
  },
  sarashina: {
    name: 'Sarashina',
    placeholder: 'xxx...',
    disabled: true,
    disabledReason:
      'Disabled: API keys must stay on a protected backend. Use Node.js or a backend proxy.',
  },
  plamo: {
    name: 'PLaMo',
    placeholder: 'plamo-...',
  },
  'gemini-nano': {
    name: 'Gemini Nano (Browser AI)',
    placeholder: '',
  },
};

export const allModels: ProviderModel[] = [
  {
    id: MODEL_GEMINI_HELIUM,
    name: 'Gemini Helium',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_HELIUM,
    name: 'Gemini Helium (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GEMINI_4_HYDROGEN,
    name: 'Gemini 4 Hydrogen',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_4_NEON,
    name: 'Gemini 4 Neon',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_4_HYDROGEN,
    name: 'Gemini 4 Hydrogen (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_4_NEON,
    name: 'Gemini 4 Neon (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_META_MUSE_EMBER,
    name: 'Muse Ember (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_META_MUSE_EMBER_1_1_FREE,
    name: 'Muse Ember 1.1 (Free, OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_THINKINGMACHINES_INKLING_2_SMALL,
    name: 'Inkling 2 Small (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_THINKINGMACHINES_INKLING_2_MINI,
    name: 'Inkling 2 Mini (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },

  {
    id: MODEL_GEMINI_4_CARBON,
    name: 'Gemini 4 Carbon',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_4_CARBON,
    name: 'Gemini 4 Carbon (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_4_ARGON,
    name: 'Gemini 4 Argon (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  // OpenAI models
  {
    id: MODEL_GPT_5_4,
    name: 'GPT-5.4',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_5_5,
    name: 'GPT-5.5',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_6_3_ASTRA,
    name: 'GPT-6.3 Astra',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_6_2_SOL,
    name: 'GPT-6.2 Sol',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_6_2_ASTRA,
    name: 'GPT-6.2 Astra',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_6_1_SOL,
    name: 'GPT-6.1 Sol',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_6_ASTRA,
    name: 'GPT-6 Astra',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_6_SOL,
    name: 'GPT-6 Sol',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_6_LUNA,
    name: 'GPT-6 Luna',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_CLAUDE_5_1_FABLE,
    name: 'Claude Fable 5.1',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_5_2_FABLE,
    name: 'Claude Fable 5.2',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_DEEPSEEK_FLASH,
    name: 'DeepSeek V4.1 Flash 1214',
    provider: 'deepseek',
    default: true,
  },
  {
    id: MODEL_OPENAI_GPT_6_1_SOL,
    name: 'GPT-6.1 Sol',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_6_2_SOL,
    name: 'GPT-6.2 Sol (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_6_2_ASTRA,
    name: 'GPT-6.2 Astra (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_6_3_ASTRA,
    name: 'GPT-6.3 Astra (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_6_SOL,
    name: 'GPT-6 Sol',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_6_LUNA,
    name: 'GPT-6 Luna',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_SONNET_5_6,
    name: 'Claude Sonnet 5.6',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_OPUS_5_6,
    name: 'Claude Opus 5.6',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_SONNET_5_5,
    name: 'Claude Sonnet 5.5',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_OPUS_5_5,
    name: 'Claude Opus 5.5',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_XAI_GROK_4_7,
    name: 'Grok 4.7',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_6_ASTRA,
    name: 'GPT-6 Astra',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_6_ASTRA_PRO,
    name: 'GPT-6 Astra Pro',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_FABLE_5_1,
    name: 'Claude Fable 5.1',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_FABLE_5_2,
    name: 'Claude Fable 5.2',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH,
    name: 'DeepSeek V4.1 Flash',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_3_8_FLASH,
    name: 'Gemini 3.8 Flash',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_QWEN_QWEN_3_8_MAX_0902,
    name: 'Qwen3.8 Max (0902)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_QWEN_QWEN_4_MAX,
    name: 'Qwen4 Max',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_QWEN_QWEN_4_35B_A3B,
    name: 'Qwen4 35B A3B (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_INCLUSIONAI_LING_3_1_FLASH,
    name: 'Ling 3.1 Flash',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_UPSTAGE_SOLAR_PRO4,
    name: 'Solar Pro 4',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_UPSTAGE_SOLAR_MINI_4_5,
    name: 'Solar Mini 4.5',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_XIAOMI_MIMO_V2_6_FLASH,
    name: 'MiMo V2.6 Flash',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_XIAOMI_MIMO_V2_6_FLASH_MOPD,
    name: 'MiMo V2.6 Flash MOPD',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_NVIDIA_NEMOTRON_3_5_LIGHTNING,
    name: 'Nemotron 3.5 Lightning',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
    name: 'Gemma 4 31B IT (Free)',
    provider: 'openrouter',
    default: true,
  },
  {
    id: MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL_FREE,
    name: 'Nemotron 3.5 Super VL (Free)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_QWEN_QWEN_3_8_27B,
    name: 'Qwen3.8 27B',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_QWEN_QWEN_3_8_OMNI_FLASH,
    name: 'Qwen3.8 Omni Flash',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_META_MUSE_SPARK_1_3,
    name: 'Muse Spark 1.3',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GPT_5_6,
    name: 'GPT-5.6 (Sol alias)',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_5_6_SOL,
    name: 'GPT-5.6 Sol',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_5_6_TERRA,
    name: 'GPT-5.6 Terra',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_5_6_LUNA,
    name: 'GPT-5.6 Luna',
    provider: 'openai',
    default: true,
  },
  {
    id: MODEL_GPT_5_4_MINI,
    name: 'GPT-5.4 Mini',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_GPT_5_4_PRO,
    name: 'GPT-5.4 Pro',
    provider: 'openai',
    default: false,
  },

  // Claude models
  {
    id: MODEL_CLAUDE_5_FABLE,
    name: 'Claude Fable 5',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_5_OPUS,
    name: 'Claude Opus 5',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_5_6_OPUS,
    name: 'Claude Opus 5.6',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_5_6_SONNET,
    name: 'Claude Sonnet 5.6',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_5_5_OPUS,
    name: 'Claude Opus 5.5',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_5_5_SONNET,
    name: 'Claude Sonnet 5.5',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_5_SONNET,
    name: 'Claude Sonnet 5',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_4_8_OPUS,
    name: 'Claude Opus 4.8',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_4_7_OPUS,
    name: 'Claude Opus 4.7',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_4_6_OPUS,
    name: 'Claude Opus 4.6',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_4_6_SONNET,
    name: 'Claude Sonnet 4.6',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_4_5_OPUS,
    name: 'Claude 4.5 Opus',
    provider: 'claude',
    default: false,
  },
  {
    id: MODEL_CLAUDE_4_5_HAIKU,
    name: 'Claude 4.5 Haiku',
    provider: 'claude',
    default: true,
  },

  {
    id: MODEL_CLAUDE_5_5_HAIKU,
    name: 'Claude Haiku 5.5',
    provider: 'claude',
    default: false,
  },

  // Gemini models
  {
    id: MODEL_GEMINI_3_8_FLASH,
    name: 'Gemini 3.8 Flash',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_3_7_FLASH,
    name: 'Gemini 3.7 Flash (Deprecated)',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_3_6_FLASH,
    name: 'Gemini 3.6 Flash',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_3_5_FLASH,
    name: 'Gemini 3.5 Flash (Deprecated)',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_3_5_FLASH_LITE,
    name: 'Gemini 3.5 Flash-Lite',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_3_1_FLASH_LITE,
    name: 'Gemini 3.1 Flash-Lite',
    provider: 'gemini',
    default: true,
  },
  {
    id: MODEL_GEMINI_3_1_PRO_PREVIEW,
    name: 'Gemini 3.1 Pro Preview',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_3_1_FLASH_LITE_PREVIEW,
    name: 'Gemini 3.1 Flash-Lite Preview (Deprecated)',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_3_PRO_PREVIEW,
    name: 'Gemini 3 Pro Preview (Deprecated)',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_3_FLASH_PREVIEW,
    name: 'Gemini 3 Flash Preview',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_2_5_FLASH_LITE,
    name: 'Gemini 2.5 Flash Lite',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMINI_2_5_FLASH_LITE_PREVIEW_06_17,
    name: 'Gemini 2.5 Flash Lite Preview (Deprecated)',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMMA_4_31B_IT,
    name: 'Gemma 4 31B IT',
    provider: 'gemini',
    default: false,
  },
  {
    id: MODEL_GEMMA_4_26B_A4B_IT,
    name: 'Gemma 4 26B A4B IT',
    provider: 'gemini',
    default: false,
  },

  // OpenRouter models
  {
    id: MODEL_OPENROUTER_AUTO,
    name: 'Auto Router (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_AUTO_BETA,
    name: 'Auto Router Beta (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_FUSION,
    name: 'Fusion (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
    name: 'DeepSeek V4 Flash 0731 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
    name: 'DeepSeek V4 Flash 0423 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
    name: 'DeepSeek V4 Pro 0813 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_VISION_EXP,
    name: 'DeepSeek V4 Flash Vision Exp (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_MINI_LATEST,
    name: 'GPT Mini Latest (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_5_6_SOL,
    name: 'GPT-5.6 Sol (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_5_6_TERRA,
    name: 'GPT-5.6 Terra (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_5_6_LUNA,
    name: 'GPT-5.6 Luna (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_5_5_PRO,
    name: 'GPT-5.5 Pro (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_5_5,
    name: 'GPT-5.5 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_5_1_CODEX,
    name: 'GPT-5.1 Codex (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_4O,
    name: 'GPT-4o (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_4_1_MINI,
    name: 'GPT-4.1 Mini (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_4_1_NANO,
    name: 'GPT-4.1 Nano (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_SONNET_LATEST,
    name: 'Claude Sonnet Latest (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_HAIKU_LATEST,
    name: 'Claude Haiku Latest (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_FABLE_5,
    name: 'Claude Fable 5 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_SONNET_5,
    name: 'Claude Sonnet 5 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_OPUS_5,
    name: 'Claude Opus 5 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_OPUS_4_8,
    name: 'Claude Opus 4.8 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_4_5_HAIKU,
    name: 'Claude 4.5 Haiku (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_PRO_LATEST,
    name: 'Gemini Pro Latest (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_FLASH_LATEST,
    name: 'Gemini Flash Latest (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_3_7_FLASH,
    name: 'Gemini 3.7 Flash (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_3_6_FLASH,
    name: 'Gemini 3.6 Flash (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_GOOGLE_GEMINI_3_5_FLASH_LITE,
    name: 'Gemini 3.5 Flash Lite (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ZAI_GLM_5_4,
    name: 'GLM-5.4 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ZAI_GLM_5_3,
    name: 'GLM-5.3 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ZAI_GLM_5_3_FLASHX,
    name: 'GLM-5.3 FlashX (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ZAI_GLM_5_3_FLASH,
    name: 'GLM-5.3 Flash (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ZAI_GLM_5_2,
    name: 'GLM-5.2 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ZAI_GLM_4_7_FLASH,
    name: 'GLM-4.7 Flash (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ZAI_GLM_4_5_AIR,
    name: 'GLM-4.5 Air (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_XAI_GROK_LATEST,
    name: 'Grok Latest (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_XAI_GROK_4_6,
    name: 'Grok 4.6 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_XAI_GROK_4_5,
    name: 'Grok 4.5 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_QWEN_QWEN_3_8_FLASH,
    name: 'Qwen3.8 Flash (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_MOONSHOTAI_KIMI_LATEST,
    name: 'Kimi Latest (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_MOONSHOTAI_KIMI_K3,
    name: 'Kimi K3 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_MOONSHOTAI_KIMI_K2_7_CODE,
    name: 'Kimi K2.7 Code (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_MOONSHOTAI_KIMI_K2_6,
    name: 'Kimi K2.6 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },

  {
    id: MODEL_OPENROUTER_MISTRAL_LARGE_4_0,
    name: 'Mistral Large 4',
    provider: 'openrouter',
    default: false,
  },

  // Z.ai models
  {
    id: MODEL_GLM_5_4,
    name: 'GLM-5.4',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_5_3,
    name: 'GLM-5.3',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_5_3_FLASHX,
    name: 'GLM-5.3 FlashX',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_5_3_FLASH,
    name: 'GLM-5.3 Flash',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_5_2,
    name: 'GLM-5.2',
    provider: 'zai',
    default: true,
  },
  {
    id: MODEL_GLM_5_1,
    name: 'GLM-5.1',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_5,
    name: 'GLM-5',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_5_TURBO,
    name: 'GLM-5-Turbo',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_5V_TURBO,
    name: 'GLM-5V-Turbo',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_4_7,
    name: 'GLM-4.7',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_4_7_FLASHX,
    name: 'GLM-4.7 FlashX',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_4_7_FLASH,
    name: 'GLM-4.7 Flash',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_4_6,
    name: 'GLM-4.6',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_4_6V,
    name: 'GLM-4.6V',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_4_6V_FLASHX,
    name: 'GLM-4.6V FlashX',
    provider: 'zai',
    default: false,
  },
  {
    id: MODEL_GLM_4_6V_FLASH,
    name: 'GLM-4.6V Flash',
    provider: 'zai',
    default: false,
  },

  // xAI models
  {
    id: MODEL_GROK_4_6,
    name: 'Grok 4.6',
    provider: 'xai',
    default: false,
  },
  {
    id: MODEL_GROK_4_7,
    name: 'Grok 4.7',
    provider: 'xai',
    default: false,
  },
  {
    id: MODEL_GROK_4_5,
    name: 'Grok 4.5',
    provider: 'xai',
    default: false,
  },
  {
    id: MODEL_GROK_4_3,
    name: 'Grok 4.3',
    provider: 'xai',
    default: true,
  },
  {
    id: MODEL_GROK_4_20_REASONING,
    name: 'Grok 4.20 Reasoning',
    provider: 'xai',
    default: false,
  },
  {
    id: MODEL_GROK_4_20_NON_REASONING,
    name: 'Grok 4.20',
    provider: 'xai',
    default: false,
  },

  // Kimi models
  {
    id: MODEL_KIMI_K3,
    name: 'Kimi K3',
    provider: 'kimi',
    default: false,
  },

  // DeepSeek models
  {
    id: MODEL_DEEPSEEK_V4_PRO,
    name: 'DeepSeek V4 Pro',
    provider: 'deepseek',
    default: false,
  },

  // Mistral models
  {
    id: MODEL_MISTRAL_SMALL_LATEST,
    name: 'Mistral Small Latest',
    provider: 'mistral',
    default: true,
  },
  {
    id: MODEL_MINISTRAL_3B_2512,
    name: 'Ministral 3 3B',
    provider: 'mistral',
    default: false,
  },
  {
    id: MODEL_MINISTRAL_8B_2512,
    name: 'Ministral 3 8B',
    provider: 'mistral',
    default: false,
  },
  {
    id: MODEL_MINISTRAL_14B_2512,
    name: 'Ministral 3 14B',
    provider: 'mistral',
    default: false,
  },
  {
    id: MODEL_MISTRAL_LARGE_LATEST,
    name: 'Mistral Large Latest',
    provider: 'mistral',
    default: false,
  },
  {
    id: MODEL_MISTRAL_LARGE_4_0,
    name: 'Mistral Large 4',
    provider: 'mistral',
    default: false,
  },
  {
    id: MODEL_MISTRAL_SMALL_2603,
    name: 'Mistral Small 4',
    provider: 'mistral',
    default: false,
  },

  {
    id: MODEL_MISTRAL_ZAI_GLM_5_3,
    name: 'GLM-5.3 (Mistral)',
    provider: 'mistral',
    default: false,
  },
  {
    id: MODEL_MISTRAL_ZAI_GLM_5_3_FLASH,
    name: 'GLM-5.3 Flash (Mistral)',
    provider: 'mistral',
    default: false,
  },

  {
    id: MODEL_MISTRAL_DEEPSEEK_V4_1_FLASH_1017,
    name: 'DeepSeek V4.1 Flash 1017 (Mistral Preview)',
    provider: 'mistral',
    default: false,
  },

  // Sarashina models (provider is disabled in browser UI).
  {
    id: MODEL_SARASHINA_3_NANO,
    name: 'Sarashina3 Nano',
    provider: 'sarashina',
    default: true,
  },
  {
    id: MODEL_SARASHINA_3_MINI,
    name: 'Sarashina3 Mini',
    provider: 'sarashina',
    default: false,
  },
  {
    id: MODEL_SARASHINA_3_2_MINI_THINKING,
    name: 'Sarashina3.2 Mini Thinking',
    provider: 'sarashina',
    default: false,
  },

  // Sakana models (kept for source-level parity; provider is disabled in browser UI)
  {
    id: MODEL_FUGU,
    name: 'Fugu',
    provider: 'sakana',
    default: true,
  },
  {
    id: MODEL_FUGU_ULTRA_V1_1,
    name: 'Fugu Ultra v1.1',
    provider: 'sakana',
    default: false,
  },
  {
    id: MODEL_SAKANA_NAMAZU,
    name: 'Sakana Namazu',
    provider: 'sakana',
    default: false,
  },

  // PLaMo models
  {
    id: MODEL_PLAMO_3_1_PRIME,
    name: 'PLaMo 3.1 Prime',
    provider: 'plamo',
    default: true,
  },
  {
    id: MODEL_PLAMO_3_0_PRIME,
    name: 'PLaMo 3.0 Prime',
    provider: 'plamo',
    default: false,
  },

  // Gemini Nano models (browser built-in AI)
  {
    id: MODEL_GEMINI_NANO,
    name: 'Gemini Nano (Browser)',
    provider: 'gemini-nano',
    default: true,
  },
  {
    id: MODEL_ANTHROPIC_CLAUDE_HAIKU_5_5,
    name: 'Claude Haiku 5.5 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1017,
    name: 'DeepSeek V4.1 Flash 1017 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1214,
    name: 'DeepSeek V4.1 Flash 1214 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_MOONSHOTAI_KIMI_K3_1_PRO,
    name: 'Kimi K3.1 Pro (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_MINIMAX_M3_1_FLASH,
    name: 'MiniMax M3.1 Flash',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_MINIMAX_M4,
    name: 'MiniMax M4 (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_INCLUSIONAI_LING_3_2_FLASH,
    name: 'Ling 3.2 Flash',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_KIMI_K3_1_PRO,
    name: 'Kimi K3.1 Pro',
    provider: 'kimi',
    default: true,
  },
  {
    id: MODEL_KIMI_K3_1_PRO_HIGHSPEED,
    name: 'Kimi K3.1 Pro Highspeed',
    provider: 'kimi',
    default: false,
  },
  {
    id: MODEL_GPT_6_1_TERRA,
    name: 'GPT-6.1 Terra',
    provider: 'openai',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_6_1_TERRA,
    name: 'GPT-6.1 Terra (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_LUNA_LATEST,
    name: 'GPT Luna Latest',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENAI_GPT_TERRA_LATEST,
    name: 'GPT Terra Latest',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_DEEPSEEK_FLASH_LATEST,
    name: 'DeepSeek Flash Latest (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_ZAI_GLM_FLASH_LATEST,
    name: 'GLM Flash Latest (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_XIAOMI_MIMO_V2_6_PRO,
    name: 'MiMo V2.6 Pro',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_TENCENT_HY4,
    name: 'Hy4',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_TENCENT_HY4_FLASH,
    name: 'Hy4 Flash',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_TENCENT_HY4_1_FLASH,
    name: 'Hy4.1 Flash',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_COHERE_COMMAND_A_PLUS,
    name: 'Command A+',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_BYTEDANCE_SEED_2_1_TURBO,
    name: 'Seed 2.1 Turbo',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL,
    name: 'Nemotron 3.5 Super VL (Paid)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_OPENROUTER_SAKANA_NAMAZU,
    name: 'Sakana Namazu (OpenRouter)',
    provider: 'openrouter',
    default: false,
  },
  {
    id: MODEL_STEPFUN_STEP_5,
    name: 'Step 5',
    provider: 'openrouter',
    default: false,
  },
];

export const getProviderForModel = (
  modelId: string,
  fallback: Provider = 'openai',
): Provider => {
  const model = allModels.find((m) => m.id === modelId);
  return (model?.provider as Provider) || fallback;
};

export const getDefaultModelForProvider = (provider: Provider): string => {
  if (provider === 'openai-compatible') {
    return '';
  }

  const defaultModel = allModels.find(
    (m) => m.provider === provider && m.default,
  );
  const fallbackModel = allModels.find((m) => m.provider === provider);
  return defaultModel?.id || fallbackModel?.id || MODEL_GPT_5_6_LUNA;
};

export const getVisionSupportLevel = (
  provider: Provider,
  modelId: string,
): VisionSupportLevel => {
  // The SDK's OpenRouter vision helper also matches substrings. Dynamic IDs
  // must be registered exactly before that helper can grant image support.
  if (
    provider === 'openrouter' &&
    !ChatServiceFactory.getSupportedModels(provider).includes(modelId)
  ) {
    return 'unsupported';
  }
  const sdkLevel = ChatServiceFactory.getVisionSupportLevelForModel(
    provider,
    modelId,
  );
  return provider === 'openrouter' &&
    !catalogSupportsVision(modelId, sdkLevel === 'supported')
    ? 'unsupported'
    : sdkLevel;
};

export default function ProviderSelector({
  provider,
  onProviderChange,
  apiKey,
  onApiKeyChange,
  responseLength,
  onResponseLengthChange,
  selectedModel,
  onModelChange,
  gpt5Preset,
  onGpt5PresetChange,
  reasoning_effort,
  onReasoningEffortChange,
  verbosity,
  onVerbosityChange,
  gpt5EndpointPreference,
  onGpt5EndpointPreferenceChange,
  compatibleEffort,
  onCompatibleEffortChange,
  openaiCompatibleEndpoint,
  onOpenaiCompatibleEndpointChange,
  enableReasoningSummary,
  onEnableReasoningSummaryChange,
  openrouterReasoningEffort,
  onOpenrouterReasoningEffortChange,
  openrouterIncludeReasoning,
  onOpenrouterIncludeReasoningChange,
  openrouterReasoningMaxTokens,
  onOpenrouterReasoningMaxTokensChange,
  openrouterAppName,
  onOpenrouterAppNameChange,
  openrouterAppUrl,
  onOpenrouterAppUrlChange,
  zaiThinkingType,
  onZaiThinkingTypeChange,
  zaiClearThinking,
  onZaiClearThinkingChange,
  zaiResponseFormatType,
  onZaiResponseFormatTypeChange,
  zaiResponseSchema,
  onZaiResponseSchemaChange,
  kimiThinkingType,
  onKimiThinkingTypeChange,
  kimiBaseUrl,
  onKimiBaseUrlChange,
  geminiNanoStatus,
  geminiNanoStatusText,
  geminiNanoDownloadProgress,
  geminiNanoIsPreparing,
  onGeminiNanoPrepare,
  disabled,
}: ProviderSelectorProps) {
  const info = providerInfo[provider];
  const isGPT5 = provider === 'openai' && isOpenAIReasoningModel(selectedModel);
  const isResponsesOnlyModel =
    provider === 'openai' &&
    (isResponsesOnlyGPT5Model(selectedModel) ||
      selectedModel === MODEL_GPT_6_ASTRA);
  const isResponsesPreferredModel =
    isResponsesOnlyModel ||
    selectedModel === MODEL_GPT_6_3_ASTRA ||
    isGPT62Model(selectedModel) ||
    selectedModel === MODEL_GPT_6_1_SOL ||
    selectedModel === MODEL_GPT_6_1_TERRA ||
    selectedModel === MODEL_GPT_6_SOL ||
    selectedModel === MODEL_GPT_6_LUNA;
  const effectiveOpenAIEndpoint = isResponsesOnlyModel
    ? 'responses'
    : (gpt5EndpointPreference ??
      (isResponsesPreferredModel ? 'responses' : 'chat'));
  const allowsNone =
    provider === 'openai' && allowsReasoningNone(selectedModel);
  const allowsMinimal =
    provider === 'openai' && allowsReasoningMinimal(selectedModel);
  const allowsLow = provider === 'openai' && allowsReasoningLow(selectedModel);
  const allowsXHigh =
    provider === 'openai' && allowsReasoningXHigh(selectedModel);
  const allowsMax = provider === 'openai' && allowsReasoningMax(selectedModel);
  const xaiSupportedReasoningEfforts =
    provider === 'xai' ? getXaiSupportedReasoningEfforts(selectedModel) : [];
  const isXaiReasoningModel = xaiSupportedReasoningEfforts.length > 0;
  const isKimiReasoningModel =
    provider === 'kimi' && isKimiReasoningEffortModel(selectedModel);
  const claudeApiDefaultEffort = [
    MODEL_CLAUDE_5_6_OPUS,
    MODEL_CLAUDE_5_6_SONNET,
    MODEL_CLAUDE_5_5_HAIKU,
    MODEL_CLAUDE_5_5_OPUS,
  ].includes(selectedModel)
    ? 'medium'
    : 'high';
  const claudeSupportedReasoningEfforts =
    provider === 'claude'
      ? getClaudeSupportedReasoningEfforts(selectedModel)
      : [];
  const isClaudeReasoningModel =
    provider === 'claude' && claudeSupportedReasoningEfforts.length > 0;
  const requestedClaudeReasoningEffort: ClaudeReasoningEffort | undefined =
    reasoning_effort === 'low' ||
    reasoning_effort === 'medium' ||
    reasoning_effort === 'high' ||
    reasoning_effort === 'xhigh' ||
    reasoning_effort === 'max'
      ? reasoning_effort
      : undefined;
  const claudeReasoningEffort = normalizeClaudeReasoningEffort(
    selectedModel,
    requestedClaudeReasoningEffort,
  );
  const geminiSupportedReasoningEfforts =
    provider === 'gemini'
      ? getGeminiSupportedReasoningEfforts(selectedModel)
      : [];
  const isGeminiReasoningModel =
    provider === 'gemini' && geminiSupportedReasoningEfforts.length > 0;
  const requestedGeminiReasoningEffort: GeminiReasoningEffort | undefined =
    reasoning_effort === 'minimal' ||
    reasoning_effort === 'low' ||
    reasoning_effort === 'medium' ||
    reasoning_effort === 'high' ||
    reasoning_effort === 'xhigh'
      ? reasoning_effort
      : undefined;
  const geminiReasoningEffort = normalizeGeminiReasoningEffort(
    selectedModel,
    requestedGeminiReasoningEffort,
  );
  const deepSeekSupportedReasoningEfforts =
    provider === 'deepseek'
      ? getDeepSeekSupportedReasoningEfforts(selectedModel)
      : [];
  const openRouterSupportedReasoningEfforts =
    provider === 'openrouter' &&
    catalogSupportsReasoning(
      selectedModel,
      ChatServiceFactory.getSupportedModels('openrouter').includes(
        selectedModel,
      ),
    )
      ? catalogSupportedReasoningEfforts(
          selectedModel,
          getOpenRouterSupportedReasoningEfforts(selectedModel),
        )
      : [];
  const hasOpenRouterReasoningBudget =
    catalogSupportsReasoning(
      selectedModel,
      ChatServiceFactory.getSupportedModels('openrouter').includes(
        selectedModel,
      ),
    ) && !OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET.includes(selectedModel);
  const effectiveOpenRouterReasoningEffort =
    normalizeOpenRouterReasoningEffort(
      selectedModel,
      openrouterReasoningEffort,
    ) ?? getDefaultOpenRouterReasoningEffort(selectedModel);
  const zaiSupportedReasoningEfforts =
    provider === 'zai' ? getZaiSupportedReasoningEfforts(selectedModel) : [];
  const isZaiReasoningModel = zaiSupportedReasoningEfforts.length > 0;
  const zaiReasoningEffort = zaiSupportedReasoningEfforts.includes(
    reasoning_effort as ZaiReasoningEffort,
  )
    ? (reasoning_effort as ZaiReasoningEffort)
    : (getDefaultZaiReasoningEffort(selectedModel) ?? 'none');
  const isZaiThinkingEnabled = isZaiReasoningModel
    ? zaiReasoningEffort !== 'none' && zaiReasoningEffort !== 'minimal'
    : zaiThinkingType === 'enabled';
  const requestedXaiReasoningEffort: XaiReasoningEffort | undefined =
    reasoning_effort === 'none' ||
    reasoning_effort === 'low' ||
    reasoning_effort === 'medium' ||
    reasoning_effort === 'high' ||
    reasoning_effort === 'xhigh'
      ? reasoning_effort
      : undefined;
  const xaiReasoningEffort =
    normalizeXaiReasoningEffort(selectedModel, requestedXaiReasoningEffort) ??
    getDefaultXaiReasoningEffort(selectedModel) ??
    'none';
  const baseModelsForProvider = useMemo(
    () => allModels.filter((model) => model.provider === provider),
    [provider],
  );
  const effectiveReasoningEffort = (() => {
    if (!isGPT5) {
      if (!reasoning_effort || reasoning_effort === 'none') {
        return 'medium';
      }
      return reasoning_effort;
    }

    if (isGPT62Model(selectedModel)) {
      return normalizeGPT62ReasoningEffort(reasoning_effort);
    }
    if (!reasoning_effort) {
      return getDefaultReasoningEffortForOpenAIModel(selectedModel);
    }
    // Round unsupported values to the nearest supported level, matching the
    // normalization performed by the chat package.
    if (
      (reasoning_effort === 'none' && !allowsNone) ||
      (reasoning_effort === 'minimal' && !allowsMinimal)
    ) {
      if (reasoning_effort === 'minimal' && allowsNone) {
        return 'none';
      }
      if (reasoning_effort === 'none' && allowsMinimal) {
        return 'minimal';
      }
      return allowsLow ? 'low' : 'medium';
    }
    if (reasoning_effort === 'low' && !allowsLow) {
      return 'medium';
    }
    if (reasoning_effort === 'xhigh' && !allowsXHigh) {
      return 'high';
    }
    if (reasoning_effort === 'max' && !allowsMax) {
      return allowsXHigh ? 'xhigh' : 'high';
    }
    return reasoning_effort;
  })();
  const usesOpenAIResponses =
    isResponsesOnlyModel ||
    effectiveOpenAIEndpoint === 'responses' ||
    (isResponsesPreferredModel && effectiveOpenAIEndpoint === 'auto') ||
    ((selectedModel === MODEL_GPT_6_SOL ||
      selectedModel === MODEL_GPT_6_LUNA) &&
      (gpt5Preset
        ? gpt5Preset !== 'casual'
        : effectiveReasoningEffort !== 'none'));

  return (
    <div className="provider-selector">
      <div className="selector-title">Provider & Model</div>
      <div className="selector-grid">
        <div className="selector-column">
          <div className="column-title">Providers</div>
          <div className="provider-list">
            {Object.entries(providerInfo).map(([key, value]) => (
              <button
                type="button"
                key={key}
                className={`provider-item ${provider === key ? 'active' : ''}`}
                onClick={() => onProviderChange(key as Provider)}
                disabled={disabled || Boolean(value.disabled)}
                aria-pressed={provider === key}
                aria-disabled={value.disabled || undefined}
                title={value.disabledReason}
              >
                <span className="provider-name">{value.name}</span>
                {value.disabledReason && (
                  <span className="provider-meta">{value.disabledReason}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="selector-column">
          <div className="column-title">Models</div>
          {provider === 'openrouter' ? (
            <OpenRouterModelPicker
              value={selectedModel}
              onChange={onModelChange}
              curatedModels={baseModelsForProvider}
              hiddenModelIds={OPENROUTER_DEPRECATED_MODELS}
              disabled={disabled}
            />
          ) : (
            <div className="model-list">
              {baseModelsForProvider.map((model) => (
                <button
                  type="button"
                  key={model.id}
                  className={`model-item ${
                    selectedModel === model.id ? 'active' : ''
                  }`}
                  onClick={() => onModelChange(model.id)}
                  disabled={disabled}
                  aria-pressed={selectedModel === model.id}
                >
                  <div className="model-name">{model.name}</div>
                  <div className="model-meta">
                    {model.default
                      ? 'Default'
                      : model.dynamic
                        ? 'Dynamic'
                        : ' '}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <details className="settings-panel" open>
        <summary>
          Model settings
          <span className="summary-action" aria-hidden="true" />
        </summary>
        <div className="settings-grid">
          {provider === 'gemini-nano' ? (
            <div className="config-group">
              <span className="helper-text">
                No API key required — uses Chrome&apos;s built-in AI.
              </span>
            </div>
          ) : (
            <div className="config-group">
              <label htmlFor="api-key">API Key</label>
              <input
                id="api-key"
                type="password"
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                placeholder={info.placeholder}
                disabled={disabled}
                className="text-input"
              />
              {provider === 'openai-compatible' && (
                <span className="helper-text">
                  Optional. If empty, Authorization header is omitted.
                </span>
              )}
            </div>
          )}

          <div className="config-group">
            <label htmlFor="response-length">Response Length</label>
            <select
              id="response-length"
              value={responseLength}
              onChange={(e) =>
                onResponseLengthChange(e.target.value as ChatResponseLength)
              }
              disabled={disabled}
              className="select-input"
            >
              <option value="veryShort">Very Short (~40 tokens)</option>
              <option value="short">Short (~100 tokens)</option>
              <option value="medium">Medium (~200 tokens)</option>
              <option value="long">Long (~300 tokens)</option>
              <option value="veryLong">Very Long (~1000 tokens)</option>
              <option value="deep">Deep (~5000 tokens)</option>
            </select>
          </div>

          {provider === 'gemini-nano' && (
            <>
              <div className="config-group config-full">
                <div className="gemini-nano-status" aria-live="polite">
                  {geminiNanoStatus === 'checking' && (
                    <span className="gemini-nano-status__text">
                      Checking Built-in AI availability...
                    </span>
                  )}
                  {geminiNanoStatus === 'available' && (
                    <span className="gemini-nano-status__text gemini-nano-status__text--ready">
                      <span
                        className="gemini-nano-ready-indicator"
                        aria-hidden="true"
                      />
                      Gemini Nano is ready
                    </span>
                  )}
                  {geminiNanoStatus === 'downloadable' && (
                    <div className="gemini-nano-prepare">
                      <span className="gemini-nano-status__text">
                        {geminiNanoStatusText}
                      </span>
                      <button
                        type="button"
                        className="gemini-nano-prepare__button"
                        onClick={onGeminiNanoPrepare}
                        disabled={geminiNanoIsPreparing}
                      >
                        Prepare Model
                      </button>
                    </div>
                  )}
                  {geminiNanoStatus === 'downloading' && (
                    <div className="gemini-nano-prepare">
                      <span className="gemini-nano-status__text">
                        {geminiNanoStatusText}
                      </span>
                      {geminiNanoIsPreparing && (
                        <button
                          type="button"
                          className="gemini-nano-prepare__button"
                          disabled
                        >
                          Preparing...
                        </button>
                      )}
                      {geminiNanoDownloadProgress != null && (
                        <div
                          className="gemini-nano-progress"
                          role="progressbar"
                          tabIndex={0}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={geminiNanoDownloadProgress}
                          aria-label="Model download progress"
                        >
                          <div
                            className="gemini-nano-progress__bar"
                            style={{
                              width: `${geminiNanoDownloadProgress}%`,
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                  {(geminiNanoStatus === 'unavailable' ||
                    geminiNanoStatus === 'error') && (
                    <span className="gemini-nano-status__text gemini-nano-status__text--error">
                      {geminiNanoStatusText}
                    </span>
                  )}
                </div>
              </div>
              <div className="config-group config-full">
                <details className="gemini-nano-setup">
                  <summary className="gemini-nano-setup__summary">
                    Setup Guide
                  </summary>
                  <div className="gemini-nano-setup__body">
                    <p>
                      Web pages require <strong>Chrome 148+</strong> on a
                      supported desktop device. No Chrome flags are required.
                    </p>
                    <p className="gemini-nano-note">
                      Press &quot;Prepare Model&quot; above to start the initial
                      model download. Chrome extensions have supported the
                      Prompt API since Chrome 138, but normal web pages require
                      Chrome 148 or later.
                    </p>
                  </div>
                </details>
              </div>
            </>
          )}

          {provider === 'openai-compatible' && (
            <LocalLlmSetup
              effort={compatibleEffort}
              onEffortChange={onCompatibleEffortChange}
              endpoint={openaiCompatibleEndpoint || ''}
              onEndpointChange={(value) =>
                onOpenaiCompatibleEndpointChange?.(value)
              }
              model={selectedModel}
              onModelChange={onModelChange}
              apiKey={apiKey}
              disabled={disabled}
            />
          )}

          {provider === 'gemini' && (
            <div className="config-group">
              <label htmlFor="gemini-reasoning-effort">
                Gemini Reasoning Effort
              </label>
              <select
                id="gemini-reasoning-effort"
                value={geminiReasoningEffort ?? ''}
                onChange={(e) =>
                  onReasoningEffortChange?.(
                    e.target.value as GeminiReasoningEffort,
                  )
                }
                disabled={disabled || !isGeminiReasoningModel}
                className="select-input"
              >
                {!isGeminiReasoningModel && (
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
              <span className="helper-text">
                {isGeminiReasoningModel
                  ? geminiSupportedReasoningEfforts.includes('minimal')
                    ? 'Mapped to Gemini thinkingLevel. Minimal is optimized for chat latency.'
                    : 'Mapped to Gemini thinkingLevel. Low is the lowest level supported by this model.'
                  : 'Gemini 2.5 uses thinkingBudget; other models may not expose configurable thinkingLevel.'}
              </span>
            </div>
          )}

          {provider === 'claude' && (
            <div className="config-group">
              <label htmlFor="claude-reasoning-effort">Claude Effort</label>
              <select
                id="claude-reasoning-effort"
                value={claudeReasoningEffort ?? ''}
                onChange={(e) =>
                  onReasoningEffortChange?.(
                    e.target.value as ClaudeReasoningEffort,
                  )
                }
                disabled={disabled || !isClaudeReasoningModel}
                className="select-input"
              >
                {!isClaudeReasoningModel && (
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
              <span className="helper-text">
                {isClaudeReasoningModel
                  ? 'Mapped to Claude output_config.effort. Lower effort prioritizes latency and token efficiency.'
                  : 'The selected Claude model does not expose configurable effort.'}
              </span>
            </div>
          )}

          {isGPT5 && (
            <>
              <div className="config-group">
                <label htmlFor="gpt5-endpoint">OpenAI API Endpoint</label>
                <select
                  id="gpt5-endpoint"
                  value={effectiveOpenAIEndpoint}
                  onChange={(e) =>
                    onGpt5EndpointPreferenceChange?.(
                      e.target.value as 'chat' | 'responses' | 'auto',
                    )
                  }
                  disabled={disabled || isResponsesOnlyModel}
                  className="select-input"
                >
                  <option value="chat">Chat Completions (Standard API)</option>
                  <option value="responses">
                    Responses API (Advanced with reasoning visibility)
                  </option>
                  <option value="auto">Auto (Based on Settings)</option>
                </select>
                {isResponsesOnlyModel && (
                  <span className="helper-text">
                    This model uses Responses API for full tool support.
                  </span>
                )}
                {(selectedModel === MODEL_GPT_6_3_ASTRA ||
                  isGPT62Model(selectedModel) ||
                  selectedModel === MODEL_GPT_6_1_SOL ||
                  selectedModel === MODEL_GPT_6_1_TERRA) && (
                  <span className="helper-text">
                    Responses API is the default and is required for tools.
                    Tool-free Chat Completions supports the available reasoning
                    settings.
                  </span>
                )}
                {(selectedModel === MODEL_GPT_6_SOL ||
                  selectedModel === MODEL_GPT_6_LUNA) && (
                  <span className="helper-text">
                    Responses API is the default. Chat Completions function
                    calling requires reasoning effort set to None.
                  </span>
                )}
              </div>

              <div className="config-group">
                <label htmlFor="reasoning-summary" className="checkbox-label">
                  <input
                    id="reasoning-summary"
                    type="checkbox"
                    checked={enableReasoningSummary || false}
                    onChange={(e) =>
                      onEnableReasoningSummaryChange?.(e.target.checked)
                    }
                    disabled={disabled || !usesOpenAIResponses}
                  />
                  Enable Reasoning Summary
                </label>
                <span className="helper-text">
                  Available with GPT-5 Responses API
                </span>
              </div>

              {isGPT62Model(selectedModel) && (
                <p className="helper-text">
                  GPT-6.2 exposes Low and Medium pending confirmation of higher
                  effort levels. Presets are normalized to this range.
                </p>
              )}
              <div className="config-group">
                <label htmlFor="gpt5-preset">GPT-5 Preset</label>
                <select
                  id="gpt5-preset"
                  value={gpt5Preset || ''}
                  onChange={(e) =>
                    onGpt5PresetChange?.(
                      e.target.value
                        ? (e.target.value as GPT5PresetKey)
                        : undefined,
                    )
                  }
                  disabled={disabled}
                  className="select-input"
                >
                  <option value="">Custom Settings</option>
                  <option value="casual">
                    Casual (fastest, lowest reasoning for the model)
                  </option>
                  <option value="balanced">Balanced (medium reasoning)</option>
                  <option value="expert">Expert (deep reasoning)</option>
                </select>
              </div>

              <div className="config-group">
                <label htmlFor="reasoning-effort">Reasoning Effort</label>
                <select
                  id="reasoning-effort"
                  value={effectiveReasoningEffort}
                  onChange={(e) =>
                    onReasoningEffortChange?.(
                      e.target.value as
                        | 'none'
                        | 'minimal'
                        | 'low'
                        | 'medium'
                        | 'high'
                        | 'xhigh'
                        | 'max',
                    )
                  }
                  disabled={disabled || Boolean(gpt5Preset)}
                  className="select-input"
                >
                  {allowsNone ? (
                    <option value="none">None (fastest)</option>
                  ) : allowsMinimal ? (
                    <option value="minimal">Minimal (GPT-4 like)</option>
                  ) : null}
                  {allowsLow && <option value="low">Low</option>}
                  <option value="medium">Medium</option>
                  {!isGPT62Model(selectedModel) && (
                    <option value="high">High</option>
                  )}
                  {allowsXHigh && <option value="xhigh">XHigh</option>}
                  {allowsMax && <option value="max">Max</option>}
                </select>
              </div>

              <div className="config-group">
                <label htmlFor="verbosity">Verbosity</label>
                <select
                  id="verbosity"
                  value={verbosity || 'low'}
                  onChange={(e) =>
                    onVerbosityChange?.(
                      e.target.value as 'low' | 'medium' | 'high',
                    )
                  }
                  disabled={disabled || Boolean(gpt5Preset)}
                  className="select-input"
                >
                  <option value="low">Low (concise)</option>
                  <option value="medium">Medium</option>
                  <option value="high">High (detailed)</option>
                </select>
              </div>
            </>
          )}

          {provider === 'xai' && (
            <div className="config-group">
              <label htmlFor="xai-reasoning-effort">xAI Reasoning Effort</label>
              <select
                id="xai-reasoning-effort"
                value={xaiReasoningEffort}
                onChange={(e) =>
                  onReasoningEffortChange?.(
                    e.target.value as XaiReasoningEffort,
                  )
                }
                disabled={disabled || !isXaiReasoningModel}
                className="select-input"
              >
                {xaiSupportedReasoningEfforts.includes('none') && (
                  <option value="none">None (fastest)</option>
                )}
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                {xaiSupportedReasoningEfforts.includes('xhigh') && (
                  <option value="xhigh">XHigh</option>
                )}
              </select>
              {!isXaiReasoningModel && (
                <span className="helper-text">
                  Available only for Grok 4.6, Grok 4.5, and Grok 4.3; omitted
                  for other xAI models.
                </span>
              )}
            </div>
          )}

          {provider === 'deepseek' && (
            <div className="config-group">
              <label htmlFor="deepseek-reasoning-effort">
                DeepSeek Reasoning Effort
              </label>
              <select
                id="deepseek-reasoning-effort"
                value={reasoning_effort ?? 'none'}
                onChange={(e) =>
                  onReasoningEffortChange?.(
                    e.target.value as DeepSeekReasoningEffort,
                  )
                }
                disabled={
                  disabled || deepSeekSupportedReasoningEfforts.length === 0
                }
                className="select-input"
              >
                {deepSeekSupportedReasoningEfforts.map((effort) => (
                  <option key={effort} value={effort}>
                    {effort === 'none'
                      ? 'None (fastest)'
                      : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                  </option>
                ))}
              </select>
              <span className="helper-text">
                None disables thinking for responsive chat. Thinking with tool
                calling is not supported yet.
              </span>
            </div>
          )}

          {provider === 'mistral' &&
            selectedModel === MODEL_MISTRAL_DEEPSEEK_V4_1_FLASH_1017 && (
              <p className="helper-text">
                Public preview hosted by Mistral. Model-specific reasoning
                controls are not documented for this route, so no reasoning
                setting is sent.
              </p>
            )}

          {provider === 'mistral' &&
            selectedModel === MODEL_MISTRAL_ZAI_GLM_5_3_FLASH && (
              <div className="config-group">
                <label htmlFor="mistral-reasoning-effort">
                  Reasoning Effort
                </label>
                <select
                  id="mistral-reasoning-effort"
                  value={normalizeMistralReasoningEffort(
                    selectedModel,
                    reasoning_effort,
                  )}
                  onChange={(e) =>
                    onReasoningEffortChange?.(
                      e.target.value as 'low' | 'high' | 'max',
                    )
                  }
                  disabled={disabled}
                  className="select-input"
                >
                  {getMistralSupportedReasoningEfforts(selectedModel).map(
                    (effort) => (
                      <option key={effort} value={effort}>
                        {effort[0].toUpperCase() + effort.slice(1)}
                      </option>
                    ),
                  )}
                </select>
                <span className="helper-text">
                  Thinking is required. Low is the package default for
                  responsive chat.
                </span>
              </div>
            )}
          {provider === 'openrouter' && (
            <>
              {selectedModel === MODEL_OPENROUTER_SAKANA_NAMAZU && (
                <p className="helper-text">
                  This route does not support output token limits. Request short
                  replies in your prompt.
                </p>
              )}
              {selectedModel === MODEL_OPENROUTER_MISTRAL_LARGE_4_0 && (
                <p className="helper-text">
                  Mistral Large 4 is a public preview and may change. The sample
                  starts at None for responsive chat; the vendor default is
                  High. Reasoning token budgets are not supported.
                </p>
              )}
              {(hasOpenRouterReasoningBudget ||
                openRouterSupportedReasoningEfforts.length > 0) && (
                <div className="config-group">
                  <label htmlFor="openrouter-reasoning-effort">
                    Reasoning Effort
                  </label>
                  <select
                    id="openrouter-reasoning-effort"
                    value={effectiveOpenRouterReasoningEffort || 'none'}
                    onChange={(e) =>
                      onOpenrouterReasoningEffortChange?.(
                        e.target.value as OpenRouterReasoningEffort,
                      )
                    }
                    disabled={
                      disabled ||
                      openRouterSupportedReasoningEfforts.length === 0
                    }
                    className="select-input"
                  >
                    {openRouterSupportedReasoningEfforts.length === 0 && (
                      <option value="none">Not available</option>
                    )}
                    {openRouterSupportedReasoningEfforts.map((effort) => (
                      <option key={effort} value={effort}>
                        {effort === 'none'
                          ? 'None (fastest)'
                          : effort === 'xhigh'
                            ? 'XHigh'
                            : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                      </option>
                    ))}
                  </select>
                  <span className="helper-text">
                    {openRouterSupportedReasoningEfforts.length === 0
                      ? 'This model does not expose configurable reasoning effort.'
                      : !openRouterSupportedReasoningEfforts.includes('none')
                        ? 'This model always reasons; choose a supported effort level.'
                        : 'Options are filtered for the selected model. None disables reasoning instead of only hiding it.'}
                  </span>
                </div>
              )}

              <div className="config-group">
                <label
                  htmlFor="openrouter-include-reasoning"
                  className="checkbox-label"
                >
                  <input
                    id="openrouter-include-reasoning"
                    type="checkbox"
                    checked={
                      selectedModel === MODEL_GOOGLE_GEMINI_4_NEON ||
                      selectedModel === MODEL_GOOGLE_GEMINI_HELIUM ||
                      selectedModel === MODEL_MINIMAX_M4 ||
                      openrouterIncludeReasoning ||
                      false
                    }
                    onChange={(e) =>
                      onOpenrouterIncludeReasoningChange?.(e.target.checked)
                    }
                    disabled={
                      disabled ||
                      selectedModel === MODEL_GOOGLE_GEMINI_4_NEON ||
                      selectedModel === MODEL_GOOGLE_GEMINI_HELIUM ||
                      selectedModel === MODEL_MINIMAX_M4 ||
                      !catalogSupportsReasoning(
                        selectedModel,
                        ChatServiceFactory.getSupportedModels(
                          'openrouter',
                        ).includes(selectedModel),
                      )
                    }
                  />
                  Include Reasoning
                </label>
                <span className="helper-text">
                  {selectedModel === MODEL_GOOGLE_GEMINI_4_NEON
                    ? 'Neon reasoning history is used for continuity on this route and is not displayed.'
                    : selectedModel === MODEL_GOOGLE_GEMINI_HELIUM
                      ? 'Helium reasoning history is used for continuity on this route and is not displayed.'
                      : selectedModel === MODEL_MINIMAX_M4
                        ? 'MiniMax M4 reasoning history is used for continuity on this route and is not displayed.'
                        : 'Excluding reasoning avoids empty responses'}
                </span>
              </div>

              {selectedModel === MODEL_MINIMAX_M4 && (
                <p className="helper-text" role="note">
                  OpenRouter currently marks the MiniMax provider as
                  provisional. This model needs provisional providers to be
                  allowed in your OpenRouter privacy settings. Review the
                  provider’s data handling before opting in. This app does not
                  change that setting.
                </p>
              )}

              {hasOpenRouterReasoningBudget && (
                <div className="config-group">
                  <label htmlFor="openrouter-reasoning-max-tokens">
                    Reasoning Max Tokens
                  </label>
                  <input
                    id="openrouter-reasoning-max-tokens"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={openrouterReasoningMaxTokens || ''}
                    onChange={(e) =>
                      onOpenrouterReasoningMaxTokensChange?.(e.target.value)
                    }
                    disabled={disabled}
                    className="text-input"
                    placeholder="Auto"
                  />
                </div>
              )}

              <div className="config-group">
                <label htmlFor="openrouter-app-name">App Name</label>
                <input
                  id="openrouter-app-name"
                  type="text"
                  value={openrouterAppName || ''}
                  onChange={(e) => onOpenrouterAppNameChange?.(e.target.value)}
                  disabled={disabled}
                  className="text-input"
                  placeholder="Optional"
                />
              </div>

              <div className="config-group">
                <label htmlFor="openrouter-app-url">App URL</label>
                <input
                  id="openrouter-app-url"
                  type="url"
                  value={openrouterAppUrl || ''}
                  onChange={(e) => onOpenrouterAppUrlChange?.(e.target.value)}
                  disabled={disabled}
                  className="text-input"
                  placeholder="https://example.com"
                />
              </div>
            </>
          )}

          {provider === 'zai' && (
            <>
              {isZaiReasoningModel ? (
                <div className="config-group">
                  <label htmlFor="zai-reasoning-effort">
                    GLM Reasoning Effort
                  </label>
                  <select
                    id="zai-reasoning-effort"
                    value={zaiReasoningEffort}
                    onChange={(e) =>
                      onReasoningEffortChange?.(
                        e.target.value as ZaiReasoningEffort,
                      )
                    }
                    disabled={disabled}
                    className="select-input"
                  >
                    {zaiSupportedReasoningEfforts.map((effort) => (
                      <option key={effort} value={effort}>
                        {effort === 'none'
                          ? 'None (fastest)'
                          : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                      </option>
                    ))}
                  </select>
                  <span className="helper-text">
                    {isZaiAlwaysThinkingModel(selectedModel)
                      ? 'This model always uses thinking. The sample defaults to Low.'
                      : 'GLM-5.2 maps minimal to none, low/medium to high, and xhigh to max.'}
                  </span>
                </div>
              ) : (
                <div className="config-group">
                  <label htmlFor="zai-thinking-type">Thinking</label>
                  <select
                    id="zai-thinking-type"
                    value={zaiThinkingType || 'disabled'}
                    onChange={(e) =>
                      onZaiThinkingTypeChange?.(
                        e.target.value as 'enabled' | 'disabled',
                      )
                    }
                    disabled={disabled}
                    className="select-input"
                  >
                    <option value="disabled">Disabled</option>
                    <option value="enabled">Enabled</option>
                  </select>
                </div>
              )}

              <div className="config-group">
                <label htmlFor="zai-clear-thinking" className="checkbox-label">
                  <input
                    id="zai-clear-thinking"
                    type="checkbox"
                    checked={zaiClearThinking || false}
                    onChange={(e) =>
                      onZaiClearThinkingChange?.(e.target.checked)
                    }
                    disabled={disabled || !isZaiThinkingEnabled}
                  />
                  Clear Thinking
                </label>
                <span className="helper-text">
                  Clears thinking from earlier turns.
                </span>
              </div>

              <div className="config-group">
                <label htmlFor="zai-response-format">Response Format</label>
                <select
                  id="zai-response-format"
                  value={zaiResponseFormatType || 'text'}
                  onChange={(e) =>
                    onZaiResponseFormatTypeChange?.(
                      e.target.value as 'text' | 'json_object' | 'json_schema',
                    )
                  }
                  disabled={disabled}
                  className="select-input"
                >
                  <option value="text">Text</option>
                  <option value="json_object">JSON Object</option>
                  <option value="json_schema">JSON Schema</option>
                </select>
              </div>

              {zaiResponseFormatType === 'json_schema' && (
                <div className="config-group config-full">
                  <label htmlFor="zai-response-schema">JSON Schema</label>
                  <textarea
                    id="zai-response-schema"
                    value={zaiResponseSchema || ''}
                    onChange={(e) =>
                      onZaiResponseSchemaChange?.(e.target.value)
                    }
                    disabled={disabled}
                    className="text-area"
                    rows={5}
                    placeholder='{"type":"object","properties":{}}'
                  />
                </div>
              )}
            </>
          )}

          {provider === 'kimi' && (
            <>
              {isKimiReasoningModel ? (
                <div className="config-group">
                  <label htmlFor="kimi-reasoning-effort">
                    Reasoning Effort
                  </label>
                  <select
                    id="kimi-reasoning-effort"
                    value={
                      reasoning_effort === 'low' ||
                      reasoning_effort === 'high' ||
                      reasoning_effort === 'max'
                        ? reasoning_effort
                        : 'low'
                    }
                    onChange={(e) =>
                      onReasoningEffortChange?.(
                        e.target.value as 'low' | 'high' | 'max',
                      )
                    }
                    disabled={disabled}
                    className="select-input"
                  >
                    <option value="low">Low (default)</option>
                    <option value="high">High</option>
                    <option value="max">Max</option>
                  </select>
                  <span className="helper-text">
                    Kimi K3 and K3.1 Pro always reason. Use Low for shorter
                    reasoning or Max for the API default.
                  </span>
                </div>
              ) : (
                <div className="config-group">
                  <label htmlFor="kimi-thinking-type">Thinking</label>
                  <select
                    id="kimi-thinking-type"
                    value={kimiThinkingType || 'disabled'}
                    onChange={(e) =>
                      onKimiThinkingTypeChange?.(
                        e.target.value as 'enabled' | 'disabled',
                      )
                    }
                    disabled={disabled}
                    className="select-input"
                  >
                    <option value="enabled">Enabled</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>
              )}

              <div className="config-group config-full">
                <label htmlFor="kimi-base-url">Base URL</label>
                <input
                  id="kimi-base-url"
                  type="url"
                  value={kimiBaseUrl || ''}
                  onChange={(e) => onKimiBaseUrlChange?.(e.target.value)}
                  disabled={disabled}
                  className="text-input"
                  placeholder="https://api.moonshot.ai/v1"
                />
                <span className="helper-text">
                  Default: https://api.moonshot.ai/v1 (self-hosted:
                  http://localhost:8000/v1)
                </span>
              </div>
            </>
          )}
        </div>
      </details>

      <style>{`
        .provider-selector {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .selector-title {
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--muted);
        }

        .selector-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.25rem;
        }

        .selector-column {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .column-title {
          font-size: 0.85rem;
          color: var(--muted);
        }

        .provider-list,
        .model-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          max-height: 320px;
          overflow: auto;
          padding-right: 0.25rem;
        }

        .provider-list::-webkit-scrollbar,
        .model-list::-webkit-scrollbar {
          width: 6px;
        }

        .provider-list::-webkit-scrollbar-thumb,
        .model-list::-webkit-scrollbar-thumb {
          background: var(--border-strong);
          border-radius: 999px;
        }

        .provider-item,
        .model-item {
          text-align: left;
          border-radius: 14px;
          border: 1px solid var(--border);
          padding: 0.75rem 0.9rem;
          background: var(--panel);
          transition: border-color 0.2s ease, background-color 0.2s ease,
            transform 0.2s ease;
        }

        .provider-item:hover:not(:disabled),
        .model-item:hover:not(:disabled) {
          border-color: var(--brand);
          background: var(--brand-tint);
          transform: translateY(-1px);
        }

        .provider-item.active,
        .model-item.active {
          border-color: var(--brand-strong);
          background: var(--brand-strong);
          color: white;
        }

        .provider-item.active:hover:not(:disabled),
        .model-item.active:hover:not(:disabled) {
          background: var(--brand-strong);
        }

        .provider-item:disabled,
        .model-item:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .provider-item:disabled .provider-meta {
          opacity: 1;
        }

        .model-item {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .model-name {
          font-weight: 600;
        }

        .provider-meta {
          display: block;
          margin-top: 0.35rem;
          font-size: 0.72rem;
          line-height: 1.35;
          color: var(--muted);
        }

        .model-meta {
          font-size: 0.75rem;
          color: var(--muted);
        }

        .provider-item.active .model-meta,
        .model-item.active .model-meta {
          color: rgba(255, 255, 255, 0.7);
        }

        .openrouter-catalog {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          min-width: 0;
          font-size: 0.78rem;
        }

        .openrouter-catalog p,
        .openrouter-catalog output,
        .openrouter-catalog small,
        .openrouter-catalog button {
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .openrouter-catalog-note,
        .openrouter-catalog-footnote,
        .openrouter-catalog-empty {
          display: block;
          margin: 0;
          font-size: 0.72rem;
          line-height: 1.4;
          color: var(--muted);
        }

        .openrouter-catalog-status-row {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 0.4rem;
        }

        .openrouter-catalog-status {
          font-size: 0.72rem;
          line-height: 1.4;
          color: var(--text-soft);
        }

        .openrouter-catalog-status[data-status='error'] {
          color: #b42318;
        }

        .openrouter-catalog-refresh,
        .openrouter-catalog-acknowledge {
          border-radius: 10px;
          border: 1px solid var(--input-border);
          background: var(--input-bg);
          color: var(--text);
          padding: 0.45rem 0.6rem;
          font-size: 0.78rem;
          font-weight: 600;
          line-height: 1.2;
        }

        .openrouter-catalog-refresh:hover:not(:disabled),
        .openrouter-catalog-acknowledge:hover:not(:disabled) {
          background: var(--brand-tint);
          border-color: var(--input-focus);
        }

        .openrouter-catalog-refresh:disabled,
        .openrouter-catalog-acknowledge:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .openrouter-catalog-filters {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .openrouter-catalog-filters label {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--muted);
        }

        .openrouter-catalog-filters input,
        .openrouter-catalog-filters select {
          width: 100%;
          min-width: 0;
          padding: 0.45rem 0.55rem;
          border: 1px solid var(--input-border);
          border-radius: 10px;
          font-size: 0.8rem;
          font-weight: 400;
          background: var(--input-bg);
          color: var(--text);
        }

        .openrouter-catalog-filters input:focus,
        .openrouter-catalog-filters select:focus {
          border-color: var(--input-focus);
          background: #fff;
        }

        .openrouter-catalog-filters input:disabled,
        .openrouter-catalog-filters select:disabled {
          background: var(--brand-soft);
          color: #9a9a9a;
          cursor: not-allowed;
        }

        .openrouter-catalog-selected {
          padding: 0.5rem 0.6rem;
          border: 1px solid var(--border);
          border-radius: 10px;
          background: var(--surface-soft);
        }

        .openrouter-catalog-selected p {
          margin: 0;
        }

        .openrouter-catalog-selected-model {
          font-size: 0.75rem;
          line-height: 1.4;
          color: var(--text);
        }

        .openrouter-catalog-selected-model code {
          font-size: 0.72rem;
        }

        .openrouter-catalog-selected .openrouter-catalog-metadata {
          margin-top: 0.35rem;
          max-height: 5.6em;
          overflow-y: auto;
          font-size: 0.68rem;
          line-height: 1.4;
          color: var(--muted);
        }

        .openrouter-catalog-alert {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          padding: 0.5rem 0.6rem;
          border: 1px solid #f3b8b2;
          border-radius: 10px;
          background: #fff4f2;
          font-size: 0.72rem;
          color: #b42318;
        }

        .openrouter-catalog-alert p {
          margin: 0;
        }

        .openrouter-catalog-acknowledge {
          text-align: left;
        }

        .openrouter-catalog-list:empty {
          display: none;
        }

        .openrouter-catalog-list .model-item {
          gap: 0.15rem;
          padding: 0.5rem 0.6rem;
          border-radius: 10px;
        }

        .openrouter-catalog-list .model-name {
          font-size: 0.8rem;
          line-height: 1.3;
          overflow-wrap: anywhere;
        }

        .openrouter-catalog-list .model-id,
        .openrouter-catalog-list .model-price {
          font-size: 0.7rem;
          color: var(--muted);
          overflow-wrap: anywhere;
        }

        .openrouter-catalog-list .model-id {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        }

        .openrouter-catalog-list .model-item.active .model-id,
        .openrouter-catalog-list .model-item.active .model-price {
          color: rgba(255, 255, 255, 0.75);
        }

        .settings-panel {
          border-top: 1px solid var(--border);
          padding-top: 1rem;
        }

        .settings-panel summary {
          cursor: pointer;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          list-style: none;
        }

        .settings-panel summary::-webkit-details-marker {
          display: none;
        }

        .summary-meta {
          color: var(--muted);
          font-size: 0.85rem;
          font-weight: 500;
        }

        .summary-action {
          color: var(--muted);
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          border: 1px solid var(--border);
          border-radius: 999px;
          padding: 0.2rem 0.6rem;
          background: var(--surface-soft);
        }

        .settings-panel[open] .summary-action::after {
          content: 'Close';
        }

        .settings-panel:not([open]) .summary-action::after {
          content: 'Open';
        }

        .settings-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
        }

        .config-full {
          grid-column: 1 / -1;
        }

        .config-group {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          text-align: left;
        }

        .action-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem 0.75rem;
        }

        .inline-label {
          font-size: 0.78rem;
          color: var(--muted);
          font-weight: 600;
        }

        .small-input {
          width: 84px;
          padding: 0.45rem 0.55rem;
          border: 1px solid var(--input-border);
          border-radius: 10px;
          font-size: 0.85rem;
          background: var(--input-bg);
          color: var(--text);
        }

        .small-input:focus {
          border-color: var(--input-focus);
          background: #fff;
        }

        .small-input:disabled {
          background: var(--brand-soft);
          color: #9a9a9a;
          cursor: not-allowed;
        }

        .action-button {
          border-radius: 10px;
          border: 1px solid var(--input-border);
          background: var(--input-bg);
          color: var(--text);
          padding: 0.55rem 0.8rem;
          font-size: 0.85rem;
          font-weight: 600;
          line-height: 1;
        }

        .action-button:hover:not(:disabled) {
          background: var(--brand-tint);
          border-color: var(--input-focus);
          transform: translateY(-1px);
        }

        .action-button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
          transform: none;
        }

        .config-group label {
          font-size: 0.8rem;
          color: var(--muted);
          font-weight: 600;
          letter-spacing: 0.02em;
        }

        .text-input,
        .select-input {
          padding: 0.6rem 0.8rem;
          border: 1px solid var(--input-border);
          border-radius: 10px;
          font-size: 0.9rem;
          background: var(--input-bg);
          color: var(--text);
        }

        .text-area {
          padding: 0.6rem 0.8rem;
          border: 1px solid var(--input-border);
          border-radius: 10px;
          font-size: 0.85rem;
          font-family: 'JetBrains Mono', monospace;
          background: var(--input-bg);
          color: var(--text);
          resize: vertical;
        }

        .text-input:focus,
        .select-input:focus,
        .text-area:focus {
          border-color: var(--input-focus);
          background: #fff;
        }

        .text-input:disabled,
        .select-input:disabled,
        .text-area:disabled {
          background: var(--brand-soft);
          color: #9a9a9a;
          cursor: not-allowed;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          color: var(--text);
        }

        .checkbox-label input {
          width: 16px;
          height: 16px;
        }

        .helper-text {
          font-size: 0.75rem;
          color: var(--muted);
        }

        .inline-error {
          border: 1px solid #f1c4c4;
          border-radius: 10px;
          background: #fff1f1;
          color: #8d1c1c;
          font-size: 0.78rem;
          padding: 0.5rem 0.65rem;
        }

        @media (max-width: 900px) {
          .selector-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
