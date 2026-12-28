import { EventEmitter } from './EventEmitter.js';
import { ChatProcessor, ChatProcessorOptions } from './ChatProcessor.js';
import { ChatServiceSummarizer } from './ChatServiceSummarizer.js';
import { MemoryManager, MemoryOptions } from './MemoryManager.js';
import {
  ChatService,
  ChatServiceFactory,
  ChatProviderName,
  ChatProviderCapabilities,
  ChatServiceOptionsByProvider,
  OpenAIChatServiceOptions,
  OpenAICompatibleChatServiceOptions,
  OpenRouterChatServiceOptions,
  GeminiChatServiceOptions,
  GeminiNanoChatServiceOptions,
  ClaudeChatServiceOptions,
  ZAIChatServiceOptions,
  KimiChatServiceOptions,
  XAIChatServiceOptions,
  DeepSeekChatServiceOptions,
  MistralChatServiceOptions,
  SakanaChatServiceOptions,
  PlamoChatServiceOptions,
  VisionSupportLevel,
} from '@aituber-onair/chat';
import type {
  AgentChatProviderName,
  AgentChatServiceOptionsByProvider,
} from '@aituber-onair/chat/agent';
import {
  VoiceService,
  VoiceServiceOptions,
  VoiceServiceOptionsUpdate,
  AudioPlayOptions,
  VoiceEngineAdapter,
} from '@aituber-onair/voice';
import {
  Message,
  ToolDefinition,
  ToolUseBlock,
  ToolResultBlock,
  textToScreenplay,
  screenplayToText,
  MCPServerConfig,
} from '@aituber-onair/chat';
import type {
  ClearChatHistoryOptions,
  CoreMemoryProvider,
  MemoryStorage,
  ProcessChatOptions,
  ProcessVisionChatOptions,
} from '../types/index.js';
import { ToolExecutor } from './ToolExecutor.js';

type SpeechChunkLocalePreset = Exclude<SpeechChunkLocale, 'all'>;

const SPEECH_CHUNK_SEPARATOR_PRESETS_BASE: Record<
  SpeechChunkLocalePreset,
  string[]
> = {
  ja: ['。', '！', '？', '、', '，', '…'],
  en: ['.', '!', '?'],
  ko: ['.', '!', '?', '。', '！', '？'],
  zh: ['。', '！', '？', '，', '、'],
};

const SPEECH_CHUNK_SEPARATOR_PRESETS: Record<SpeechChunkLocale, string[]> = {
  ...SPEECH_CHUNK_SEPARATOR_PRESETS_BASE,
  all: Array.from(
    new Set(Object.values(SPEECH_CHUNK_SEPARATOR_PRESETS_BASE).flat()),
  ),
};

const FALLBACK_SEPARATORS = ['.', '!', '?', '。', '！', '？'];
const ALWAYS_SPLIT_CHARACTERS = ['\n', '\r'];

/**
 * Setting options for AITuberOnAirCore
 */
export type SpeechChunkLocale = 'ja' | 'en' | 'ko' | 'zh' | 'all';

export interface SpeechChunkingOptions {
  /** Enable or disable speech chunking. Defaults to false (disabled). */
  enabled?: boolean;
  /** Minimum words (approx.) per speech chunk. Set to 0 or omit to disable merging. */
  minWords?: number;
  /** Locale preset used to decide punctuation delimiters. */
  locale?: SpeechChunkLocale;
  /** Custom separator characters (overrides locale preset). */
  separators?: string[];
}

export interface AITuberOnAirCoreOptions {
  /** AI provider name */
  chatProvider?: ChatProviderName | AgentChatProviderName;
  /** AI API key (not used by Agent SDK providers) */
  apiKey?: string;
  /** AI model name (default is provider's default model) */
  model?: string;
  /** ChatProcessor options */
  chatOptions: Omit<ChatProcessorOptions, 'useMemory'>;
  /** Memory options (disabled by default) */
  memoryOptions?: MemoryOptions;
  /** Memory storage for persistence (optional) */
  memoryStorage?: MemoryStorage;
  /** External memory, independent of built-in summarization. */
  memoryProvider?: CoreMemoryProvider;
  /** Also clear external memory on session reset. Defaults to false. */
  clearMemoryProviderOnReset?: boolean;
  /** Voice service options */
  voiceOptions?: VoiceServiceOptions;
  /** Speech chunking behaviour */
  speechChunking?: SpeechChunkingOptions;
  /** Debug mode */
  debug?: boolean;
  /** ChatService provider-specific options (optional) */
  providerOptions?: CoreProviderOptions;
  /** Tools */
  tools?: {
    definition: ToolDefinition;
    handler: (input: any) => Promise<any>;
  }[];
  /** MCP servers configuration (OpenAI, Claude, and Gemini) */
  mcpServers?: MCPServerConfig[];
}

