import {
  ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
  ENDPOINT_OPENAI_RESPONSES_API,
  MODEL_GPT_5_4,
  MODEL_GPT_5_5,
  MODEL_GPT_5_6,
  MODEL_GPT_6_1_SOL,
  MODEL_GPT_6_3_ASTRA,
  isGPT62Model,
  MODEL_GPT_6_2_SOL,
  MODEL_GPT_6_2_ASTRA,
  normalizeGPT62ReasoningEffort,
  MODEL_GPT_6_1_TERRA,
  MODEL_GPT_6_ASTRA,
  MODEL_GPT_6_LUNA,
  MODEL_GPT_6_SOL,
  MODEL_GPT_5_6_SOL,
  MODEL_GPT_5_6_TERRA,
  MODEL_GPT_5_6_LUNA,
  MODEL_GPT_5_4_MINI,
  MODEL_GPT_5_4_PRO,
  VISION_SUPPORTED_MODELS,
  isOpenAIReasoningModel,
  isResponsesOnlyGPT5Model,
  allowsReasoningXHigh,
  allowsReasoningMax,
  allowsReasoningNone,
  allowsReasoningMinimal,
  allowsReasoningLow,
  getDefaultReasoningEffortForOpenAIModel,
  OpenAIReasoningEffort,
} from '../../../constants/index.js';
import { GPT5_PRESETS } from '../../../constants/chat.js';
import { ChatService } from '../../ChatService.js';
import { OpenAIChatService } from './OpenAIChatService.js';
import {
  OpenAIChatServiceOptions,
  ChatServiceProvider,
  VisionSupportLevel,
} from '../ChatServiceProvider.js';
import { ToolDefinition } from '../../../types/toolChat.js';
import { resolveVisionModel } from '../../../utils/index.js';

/**
 * OpenAI API provider implementation
 */
