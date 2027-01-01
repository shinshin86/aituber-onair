import { describe, expect, it } from 'vitest';
import {
  MODEL_INCLUSIONAI_LING_3_1_FLASH,
  MODEL_INCLUSIONAI_LING_3_2_FLASH,
  OPENROUTER_FREE_MODELS,
  OPENROUTER_VISION_SUPPORTED_MODELS,
  isOpenRouterVisionModel,
  OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET,
  MODEL_ANTHROPIC_CLAUDE_SONNET_5,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_VISION_EXP,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
  MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
  MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
  MODEL_QWEN_QWEN_3_8_FLASH,
  MODEL_ZAI_GLM_5_3,
  MODEL_ZAI_GLM_5_3_FLASH,
  MODEL_ANTHROPIC_CLAUDE_HAIKU_5_5,
  MODEL_OPENAI_GPT_6_ASTRA,
  MODEL_OPENAI_GPT_6_ASTRA_PRO,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5_1,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5_2,
  MODEL_GOOGLE_GEMINI_3_8_FLASH,
  MODEL_QWEN_QWEN_3_8_MAX_0902,
  MODEL_META_MUSE_SPARK_1_3,
  MODEL_META_MUSE_EMBER,
  MODEL_META_MUSE_EMBER_1_1_FREE,
  MODEL_THINKINGMACHINES_INKLING_2_SMALL,
  MODEL_NEX_AGI_NEX_N2_6,
  MODEL_INCLUSIONAI_LING_3_2_FLASH_FREE,
  getDefaultOpenRouterReasoningEffort,
  getOpenRouterSupportedReasoningEfforts,
  isOpenRouterFreeModel,
  normalizeOpenRouterReasoningEffort,
} from '../../src/constants/openrouter';

describe('isOpenRouterFreeModel', () => {
  it('returns true for model IDs ending with :free', () => {
    expect(isOpenRouterFreeModel('openai/gpt-oss-20b:free')).toBe(true);
    expect(isOpenRouterFreeModel('z-ai/glm-4.5-air:free')).toBe(true);
  });

  it('returns true for model IDs with leading/trailing spaces', () => {
    expect(isOpenRouterFreeModel('  openai/gpt-oss-20b:free  ')).toBe(true);
  });

  it('returns false for non-free model IDs', () => {
    expect(isOpenRouterFreeModel('openai/gpt-4o')).toBe(false);
    expect(isOpenRouterFreeModel('openai/gpt-oss-20b:free-preview')).toBe(
      false,
    );
  });
});

describe('OpenRouter reasoning effort helpers', () => {
  it('exports the Fable 5.2 route with all five documented efforts', () => {
    expect(MODEL_ANTHROPIC_CLAUDE_FABLE_5_2).toBe('anthropic/claude-fable-5.2');
    expect(
      getOpenRouterSupportedReasoningEfforts(MODEL_ANTHROPIC_CLAUDE_FABLE_5_2),
    ).toEqual(['max', 'xhigh', 'high', 'medium', 'low']);
  });
  it.each([
    [MODEL_ANTHROPIC_CLAUDE_HAIKU_5_5, 'none'],
    [MODEL_OPENAI_GPT_6_ASTRA, 'low'],
    [MODEL_OPENAI_GPT_6_ASTRA_PRO, 'low'],
    [MODEL_ANTHROPIC_CLAUDE_FABLE_5_1, 'low'],
    [MODEL_ANTHROPIC_CLAUDE_FABLE_5_2, 'low'],
    [MODEL_GOOGLE_GEMINI_3_8_FLASH, 'low'],
    [MODEL_QWEN_QWEN_3_8_MAX_0902, 'minimal'],
    [MODEL_META_MUSE_SPARK_1_3, 'minimal'],
  ] as const)(
    'defaults %s to its lightest supported effort %s',
    (model, effort) => {
      const supported = getOpenRouterSupportedReasoningEfforts(model);
      expect(supported).toContain(effort);
      expect(getDefaultOpenRouterReasoningEffort(model)).toBe(effort);
      expect(normalizeOpenRouterReasoningEffort(model)).toBe(effort);
      for (const explicit of supported) {
        expect(normalizeOpenRouterReasoningEffort(model, explicit)).toBe(
          explicit,
        );
      }
    },
  );

  it('uses the documented efforts for unversioned DeepSeek V4 Flash', () => {
    expect(
      getOpenRouterSupportedReasoningEfforts(
        MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
      ),
    ).toEqual(['none', 'high', 'xhigh']);
    expect(
      getDefaultOpenRouterReasoningEffort(MODEL_OPENROUTER_DEEPSEEK_V4_FLASH),
    ).toBe('none');
  });

  it('uses the documented efforts for DeepSeek V4 Flash 0731', () => {
    expect(
      getOpenRouterSupportedReasoningEfforts(
        MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
      ),
    ).toEqual(['none', 'low', 'high', 'max']);
    expect(
      getDefaultOpenRouterReasoningEffort(
        MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
      ),
    ).toBe('none');
  });

  it('normalizes unsupported DeepSeek efforts toward responsive chat', () => {
    expect(
      normalizeOpenRouterReasoningEffort(
        MODEL_OPENROUTER_DEEPSEEK_V4_FLASH,
        'low',
      ),
    ).toBe('none');
    expect(
      normalizeOpenRouterReasoningEffort(
        MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_0731,
        'medium',
      ),
    ).toBe('low');
  });

  it('uses and normalizes the documented DeepSeek V4 Pro efforts', () => {
    expect(
      getOpenRouterSupportedReasoningEfforts(
        MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
      ),
    ).toEqual(['none', 'high', 'xhigh']);
    expect(
      getDefaultOpenRouterReasoningEffort(
        MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
      ),
    ).toBe('none');
    expect(
      normalizeOpenRouterReasoningEffort(
        MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
        'medium',
      ),
    ).toBe('high');
    expect(
      normalizeOpenRouterReasoningEffort(
        MODEL_OPENROUTER_DEEPSEEK_V4_PRO_0813,
        'max',
      ),
    ).toBe('xhigh');
  });

  it('defaults optional recent reasoning models to none', () => {
    expect(
      getDefaultOpenRouterReasoningEffort(
        MODEL_OPENROUTER_DEEPSEEK_V4_FLASH_VISION_EXP,
      ),
    ).toBe('none');
    expect(getDefaultOpenRouterReasoningEffort(MODEL_QWEN_QWEN_3_8_FLASH)).toBe(
      'none',
    );
    expect(
      getDefaultOpenRouterReasoningEffort(MODEL_ANTHROPIC_CLAUDE_SONNET_5),
    ).toBe('none');
  });

  it('uses low as the minimum effort for mandatory GLM-5.3 reasoning', () => {
    for (const model of [MODEL_ZAI_GLM_5_3, MODEL_ZAI_GLM_5_3_FLASH]) {
      expect(getOpenRouterSupportedReasoningEfforts(model)).toEqual([
        'low',
        'high',
        'max',
      ]);
      expect(getDefaultOpenRouterReasoningEffort(model)).toBe('low');
      expect(normalizeOpenRouterReasoningEffort(model, 'none')).toBe('low');
      expect(normalizeOpenRouterReasoningEffort(model, 'xhigh')).toBe('max');
    }
  });
});