type CoreChatProviderName = ChatProviderName | AgentChatProviderName;

type ChatServiceOptionsForProvider<TProvider extends CoreChatProviderName> =
  TProvider extends ChatProviderName
    ? ChatServiceOptionsByProvider[TProvider]
    : TProvider extends AgentChatProviderName
      ? AgentChatServiceOptionsByProvider[TProvider]
      : never;

type ProviderOptionsByName<TProvider extends CoreChatProviderName> = Omit<
  ChatServiceOptionsForProvider<TProvider>,
  'apiKey' | 'model' | 'tools'
>;

type CoreProviderOptions = {
  [TProvider in CoreChatProviderName]: ProviderOptionsByName<TProvider>;
}[CoreChatProviderName];

type CoreChatServiceOptions =
  | ChatServiceOptionsByProvider[ChatProviderName]
  | AgentChatServiceOptionsByProvider[AgentChatProviderName];

function isAgentChatProviderName(
  providerName: CoreChatProviderName,
): providerName is AgentChatProviderName {
  return (
    providerName === 'codex-sdk' ||
    providerName === 'claude-agent-sdk' ||
    providerName === 'copilot-sdk' ||
    providerName === 'cursor-sdk'
  );
}

/**
 * Event types for AITuberOnAirCore
 */
export enum AITuberOnAirCoreEvent {
  /** Processing started */
  PROCESSING_START = 'processingStart',
  /** Processing ended */
  PROCESSING_END = 'processingEnd',
  /** Assistant (partial) response */
  ASSISTANT_PARTIAL = 'assistantPartial',
  /** Assistant response completed */
  ASSISTANT_RESPONSE = 'assistantResponse',
  /** Assistant response was truncated by the model/token budget */
  ASSISTANT_RESPONSE_TRUNCATED = 'assistantResponseTruncated',
  /** Speech started */
  SPEECH_START = 'speechStart',
  /** Speech ended */
  SPEECH_END = 'speechEnd',
  /** Error occurred */
  ERROR = 'error',
  /** Tool use */
  TOOL_USE = 'toolUse',
  /** Tool result */
  TOOL_RESULT = 'toolResult',
  /** Chat history set */
  CHAT_HISTORY_SET = 'chatHistorySet',
  /** Chat history cleared */
  CHAT_HISTORY_CLEARED = 'chatHistoryCleared',
  /** Memory created */
  MEMORY_CREATED = 'memoryCreated',
  /** Memory removed */
  MEMORY_REMOVED = 'memoryRemoved',
  /** Memory loaded */
  MEMORY_LOADED = 'memoryLoaded',
  /** Memory saved */
  MEMORY_SAVED = 'memorySaved',
  /** Storage cleared */
  STORAGE_CLEARED = 'storageCleared',
}

/**
 * AITuberOnAirCore is a core class that integrates the main features of AITuber
 * - Chat processing (ChatService, ChatProcessor)
 * - Speech synthesis (VoiceService)
 * - Memory management (MemoryManager)
 */
