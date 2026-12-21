import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  ChatServiceFactory,
  MODEL_MISTRAL_ZAI_GLM_5_3_FLASH,
  MODEL_GLM_5_4,
  normalizeMistralReasoningEffort,
  OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET,
  ChatService,
  allowsReasoningLow,
  isGPT62Model,
  normalizeGPT62ReasoningEffort,
  allowsReasoningMax,
  allowsReasoningMinimal,
  allowsReasoningNone,
  allowsReasoningXHigh,
  getDefaultClaudeReasoningEffort,
  getOpenRouterSupportedReasoningEfforts,
  getDefaultGeminiReasoningEffort,
  getDefaultKimiReasoningEffort,
  getDefaultDeepSeekReasoningEffort,
  getDefaultZaiReasoningEffort,
  getDefaultReasoningEffortForOpenAIModel,
  isClaudeReasoningEffortModel,
  isOpenAIReasoningModel,
  isGeminiReasoningEffortModel,
  isKimiReasoningEffortModel,
  isDeepSeekReasoningEffortModel,
  isZaiReasoningEffortModel,
  isXaiReasoningEffortModel,
  normalizeGeminiReasoningEffort,
  normalizeClaudeReasoningEffort,
  normalizeXaiReasoningEffort,
  normalizeDeepSeekReasoningEffort,
  normalizeOpenRouterReasoningEffort,
  resolveOpenAICompatibleEndpoint,
  type OpenAICompatibleLocalPreset,
  type Message,
  type MessageWithVision,
  type ChatResponseLength,
  type GPT5PresetKey,
  type ClaudeReasoningEffort,
  type GeminiReasoningEffort,
  type GeminiNanoInitialPrompt,
  type KimiReasoningEffort,
  type DeepSeekReasoningEffort,
  type OpenRouterReasoningEffort,
  type XaiReasoningEffort,
  type ZaiReasoningEffort,
  type ChatCompletionAssistantMessage,
} from '@aituber-onair/chat';
import './App.css';
import {
  useOpenRouterCatalog,
  getOpenRouterRequestBlockReason,
  catalogSupportsReasoning,
  catalogSupportedReasoningEfforts,
} from './openrouterCatalog';
import ChatInterface from './components/ChatInterface';
import ProviderSelector, {
  getProviderForModel,
  getDefaultModelForProvider,
  getVisionSupportLevel,
} from './components/ProviderSelector';
import { useGeminiNanoStatus } from './hooks/useGeminiNanoStatus';
import MessageList from './components/MessageList';

export type Provider =
  | 'openai'
  | 'openai-compatible'
  | 'claude'
  | 'gemini'
  | 'gemini-nano'
  | 'openrouter'
  | 'zai'
  | 'xai'
  | 'kimi'
  | 'deepseek'
  | 'mistral'
  | 'sakana'
  | 'sarashina'
  | 'plamo';

interface ChatMessage extends Omit<Message, 'timestamp' | 'content'> {
  id: string;
  timestamp: Date;
  content: Message['content'] | MessageWithVision['content'];
  isStreaming?: boolean;
  assistantMessage?: ChatCompletionAssistantMessage;
  assistantRoute?: string;
}

type ReasoningEffortLevel =
  | 'none'
  | 'minimal'
  | 'low'
  | 'medium'
  | 'high'
  | 'xhigh'
  | 'max';
const KIMI_OFFICIAL_BASE_URL = 'https://api.moonshot.ai/v1';
const DEFAULT_OPENAI_COMPAT_ENDPOINT =
  'http://127.0.0.1:18080/v1/chat/completions';
const GEMINI_NANO_SHORT_INITIAL_PROMPTS: GeminiNanoInitialPrompt[] = [
  { role: 'user', content: '一言で挨拶して' },
  { role: 'assistant', content: 'こんにちは、今日もよろしくね！' },
  { role: 'user', content: '準備できた？' },
  { role: 'assistant', content: 'うん、いつでも始められるよ！' },
];

