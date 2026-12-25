// Official OpenRouter /models snapshot checked on 2026-11-09.
// Expected values are independent of the provider implementation.
export const openRouterCatalogAdditions = [
  {
    model: '~openai/gpt-luna-latest',
    label: 'GPT Luna Latest',
    efforts: ['none', 'low', 'medium', 'high', 'xhigh', 'max'],
    defaultEffort: 'none',
    withoutBudget: false,
  },
  {
    model: '~openai/gpt-terra-latest',
    label: 'GPT Terra Latest',
    efforts: ['none', 'low', 'medium', 'high', 'xhigh', 'max'],
    defaultEffort: 'none',
    withoutBudget: false,
  },
  {
    model: '~deepseek/deepseek-flash-latest',
    label: 'DeepSeek Flash Latest (OpenRouter)',
    efforts: ['none', 'low', 'high', 'max'],
    defaultEffort: 'none',
    withoutBudget: false,
  },
  {
    model: '~z-ai/glm-flash-latest',
    label: 'GLM Flash Latest (OpenRouter)',
    efforts: ['low', 'high', 'max'],
    defaultEffort: 'low',
    withoutBudget: false,
  },
  {
    model: 'xiaomi/mimo-v2.6-pro',
    label: 'MiMo V2.6 Pro',
    efforts: [],
    defaultEffort: undefined,
    withoutBudget: true,
  },
  {
    model: 'tencent/hy4',
    label: 'Hy4',
    efforts: ['none', 'low', 'high'],
    defaultEffort: 'none',
    withoutBudget: false,
  },
  {
    model: 'cohere/command-a-plus',
    label: 'Command A+',
    efforts: [],
    defaultEffort: undefined,
    withoutBudget: true,
  },
  {
    model: 'bytedance-seed/seed-2-1-turbo',
    label: 'Seed 2.1 Turbo',
    efforts: [],
    defaultEffort: undefined,
    withoutBudget: true,
  },
  {
    model: 'nvidia/nemotron-3.5-super-vl',
    label: 'Nemotron 3.5 Super VL (Paid)',
    efforts: [],
    defaultEffort: undefined,
    withoutBudget: true,
  },
  {
    model: 'sakana/sakana-namazu',
    label: 'Sakana Namazu (OpenRouter)',
    efforts: ['none', 'high'],
    defaultEffort: 'none',
    withoutBudget: true,
  },
  // Official OpenRouter Chat Completions catalog checked on 2026-11-23.
  {
    model: 'tencent/hy4-flash',
    label: 'Hy4 Flash',
    efforts: [],
    defaultEffort: undefined,
    withoutBudget: true,
  },
  // Official model and endpoint catalogs checked on 2026-12-25.
  {
    model: 'tencent/hy4.1-flash',
    label: 'Hy4.1 Flash',
    efforts: ['none', 'high'],
    defaultEffort: 'none',
    withoutBudget: true,
  },
  {
    model: 'qwen/qwen4-max',
    label: 'Qwen4 Max',
    efforts: ['xhigh', 'high', 'low', 'none'],
    defaultEffort: 'none',
    withoutBudget: true,
  },
  {
    model: 'openai/gpt-6.2-sol',
    label: 'GPT-6.2 Sol (OpenRouter)',
    efforts: ['max', 'xhigh', 'high', 'medium', 'low'],
    defaultEffort: 'low',
    withoutBudget: true,
  },
  {
    model: 'openai/gpt-6.2-astra',
    label: 'GPT-6.2 Astra (OpenRouter)',
    efforts: ['max', 'xhigh', 'high', 'medium', 'low'],
    defaultEffort: 'low',
    withoutBudget: true,
  },
  {
    model: 'thinkingmachines/inkling-2-mini',
    label: 'Inkling 2 Mini (OpenRouter)',
    efforts: ['max', 'high', 'medium', 'low', 'minimal', 'none'],
    defaultEffort: 'none',
    withoutBudget: true,
  },
  // Official OpenRouter Chat Completions catalog checked on 2026-12-03.
  {
    model: 'stepfun/step-5',
    label: 'Step 5',
    efforts: ['max', 'xhigh', 'high', 'medium', 'low'],
    defaultEffort: 'low',
    withoutBudget: true,
  },
  // Official OpenRouter Chat Completions catalog checked on 2026-12-04.
  {
    model: 'z-ai/glm-5.4',
    label: 'GLM-5.4 (OpenRouter)',
    efforts: ['max', 'high', 'low'],
    defaultEffort: 'low',
    withoutBudget: true,
  },
] as const;
