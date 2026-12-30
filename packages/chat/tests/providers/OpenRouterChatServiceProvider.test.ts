import { ChatServiceHttpClient } from '../../src/utils/chatServiceHttpClient';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { OpenRouterChatServiceProvider } from '../../src/services/providers/openrouter/OpenRouterChatServiceProvider';
import { OpenRouterChatService } from '../../src/services/providers/openrouter/OpenRouterChatService';
import {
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
  MODEL_STEPFUN_STEP_5,
  MODEL_QWEN_QWEN_4_MAX,
  MODEL_QWEN_QWEN_4_35B_A3B,
  MODEL_OPENAI_GPT_6_2_SOL,
  MODEL_OPENAI_GPT_6_2_ASTRA,
  MODEL_OPENAI_GPT_6_3_ASTRA,
  MODEL_THINKINGMACHINES_INKLING_2_MINI,
  MODEL_OPENAI_GPT_6_1_TERRA,
  MODEL_ANTHROPIC_CLAUDE_HAIKU_5_5,
  MODEL_INCEPTION_MERCURY_3,
  MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1017,
  MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1214,
  MODEL_MOONSHOTAI_KIMI_K3_1_PRO,
  MODEL_MINIMAX_M3_1_FLASH,
  MODEL_MINIMAX_M4,
  MODEL_UNBIASED_PARETO_26_10,
  MODEL_INCLUSIONAI_LING_3_0_FLASH_VL,
  MODEL_INCLUSIONAI_LING_3_2_FLASH,
  MODEL_NEX_AGI_NEX_N2_5_PRO,
  MODEL_UNBIASED_PARETO_26_9,
  MODEL_UNBIASED_PARETO_26_10_PREVIEW,
  MODEL_OPENROUTER_MISTRAL_LARGE_4_0,
  MODEL_INCLUSIONAI_LING_3_1_FLASH,
  MODEL_UPSTAGE_SOLAR_PRO4,
  MODEL_UPSTAGE_SOLAR_MINI4,
  MODEL_UPSTAGE_SOLAR_MINI_4_5,
  MODEL_XIAOMI_MIMO_V2_6_FLASH,
  MODEL_XIAOMI_MIMO_V2_6_FLASH_MOPD,
  MODEL_APODEX_1_1_MINI_FREE,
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
  MODEL_GOOGLE_GEMINI_4_HYDROGEN,
  MODEL_GOOGLE_GEMINI_HELIUM,
  MODEL_GOOGLE_GEMINI_4_NEON,
  MODEL_INCLUSIONAI_LING_3_0_FLASH_VL_FREE,
  MODEL_INCEPTION_MERCURY_2_5,
  MODEL_NEX_AGI_NEX_N2_5_MINI_FREE,
  MODEL_NEX_AGI_NEX_N2_5_PRO_FREE,
  MODEL_QWEN_QWEN_3_8_MAX_0902,
  MODEL_META_MUSE_SPARK_1_3,
  MODEL_META_MUSE_EMBER,
  MODEL_META_MUSE_EMBER_1_1_FREE,
  MODEL_THINKINGMACHINES_INKLING_2_SMALL,
  MODEL_NEX_AGI_NEX_N2_6,
  MODEL_INCLUSIONAI_LING_3_2_FLASH_FREE,
  MODEL_NVIDIA_NEMOTRON_3_5_LIGHTNING,
  MODEL_QWEN_QWEN_3_8_27B,
  MODEL_QWEN_QWEN_3_8_OMNI_FLASH,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5,
  MODEL_ANTHROPIC_CLAUDE_SONNET_5,
  MODEL_ANTHROPIC_CLAUDE_OPUS_5,
  MODEL_ANTHROPIC_CLAUDE_OPUS_4_8,
  MODEL_GPT_OSS_20B_FREE,
  MODEL_GOOGLE_GEMINI_3_5_FLASH_LITE,
  MODEL_GOOGLE_GEMINI_3_6_FLASH,
  MODEL_GOOGLE_GEMINI_3_7_FLASH,
  MODEL_KWAIPILOT_KAT_CODER_AIR_V2_5,
  MODEL_KWAIPILOT_KAT_CODER_PRO_V2_5,
  MODEL_MOONSHOTAI_KIMI_K3,
  MODEL_MOONSHOTAI_KIMI_K2_7_CODE,
  MODEL_MOONSHOTAI_KIMI_K2_6,
  MODEL_MOONSHOTAI_KIMI_K2_5,
  MODEL_MOONSHOTAI_KIMI_LATEST,
  MODEL_OPENROUTER_AUTO,
  MODEL_OPENROUTER_AUTO_BETA,
  MODEL_OPENROUTER_FUSION,
  MODEL_OPENAI_GPT_LATEST,
  MODEL_OPENAI_GPT_MINI_LATEST,
  MODEL_OPENAI_GPT_5_6_SOL,
  MODEL_OPENAI_GPT_5_6_TERRA,
  MODEL_OPENAI_GPT_5_6_LUNA,
  MODEL_OPENAI_GPT_5_5_PRO,
  MODEL_OPENAI_GPT_5_5,
  MODEL_OPENAI_GPT_5_1_CODEX,
  MODEL_OPENAI_GPT_5_MINI,
  MODEL_OPENAI_GPT_5_NANO,
  MODEL_OPENAI_GPT_4O,
  MODEL_OPENAI_GPT_4_1_MINI,
  MODEL_OPENAI_GPT_4_1_NANO,
  MODEL_ANTHROPIC_CLAUDE_SONNET_LATEST,
  MODEL_ANTHROPIC_CLAUDE_HAIKU_LATEST,
  MODEL_ANTHROPIC_CLAUDE_OPUS_4,
  MODEL_ANTHROPIC_CLAUDE_SONNET_4,
  MODEL_ANTHROPIC_CLAUDE_4_5_HAIKU,
  MODEL_GOOGLE_GEMINI_PRO_LATEST,
  MODEL_GOOGLE_GEMINI_FLASH_LATEST,
  MODEL_GOOGLE_GEMINI_2_5_PRO,
  MODEL_GOOGLE_GEMINI_2_5_FLASH,
  MODEL_GOOGLE_GEMINI_2_5_FLASH_LITE_PREVIEW_09_2025,
  MODEL_ZAI_GLM_5_2,
  MODEL_ZAI_GLM_5_3,
  MODEL_ZAI_GLM_5_3_FLASH,
  MODEL_ZAI_GLM_5_4,
  MODEL_ZAI_GLM_5_3_FLASHX,
  MODEL_ZAI_GLM_4_7_FLASH,
  MODEL_ZAI_GLM_4_5_AIR,
  MODEL_XAI_GROK_4_6,
  MODEL_XAI_GROK_4_5,
  MODEL_XAI_GROK_LATEST,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
  MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_VISION_EXP,
  MODEL_QWEN_QWEN_3_8_FLASH,
  MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
  MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL_FREE,
  OPENROUTER_DEPRECATED_MODELS,
  ENDPOINT_OPENROUTER_API,
} from '../../src/constants/openrouter';