export class OpenAIChatServiceProvider
  implements ChatServiceProvider<OpenAIChatServiceOptions>
{
  /**
   * Create a chat service instance
   * @param options Service options
   * @returns OpenAIChatService instance
   */
  createChatService(options: OpenAIChatServiceOptions): ChatService {
    // Apply GPT-5 optimizations if needed
    const optimizedOptions = this.optimizeGPT5Options(options);
    // Use the visionModel if provided, otherwise use the model that supports vision
    const visionModel = resolveVisionModel({
      model: optimizedOptions.model,
      visionModel: optimizedOptions.visionModel,
      defaultModel: this.getDefaultModel(),
      defaultVisionModel: this.getDefaultModel(),
      supportsVisionForModel: (model) => this.supportsVisionForModel(model),
      validate: 'resolved',
    });

    // tools definition
    const tools: ToolDefinition[] | undefined = optimizedOptions.tools;

    // Determine endpoint based on MCP servers, model constraints, and user preference
    const mcpServers = optimizedOptions.mcpServers ?? [];
    const modelName = optimizedOptions.model || this.getDefaultModel();

    // Determine endpoint preference
    let shouldUseResponsesAPI = false;

    // MCP requires Responses API regardless of model
    if (
      mcpServers.length > 0 ||
      modelName === MODEL_GPT_6_ASTRA ||
      visionModel === MODEL_GPT_6_ASTRA
    ) {
      shouldUseResponsesAPI = true;
    } else if (
      modelName === MODEL_GPT_6_SOL ||
      visionModel === MODEL_GPT_6_SOL ||
      modelName === MODEL_GPT_6_LUNA ||
      visionModel === MODEL_GPT_6_LUNA
    ) {
      const preference = optimizedOptions.gpt5EndpointPreference || 'responses';
      shouldUseResponsesAPI =
        preference !== 'chat' || optimizedOptions.reasoning_effort !== 'none';
    } else if (isResponsesOnlyGPT5Model(modelName)) {
      // GPT-5.4 Pro is Responses API only
      shouldUseResponsesAPI = true;
    } else if (
      modelName === MODEL_GPT_6_3_ASTRA ||
      visionModel === MODEL_GPT_6_3_ASTRA ||
      isGPT62Model(modelName) ||
      isGPT62Model(visionModel) ||
      modelName === MODEL_GPT_6_1_SOL ||
      visionModel === MODEL_GPT_6_1_SOL ||
      modelName === MODEL_GPT_6_1_TERRA ||
      visionModel === MODEL_GPT_6_1_TERRA
    ) {
      // These models require Responses for tools; text-only calls may use Chat Completions.
      const preference = optimizedOptions.gpt5EndpointPreference || 'responses';
      shouldUseResponsesAPI = (tools?.length ?? 0) > 0 || preference !== 'chat';
    } else if (isOpenAIReasoningModel(modelName)) {
      // For GPT-5 models without MCP, respect user endpoint preference
      const preference = optimizedOptions.gpt5EndpointPreference || 'chat'; // Default to chat API for GPT-5
      shouldUseResponsesAPI = preference === 'responses';
    }

    const endpoint =
      optimizedOptions.endpoint ||
      (shouldUseResponsesAPI
        ? ENDPOINT_OPENAI_RESPONSES_API
        : ENDPOINT_OPENAI_CHAT_COMPLETIONS_API);

    const serviceArgs: ConstructorParameters<typeof OpenAIChatService> = [
      optimizedOptions.apiKey,
      modelName,
      visionModel,
      tools,
      endpoint,
      mcpServers,
      optimizedOptions.responseLength,
      optimizedOptions.verbosity,
      optimizedOptions.reasoning_effort,
      optimizedOptions.enableReasoningSummary,
      this.getProviderName(),
    ];

    if (optimizedOptions.responseFormat !== undefined) {
      serviceArgs.push(true, optimizedOptions.responseFormat);
    }

    return new OpenAIChatService(...serviceArgs);
  }

  /**
   * Get the provider name
   * @returns Provider name ('openai')
   */
  getProviderName(): string {
    return 'openai';
  }

  /**
   * Get the list of supported models
   * @returns Array of supported model names
   */
  getSupportedModels(): string[] {
    return [
      MODEL_GPT_5_4,
      MODEL_GPT_5_5,
      MODEL_GPT_5_6,
      MODEL_GPT_6_3_ASTRA,
      MODEL_GPT_6_2_SOL,
      MODEL_GPT_6_2_ASTRA,
      MODEL_GPT_6_1_SOL,
      MODEL_GPT_6_ASTRA,
      MODEL_GPT_6_SOL,
      MODEL_GPT_6_LUNA,
      MODEL_GPT_5_6_SOL,
      MODEL_GPT_5_6_TERRA,
      MODEL_GPT_5_6_LUNA,
      MODEL_GPT_5_4_MINI,
      MODEL_GPT_5_4_PRO,
      MODEL_GPT_6_1_TERRA,
    ];
  }

  /**
   * Get the default model
   * @returns Default model name
   */
  getDefaultModel(): string {
    return MODEL_GPT_5_6_LUNA;
  }

  /**
   * Check if this provider supports vision (image processing)
   * @returns Vision support status (true)
   */
  supportsVision(): boolean {
    return this.getVisionSupportLevel() !== 'unsupported';
  }

  getVisionSupportLevel(): VisionSupportLevel {
    return 'supported';
  }

  /**
   * Check if a specific model supports vision capabilities
   * @param model The model name to check
   * @returns True if the model supports vision, false otherwise
   */
  supportsVisionForModel(model: string): boolean {
    return VISION_SUPPORTED_MODELS.includes(model);
  }

  getVisionSupportLevelForModel(model: string): VisionSupportLevel {
    return this.supportsVisionForModel(model) ? 'supported' : 'unsupported';
  }

  /**
   * Apply GPT-5 specific optimizations to options
   * @param options Original chat service options
   * @returns Optimized options for GPT-5 usage
   */
  private optimizeGPT5Options(
    options: OpenAIChatServiceOptions,
  ): OpenAIChatServiceOptions {
    const modelName = options.model || this.getDefaultModel();

    // Skip optimization for non-GPT-5 models
    if (!isOpenAIReasoningModel(modelName)) {
      return options;
    }

    const optimized = { ...options };

    // Apply preset if specified (only affects reasoning_effort and verbosity)
    if (options.gpt5Preset) {
      const preset = GPT5_PRESETS[options.gpt5Preset];
      optimized.reasoning_effort = preset.reasoning_effort;
      optimized.verbosity = preset.verbosity;
    } else {
      // Set default reasoning_effort if not specified
      if (!options.reasoning_effort) {
        optimized.reasoning_effort =
          getDefaultReasoningEffortForOpenAIModel(modelName);
      }
    }

    optimized.reasoning_effort = this.normalizeReasoningEffort(
      modelName,
      optimized.reasoning_effort,
    );

    // Keep the user's selected response length regardless of API endpoint
    // Users can manually select reasoning response lengths if desired

    return optimized;
  }

  /**
   * Normalize reasoning effort to a model-supported value
   *
   * Unsupported values are rounded to the nearest supported level instead of
   * resetting to the model default, so a low-latency request stays low
   * (e.g. 'minimal' on GPT-5.4 resolves to 'none', not 'medium') and a
   * high-effort request stays high (e.g. 'xhigh' on GPT-5.1 resolves to
   * 'high', not 'none').
   */
  private normalizeReasoningEffort(
    modelName: string,
    effort?: OpenAIReasoningEffort,
  ): OpenAIReasoningEffort | undefined {
    if (isGPT62Model(modelName)) {
      return normalizeGPT62ReasoningEffort(effort);
    }
    if (!effort) {
      return undefined;
    }

    if (
      (effort === 'none' && !allowsReasoningNone(modelName)) ||
      (effort === 'minimal' && !allowsReasoningMinimal(modelName))
    ) {
      if (effort === 'minimal' && allowsReasoningNone(modelName)) {
        return 'none';
      }
      if (effort === 'none' && allowsReasoningMinimal(modelName)) {
        return 'minimal';
      }
      return allowsReasoningLow(modelName) ? 'low' : 'medium';
    }

    if (effort === 'low' && !allowsReasoningLow(modelName)) {
      return 'medium';
    }

    if (effort === 'xhigh' && !allowsReasoningXHigh(modelName)) {
      return 'high';
    }

    if (effort === 'max' && !allowsReasoningMax(modelName)) {
      return allowsReasoningXHigh(modelName) ? 'xhigh' : 'high';
    }

    return effort;
  }
}
