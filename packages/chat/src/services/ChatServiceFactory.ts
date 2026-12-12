import { ChatService } from './ChatService.js';
import {
  ChatServiceOptions,
  ChatServiceOptionsByProvider,
  ChatProviderName,
  ChatServiceProvider,
  VisionSupportLevel,
} from './providers/ChatServiceProvider.js';
import { DEFAULT_CHAT_SERVICE_PROVIDERS } from './providers/index.js';
import type { ChatProviderCapabilities } from '../types/capabilities.js';
import {
  MODEL_GPT_6_1_SOL,
  MODEL_GPT_6_3_ASTRA,
  isGPT62Model,
  MODEL_GPT_6_1_TERRA,
  MODEL_GPT_6_ASTRA,
  MODEL_GPT_6_LUNA,
  MODEL_GPT_6_SOL,
} from '../constants/openai.js';
import { getClaudeSupportedReasoningEfforts } from '../constants/claude.js';
import { getGeminiSupportedReasoningEfforts } from '../constants/gemini.js';
import { getKimiSupportedReasoningEfforts } from '../constants/kimi.js';
import { getDeepSeekSupportedReasoningEfforts } from '../constants/deepseek.js';
import { getOpenRouterSupportedReasoningEfforts } from '../constants/openrouter.js';
import {
  getMistralSupportedReasoningEfforts,
  MODEL_MISTRAL_ZAI_GLM_5_3_FLASH,
  MODEL_MISTRAL_DEEPSEEK_V4_1_FLASH_1017,
} from '../constants/mistral.js';
import { getXaiSupportedReasoningEfforts } from '../constants/xai.js';
import { getZaiSupportedReasoningEfforts } from '../constants/zai.js';
import { getChatBackendProviderCapabilities } from '../backend.js';

const MCP_SUPPORTED_PROVIDERS = new Set<string>(['openai', 'gemini', 'claude']);

const JSON_MODE_SUPPORTED_PROVIDERS = new Set<string>([
  'openai',
  'openai-compatible',
  'zai',
  'kimi',
]);

const REASONING_EFFORT_BY_PROVIDER: Record<string, string[]> = {
  openai: ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'],
  claude: ['low', 'medium', 'high', 'xhigh', 'max'],
  gemini: ['minimal', 'low', 'medium', 'high'],
  openrouter: ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'],
  kimi: ['low', 'high', 'max'],
  mistral: ['low', 'medium', 'high'],
  plamo: ['none', 'medium'],
  xai: ['none', 'low', 'medium', 'high', 'xhigh'],
  deepseek: ['none', 'low', 'high', 'max'],
  zai: ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'],
};

/**
 * Chat service factory
 * Manages and creates various AI providers
 */
export class ChatServiceFactory {
  /** Map of registered providers */
  private static providers: Map<string, ChatServiceProvider<any>> = new Map();

  /**
   * Register a new provider
   * @param provider Provider instance
   */
  static registerProvider(provider: ChatServiceProvider<any>): void {
    this.providers.set(provider.getProviderName(), provider);
  }

  /**
   * Create a chat service with the specified provider name and options
   * @param providerName Provider name
   * @param options Service options
   * @returns Created ChatService instance
   */
  static createChatService<TProvider extends ChatProviderName>(
    providerName: TProvider,
    options: ChatServiceOptionsByProvider[TProvider],
  ): ChatService;
  static createChatService(
    providerName: string,
    options: ChatServiceOptions,
  ): ChatService {
    const provider = this.providers.get(providerName);
    if (!provider) {
      throw new Error(`Unknown chat provider: ${providerName}`);
    }
    return provider.createChatService(options);
  }

  /**
   * Get registered providers
   * @returns Provider map
   */
  static getProviders(): Map<string, ChatServiceProvider<any>> {
    return this.providers;
  }

  /**
   * Get array of available provider names
   * @returns Array of provider names
   */
  static getAvailableProviders(): string[] {
    return Array.from(this.providers.keys());
  }

  /**
   * Get models supported by the specified provider
   * @param providerName Provider name
   * @returns Array of supported models, empty array if provider doesn't exist
   */
  static getSupportedModels(providerName: string): string[] {
    const provider = this.providers.get(providerName);
    return provider ? provider.getSupportedModels() : [];
  }