describe('Ling 3.1 Flash explicit profile', () => {
  it('exports the exact unsuffixed ID without promising free-tier treatment', () => {
    expect(MODEL_INCLUSIONAI_LING_3_1_FLASH).toBe('inclusionai/ling-3.1-flash');
    expect(isOpenRouterFreeModel(MODEL_INCLUSIONAI_LING_3_1_FLASH)).toBe(false);
    expect(OPENROUTER_FREE_MODELS).not.toContain(
      MODEL_INCLUSIONAI_LING_3_1_FLASH,
    );
  });

  it('omits undocumented effort levels and token budgets', () => {
    const model = MODEL_INCLUSIONAI_LING_3_1_FLASH;
    expect(getOpenRouterSupportedReasoningEfforts(model)).toEqual([]);
    expect(getDefaultOpenRouterReasoningEffort(model)).toBeUndefined();
    expect(OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET).toContain(model);
    for (const effort of [
      'none',
      'minimal',
      'low',
      'medium',
      'high',
      'xhigh',
      'max',
    ] as const) {
      expect(normalizeOpenRouterReasoningEffort(model, effort)).toBeUndefined();
      expect(
        normalizeOpenRouterReasoningEffort(`  ${model}  `, effort),
      ).toBeUndefined();
    }
  });
});

describe('New explicit OpenRouter reasoning profiles', () => {
  it.each([
    [
      MODEL_META_MUSE_EMBER,
      ['max', 'xhigh', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [
      MODEL_META_MUSE_EMBER_1_1_FREE,
      ['max', 'xhigh', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [
      MODEL_THINKINGMACHINES_INKLING_2_SMALL,
      ['max', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [MODEL_NEX_AGI_NEX_N2_6, ['high', 'medium'], 'medium'],
    [MODEL_INCLUSIONAI_LING_3_2_FLASH_FREE, [], undefined],
  ] as const)(
    'uses documented effort controls for %s',
    (model, efforts, defaultEffort) => {
      expect(getOpenRouterSupportedReasoningEfforts(model)).toEqual(efforts);
      expect(getDefaultOpenRouterReasoningEffort(model)).toBe(defaultEffort);
      expect(normalizeOpenRouterReasoningEffort(model, 'none')).toBe(
        defaultEffort,
      );
      for (const effort of efforts)
        expect(normalizeOpenRouterReasoningEffort(model, effort)).toBe(effort);
      expect(OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET).toContain(model);
    },
  );

  it('keeps explicit paid Ling 3.2 vision routing without listing it', () => {
    expect(OPENROUTER_VISION_SUPPORTED_MODELS).not.toContain(
      MODEL_INCLUSIONAI_LING_3_2_FLASH,
    );
    expect(isOpenRouterVisionModel(MODEL_INCLUSIONAI_LING_3_2_FLASH)).toBe(
      true,
    );
  });

  it('recognizes the retired free Ling 3.2 ID without listing it', () => {
    expect(MODEL_INCLUSIONAI_LING_3_2_FLASH_FREE).toBe(
      'inclusionai/ling-3.2-flash:free',
    );
    expect(OPENROUTER_FREE_MODELS).not.toContain(
      MODEL_INCLUSIONAI_LING_3_2_FLASH_FREE,
    );
    expect(isOpenRouterFreeModel(MODEL_INCLUSIONAI_LING_3_2_FLASH_FREE)).toBe(
      true,
    );
  });
});
