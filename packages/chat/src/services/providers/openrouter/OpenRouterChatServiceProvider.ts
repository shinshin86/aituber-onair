import {
  MODEL_OPENAI_GPT_LUNA_LATEST,
  MODEL_OPENAI_GPT_TERRA_LATEST,
  MODEL_OPENROUTER_DEEPSEEK_FLASH_LATEST,
  MODEL_ZAI_GLM_FLASH_LATEST,
  MODEL_XIAOMI_MIMO_V2_6_PRO,
  MODEL_TENCENT_HY4,
  MODEL_TENCENT_HY4_FLASH,
  MODEL_TENCENT_HY4_1_FLASH,
  MODEL_COHERE_COMMAND_A_PLUS,
  MODEL_BYTEDANCE_SEED_2_1_TURBO,
  MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL,
  MODEL_OPENROUTER_SAKANA_NAMAZU,
  MODEL_STEPFUN_STEP_5,
  MODEL_OPENAI_GPT_6_1_TERRA,
  MODEL_ANTHROPIC_CLAUDE_HAIKU_5_5,
  MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1017,
  MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1214,
  MODEL_MOONSHOTAI_KIMI_K3_1_PRO,
  MODEL_MINIMAX_M3_1_FLASH,
  MODEL_MINIMAX_M4,
  MODEL_INCLUSIONAI_LING_3_2_FLASH,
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
  MODEL_QWEN_QWEN_3_8_MAX_0902,
  MODEL_QWEN_QWEN_4_MAX,
  MODEL_QWEN_QWEN_4_35B_A3B,
  MODEL_META_MUSE_SPARK_1_3,
  MODEL_META_MUSE_EMBER,
  MODEL_META_MUSE_EMBER_1_1_FREE,
  MODEL_THINKINGMACHINES_INKLING_2_SMALL,
  MODEL_THINKINGMACHINES_INKLING_2_MINI,
  MODEL_NVIDIA_NEMOTRON_3_5_LIGHTNING,
  MODEL_QWEN_QWEN_3_8_27B,
  MODEL_QWEN_QWEN_3_8_OMNI_FLASH,
  MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
  MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL_FREE,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5,
  MODEL_ANTHROPIC_CLAUDE_SONNET_5,
  MODEL_ANTHROPIC_CLAUDE_OPUS_5,
  MODEL_ANTHROPIC_CLAUDE_OPUS_4_8,
  MODEL_ANTHROPIC_CLAUDE_SONNET_LATEST,
  MODEL_ANTHROPIC_CLAUDE_HAIKU_LATEST,
  MODEL_ANTHROPIC_CLAUDE_4_5_HAIKU,
  MODEL_GOOGLE_GEMINI_3_5_FLASH_LITE,
  MODEL_GOOGLE_GEMINI_3_7_FLASH,
  MODEL_GOOGLE_GEMINI_3_6_FLASH,
  MODEL_GOOGLE_GEMINI_PRO_LATEST,
  MODEL_GOOGLE_GEMINI_FLASH_LATEST,
  MODEL_MOONSHOTAI_KIMI_K3,
  MODEL_MOONSHOTAI_KIMI_K2_6,
  MODEL_MOONSHOTAI_KIMI_LATEST,
  MODEL_OPENROUTER_AUTO,
  MODEL_OPENROUTER_AUTO_BETA,
  MODEL_OPENROUTER_FUSION,
  MODEL_MOONSHOTAI_KIMI_K2_7_CODE,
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
  MODEL_XAI_GROK_4_5,
  MODEL_XAI_GROK_4_6,
  MODEL_XAI_GROK_LATEST,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
  MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_VISION_EXP,
  MODEL_QWEN_QWEN_3_8_FLASH,
  MODEL_ZAI_GLM_5_3,
  MODEL_ZAI_GLM_5_3_FLASH,
  MODEL_ZAI_GLM_5_4,
  MODEL_ZAI_GLM_5_3_FLASHX,
  MODEL_ZAI_GLM_5_2,
  MODEL_ZAI_GLM_4_7_FLASH,
  MODEL_ZAI_GLM_4_5_AIR,
  OPENROUTER_FREE_MODELS,
  isOpenRouterFreeModel,
  isOpenRouterVisionModel,
} from '../../../constants/openrouter.js';
import { ChatService } from '../../ChatService.js';
import { OpenRouterChatService } from './OpenRouterChatService.js';
import {
  OpenRouterChatServiceOptions,
  ChatServiceProvider,
  VisionSupportLevel,
} from '../ChatServiceProvider.js';
import { ToolDefinition } from '../../../types/toolChat.js';
import { resolveVisionModel } from '../../../utils/index.js';