const normalizeReasoningEffortForModel = (
  modelId?: string,
  effort?: ReasoningEffortLevel,
): ReasoningEffortLevel => {
  if (!modelId || !isOpenAIReasoningModel(modelId)) {
    if (!effort || effort === 'none') {
      return 'medium';
    }
    return effort;
  }

  if (isGPT62Model(modelId)) {
    return normalizeGPT62ReasoningEffort(effort);
  }
  if (!effort) {
    return getDefaultReasoningEffortForOpenAIModel(modelId);
  }

  // Round unsupported values to the nearest supported level, matching the
  // normalization performed by the chat package.
  if (
    (effort === 'none' && !allowsReasoningNone(modelId)) ||
    (effort === 'minimal' && !allowsReasoningMinimal(modelId))
  ) {
    if (effort === 'minimal' && allowsReasoningNone(modelId)) {
      return 'none';
    }
    if (effort === 'none' && allowsReasoningMinimal(modelId)) {
      return 'minimal';
    }
    return allowsReasoningLow(modelId) ? 'low' : 'medium';
  }

  if (effort === 'low' && !allowsReasoningLow(modelId)) {
    return 'medium';
  }

  if (effort === 'xhigh' && !allowsReasoningXHigh(modelId)) {
    return 'high';
  }

  if (effort === 'max' && !allowsReasoningMax(modelId)) {
    return allowsReasoningXHigh(modelId) ? 'xhigh' : 'high';
  }

  return effort;
};