export class AITuberOnAirCore extends EventEmitter {
  private chatService: ChatService;
  private chatProviderName: CoreChatProviderName;
  private chatServiceOptions: CoreChatServiceOptions;
  private providerResponseLength?: ChatProcessorOptions['responseLength'];
  private pendingChatService?: ChatService;
  private activeOneShotRequests = 0;
  private disposed = false;
  private chatProcessor: ChatProcessor;
  private memoryManager?: MemoryManager;
  private readonly memoryProvider?: CoreMemoryProvider;
  private readonly clearMemoryProviderOnReset: boolean;
  private voiceService?: VoiceService;
  private isProcessing: boolean = false;
  private debug: boolean;
  private toolExecutor: ToolExecutor = new ToolExecutor();
  private speechChunkEnabled: boolean;
  private speechChunkMinWords: number;
  private speechChunkLocale: SpeechChunkLocale;
  private speechChunkSeparators?: string[];
  /**
   * Constructor
   * @param options Configuration options
   */
  constructor(options: AITuberOnAirCoreOptions) {
    super();
    this.debug = options.debug || false;
    const speechChunkingOptions = options.speechChunking ?? {};
    this.speechChunkEnabled = speechChunkingOptions.enabled ?? false;
    this.speechChunkMinWords = Math.max(0, speechChunkingOptions.minWords ?? 0);
    this.speechChunkLocale = speechChunkingOptions.locale ?? 'ja';
    this.speechChunkSeparators = speechChunkingOptions.separators;

    // Determine provider name (default is 'openai')
    const providerName: CoreChatProviderName = options.chatProvider || 'openai';
    this.chatProviderName = providerName;
    this.providerResponseLength = options.providerOptions?.responseLength;

    if (
      isAgentChatProviderName(providerName) &&
      options.memoryOptions?.enableSummarization
    ) {
      throw new Error(
        'Memory summarization is not supported with Agent SDK providers. ' +
          'Disable memoryOptions.enableSummarization or use an API-based chat provider.',
      );
    }

    // Register tools
    options.tools?.forEach((t) =>
      this.toolExecutor.register(t.definition, t.handler),
    );

    // Build chat service options
    const baseOptions = {
      apiKey: options.apiKey,
      model: options.model,
      tools: this.toolExecutor.listDefinitions(),
    };

    const chatServiceOptions = this.buildChatServiceOptions(
      providerName,
      baseOptions,
      options.providerOptions,
      options.chatOptions.responseLength,
    );

    // Add MCP servers for providers that support remote MCP
    if (
      (providerName === 'claude' ||
        providerName === 'openai' ||
        providerName === 'gemini') &&
      options.mcpServers
    ) {
      (
        chatServiceOptions as ChatServiceOptionsByProvider[
          | 'claude'
          | 'openai'
          | 'gemini']
      ).mcpServers = options.mcpServers;
      // Also set MCP servers in ToolExecutor for handling MCP tool calls
      this.toolExecutor.setMCPServers(options.mcpServers);
    }

    // Initialize ChatService
    this.chatServiceOptions = chatServiceOptions;
    this.chatService = this.createChatService(chatServiceOptions);

    // Initialize MemoryManager (optional)
    if (options.memoryOptions?.enableSummarization) {
      const summarizer = new ChatServiceSummarizer(
        () => this.chatService,
        options.memoryOptions.summaryPromptTemplate,
      );
      this.memoryManager = new MemoryManager(
        options.memoryOptions,
        summarizer,
        options.memoryStorage,
      );
    }

    // Initialize ChatProcessor
    this.memoryProvider = options.memoryProvider;
    this.clearMemoryProviderOnReset =
      options.clearMemoryProviderOnReset ?? false;
    this.chatProcessor = new ChatProcessor(
      this.chatService,
      {
        ...options.chatOptions,
        useMemory: !!this.memoryManager,
      },
      this.memoryManager,
      this.handleToolUse.bind(this),
      this.memoryProvider,
    );

    // Forward events
    this.setupEventForwarding();

    // Initialize VoiceService (optional)
    if (options.voiceOptions) {
      this.voiceService = new VoiceEngineAdapter(options.voiceOptions);
    }

    this.log('AITuberOnAirCore initialized');
  }

  private createChatService(options: CoreChatServiceOptions): ChatService {
    const createChatService = ChatServiceFactory.createChatService.bind(
      ChatServiceFactory,
    ) as (
      providerName: CoreChatProviderName,
      options: CoreChatServiceOptions,
    ) => ChatService;
    return createChatService(this.chatProviderName, options);
  }

