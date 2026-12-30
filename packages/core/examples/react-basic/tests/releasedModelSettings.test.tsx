import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { openrouterModels } from '../src/constants/openrouter';
import { refreshCatalog } from '../src/openrouterCatalog';

const voiceOptions = vi.hoisted(() => vi.fn());
vi.mock('@aituber-onair/voice', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    VoiceEngineAdapter: class {
      constructor(options: unknown) {
        voiceOptions(options);
      }
      speakText = vi.fn(async () => {});
      stop = vi.fn();
      updateOptions = vi.fn();
      getOptions = vi.fn(() => ({}));
    },
  };
});
const storageKey = 'AITuberOnAirCore_example_react-basic';
let root: Root;
let container: HTMLDivElement;
async function button(text: string) {
  const control = [...container.querySelectorAll('button')].find(
    (entry) => entry.textContent?.trim() === text,
  )!;
  expect(control).toBeTruthy();
  await act(async () => control.click());
}
async function choose(id: string, value: string) {
  const control = container.querySelector<HTMLSelectElement>(`#${id}`)!;
  expect(control).toBeTruthy();
  await act(async () => {
    control.value = value;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal(
    'fetch',
    vi.fn().mockRejectedValue(new Error('Network blocked')),
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  });
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  localStorage.clear();
  vi.unstubAllGlobals();
});
describe('released model settings', () => {
  it.each([
    [
      'chibiTts',
      'chibi',
      'mio',
      { chibiTtsLoader: expect.any(Function), chibiTtsSpeed: 1.2 },
    ],
    [
      'mameTts',
      'mame',
      'heart',
      {
        mameTtsLoader: expect.any(Function),
        mameTtsSpeed: 1.2,
        mameTtsPitch: -2,
        mameTtsIntonation: 0,
      },
    ],
    [
      'komeTts',
      'kome',
      'voice-16kb',
      { komeTtsLoader: expect.any(Function), komeTtsSpeed: 1.2 },
    ],
    ['awaTts', 'awa', '500b', {}],
    [
      'tsubuTts',
      'tsubu',
      'sasayaki',
      { tsubuTtsSpeed: 1.2, tsubuTtsPitch: -2 },
    ],
  ] as const)(
    'applies %s to the built-in audio player',
    async (engine, prefix, speaker, options) => {
      vi.stubGlobal('alert', vi.fn());
      await act(async () => root.render(<App />));
      await button('設定');
      async function enter(id: string, value: string) {
        const field = container.querySelector<HTMLInputElement>('#' + id)!;
        await act(async () => {
          Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
          )?.set?.call(field, value);
          field.dispatchEvent(new Event('input', { bubbles: true }));
        });
      }
      await enter('apiKey', 'test-key');
      await button('音声設定');
      await choose('voiceEngine', engine);
      await choose('tts-' + prefix + '-speaker', speaker);
      for (const [key, value] of Object.entries(options)) {
        if (typeof value === 'number')
          await enter(
            'tts-' + prefix + '-' + key.slice(engine.length).toLowerCase(),
            String(value),
          );
      }
      await button('設定を反映');
      expect(voiceOptions).toHaveBeenLastCalledWith({
        engineType: engine,
        speaker,
        ...options,
        onComplete: expect.any(Function),
      });
    },
  );

  it('offers chibi-tts voices and speed without an API key', async () => {
    await act(async () => root.render(<App />));
    await button('設定');
    await button('音声設定');
    await choose('voiceEngine', 'chibiTts');
    const voice = () =>
      container.querySelector<HTMLSelectElement>('#tts-chibi-speaker')!;
    expect([...voice().options].map(({ value }) => value)).toEqual([
      'yamato',
      'mio',
    ]);
    await choose('tts-chibi-speaker', 'mio');
    expect(voice().value).toBe('mio');
    expect(container.querySelector('#tts-chibi-speed')).toBeTruthy();
    expect(container.querySelector('#voiceApiKey')).toBeNull();
    expect(container.querySelector('#voiceSpeaker')).toBeNull();
  });

  it('loads Aniwaffle workspace voices and preserves a previously saved model', async () => {
    localStorage.setItem(
      'AITuberOnAirCore_example_react-basic-aniwaffle',
      JSON.stringify({
        model: 'waffle:0.1-flash-preview',
        speaker: 'builtin_voice_062',
      }),
    );
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        voices: [{ id: 'workspace-voice', name: 'Workspace voice' }],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    await act(async () => root.render(<App />));
    await button('設定');
    await button('音声設定');
    await choose('voiceEngine', 'aniwaffle');

    const model = container.querySelector<HTMLSelectElement>(
      '#tts-aniwaffle-model',
    )!;
    const voice = () =>
      container.querySelector<HTMLSelectElement>('#tts-aniwaffle-speaker')!;
    expect(model.value).toBe('waffle:0.1-flash-preview');
    expect(voice().value).toBe('builtin_voice_062');
    expect(voice().options).toHaveLength(18);

    const key = container.querySelector<HTMLInputElement>(
      '#tts-aniwaffle-apikey',
    )!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set?.call(key, 'test-only-key');
      key.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await button('話者一覧を取得');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://aniwaffle.com/v1/voices',
      expect.objectContaining({
        method: 'GET',
        headers: { Authorization: 'Bearer test-only-key' },
      }),
    );
    await choose('tts-aniwaffle-speaker', 'workspace-voice');
    expect(voice().selectedOptions[0].text).toBe('Workspace voice');
  });

  it.each([
    [
      'anthropic/claude-opus-5.6',
      ['low', 'medium', 'high', 'xhigh', 'max'],
      'low',
    ],
    [
      'anthropic/claude-sonnet-5.6',
      ['low', 'medium', 'high', 'xhigh', 'max'],
      'low',
    ],
    ['google/gemini-4-hydrogen', ['low', 'medium', 'high'], 'low'],
    [
      'meta/muse-ember',
      ['max', 'xhigh', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [
      'meta/muse-ember-1.1:free',
      ['max', 'xhigh', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [
      'thinkingmachines/inkling-2-small',
      ['max', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    ['google/gemini-4-neon', ['xhigh', 'high', 'medium', 'low'], 'low'],
    ['google/gemini-helium', ['high', 'medium', 'low'], 'low'],
    ['tencent/hy4-flash', [], undefined],
    ['tencent/hy4.1-flash', ['none', 'high'], 'none'],
    ['inclusionai/ling-3.2-flash', [], undefined],
    [
      'deepseek/deepseek-v4.1-flash-1214',
      ['max', 'high', 'low', 'none'],
      'none',
    ],
    ['z-ai/glm-5.4', ['max', 'high', 'low'], 'low'],
    ['stepfun/step-5', ['max', 'xhigh', 'high', 'medium', 'low'], 'low'],
    [
      'upstage/solar-mini-4-5',
      ['none', 'low', 'medium', 'high', 'xhigh', 'max'],
      'none',
    ],
    ['xiaomi/mimo-v2.6-flash-mopd', [], undefined],
    ['qwen/qwen4-max', ['xhigh', 'high', 'low', 'none'], 'none'],
    ['qwen/qwen4-35b-a3b', ['xhigh', 'high', 'low', 'none'], 'none'],
    [
      'minimax/minimax-m4',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'openai/gpt-6.2-sol',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'openai/gpt-6.2-astra',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'openai/gpt-6.3-astra',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'thinkingmachines/inkling-2-mini',
      ['max', 'high', 'medium', 'low', 'minimal', 'none'],
      'none',
    ],
  ] as const)(
    'propagates %s and only its supported reasoning controls',
    async (model, efforts, defaultEffort) => {
      expect(openrouterModels).toContain(model);
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({
            data: [
              {
                id: model,
                architecture: {
                  input_modalities:
                    model === 'upstage/solar-mini-4-5'
                      ? ['text']
                      : ['text', 'image'],
                  output_modalities: ['text'],
                },
                supported_parameters: ['reasoning', 'tools'],
                reasoning: { supported_efforts: [...efforts] },
              },
            ],
          }),
        }),
      );
      await refreshCatalog(true);
      await act(async () => root.render(<App />));
      await button('設定');
      await choose('chatProvider', 'openrouter');
      const modelButton = [
        ...container.querySelectorAll<HTMLButtonElement>('.model-item'),
      ].find(
        (entry) => entry.querySelector('.model-id')?.textContent === model,
      );
      expect(modelButton).toBeTruthy();
      await act(async () => modelButton!.click());
      const effort = container.querySelector<HTMLSelectElement>(
        '#openRouterReasoningEffort',
      );
      if (!efforts.length) {
        expect(effort).toBeNull();
      } else {
        expect(effort).toBeTruthy();
        expect(
          [...effort!.options].map((option) => option.value).sort(),
        ).toEqual([...efforts].sort());
        expect(effort!.value).toBe(defaultEffort);
        await choose('openRouterReasoningEffort', 'high');
        expect(effort!.value).toBe('high');
      }
    },
  );

  it('offers native GLM-5.4 with mandatory thinking as an explicit choice', async () => {
    await act(async () => root.render(<App />));
    await button('設定');
    await choose('chatProvider', 'zai');
    expect(container.querySelector<HTMLSelectElement>('#model')!.value).toBe('glm-5.3');
    await choose('model', 'glm-5.4');
    expect(container.querySelector<HTMLSelectElement>('#model')!.value).toBe('glm-5.4');
    const effort = container.querySelector<HTMLSelectElement>('#zaiReasoningEffort')!;
    expect([...effort.options].map(option => option.value)).toEqual(['low', 'high', 'max']);
    expect(effort.value).toBe('low');
    await choose('zaiReasoningEffort', 'high');
    expect(effort.value).toBe('high');
  });

  it('hides retired OpenRouter models that the catalog still returns', async () => {
    const listed = 'tencent/hy4-flash';
    const retired = [
      'upstage/solar-mini4',
      'openai/gpt-5-mini',
      'openai/gpt-5-nano',
      'google/gemini-2.5-pro',
      'google/gemini-2.5-flash',
      'unbiased/pareto-26.9',
      'unbiased/pareto-26.10',
      'nex-agi/nex-n2.5-pro',
      'nex-agi/nex-n2.6',
      'inclusionai/ling-3.2-flash:free',
      'inclusionai/ling-3.0-flash-vl',
    ];
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          data: [listed, ...retired].map((id) => ({
            id,
            architecture: {
              input_modalities: ['text'],
              output_modalities: ['text'],
            },
            supported_parameters: ['tools'],
          })),
        }),
      }),
    );
    await refreshCatalog(true);
    await act(async () => root.render(<App />));
    await button('設定');
    await choose('chatProvider', 'openrouter');
    const ids = [...container.querySelectorAll('.model-item .model-id')].map(
      (entry) => entry.textContent,
    );
    expect(ids).toContain(listed);
    for (const model of retired) {
      expect(openrouterModels).not.toContain(model);
      expect(ids).not.toContain(model);
    }
  });

  it('propagates released selectors and model-specific effort choices', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          data: [
            {
              id: 'google/gemini-4-carbon',
              architecture: {
                input_modalities: ['text', 'image'],
                output_modalities: ['text'],
              },
              supported_parameters: ['reasoning'],
              reasoning: { supported_efforts: ['low', 'medium', 'high'] },
            },
          ],
        }),
      }),
    );
    await refreshCatalog(true);
    await act(async () => root.render(<App />));
    await button('設定');
    const options = () =>
      [...container.querySelectorAll<HTMLOptionElement>('#model option')].map(
        (option) => option.value,
      );
    for (const retired of ['gpt-4o', 'gpt-4o-mini', 'gpt-4.1', 'gpt-4.1-mini'])
      expect(options()).not.toContain(retired);
    await choose('chatProvider', 'plamo');
    expect(container.querySelector<HTMLSelectElement>('#model')!.value).toBe(
      'plamo-3.1-prime',
    );
    expect(options()).toContain('plamo-3.0-prime');
    await choose('chatProvider', 'deepseek');
    expect(container.querySelector<HTMLSelectElement>('#model')!.value).toBe(
      'deepseek-flash',
    );
    expect(options()).toEqual(['deepseek-flash', 'deepseek-v4-pro']);
    await choose('chatProvider', 'gemini');
    expect(options()).not.toContain('gemini-4-argon');
    expect(options()).toContain('gemini-4-carbon');
    expect(options()).toContain('gemini-4-hydrogen');
    expect(options()).toContain('gemini-4-neon');
    expect(options()).toContain('gemini-helium');
    expect(options()).not.toContain('gemini-2.5-pro');
    expect(options()).not.toContain('gemini-2.5-flash');
    for (const model of [
      'gemini-4-carbon',
      'gemini-4-hydrogen',
      'gemini-4-neon',
    ]) {
      await choose('model', model);
      const effort = container.querySelector<HTMLSelectElement>(
        '#geminiReasoningEffort',
      )!;
      expect(effort.value).toBe('low');
      expect([...effort.options].map((option) => option.value)).toEqual([
        'low',
        'medium',
        'high',
      ]);
    }
    await choose('model', 'gemini-helium');
    const heliumEffort = container.querySelector<HTMLSelectElement>(
      '#geminiReasoningEffort',
    )!;
    // The previous model's `low` is still supported, so it carries over.
    expect(heliumEffort.value).toBe('low');
    expect([...heliumEffort.options].map((option) => option.value)).toEqual([
      'minimal',
      'low',
      'medium',
      'high',
      'xhigh',
    ]);
    await choose('geminiReasoningEffort', 'xhigh');
    expect(heliumEffort.value).toBe('xhigh');
    await choose('chatProvider', 'openrouter');
    const carbon = [
      ...container.querySelectorAll<HTMLButtonElement>('.model-item'),
    ].find(
      (entry) =>
        entry.querySelector('.model-id')?.textContent ===
        'google/gemini-4-carbon',
    );
    expect(carbon).toBeTruthy();
    await act(async () => carbon!.click());
    const openRouterEffort = container.querySelector<HTMLSelectElement>(
      '#openRouterReasoningEffort',
    )!;
    expect(openRouterEffort.value).toBe('low');
    expect(
      [...openRouterEffort.options].map((option) => option.value).sort(),
    ).toEqual(['high', 'low', 'medium']);
    await choose('openRouterReasoningEffort', 'high');
    expect(openRouterEffort.value).toBe('high');
    await choose('openRouterReasoningEffort', 'low');
    await choose('chatProvider', 'claude');
    await choose('model', 'claude-fable-5-2');
    expect(
      container.querySelector<HTMLSelectElement>('#claudeReasoningEffort')!
        .value,
    ).toBe('low');
    await choose('chatProvider', 'mistral');
    expect(options()).not.toContain('mistral-medium-3-5');
    await choose('model', 'zai-glm-5-3-flash');
    const effort = container.querySelector<HTMLSelectElement>(
      '#mistralReasoningEffort',
    )!;
    expect(effort.value).toBe('low');
    expect([...effort.options].map((option) => option.value)).toEqual([
      'low',
      'high',
      'max',
    ]);
    await choose('mistralReasoningEffort', 'max');
    expect(effort.value).toBe('max');
  });

  it('propagates Chat 0.72 GPT-6.2 and Mistral DeepSeek selections', async () => {
    await refreshCatalog(true);
    await act(async () => root.render(<App />));
    await button('設定');
    const options = () =>
      [...container.querySelectorAll<HTMLOptionElement>('#model option')].map(
        (option) => option.value,
      );
    expect(options()).toEqual(
      expect.arrayContaining(['gpt-6.2-sol', 'gpt-6.2-astra']),
    );
    for (const model of ['gpt-6.2-sol', 'gpt-6.2-astra']) {
      await choose('model', model);
      expect(
        container.querySelector<HTMLSelectElement>('#gpt5EndpointPreference')!
          .value,
      ).toBe('responses');
      expect(container.textContent).toContain(
        'GPT-6.2 exposes Low and Medium reasoning',
      );
    }
    await choose('chatProvider', 'mistral');
    expect(options()).toContain('deepseek-v4-1-flash-1017');
    await choose('model', 'deepseek-v4-1-flash-1017');
    expect(container.querySelector('#mistralReasoningEffort')).toBeNull();
    const label = [
      ...container.querySelectorAll<HTMLOptionElement>('#model option'),
    ].find((option) => option.value === 'deepseek-v4-1-flash-1017');
    expect(label?.textContent).toBe('deepseek-v4-1-flash-1017 (preview)');
  });

  it('propagates Chat 0.77 GPT-6.3 Astra with Responses by default', async () => {
    await refreshCatalog(true);
    await act(async () => root.render(<App />));
    await button('設定');
    const options = () =>
      [...container.querySelectorAll<HTMLOptionElement>('#model option')].map(
        (option) => option.value,
      );
    expect(options()).toContain('gpt-6.3-astra');
    await choose('model', 'gpt-6.3-astra');
    expect(
      container.querySelector<HTMLSelectElement>('#gpt5EndpointPreference')!
        .value,
    ).toBe('responses');
    expect(container.textContent).toContain('GPT-6.3 Astra exposes low');
  });

  it('shows Sarashina disabled and defaults to OpenAI', async () => {
    await refreshCatalog(true);
    await act(async () => root.render(<App />));
    await button('設定');
    const provider =
      container.querySelector<HTMLSelectElement>('#chatProvider')!;
    const option = provider.querySelector<HTMLOptionElement>(
      'option[value="sarashina"]',
    )!;
    expect(option.disabled).toBe(true);
    expect(option.textContent).toBe('Sarashina (Node/backend only)');
    expect(
      provider.querySelector<HTMLOptionElement>('option[value="sakana"]')
        ?.disabled,
    ).toBe(true);
    expect(provider.value).toBe('openai');
  });

  it.each(['claude-opus-5-5', 'claude-opus-5-6', 'claude-sonnet-5-6'])(
    'selects low and labels the medium API default for %s',
    async (model) => {
      await act(async () => root.render(<App />));
      await button('設定');
      await choose('chatProvider', 'claude');
      await choose('model', model);
      expect(container.querySelector<HTMLSelectElement>('#model')!.value).toBe(model);
      const effort = container.querySelector<HTMLSelectElement>(
        '#claudeReasoningEffort',
      )!;
      expect(effort.value).toBe('low');
      expect([...effort.options].map((option) => option.value)).toEqual([
        'low',
        'medium',
        'high',
        'xhigh',
        'max',
      ]);
      expect(effort.querySelector('option[value="medium"]')?.textContent).toBe(
        'Medium (API default)',
      );
      expect(effort.querySelector('option[value="high"]')?.textContent).toBe(
        'High',
      );
      await choose('claudeReasoningEffort', 'max');
      expect(effort.value).toBe('max');
    },
  );

  it('starts with the current Chat default because basic persists only catalog state', async () => {
    // Basic has no saved LLM settings to migrate. Old model-shaped properties
    // in its catalog storage must not override the current initial default.
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        llm: { provider: 'openai', model: 'gpt-4.1-nano' },
        openRouterDynamicFreeModels: { models: ['sample/saved-model'] },
      }),
    );
    await refreshCatalog(true);
    await act(async () => root.render(<App />));
    await button('設定');
    const model = container.querySelector<HTMLSelectElement>('#model')!;
    expect(model.value).toBe('gpt-5.6-luna');
    expect([...model.options].map((option) => option.value)).not.toContain(
      'gpt-4.1-nano',
    );
    await choose('chatProvider', 'kimi');
    await choose('chatProvider', 'openai');
    expect(model.value).toBe('gpt-5.6-luna');
  });
  it.each([
    'mistralai/voxtral-mini-tts-3-0',
    'mistralai/voxtral-mini-tts-3-1',
  ])('loads %s voices and displays Haruto for the Japanese catalog ID', async (model) => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          data: [{ id: model, supported_voices: ['voice_3133'] }],
        }),
      }),
    );
    await act(async () => root.render(<App />));
    await button('設定');
    await button('音声設定');
    await choose('voiceEngine', 'openRouter');
    const key = container.querySelector<HTMLInputElement>('#voiceApiKey')!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(key, 'test-only-key');
      key.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await choose('openRouterTtsModel', model);
    const speaker =
      container.querySelector<HTMLSelectElement>('#openRouterSpeaker')!;
    expect(speaker.value).toBe('voice_3133');
    expect(speaker.selectedOptions[0].label).toBe(
      'Haruto (Japanese, voice_3133)',
    );
  });

  it('renders the new speech guidance in Japanese throughout the basic modal', async () => {
    await refreshCatalog(true);
    await act(async () => root.render(<App />));
    await button('設定');
    await button('音声設定');
    await choose('voiceEngine', 'openRouter');
    expect(container.textContent).toContain(
      'MAIモデルは公開プレビュー版で、SLAはなく',
    );
    expect(container.textContent).toContain(
      '現時点では日本語の音声がありません。',
    );
    expect(container.textContent).toContain(
      'ElevenLabsモデルはMP3形式で返します。',
    );
    expect(container.textContent).toContain(
      '音声は選択したモデルのカタログから選んでください。',
    );
    expect(container.textContent).toContain(
      'Qwen3 TTS 1.7BもMP3形式で、プリセット音声のみ使えます。',
    );
    expect(
      [
        ...container.querySelectorAll<HTMLOptionElement>(
          '#openRouterTtsModel option',
        ),
      ].map((option) => option.value),
    ).toEqual(
      expect.arrayContaining([
        'qwen/qwen3-tts-1.7b',
        'mistralai/voxtral-mini-tts-3-1',
        'inworld/inworld-tts-2',
        'inworld/inworld-tts-2-flash',
        'resembleai/chatterbox-turbo',
        'resembleai/chatterbox-multilingual',
      ]),
    );
    await choose('voiceEngine', 'openai');
    expect(container.textContent).toContain(
      'OpenAI Speech APIのモデルは2027-01-06に提供終了予定です。',
    );
    await choose('voiceEngine', 'geminiTts');
    expect(container.textContent).toContain(
      '非推奨・最短で2026-12-18に提供終了',
    );
    await choose('voiceEngine', 'fishAudio');
    expect(container.textContent).toContain('2026-12-31に提供終了');
    expect(container.textContent).toContain(
      '無料期間は2026-11-30まで・SLAなし',
    );
    await choose('voiceEngine', 'gradium');
    expect(container.textContent).toContain(
      '現在はdefaultの別名・今後のベータ版を利用',
    );
    const similarity = container.querySelector<HTMLInputElement>(
      '[aria-label="音声類似度（非推奨・設定は無視されます）"]',
    );
    expect(similarity?.disabled).toBe(true);
  });
});