function App() {
  const [provider, setProvider] = useState<Provider>('openai');
  const [apiKey, setApiKey] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [responseLength, setResponseLength] =
    useState<ChatResponseLength>('medium');
  const [selectedModel, setSelectedModel] = useState(() =>
    getDefaultModelForProvider('openai'),
  );
  const lastOpenRouterModel = useRef(getDefaultModelForProvider('openrouter'));
  const [gpt5Preset, setGpt5Preset] = useState<GPT5PresetKey | undefined>();
  const [reasoning_effort, setReasoningEffort] =
    useState<ReasoningEffortLevel>('none');
  const [verbosity, setVerbosity] = useState<'low' | 'medium' | 'high'>('low');
  const [gpt5EndpointPreference, setGpt5EndpointPreference] = useState<
    'chat' | 'responses' | 'auto' | undefined
  >();
  const [compatibleEffort, setCompatibleEffort] =
    useState<OpenAICompatibleLocalPreset['defaultReasoningEffort']>();
  const [openaiCompatibleEndpoint, setOpenaiCompatibleEndpoint] = useState(
    DEFAULT_OPENAI_COMPAT_ENDPOINT,
  );
  const [enableReasoningSummary, setEnableReasoningSummary] = useState(false);
  const [openrouterReasoningEffort, setOpenrouterReasoningEffort] =
    useState<OpenRouterReasoningEffort>('none');
  const [openrouterIncludeReasoning, setOpenrouterIncludeReasoning] =
    useState(false);
  const [openrouterReasoningMaxTokens, setOpenrouterReasoningMaxTokens] =
    useState('');
  const [openrouterAppName, setOpenrouterAppName] = useState('');
  const [openrouterAppUrl, setOpenrouterAppUrl] = useState('');
  const [zaiThinkingType, setZaiThinkingType] = useState<
    'enabled' | 'disabled'
  >('disabled');
  const [zaiClearThinking, setZaiClearThinking] = useState(true);
  const [zaiResponseFormatType, setZaiResponseFormatType] = useState<
    'text' | 'json_object' | 'json_schema'
  >('text');
  const [zaiResponseSchema, setZaiResponseSchema] = useState('');
  const [kimiThinkingType, setKimiThinkingType] = useState<
    'enabled' | 'disabled'
  >('disabled');
  const [kimiBaseUrl, setKimiBaseUrl] = useState(KIMI_OFFICIAL_BASE_URL);
  const [chatService, setChatService] = useState<ChatService | null>(null);
  const nextMessageIdRef = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const geminiNano = useGeminiNanoStatus(provider === 'gemini-nano');

  const normalizedReasoningEffort = normalizeReasoningEffortForModel(
    selectedModel,
    reasoning_effort,
  );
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
  const xaiReasoningEffort: XaiReasoningEffort =
    normalizeXaiReasoningEffort(
      selectedModel,
      reasoning_effort === 'none' ||
        reasoning_effort === 'low' ||
        reasoning_effort === 'medium' ||
        reasoning_effort === 'high' ||
        reasoning_effort === 'xhigh'
        ? reasoning_effort
        : 'none',
    ) ?? 'none';
  const requestedKimiReasoningEffort: KimiReasoningEffort | undefined =
    reasoning_effort === 'low' ||
    reasoning_effort === 'high' ||
    reasoning_effort === 'max'
      ? reasoning_effort
      : undefined;
  const kimiReasoningEffort =
    requestedKimiReasoningEffort ??
    getDefaultKimiReasoningEffort(selectedModel) ??
    'max';
  const requestedDeepSeekReasoningEffort: DeepSeekReasoningEffort | undefined =
    reasoning_effort === 'none' ||
    reasoning_effort === 'low' ||
    reasoning_effort === 'high' ||
    reasoning_effort === 'max'
      ? reasoning_effort
      : undefined;
  const deepSeekReasoningEffort =
    normalizeDeepSeekReasoningEffort(
      selectedModel,
      requestedDeepSeekReasoningEffort,
    ) ?? 'none';
  const zaiReasoningEffort: ZaiReasoningEffort =
    isZaiReasoningEffortModel(selectedModel) &&
    (reasoning_effort === 'none' ||
      reasoning_effort === 'minimal' ||
      reasoning_effort === 'low' ||
      reasoning_effort === 'medium' ||
      reasoning_effort === 'high' ||
      reasoning_effort === 'xhigh' ||
      reasoning_effort === 'max')
      ? reasoning_effort
      : (getDefaultZaiReasoningEffort(selectedModel) ?? 'none');
  const openRouterCatalog = useOpenRouterCatalog(provider === 'openrouter');
  const openRouterAllowsReasoning =
    provider === 'openrouter' &&
    catalogSupportsReasoning(
      selectedModel,
      ChatServiceFactory.getSupportedModels('openrouter').includes(
        selectedModel,
      ),
    );
  const visionSupportLevel = getVisionSupportLevel(provider, selectedModel);
  const effectiveApiKey =
    provider === 'openai-compatible' ? apiKey.trim() : apiKey;
  const resolvedOpenAICompatibleEndpoint = useMemo(() => {
    try {
      return resolveOpenAICompatibleEndpoint(openaiCompatibleEndpoint);
    } catch {
      return null;
    }
  }, [openaiCompatibleEndpoint]);
  const isGeminiNanoReady =
    provider !== 'gemini-nano' || geminiNano.status === 'available';

  // Auto-scroll to bottom when messages change
  // biome-ignore lint/correctness/useExhaustiveDependencies: We intentionally want to scroll when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize chat service when provider, API key, or model changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: Catalog effort values can change even when the reasoning support boolean stays true.
  useEffect(() => {
    const shouldInitialize =
      provider === 'gemini-nano'
        ? true
        : provider === 'openai-compatible'
          ? Boolean(selectedModel.trim()) &&
            Boolean(resolvedOpenAICompatibleEndpoint)
          : Boolean(apiKey);

    if (shouldInitialize) {
      try {
        const options: any = {
          apiKey: effectiveApiKey,
          responseLength,
          model: selectedModel,
        };

        // Add GPT-5 specific options for OpenAI provider
        if (provider === 'openai') {
          if (gpt5Preset) {
            options.gpt5Preset = gpt5Preset;
          } else {
            options.reasoning_effort = normalizedReasoningEffort;
            options.verbosity = verbosity;
          }
          options.gpt5EndpointPreference = gpt5EndpointPreference;
          options.enableReasoningSummary = enableReasoningSummary;
        }

        if (provider === 'openai-compatible') {
          if (compatibleEffort) options.reasoning_effort = compatibleEffort;
          options.endpoint =
            resolvedOpenAICompatibleEndpoint?.chatCompletionsUrl;
        }

        if (
          provider === 'claude' &&
          isClaudeReasoningEffortModel(selectedModel)
        ) {
          options.reasoning_effort = claudeReasoningEffort;
        }

        if (
          provider === 'gemini' &&
          isGeminiReasoningEffortModel(selectedModel)
        ) {
          options.reasoning_effort = geminiReasoningEffort;
        }

        if (
          provider === 'gemini-nano' &&
          (responseLength === 'veryShort' || responseLength === 'short')
        ) {
          options.initialPrompts = GEMINI_NANO_SHORT_INITIAL_PROMPTS;
        }

        if (
          provider === 'mistral' &&
          selectedModel === MODEL_MISTRAL_ZAI_GLM_5_3_FLASH
        ) {
          options.reasoning_effort = normalizeMistralReasoningEffort(
            selectedModel,
            reasoning_effort,
          );
        }

        if (provider === 'openrouter') {
          if (openRouterAllowsReasoning) {
            const efforts = catalogSupportedReasoningEfforts(
              selectedModel,
              getOpenRouterSupportedReasoningEfforts(selectedModel),
            );
            if (efforts.includes(openrouterReasoningEffort)) {
              options.reasoning_effort = openrouterReasoningEffort;
            }
            options.includeReasoning = openrouterIncludeReasoning;
            const maxTokens =
              openrouterReasoningMaxTokens.trim() === ''
                ? undefined
                : Number(openrouterReasoningMaxTokens);
            if (
              !Number.isNaN(maxTokens) &&
              !OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET.includes(
                selectedModel,
              )
            ) {
              options.reasoningMaxTokens = maxTokens;
            }
          }
          if (openrouterAppName.trim()) {
            options.appName = openrouterAppName.trim();
          }
          if (openrouterAppUrl.trim()) {
            options.appUrl = openrouterAppUrl.trim();
          }
        }

        if (
          provider === 'deepseek' &&
          isDeepSeekReasoningEffortModel(selectedModel)
        ) {
          options.reasoning_effort = deepSeekReasoningEffort;
        }

        if (provider === 'xai' && isXaiReasoningEffortModel(selectedModel)) {
          options.reasoning_effort = xaiReasoningEffort;
        }

        if (provider === 'zai') {
          if (isZaiReasoningEffortModel(selectedModel)) {
            options.reasoning_effort = zaiReasoningEffort;
            options.thinking = {
              type: 'enabled',
              clear_thinking: zaiClearThinking,
            };
          } else {
            options.thinking = {
              type: zaiThinkingType,
              clear_thinking: zaiClearThinking,
            };
          }

          if (zaiResponseFormatType !== 'text') {
            if (zaiResponseFormatType === 'json_schema') {
              if (!zaiResponseSchema.trim()) {
                throw new Error(
                  'Z.ai response schema is required for json_schema format.',
                );
              }
              try {
                options.responseFormat = {
                  type: 'json_schema',
                  json_schema: JSON.parse(zaiResponseSchema),
                };
              } catch (parseError) {
                throw new Error(
                  'Invalid JSON schema for Z.ai response format.',
                );
              }
            } else {
              options.responseFormat = { type: 'json_object' };
            }
          }
        }

        if (provider === 'kimi') {
          if (isKimiReasoningEffortModel(selectedModel)) {
            options.reasoning_effort = kimiReasoningEffort;
          } else {
            options.thinking = { type: kimiThinkingType };
          }
          if (kimiBaseUrl.trim()) {
            options.baseUrl = kimiBaseUrl.trim();
          }
        }

        const service = ChatServiceFactory.createChatService(provider, options);
        setChatService(service);
        setError(null);
      } catch (err) {
        setError(`Failed to initialize ${provider}: ${err}`);
        setChatService(null);
      }
    } else {
      setChatService(null);
      setError(null);
    }
  }, [
    provider,
    apiKey,
    effectiveApiKey,
    responseLength,
    selectedModel,
    reasoning_effort,
    gpt5Preset,
    normalizedReasoningEffort,
    claudeReasoningEffort,
    geminiReasoningEffort,
    xaiReasoningEffort,
    kimiReasoningEffort,
    deepSeekReasoningEffort,
    zaiReasoningEffort,
    verbosity,
    gpt5EndpointPreference,
    compatibleEffort,
    resolvedOpenAICompatibleEndpoint,
    enableReasoningSummary,
    openrouterReasoningEffort,
    openRouterAllowsReasoning,
    openRouterCatalog.models,
    openrouterIncludeReasoning,
    openrouterReasoningMaxTokens,
    openrouterAppName,
    openrouterAppUrl,
    zaiThinkingType,
    zaiClearThinking,
    zaiResponseFormatType,
    zaiResponseSchema,
    kimiThinkingType,
    kimiBaseUrl,
  ]);

  const sendMessage = useCallback(
    async (content: string, imageData?: string) => {
      if (!chatService || !content.trim()) return;
      if (provider === 'openrouter') {
        const blockReason = getOpenRouterRequestBlockReason(selectedModel);
        if (blockReason) {
          setError(blockReason);
          return;
        }
        if (
          imageData &&
          getVisionSupportLevel(provider, selectedModel) !== 'supported'
        ) {
          setError('This model is not enabled for image input in this sample.');
          return;
        }
      }

      const userContent: Message['content'] | MessageWithVision['content'] =
        imageData
          ? [
              { type: 'text', text: content },
              {
                type: 'image_url',
                image_url: {
                  url: imageData,
                  detail: 'auto',
                },
              },
            ]
          : content;

      const userMessage: ChatMessage = {
        id: String(nextMessageIdRef.current++),
        role: 'user',
        content: userContent,
        timestamp: new Date(),
      };

      // Handle vision content separately for API calls
      const apiMessage: Message | MessageWithVision = imageData
        ? {
            role: 'user',
            content: [
              { type: 'text', text: content },
              {
                type: 'image_url',
                image_url: {
                  url: imageData,
                  detail: 'auto',
                },
              },
            ],
          }
        : {
            role: 'user',
            content: content,
          };

      const assistantMessage: ChatMessage = {
        id: String(nextMessageIdRef.current++),
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setIsLoading(true);
      setError(null);

      try {
        const chatMessages: (Message | MessageWithVision)[] = messages
          .filter(
            (m) => m.role !== 'assistant' || m.content || m.assistantMessage,
          )
          .map((message) =>
            message.assistantMessage &&
            (!message.assistantRoute ||
              message.assistantRoute === `${provider}/${selectedModel}`)
              ? message.assistantMessage
              : { role: message.role, content: message.content },
          );

        chatMessages.push(apiMessage);

        // Handle vision or regular chat
        const processChat = imageData
          ? chatService.processVisionChat.bind(chatService)
          : chatService.processChat.bind(chatService);

        await processChat(
          chatMessages as any,
          (partial) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessage.id
                  ? { ...msg, content: msg.content + partial }
                  : msg,
              ),
            );
          },
          async (complete, completion) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessage.id
                  ? {
                      ...msg,
                      content: complete,
                      isStreaming: false,
                      assistantMessage: completion?.assistant_message,
                      assistantRoute:
                        (provider === 'zai' &&
                          selectedModel === MODEL_GLM_5_4) ||
                        selectedModel === 'gemini-4-neon' ||
                        selectedModel === 'google/gemini-4-neon' ||
                        selectedModel === 'gemini-helium' ||
                        selectedModel === 'google/gemini-helium' ||
                        selectedModel === 'minimax/minimax-m4'
                          ? `${provider}/${selectedModel}`
                          : undefined,
                    }
                  : msg,
              ),
            );
          },
        );
      } catch (err: any) {
        setError(err.message || 'An error occurred');
        setMessages((prev) =>
          prev.filter((msg) => msg.id !== assistantMessage.id),
        );
      } finally {
        setIsLoading(false);
      }
    },
    [chatService, messages, provider, selectedModel],
  );

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-eyebrow">@aituber-onair/chat</span>
          <h1 className="brand-title">AITuber OnAir Chat</h1>
          <p className="brand-subtitle">
            Sample UI for provider + model selection
          </p>
        </div>
      </header>

      <main className="app-main">
        <div className="config-section">
          <ProviderSelector
            provider={provider}
            onProviderChange={(newProvider) => {
              if (provider === 'openrouter') {
                lastOpenRouterModel.current = selectedModel;
              }
              setProvider(newProvider);
              // プロバイダー変更時にそのプロバイダーのデフォルトモデルを自動選択
              const defaultModel =
                newProvider === 'openai-compatible'
                  ? ''
                  : newProvider === 'openrouter'
                    ? lastOpenRouterModel.current
                    : getDefaultModelForProvider(newProvider);
              setSelectedModel(defaultModel);
              // Reset GPT-5 settings when changing provider
              setGpt5Preset(undefined);
              if (newProvider === 'openai') {
                setReasoningEffort(
                  isOpenAIReasoningModel(defaultModel)
                    ? getDefaultReasoningEffortForOpenAIModel(defaultModel)
                    : 'medium',
                );
              } else if (newProvider === 'claude') {
                setReasoningEffort(
                  getDefaultClaudeReasoningEffort(defaultModel) ?? 'low',
                );
              } else if (newProvider === 'gemini') {
                setReasoningEffort(
                  getDefaultGeminiReasoningEffort(defaultModel) ?? 'minimal',
                );
              } else if (
                newProvider === 'kimi' &&
                isKimiReasoningEffortModel(defaultModel)
              ) {
                setReasoningEffort(
                  getDefaultKimiReasoningEffort(defaultModel) ?? 'low',
                );
              } else if (
                newProvider === 'xai' &&
                isXaiReasoningEffortModel(defaultModel)
              ) {
                setReasoningEffort('none');
              } else if (newProvider === 'deepseek') {
                setReasoningEffort(
                  getDefaultDeepSeekReasoningEffort(defaultModel) ?? 'none',
                );
              } else if (newProvider === 'zai') {
                setReasoningEffort(
                  getDefaultZaiReasoningEffort(defaultModel) ?? 'none',
                );
              } else {
                setReasoningEffort('medium');
              }
              setVerbosity('low');
            }}
            apiKey={apiKey}
            onApiKeyChange={setApiKey}
            responseLength={responseLength}
            onResponseLengthChange={setResponseLength}
            selectedModel={selectedModel}
            onModelChange={(modelId) => {
              const newProvider =
                provider === 'openrouter'
                  ? 'openrouter'
                  : getProviderForModel(modelId, provider);
              if (newProvider !== provider) {
                setProvider(newProvider);
              }
              setSelectedModel(modelId);
              if (newProvider === 'openai' && !gpt5Preset) {
                setReasoningEffort(
                  isOpenAIReasoningModel(modelId)
                    ? getDefaultReasoningEffortForOpenAIModel(modelId)
                    : 'medium',
                );
              } else if (newProvider === 'claude') {
                const requestedEffort =
                  reasoning_effort === 'low' ||
                  reasoning_effort === 'medium' ||
                  reasoning_effort === 'high' ||
                  reasoning_effort === 'xhigh' ||
                  reasoning_effort === 'max'
                    ? reasoning_effort
                    : undefined;
                setReasoningEffort(
                  normalizeClaudeReasoningEffort(modelId, requestedEffort) ??
                    'low',
                );
              } else if (newProvider === 'gemini') {
                const requestedEffort =
                  reasoning_effort === 'minimal' ||
                  reasoning_effort === 'low' ||
                  reasoning_effort === 'medium' ||
                  reasoning_effort === 'high' ||
                  reasoning_effort === 'xhigh'
                    ? reasoning_effort
                    : undefined;
                setReasoningEffort(
                  normalizeGeminiReasoningEffort(modelId, requestedEffort) ??
                    'minimal',
                );
              } else if (
                newProvider === 'xai' &&
                isXaiReasoningEffortModel(modelId)
              ) {
                setReasoningEffort('none');
              } else if (
                newProvider === 'kimi' &&
                isKimiReasoningEffortModel(modelId)
              ) {
                setReasoningEffort(
                  getDefaultKimiReasoningEffort(modelId) ?? 'low',
                );
              } else if (
                newProvider === 'mistral' &&
                modelId === MODEL_MISTRAL_ZAI_GLM_5_3_FLASH
              ) {
                setReasoningEffort('low');
              } else if (newProvider === 'deepseek') {
                setReasoningEffort(
                  normalizeDeepSeekReasoningEffort(
                    modelId,
                    requestedDeepSeekReasoningEffort,
                  ) ?? 'none',
                );
              } else if (newProvider === 'zai') {
                setReasoningEffort(
                  getDefaultZaiReasoningEffort(modelId) ?? 'none',
                );
              } else if (newProvider === 'openrouter') {
                setOpenrouterReasoningEffort(
                  normalizeOpenRouterReasoningEffort(
                    modelId,
                    openrouterReasoningEffort,
                  ) ?? 'none',
                );
              }
            }}
            gpt5Preset={gpt5Preset}
            onGpt5PresetChange={setGpt5Preset}
            reasoning_effort={
              provider === 'xai'
                ? xaiReasoningEffort
                : provider === 'claude'
                  ? (claudeReasoningEffort ?? 'high')
                  : provider === 'gemini'
                    ? (geminiReasoningEffort ?? 'minimal')
                    : provider === 'kimi'
                      ? kimiReasoningEffort
                      : provider === 'deepseek'
                        ? deepSeekReasoningEffort
                        : provider === 'zai'
                          ? zaiReasoningEffort
                          : normalizedReasoningEffort
            }
            onReasoningEffortChange={setReasoningEffort}
            verbosity={verbosity}
            onVerbosityChange={setVerbosity}
            gpt5EndpointPreference={gpt5EndpointPreference}
            onGpt5EndpointPreferenceChange={setGpt5EndpointPreference}
            compatibleEffort={compatibleEffort}
            onCompatibleEffortChange={setCompatibleEffort}
            openaiCompatibleEndpoint={openaiCompatibleEndpoint}
            onOpenaiCompatibleEndpointChange={setOpenaiCompatibleEndpoint}
            enableReasoningSummary={enableReasoningSummary}
            onEnableReasoningSummaryChange={setEnableReasoningSummary}
            openrouterReasoningEffort={openrouterReasoningEffort}
            onOpenrouterReasoningEffortChange={setOpenrouterReasoningEffort}
            openrouterIncludeReasoning={openrouterIncludeReasoning}
            onOpenrouterIncludeReasoningChange={setOpenrouterIncludeReasoning}
            openrouterReasoningMaxTokens={openrouterReasoningMaxTokens}
            onOpenrouterReasoningMaxTokensChange={
              setOpenrouterReasoningMaxTokens
            }
            openrouterAppName={openrouterAppName}
            onOpenrouterAppNameChange={setOpenrouterAppName}
            openrouterAppUrl={openrouterAppUrl}
            onOpenrouterAppUrlChange={setOpenrouterAppUrl}
            zaiThinkingType={zaiThinkingType}
            onZaiThinkingTypeChange={setZaiThinkingType}
            zaiClearThinking={zaiClearThinking}
            onZaiClearThinkingChange={setZaiClearThinking}
            zaiResponseFormatType={zaiResponseFormatType}
            onZaiResponseFormatTypeChange={setZaiResponseFormatType}
            zaiResponseSchema={zaiResponseSchema}
            onZaiResponseSchemaChange={setZaiResponseSchema}
            kimiThinkingType={kimiThinkingType}
            onKimiThinkingTypeChange={setKimiThinkingType}
            kimiBaseUrl={kimiBaseUrl}
            onKimiBaseUrlChange={setKimiBaseUrl}
            geminiNanoStatus={geminiNano.status}
            geminiNanoStatusText={geminiNano.statusText}
            geminiNanoDownloadProgress={geminiNano.downloadProgress}
            geminiNanoIsPreparing={geminiNano.isPreparing}
            onGeminiNanoPrepare={geminiNano.prepareModel}
            disabled={isLoading}
          />
        </div>

        <div className="chat-section">
          <MessageList messages={messages} messagesEndRef={messagesEndRef} />

          {error && <div className="error-message">Error: {error}</div>}

          <ChatInterface
            onSendMessage={sendMessage}
            disabled={!chatService || isLoading || !isGeminiNanoReady}
            disabledPlaceholder={
              provider === 'gemini-nano' && !isGeminiNanoReady
                ? 'Preparing Gemini Nano...'
                : undefined
            }
            isLoading={isLoading}
            onClearChat={clearChat}
            visionSupportLevel={visionSupportLevel}
          />
        </div>
      </main>

      <footer className="app-footer">
        <p>
          Powered by @aituber-onair/chat |
          <a
            href="https://github.com/shinshin86/aituber-onair/tree/main/packages/chat"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