  private buildChatServiceOptions(
    providerName: CoreChatProviderName,
    baseOptions: {
      apiKey?: string;
      model?: string;
      tools: ToolDefinition[];
    },
    originalProviderOptions?: AITuberOnAirCoreOptions['providerOptions'],
    responseLength?: ChatProcessorOptions['responseLength'],
  ): CoreChatServiceOptions {
    // Keep local/self-hosted token limits opt-in to avoid truncating reasoning.
    const effectiveResponseLength =
      originalProviderOptions?.responseLength ??
      (providerName === 'openai-compatible' ? undefined : responseLength);
    const providerOptions =
      effectiveResponseLength === undefined
        ? originalProviderOptions
        : {
            ...originalProviderOptions,
            responseLength: effectiveResponseLength,
          };

    if (isAgentChatProviderName(providerName)) {
      return {
        ...(baseOptions.apiKey !== undefined
          ? { apiKey: baseOptions.apiKey }
          : {}),
        ...(baseOptions.model ? { model: baseOptions.model } : {}),
        ...(baseOptions.tools.length > 0 ? { tools: baseOptions.tools } : {}),
        ...(providerOptions as
          | ProviderOptionsByName<AgentChatProviderName>
          | undefined),
      } as AgentChatServiceOptionsByProvider[AgentChatProviderName];
    }

    switch (providerName) {
      case 'openai': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'openai'> | undefined),
        } as OpenAIChatServiceOptions;
      }
      case 'openai-compatible': {
        return {
          ...baseOptions,
          ...(providerOptions as
            | ProviderOptionsByName<'openai-compatible'>
            | undefined),
        } as OpenAICompatibleChatServiceOptions;
      }
      case 'openrouter': {
        return {
          ...baseOptions,
          ...(providerOptions as
            | ProviderOptionsByName<'openrouter'>
            | undefined),
        } as OpenRouterChatServiceOptions;
      }
      case 'gemini': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'gemini'> | undefined),
        } as GeminiChatServiceOptions;
      }
      case 'gemini-nano': {
        const geminiNanoOptions = providerOptions as
          | ProviderOptionsByName<'gemini-nano'>
          | undefined;

        return {
          ...(baseOptions.model ? { model: baseOptions.model } : {}),
          ...geminiNanoOptions,
        } as GeminiNanoChatServiceOptions;
      }
      case 'claude': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'claude'> | undefined),
        } as ClaudeChatServiceOptions;
      }
      case 'zai': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'zai'> | undefined),
        } as ZAIChatServiceOptions;
      }
      case 'kimi': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'kimi'> | undefined),
        } as KimiChatServiceOptions;
      }
      case 'deepseek': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'deepseek'> | undefined),
        } as DeepSeekChatServiceOptions;
      }
      case 'mistral': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'mistral'> | undefined),
        } as MistralChatServiceOptions;
      }
      case 'xai': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'xai'> | undefined),
        } as XAIChatServiceOptions;
      }
      case 'sakana': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'sakana'> | undefined),
        } as SakanaChatServiceOptions;
      }
      case 'plamo': {
        return {
          ...baseOptions,
          ...(providerOptions as ProviderOptionsByName<'plamo'> | undefined),
        } as PlamoChatServiceOptions;
      }
      default:
        return {
          ...baseOptions,
          ...(providerOptions as
            | Partial<ChatServiceOptionsByProvider[ChatProviderName]>
            | undefined),
        } as ChatServiceOptionsByProvider[ChatProviderName];
    }
  }

  /**
   * Process text chat
   * @param text User input text
   * @returns Success or failure of processing
   */
  async processChat(
    text: string,
    options?: ProcessChatOptions,
  ): Promise<boolean> {
    return this.withProcessing(
      { text },
      async () => {
        if (!options) return this.chatProcessor.processTextChat(text);
        return this.chatProcessor.processTextChat(
          text,
          options.chatType,
          options.entityId,
        );
      },
      'Error in processChat:',
    );
  }

  /**
   * Process image-based chat
   * @param imageDataUrl Image data URL
   * @param visionPrompt Custom prompt for describing the image (optional)
   * @returns Success or failure of processing
   */
  async processVisionChat(
    imageDataUrl: string,
    visionPrompt?: string,
    options?: ProcessVisionChatOptions,
  ): Promise<boolean> {
    return this.withProcessing(
      { type: 'vision' },
      async () => {
        // Update vision prompt if provided
        if (visionPrompt) {
          this.chatProcessor.updateOptions({ visionPrompt });
        }

        if (!options) return this.chatProcessor.processVisionChat(imageDataUrl);
        return this.chatProcessor.processVisionChat(
          imageDataUrl,
          options.entityId,
        );
      },
      'Error in processVisionChat:',
    );
  }

  private async withProcessing(
    startPayload: Record<string, unknown>,
    action: () => Promise<void>,
    errorMessage: string,
  ): Promise<boolean> {
    if (this.isProcessing) {
      this.log('Already processing another chat');
      return false;
    }

    try {
      this.isProcessing = true;
      this.emit(AITuberOnAirCoreEvent.PROCESSING_START, startPayload);
      await action();
      return true;
    } catch (error) {
      this.log(errorMessage, error);
      this.emit(AITuberOnAirCoreEvent.ERROR, error);
      return false;
    } finally {
      this.isProcessing = false;
      this.applyPendingChatService();
      this.emit(AITuberOnAirCoreEvent.PROCESSING_END);
    }
  }

  /**
   * Stop speech playback
   */
  stopSpeech(): void {
    if (this.voiceService) {
      this.voiceService.stop();
      this.emit(AITuberOnAirCoreEvent.SPEECH_END);
    }
  }

  /**
   * Get chat history
   */
  getChatHistory(): Message[] {
    return this.chatProcessor.getChatLog();
  }

  /**
   * Set chat history from external source
   * @param messages Message array to set as chat history
   */
  setChatHistory(messages: Message[]): void {
    this.chatProcessor.setChatLog(messages);
    this.emit(AITuberOnAirCoreEvent.CHAT_HISTORY_SET, messages);
  }

  /**
   * Clear chat history
   */
  clearChatHistory(options?: ClearChatHistoryOptions): void {
    this.chatProcessor.clearChatLog();
    this.emit(AITuberOnAirCoreEvent.CHAT_HISTORY_CLEARED);
    if (this.memoryManager) {
      this.memoryManager.clearAllMemories();
    }
    const clearProvider =
      options?.clearMemoryProvider ?? this.clearMemoryProviderOnReset;
    if (clearProvider && this.memoryProvider?.clear) {
      try {
        Promise.resolve(this.memoryProvider.clear()).catch((error) =>
          this.emit(AITuberOnAirCoreEvent.ERROR, error),
        );
      } catch (error) {
        this.emit(AITuberOnAirCoreEvent.ERROR, error);
      }
    }
  }

  /**
   * Update chat processor options without recreating the core instance.
   * Useful for injecting request-scoped context such as a live bond summary.
   */
  updateChatOptions(
    options: Partial<AITuberOnAirCoreOptions['chatOptions']>,
  ): void {
    if (
      'responseLength' in options &&
      this.chatProviderName !== 'openai-compatible' &&
      this.providerResponseLength === undefined &&
      options.responseLength !== this.chatServiceOptions.responseLength
    ) {
      const nextOptions = {
        ...this.chatServiceOptions,
        responseLength: options.responseLength,
      };
      const nextService = this.createChatService(nextOptions);
      if (this.pendingChatService) {
        this.disposeChatService(this.pendingChatService);
      }
      this.chatServiceOptions = nextOptions;
      this.pendingChatService = nextService;
      this.applyPendingChatService();
    }
    this.chatProcessor.updateOptions(options);
  }

  private applyPendingChatService(): void {
    // Finish active tool loops and one-shot requests before replacing the service.
    if (
      !this.pendingChatService ||
      this.isProcessing ||
      this.activeOneShotRequests > 0
    ) {
      return;
    }
    const previousService = this.chatService;
    this.chatService = this.pendingChatService;
    this.pendingChatService = undefined;
    this.chatProcessor.setChatService(this.chatService);
    this.disposeChatService(previousService);
  }

  private disposeChatService(service: ChatService): void {
    try {
      service.dispose?.();
    } catch (error) {
      this.log('Error disposing chat service:', error);
    }
  }

  /**
   * Update voice service
   * @param options New voice service options
   */
  updateVoiceService(options: VoiceServiceOptions): void {
    if (this.voiceService) {
      if (this.voiceService.switchEngine) {
        this.voiceService.switchEngine(options);
      } else {
        this.voiceService.updateOptions(options);
      }
    } else {
      this.voiceService = new VoiceEngineAdapter(options);
    }
  }

  /**
   * Update speech chunking behaviour
   */
  updateSpeechChunking(options: SpeechChunkingOptions): void {
    if (options.enabled !== undefined) {
      this.speechChunkEnabled = options.enabled;
    }
    if (options.minWords !== undefined) {
      this.speechChunkMinWords = Math.max(0, options.minWords);
    }
    if (options.locale) {
      this.speechChunkLocale = options.locale;
    }
    if ('separators' in options) {
      this.speechChunkSeparators = options.separators;
    }
  }

  /**
   * Speak text with custom voice options
   * @param text Text to speak
   * @param options Speech options
   * @returns Promise that resolves when speech is complete
   */
  async speakTextWithOptions(
    text: string,
    options?: {
      enableAnimation?: boolean;
      temporaryVoiceOptions?: VoiceServiceOptionsUpdate;
      audioElementId?: string;
    },
  ): Promise<void> {
    if (!this.voiceService) {
      this.log('Voice service is not initialized');
      return;
    }

    this.log(`Speaking text with options: ${JSON.stringify(options)}`);

    // Store the original voice options
    let originalVoiceOptions: VoiceServiceOptionsUpdate | undefined;
    let temporaryVoiceOptionKeys: string[] | undefined;

    try {
      // Apply temporary voice options if provided
      if (options?.temporaryVoiceOptions) {
        const currentOptions =
          this.voiceService.getOptions() as unknown as Record<string, unknown>;

        const temporaryVoiceOptionsRecord =
          options.temporaryVoiceOptions as Record<string, unknown>;

        // Save only the keys being overridden for restoration
        originalVoiceOptions = Object.fromEntries(
          Object.keys(temporaryVoiceOptionsRecord).map((key) => [
            key,
            currentOptions[key],
          ]),
        ) as VoiceServiceOptionsUpdate;

        // Track which keys are newly introduced so we can remove them later
        temporaryVoiceOptionKeys = Object.keys(
          temporaryVoiceOptionsRecord,
        ).filter((key) => !(key in currentOptions));

        this.voiceService.updateOptions(options.temporaryVoiceOptions);
      }

      // Set up audio options
      const audioOptions: AudioPlayOptions = {
        enableAnimation: options?.enableAnimation,
        audioElementId: options?.audioElementId,
      };

      const screenplay = textToScreenplay(text);

      // generate raw text(text with emotion tags)
      const rawText = screenplayToText(screenplay);

      // pass screenplay object as event data
      this.emit(AITuberOnAirCoreEvent.SPEECH_START, { screenplay, rawText });

      // Play the audio
      await this.voiceService.speakText(rawText, audioOptions);

      // Speech end event
      this.emit(AITuberOnAirCoreEvent.SPEECH_END);
    } catch (error) {
      this.log('Error in speakTextWithOptions:', error);
      this.emit(AITuberOnAirCoreEvent.ERROR, error);
    } finally {
      // Restore original options if they were changed
      if (this.voiceService) {
        const resetOptions: VoiceServiceOptionsUpdate = {
          ...(originalVoiceOptions ?? {}),
        };

        if (temporaryVoiceOptionKeys) {
          for (const key of temporaryVoiceOptionKeys) {
            (resetOptions as Record<string, unknown>)[key] = undefined;
          }
        }

        this.voiceService.updateOptions(resetOptions);
      }
    }
  }

  /**
   * Setup forwarding of ChatProcessor events
   */
  private setupEventForwarding(): void {
    this.chatProcessor.on('processingStart', (data) => {
      this.emit(AITuberOnAirCoreEvent.PROCESSING_START, data);
    });

    this.chatProcessor.on('processingEnd', () => {
      this.emit(AITuberOnAirCoreEvent.PROCESSING_END);
    });

    this.chatProcessor.on('assistantPartialResponse', (text) => {
      this.emit(AITuberOnAirCoreEvent.ASSISTANT_PARTIAL, text);
    });

    this.chatProcessor.on('assistantResponse', async (data) => {
      const { message, screenplay, ...metadata } = data;

      // Generate the raw text with emotion tags using utility function
      const rawText = screenplayToText(screenplay);

      // Fire assistant response event
      this.emit(AITuberOnAirCoreEvent.ASSISTANT_RESPONSE, {
        message,
        screenplay,
        rawText,
        ...metadata,
      });

      // Speech synthesis and playback (if VoiceService exists)
      if (this.voiceService) {
        try {
          this.emit(AITuberOnAirCoreEvent.SPEECH_START, screenplay);

          const chunks = this.splitTextForSpeech(screenplay.text);
          const emotion = screenplay.emotion;

          const playbackPromises = chunks
            .filter((chunk) => chunk)
            .map((chunk) => {
              const chunkScreenplay = emotion
                ? { emotion, text: chunk }
                : { text: chunk };

              return this.voiceService!.speak(chunkScreenplay, {
                enableAnimation: true,
              });
            });

          await Promise.all(playbackPromises);

          this.emit(AITuberOnAirCoreEvent.SPEECH_END);
        } catch (error) {
          this.log('Error in speech synthesis:', error);
          this.emit(AITuberOnAirCoreEvent.ERROR, error);
        }
      }
    });

    this.chatProcessor.on('assistantResponseTruncated', (data) => {
      const { message, screenplay, ...metadata } = data;
      const rawText = screenplayToText(screenplay);
      this.emit(AITuberOnAirCoreEvent.ASSISTANT_RESPONSE_TRUNCATED, {
        message,
        screenplay,
        rawText,
        ...metadata,
      });
    });

    this.chatProcessor.on('error', (error) => {
      this.emit(AITuberOnAirCoreEvent.ERROR, error);
    });

    if (this.memoryManager) {
      this.memoryManager.on('error', (error) => {
        this.emit(AITuberOnAirCoreEvent.ERROR, error);
      });
    }
  }

  /**
   * Handle tool use
   * @param blocks Tool use blocks
   * @returns Tool result blocks
   */
  private async handleToolUse(
    blocks: ToolUseBlock[],
  ): Promise<ToolResultBlock[]> {
    this.emit(AITuberOnAirCoreEvent.TOOL_USE, blocks);

    const results = await this.toolExecutor.run(blocks);

    this.emit(AITuberOnAirCoreEvent.TOOL_RESULT, results);
    return results;
  }

  /**
   * Split screenplay text into smaller chunks for sequential speech synthesis.
   * Falls back to the original text when no delimiters are present.
   */
  private splitTextForSpeech(text?: string): string[] {
    const normalized = text?.trim();
    if (!normalized) {
      return [];
    }

    if (!this.speechChunkEnabled) {
      return [normalized];
    }

    const activeSeparators = this.getActiveSpeechSeparators();
    const segments = this.segmentTextBySeparators(normalized, activeSeparators);

    if (segments.length === 0) {
      return [normalized];
    }

    const minWords = this.speechChunkMinWords;
    if (minWords <= 1) {
      return segments.map((segment) => segment.trim());
    }

    const merged: string[] = [];
    let buffer = '';
    // The buffer without the spacing between segments, used for counting only:
    // a line break in Japanese text is not a word boundary.
    let countedText = '';

    const pushBuffer = () => {
      const trimmed = buffer.trim();
      if (trimmed.length > 0) {
        merged.push(trimmed);
      }
      buffer = '';
    };

    segments.forEach((segment, index) => {
      const chunk = segment.trim();
      if (!buffer) {
        if (this.countApproxWords(chunk) >= minWords) {
          merged.push(chunk);
        } else {
          buffer = segment;
          countedText = chunk;
        }
        return;
      }

      buffer += segment;
      countedText += chunk;
      if (
        this.countApproxWords(countedText) >= minWords ||
        index === segments.length - 1
      ) {
        pushBuffer();
      }
    });

    pushBuffer();

    return merged.length > 0 ? merged : [normalized];
  }

  private getActiveSpeechSeparators(): string[] {
    const baseSeparators =
      this.speechChunkSeparators && this.speechChunkSeparators.length > 0
        ? this.speechChunkSeparators
        : SPEECH_CHUNK_SEPARATOR_PRESETS[this.speechChunkLocale] ||
          FALLBACK_SEPARATORS;

    const unique = new Set<string>();
    [...baseSeparators, ...ALWAYS_SPLIT_CHARACTERS].forEach((char) => {
      if (char && char.length > 0) {
        unique.add(char);
      }
    });
    return Array.from(unique);
  }

  /**
   * Split text after each separator. Segments keep their surrounding spacing,
   * so joining them gives the original text back.
   */
  private segmentTextBySeparators(
    text: string,
    separators: string[],
  ): string[] {
    if (separators.length === 0) {
      return [text];
    }

    const separatorSet = new Set(separators);
    const chunks: string[] = [];
    let buffer = '';

    for (const char of text) {
      buffer += char;
      if (separatorSet.has(char) && buffer.trim().length > 0) {
        chunks.push(buffer);
        buffer = '';
      }
    }

    if (buffer.trim().length > 0) {
      chunks.push(buffer);
    }

    return chunks.length > 0 ? chunks : [text];
  }

  private countApproxWords(text: string): number {
    const trimmed = text.trim();
    if (!trimmed) {
      return 0;
    }

    const spaceSeparated = trimmed.split(/\s+/u).filter(Boolean);
    if (spaceSeparated.length > 1) {
      return spaceSeparated.length;
    }

    return trimmed.length;
  }

  /**
   * Output debug log (only in debug mode)
   */
  private log(...args: any[]): void {
    if (this.debug) {
      console.log('[AITuberOnAirCore]', ...args);
    }
  }

  /**
   * Generate new content based on the system prompt and the provided message history (one-shot).
   * The provided message history is used only for this generation and does not affect the internal chat history.
   * This is ideal for generating standalone content like blog posts, reports, or summaries from existing conversations.
   *
   * @param prompt The system prompt to guide the content generation
   * @param messageHistory The message history to use as context
   * @returns The generated content as a string
   */
  async generateOneShotContentFromHistory(
    prompt: string,
    messageHistory: Message[],
  ): Promise<string> {
    const messages: Message[] = [{ role: 'system', content: prompt }];
    messages.push(...messageHistory);

    this.activeOneShotRequests++;
    try {
      const result = await this.chatService.chatOnce(messages, false, () => {});
      return result.blocks
        .filter((b) => b.type === 'text')
        .map((b) => b.text)
        .join('');
    } finally {
      this.activeOneShotRequests--;
      this.applyPendingChatService();
    }
  }

  /**
   * Check if memory functionality is enabled
   */
  isMemoryEnabled(): boolean {
    return Boolean(this.memoryManager || this.memoryProvider);
  }

  /**
   * Remove all event listeners
   */
  offAll(): void {
    this.removeAllListeners();
  }

  /**
   * Release resources held by this instance: stop speech playback, dispose
   * the active and pending chat services (for example persistent Gemini Nano
   * sessions), and remove all event listeners. Call this before discarding
   * the instance. Do not use the instance afterwards. Safe to call more than
   * once.
   */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.voiceService?.stop();
    if (this.pendingChatService) {
      this.disposeChatService(this.pendingChatService);
      this.pendingChatService = undefined;
    }
    this.disposeChatService(this.chatService);
    this.removeAllListeners();
  }

  /**
   * Get current provider information
   * @returns Provider information object
   */
  getProviderInfo(): { name: string; model?: string } {
    return {
      name: this.chatService.provider || 'unknown',
      model: this.chatService.getModel(),
    };
  }

  /**
   * Get list of available providers
   * @returns Array of available provider names
   */
  static getAvailableProviders(): string[] {
    return ChatServiceFactory.getAvailableProviders();
  }

  /**
   * Get list of models supported by the specified provider
   * @param providerName Provider name
   * @returns Array of supported models
   */
  static getSupportedModels(providerName: string): string[] {
    return ChatServiceFactory.getSupportedModels(providerName);
  }

  /**
   * Get machine-readable provider capabilities for UI and agent planning.
   * @param providerName Provider name
   * @param model Optional model name for model-level vision support
   * @returns Provider capabilities or undefined if the provider is unavailable
   */
  static getProviderCapabilities(
    providerName: string,
    model?: string,
  ): ChatProviderCapabilities | undefined {
    return ChatServiceFactory.getProviderCapabilities(providerName, model);
  }

  /**
   * Get machine-readable capabilities for all available providers.
   * @returns Array of provider capability metadata
   */
  static getAllProviderCapabilities(): ChatProviderCapabilities[] {
    return ChatServiceFactory.getAllProviderCapabilities();
  }

  /**
   * Get provider-level vision support status.
   * @param providerName Provider name
   * @returns Vision support level
   */
  static getVisionSupportLevel(providerName: string): VisionSupportLevel {
    return ChatServiceFactory.getVisionSupportLevel(providerName);
  }

  /**
   * Get model-level vision support status.
   * @param providerName Provider name
   * @param model Model name
   * @returns Vision support level
   */
  static getVisionSupportLevelForModel(
    providerName: string,
    model: string,
  ): VisionSupportLevel {
    return ChatServiceFactory.getVisionSupportLevelForModel(
      providerName,
      model,
    );
  }
}