const recentOpenRouterVisionModels = [
  MODEL_UNBIASED_PARETO_26_9,
  MODEL_UNBIASED_PARETO_26_10_PREVIEW,
  MODEL_OPENROUTER_MISTRAL_LARGE_4_0,
  MODEL_OPENROUTER_AUTO_BETA,
  MODEL_MOONSHOTAI_KIMI_K3,
  MODEL_OPENAI_GPT_5_6_SOL,
  MODEL_OPENAI_GPT_5_6_TERRA,
  MODEL_OPENAI_GPT_5_6_LUNA,
  MODEL_ANTHROPIC_CLAUDE_OPUS_5,
  MODEL_ANTHROPIC_CLAUDE_OPUS_4_8,
  MODEL_ANTHROPIC_CLAUDE_SONNET_5,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5,
  MODEL_GOOGLE_GEMINI_3_7_FLASH,
  MODEL_GOOGLE_GEMINI_3_6_FLASH,
  MODEL_GOOGLE_GEMINI_3_5_FLASH_LITE,
  MODEL_XAI_GROK_LATEST,
  MODEL_XAI_GROK_4_6,
  MODEL_XAI_GROK_4_5,
  MODEL_ZAI_GLM_5_3_FLASH,
  MODEL_ZAI_GLM_5_4,
  MODEL_ZAI_GLM_5_3_FLASHX,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_VISION_EXP,
  MODEL_QWEN_QWEN_3_8_FLASH,
  MODEL_MOONSHOTAI_KIMI_K2_6,
];