  /**
   * Get machine-readable provider capabilities for UI and agent planning.
   */
  static getProviderCapabilities(
    providerName: string,
    model?: string,
  ): ChatProviderCapabilities | undefined {
    const provider = this.providers.get(providerName);
    if (!provider) {
      return undefined;
    }

    const vision = model
      ? this.getVisionSupportLevelForModel(providerName, model)
      : provider.getVisionSupportLevel();
    const backendCapabilities =
      getChatBackendProviderCapabilities(providerName);

    return {
      provider: providerName,
      models: provider.getSupportedModels(),
      defaultModel:
        typeof provider.getDefaultModel === 'function'
          ? provider.getDefaultModel()
          : undefined,
      text: true,
      streaming: backendCapabilities?.streaming ?? true,
      vision,
      tools: backendCapabilities?.tools ?? false,
      mcp: MCP_SUPPORTED_PROVIDERS.has(providerName),
      jsonMode: JSON_MODE_SUPPORTED_PROVIDERS.has(providerName),
      responseLength: true,
      reasoningEffort:
        providerName === 'openai' && model && isGPT62Model(model)
          ? ['low', 'medium']
          : providerName === 'openai' &&
              (model === MODEL_GPT_6_3_ASTRA ||
                model === MODEL_GPT_6_1_SOL ||
                model === MODEL_GPT_6_ASTRA)
            ? ['low', 'medium', 'high', 'xhigh', 'max']
            : providerName === 'openai' && model === MODEL_GPT_6_SOL
              ? ['none', 'low', 'medium', 'high', 'xhigh', 'max']
              : providerName === 'openai' &&
                  (model === MODEL_GPT_6_LUNA || model === MODEL_GPT_6_1_TERRA)
                ? ['none', 'low', 'medium', 'high', 'xhigh', 'max']
                : providerName === 'claude' && model
                  ? [...getClaudeSupportedReasoningEfforts(model)]
                  : providerName === 'gemini' && model
                    ? [...getGeminiSupportedReasoningEfforts(model)]
                    : providerName === 'kimi' && model
                      ? [...getKimiSupportedReasoningEfforts(model)]
                      : providerName === 'deepseek' && model
                        ? [...getDeepSeekSupportedReasoningEfforts(model)]
                        : providerName === 'openrouter' && model
                          ? [...getOpenRouterSupportedReasoningEfforts(model)]
                          : providerName === 'xai' && model
                            ? [...getXaiSupportedReasoningEfforts(model)]
                            : providerName === 'zai' && model
                              ? [...getZaiSupportedReasoningEfforts(model)]
                              : providerName === 'mistral' &&
                                  (model === MODEL_MISTRAL_ZAI_GLM_5_3_FLASH ||
                                    model ===
                                      MODEL_MISTRAL_DEEPSEEK_V4_1_FLASH_1017)
                                ? [
                                    ...getMistralSupportedReasoningEfforts(
                                      model,
                                    ),
                                  ]
                                : (REASONING_EFFORT_BY_PROVIDER[providerName] ??
                                  []),
    };
  }

  /**
   * Get machine-readable capabilities for all registered providers.
   */
  static getAllProviderCapabilities(): ChatProviderCapabilities[] {
    return this.getAvailableProviders()
      .map((providerName) => this.getProviderCapabilities(providerName))
      .filter(
        (capabilities): capabilities is ChatProviderCapabilities =>
          capabilities !== undefined,
      );
  }

  /**
   * Get provider-level vision support status.
   */
  static getVisionSupportLevel(providerName: string): VisionSupportLevel {
    const provider = this.providers.get(providerName);
    return provider ? provider.getVisionSupportLevel() : 'unsupported';
  }

  /**
   * Get model-level vision support status.
   */
  static getVisionSupportLevelForModel(
    providerName: string,
    model: string,
  ): VisionSupportLevel {
    const provider = this.providers.get(providerName);
    if (!provider) {
      return 'unsupported';
    }

    if (provider.getVisionSupportLevelForModel) {
      return provider.getVisionSupportLevelForModel(model);
    }

    if (provider.supportsVisionForModel) {
      return provider.supportsVisionForModel(model)
        ? 'supported'
        : 'unsupported';
    }

    return provider.getVisionSupportLevel();
  }
}

DEFAULT_CHAT_SERVICE_PROVIDERS.forEach((provider) =>
  ChatServiceFactory.registerProvider(provider),
);