/**
 * OpenRouter API provider implementation
 * Provides access to multiple AI models through OpenRouter's unified API
 */
export class OpenRouterChatServiceProvider
  implements ChatServiceProvider<OpenRouterChatServiceOptions>
{
  /**
   * Create a chat service instance
   * @param options Service options
   * @returns OpenRouterChatService instance
   */
  createChatService(options: OpenRouterChatServiceOptions): ChatService {
    // For OpenRouter, use the main model as vision model placeholder
    // Only validate if visionModel is explicitly provided
    const visionModel = resolveVisionModel({
      model: options.model,
      visionModel: options.visionModel,
      defaultModel: this.getDefaultModel(),
      defaultVisionModel: options.model || this.getDefaultModel(),
      supportsVisionForModel: (visionModel) =>
        this.supportsVisionForModel(visionModel),
      validate: 'explicit',
    });

    // Tools definition
    const tools: ToolDefinition[] | undefined = options.tools;

    // Extract OpenRouter-specific options
    const appName = options.appName;
    const appUrl = options.appUrl;

    return new OpenRouterChatService(
      options.apiKey,
      options.model || this.getDefaultModel(),
      visionModel,
      tools,
      options.endpoint,
      options.responseLength,
      appName,
      appUrl,
      options.reasoning_effort,
      options.includeReasoning,
      options.reasoningMaxTokens,
    );
  }

  /**
   * Get the provider name
   * @returns Provider name ('openrouter')
   */
  getProviderName(): string {
    return 'openrouter';
  }

  /**
   * Get the list of supported models
   * Supports a curated list of OpenRouter models
   * @returns Array of supported model names
   */
  getSupportedModels(): string[] {
    // Append new entries so first-model consumers keep their existing selection.
    return [
      MODEL_INCLUSIONAI_LING_3_1_FLASH,
      MODEL_UPSTAGE_SOLAR_PRO4,
      MODEL_XIAOMI_MIMO_V2_6_FLASH,
      MODEL_OPENAI_GPT_6_1_SOL,
      MODEL_OPENAI_GPT_6_SOL,
      MODEL_OPENAI_GPT_6_LUNA,
      MODEL_ANTHROPIC_CLAUDE_SONNET_5_6,
      MODEL_ANTHROPIC_CLAUDE_OPUS_5_6,
      MODEL_ANTHROPIC_CLAUDE_SONNET_5_5,
      MODEL_ANTHROPIC_CLAUDE_OPUS_5_5,
      MODEL_XAI_GROK_4_7,

      MODEL_OPENAI_GPT_6_ASTRA,
      MODEL_OPENAI_GPT_6_ASTRA_PRO,
      MODEL_ANTHROPIC_CLAUDE_FABLE_5_1,
      MODEL_ANTHROPIC_CLAUDE_FABLE_5_2,
      MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH,
      MODEL_GOOGLE_GEMINI_3_8_FLASH,
      MODEL_GOOGLE_GEMINI_4_ARGON,
      MODEL_GOOGLE_GEMINI_4_CARBON,
      MODEL_GOOGLE_GEMINI_HELIUM,
      MODEL_GOOGLE_GEMINI_4_HYDROGEN,
      MODEL_GOOGLE_GEMINI_4_NEON,
      MODEL_QWEN_QWEN_3_8_MAX_0902,
      MODEL_META_MUSE_SPARK_1_3,
      MODEL_META_MUSE_EMBER,
      MODEL_META_MUSE_EMBER_1_1_FREE,
      MODEL_THINKINGMACHINES_INKLING_2_SMALL,

      MODEL_NVIDIA_NEMOTRON_3_5_LIGHTNING,
      MODEL_QWEN_QWEN_3_8_27B,
      MODEL_QWEN_QWEN_3_8_OMNI_FLASH,

      // OpenRouter routing
      MODEL_OPENROUTER_AUTO,
      MODEL_OPENROUTER_AUTO_BETA,
      MODEL_OPENROUTER_FUSION,
      // OpenAI models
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
      // Anthropic models
      MODEL_ANTHROPIC_CLAUDE_SONNET_LATEST,
      MODEL_ANTHROPIC_CLAUDE_HAIKU_LATEST,
      MODEL_ANTHROPIC_CLAUDE_FABLE_5,
      MODEL_ANTHROPIC_CLAUDE_SONNET_5,
      MODEL_ANTHROPIC_CLAUDE_OPUS_5,
      MODEL_ANTHROPIC_CLAUDE_OPUS_4_8,
      MODEL_ANTHROPIC_CLAUDE_4_5_HAIKU,
      // Gemini models
      MODEL_GOOGLE_GEMINI_PRO_LATEST,
      MODEL_GOOGLE_GEMINI_FLASH_LATEST,
      MODEL_GOOGLE_GEMINI_3_7_FLASH,
      MODEL_GOOGLE_GEMINI_3_6_FLASH,
      MODEL_GOOGLE_GEMINI_3_5_FLASH_LITE,
      // Z.ai models
      MODEL_ZAI_GLM_5_3,
      MODEL_ZAI_GLM_5_3_FLASH,
      MODEL_ZAI_GLM_5_4,
      MODEL_ZAI_GLM_5_3_FLASHX,
      MODEL_ZAI_GLM_5_2,
      MODEL_ZAI_GLM_4_7_FLASH,
      MODEL_ZAI_GLM_4_5_AIR,
      // xAI models
      MODEL_XAI_GROK_LATEST,
      MODEL_XAI_GROK_4_6,
      MODEL_XAI_GROK_4_5,
      // DeepSeek models
      MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
      MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
      MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
      MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_VISION_EXP,
      // Other models
      MODEL_QWEN_QWEN_3_8_FLASH,
      MODEL_MOONSHOTAI_KIMI_LATEST,
      MODEL_MOONSHOTAI_KIMI_K3,
      MODEL_MOONSHOTAI_KIMI_K2_7_CODE,
      MODEL_MOONSHOTAI_KIMI_K2_6,
      MODEL_OPENROUTER_MISTRAL_LARGE_4_0,
      MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
      MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL_FREE,
      MODEL_ANTHROPIC_CLAUDE_HAIKU_5_5,
      MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1017,
      MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1214,
      MODEL_MOONSHOTAI_KIMI_K3_1_PRO,
      MODEL_MINIMAX_M3_1_FLASH,
      MODEL_MINIMAX_M4,
      MODEL_INCLUSIONAI_LING_3_2_FLASH,
      MODEL_OPENAI_GPT_6_1_TERRA,
      MODEL_OPENAI_GPT_LUNA_LATEST,
      MODEL_OPENAI_GPT_TERRA_LATEST,
      MODEL_OPENROUTER_DEEPSEEK_FLASH_LATEST,
      MODEL_ZAI_GLM_FLASH_LATEST,
      MODEL_XIAOMI_MIMO_V2_6_PRO,
      MODEL_TENCENT_HY4,
      MODEL_COHERE_COMMAND_A_PLUS,
      MODEL_BYTEDANCE_SEED_2_1_TURBO,
      MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL,
      MODEL_OPENROUTER_SAKANA_NAMAZU,
      MODEL_TENCENT_HY4_FLASH,
      MODEL_TENCENT_HY4_1_FLASH,
      MODEL_QWEN_QWEN_4_MAX,
      MODEL_QWEN_QWEN_4_35B_A3B,
      MODEL_OPENAI_GPT_6_2_SOL,
      MODEL_OPENAI_GPT_6_2_ASTRA,
      MODEL_OPENAI_GPT_6_3_ASTRA,
      MODEL_THINKINGMACHINES_INKLING_2_MINI,
      MODEL_UPSTAGE_SOLAR_MINI_4_5,
      MODEL_STEPFUN_STEP_5,
      MODEL_XIAOMI_MIMO_V2_6_FLASH_MOPD,
    ];
  }

  /**
   * Get the default model
   * @returns Default model name (gemma-4-31b-it:free)
   */
  getDefaultModel(): string {
    return MODEL_GOOGLE_GEMMA_4_31B_IT_FREE;
  }

  /**
   * Check if this provider supports vision (image processing)
   * @returns Vision support status
   */
  supportsVision(): boolean {
    return this.getVisionSupportLevel() !== 'unsupported';
  }

  getVisionSupportLevel(): VisionSupportLevel {
    return this.getSupportedModels().some((model) =>
      this.supportsVisionForModel(model),
    )
      ? 'supported'
      : 'unsupported';
  }

  /**
   * Check if a specific model supports vision capabilities
   * @param model The model name to check
   * @returns True if the model supports vision, false otherwise
   */
  supportsVisionForModel(model: string): boolean {
    return isOpenRouterVisionModel(model);
  }

  getVisionSupportLevelForModel(model: string): VisionSupportLevel {
    return this.supportsVisionForModel(model) ? 'supported' : 'unsupported';
  }

  /**
   * Get list of free tier models
   * @returns Array of free model names
   */
  getFreeModels(): string[] {
    return OPENROUTER_FREE_MODELS;
  }

  /**
   * Check if a model is free tier
   * @param model Model name to check
   * @returns True if the model is free
   */
  isModelFree(model: string): boolean {
    return isOpenRouterFreeModel(model);
  }
}