const recentOpenRouterTextOnlyModels = [
  MODEL_UPSTAGE_SOLAR_MINI_4_5,
  MODEL_INCLUSIONAI_LING_3_1_FLASH,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
  MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
  MODEL_ZAI_GLM_5_3,
  MODEL_KWAIPILOT_KAT_CODER_AIR_V2_5,
  MODEL_KWAIPILOT_KAT_CODER_PRO_V2_5,
];

describe('OpenRouterChatServiceProvider', () => {
  let provider: OpenRouterChatServiceProvider;

  beforeEach(() => {
    provider = new OpenRouterChatServiceProvider();
  });

  describe('getProviderName', () => {
    it('should return correct provider name', () => {
      expect(provider.getProviderName()).toBe('openrouter');
    });
  });

  describe('getDefaultModel', () => {
    it('should return gemma-4-31b-it:free as default model', () => {
      expect(provider.getDefaultModel()).toBe(MODEL_GOOGLE_GEMMA_4_31B_IT_FREE);
    });
  });

  describe('getSupportedModels', () => {
    it('preserves existing model order when appending curated entries', () => {
      const models = provider.getSupportedModels();
      expect(Array.isArray(models)).toBe(true);
      expect(models).toEqual([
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

        MODEL_OPENROUTER_AUTO,
        MODEL_OPENROUTER_AUTO_BETA,
        MODEL_OPENROUTER_FUSION,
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
        MODEL_ANTHROPIC_CLAUDE_FABLE_5,
        MODEL_ANTHROPIC_CLAUDE_SONNET_5,
        MODEL_ANTHROPIC_CLAUDE_OPUS_5,
        MODEL_ANTHROPIC_CLAUDE_OPUS_4_8,
        MODEL_ANTHROPIC_CLAUDE_4_5_HAIKU,
        MODEL_GOOGLE_GEMINI_PRO_LATEST,
        MODEL_GOOGLE_GEMINI_FLASH_LATEST,
        MODEL_GOOGLE_GEMINI_3_7_FLASH,
        MODEL_GOOGLE_GEMINI_3_6_FLASH,
        MODEL_GOOGLE_GEMINI_3_5_FLASH_LITE,
        MODEL_ZAI_GLM_5_3,
        MODEL_ZAI_GLM_5_3_FLASH,
        MODEL_ZAI_GLM_5_4,
        MODEL_ZAI_GLM_5_3_FLASHX,
        MODEL_ZAI_GLM_5_2,
        MODEL_ZAI_GLM_4_7_FLASH,
        MODEL_ZAI_GLM_4_5_AIR,
        MODEL_XAI_GROK_LATEST,
        MODEL_XAI_GROK_4_6,
        MODEL_XAI_GROK_4_5,
        MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
        MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
        MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
        MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_VISION_EXP,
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
      ]);
    });

    it.each([
      [MODEL_UPSTAGE_SOLAR_MINI4, 'upstage/solar-mini4'],
      [MODEL_OPENAI_GPT_5_MINI, 'openai/gpt-5-mini'],
      [MODEL_OPENAI_GPT_5_NANO, 'openai/gpt-5-nano'],
      [MODEL_GOOGLE_GEMINI_2_5_PRO, 'google/gemini-2.5-pro'],
      [MODEL_GOOGLE_GEMINI_2_5_FLASH, 'google/gemini-2.5-flash'],
      [MODEL_UNBIASED_PARETO_26_9, 'unbiased/pareto-26.9'],
      [MODEL_UNBIASED_PARETO_26_10, 'unbiased/pareto-26.10'],
      [MODEL_NEX_AGI_NEX_N2_6, 'nex-agi/nex-n2.6'],
      [MODEL_INCLUSIONAI_LING_3_0_FLASH_VL, 'inclusionai/ling-3.0-flash-vl'],
      [MODEL_INCLUSIONAI_LING_3_2_FLASH, 'inclusionai/ling-3.2-flash'],
      [MODEL_NEX_AGI_NEX_N2_5_PRO, 'nex-agi/nex-n2.5-pro'],
      [
        MODEL_INCLUSIONAI_LING_3_2_FLASH_FREE,
        'inclusionai/ling-3.2-flash:free',
      ],
    ])(
      'keeps %s available by its original ID for explicit requests',
      async (constant, id) => {
        expect(constant).toBe(id);
        expect(OPENROUTER_DEPRECATED_MODELS).toContain(id);
        const post = vi
          .spyOn(ChatServiceHttpClient, 'post')
          .mockResolvedValue(
            new Response(
              JSON.stringify({ choices: [{ message: { content: 'OK' } }] }),
            ),
          );
        try {
          const service = provider.createChatService({
            apiKey: 'test-key',
            model: constant,
          });
          await service.chatOnce!([{ role: 'user', content: 'Hello' }], false);
          expect(post).toHaveBeenCalledWith(
            ENDPOINT_OPENROUTER_API,
            expect.objectContaining({ model: id }),
            expect.anything(),
          );
        } finally {
          post.mockRestore();
        }
      },
    );

    it('omits ids removed from the OpenRouter catalog', () => {
      const models = provider.getSupportedModels();
      for (const model of OPENROUTER_DEPRECATED_MODELS) {
        expect(models).not.toContain(model);
      }
    });
  });

  describe('supportsVision', () => {
    it('should report vision support when vision models are available', () => {
      expect(provider.supportsVision()).toBe(true);
      expect(provider.getVisionSupportLevel()).toBe('supported');
    });
  });

  describe('supportsVisionForModel', () => {
    it('should return true for vision-supported models', () => {
      expect(provider.supportsVisionForModel(MODEL_MOONSHOTAI_KIMI_K2_5)).toBe(
        true,
      );
      expect(
        provider.supportsVisionForModel(MODEL_MOONSHOTAI_KIMI_K2_7_CODE),
      ).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_OPENAI_GPT_LATEST)).toBe(
        true,
      );
      expect(
        provider.supportsVisionForModel(MODEL_GOOGLE_GEMINI_FLASH_LATEST),
      ).toBe(true);
    });

    it.each(recentOpenRouterVisionModels)(
      'should return true for recent vision model %s',
      (model) => {
        expect(provider.supportsVisionForModel(model)).toBe(true);
      },
    );

    it('should return false for non-vision models', () => {
      expect(provider.supportsVisionForModel(MODEL_OPENROUTER_AUTO)).toBe(
        false,
      );
      expect(provider.supportsVisionForModel(MODEL_OPENROUTER_FUSION)).toBe(
        false,
      );
      expect(provider.supportsVisionForModel(MODEL_GPT_OSS_20B_FREE)).toBe(
        false,
      );
      expect(provider.supportsVisionForModel('any-model')).toBe(false);
      expect(
        provider.getVisionSupportLevelForModel(MODEL_GPT_OSS_20B_FREE),
      ).toBe('unsupported');
    });

    it.each(recentOpenRouterTextOnlyModels)(
      'should return false for recent text-only model %s',
      (model) => {
        expect(provider.supportsVisionForModel(model)).toBe(false);
      },
    );
  });

  describe('getFreeModels', () => {
    it('should return list containing free tier models', () => {
      const freeModels = provider.getFreeModels();
      expect(Array.isArray(freeModels)).toBe(true);
      expect(freeModels).toEqual([
        MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
        MODEL_NVIDIA_NEMOTRON_3_5_SUPER_VL_FREE,
        MODEL_META_MUSE_EMBER_1_1_FREE,
      ]);
    });
  });

  describe('isModelFree', () => {
    it('should correctly identify gpt-oss-20b:free as free', () => {
      expect(provider.isModelFree(MODEL_GPT_OSS_20B_FREE)).toBe(true);
    });

    it('should return true for models ending with :free', () => {
      expect(provider.isModelFree('any-model:free')).toBe(true);
    });

    it('should return false for models without :free suffix', () => {
      expect(provider.isModelFree('openai/gpt-4o')).toBe(false);
      expect(provider.isModelFree('anthropic/claude-3-opus')).toBe(false);
      expect(provider.isModelFree(MODEL_MOONSHOTAI_KIMI_K2_5)).toBe(false);
    });
  });

  describe('createChatService', () => {
    it('should create OpenRouterChatService instance with default model', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
      expect(service.getModel()).toBe(MODEL_GOOGLE_GEMMA_4_31B_IT_FREE);
      expect(service.getVisionModel()).toBe(MODEL_GOOGLE_GEMMA_4_31B_IT_FREE);
    });

    it('should create service with the default model', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
      expect(service.getModel()).toBe(MODEL_GOOGLE_GEMMA_4_31B_IT_FREE);
    });

    it('should use default model for vision since gpt-oss-20b does not support vision', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GPT_OSS_20B_FREE,
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
      expect(service.getModel()).toBe(MODEL_GPT_OSS_20B_FREE);
      expect(service.getVisionModel()).toBe(MODEL_GPT_OSS_20B_FREE);
    });

    it('should pass OpenRouter-specific options', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        appName: 'Test App',
        appUrl: 'https://test.app',
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
    });

    it('should handle tools configuration', () => {
      const tools = [
        {
          name: 'test_tool',
          description: 'Test tool',
          parameters: {
            type: 'object',
            properties: {
              input: { type: 'string' },
            },
            required: ['input'],
          },
        },
      ];

      const service = provider.createChatService({
        apiKey: 'test-api-key',
        tools,
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
    });

    it('should throw error when explicitly providing vision model that does not support vision', () => {
      expect(() => {
        provider.createChatService({
          apiKey: 'test-api-key',
          visionModel: MODEL_GPT_OSS_20B_FREE,
        });
      }).toThrow('does not support vision capabilities');
    });

    it('should create service successfully when no vision model is explicitly provided', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GPT_OSS_20B_FREE,
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
      expect(service.getModel()).toBe(MODEL_GPT_OSS_20B_FREE);
      expect(service.getVisionModel()).toBe(MODEL_GPT_OSS_20B_FREE);
    });
  });

  describe('vision functionality', () => {
    it('should throw error when processVisionChat is called with vision-unsupported model', async () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GPT_OSS_20B_FREE,
      });

      const visionMessages = [
        {
          role: 'user' as const,
          content: [
            { type: 'text' as const, text: 'What is in this image?' },
            {
              type: 'image_url' as const,
              image_url: { url: 'data:image/png;base64,test' },
            },
          ],
        },
      ];

      await expect(
        service.processVisionChat(
          visionMessages,
          () => {},
          async () => {},
        ),
      ).rejects.toThrow('does not support vision capabilities');
    });

    it('should throw error when visionChatOnce is called with vision-unsupported model', async () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GPT_OSS_20B_FREE,
      });

      const visionMessages = [
        {
          role: 'user' as const,
          content: [
            { type: 'text' as const, text: 'What is in this image?' },
            {
              type: 'image_url' as const,
              image_url: { url: 'data:image/png;base64,test' },
            },
          ],
        },
      ];

      await expect(
        service.visionChatOnce(visionMessages, false, () => {}),
      ).rejects.toThrow('does not support vision capabilities');
    });
  });

  describe('reasoning control', () => {
    it('should create service with default reasoning exclusion', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GPT_OSS_20B_FREE,
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
      expect(service.getModel()).toBe(MODEL_GPT_OSS_20B_FREE);
    });

    it('should create service with reasoning effort configuration', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GPT_OSS_20B_FREE,
        reasoning_effort: 'low',
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
    });

    it('should create service with includeReasoning enabled', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GPT_OSS_20B_FREE,
        includeReasoning: true,
        reasoning_effort: 'medium',
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
    });

    it('should create service with reasoningMaxTokens configuration', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GPT_OSS_20B_FREE,
        reasoningMaxTokens: 1000,
        includeReasoning: true,
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
    });

    it('should create service with combined reasoning options', () => {
      const service = provider.createChatService({
        apiKey: 'test-api-key',
        model: MODEL_GPT_OSS_20B_FREE,
        reasoning_effort: 'high',
        includeReasoning: true,
        reasoningMaxTokens: 2000,
      });

      expect(service).toBeInstanceOf(OpenRouterChatService);
    });
  });
});
