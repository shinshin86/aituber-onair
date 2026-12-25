import { remainingOpenRouterReasoningProfiles } from '../../../tests/fixtures/openrouterReasoningDefaults';
import {
  allModels,
  getVisionSupportLevel,
} from '../src/components/ProviderSelector';
import { catalogFixture } from './catalogFixture';
// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

const OPENAI_RESPONSES = 'https://api.openai.com/v1/responses';
const OPENAI_CHAT = 'https://api.openai.com/v1/chat/completions';
const OPENROUTER = 'https://openrouter.ai/api/v1/chat/completions';
const ZAI = 'https://api.z.ai/api/paas/v4/chat/completions';
const DEEPSEEK = 'https://api.deepseek.com/chat/completions';
const FAKE_KEY = 'mock-only-not-a-provider-key';
const mandatoryEfforts = ['low', 'medium', 'high', 'xhigh', 'max'];

const KIMI = 'https://api.moonshot.ai/v1/chat/completions';
const modelCases = [
  {
    provider: 'OpenAI',
    label: 'GPT-6.1 Sol',
    model: 'gpt-6.1-sol',
    endpoint: OPENAI_RESPONSES,
    control: '#reasoning-effort',
    efforts: mandatoryEfforts,
    initialEffort: 'low',
  },
  {
    provider: 'Z.ai',
    label: 'GLM-5.3 FlashX',
    model: 'glm-5.3-flashx',
    endpoint: ZAI,
    control: '#zai-reasoning-effort',
    efforts: ['low', 'high', 'max'],
    initialEffort: 'low',
  },
  ...[
    ['GPT-6.1 Sol', 'openai/gpt-6.1-sol', mandatoryEfforts, 'low'],
    ['GPT-6 Sol', 'openai/gpt-6-sol', ['none', ...mandatoryEfforts], 'none'],
    ['GPT-6 Luna', 'openai/gpt-6-luna', ['none', ...mandatoryEfforts], 'none'],
    [
      'GPT-6 Astra',
      'openai/gpt-6-astra',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'GPT-6 Astra Pro',
      'openai/gpt-6-astra-pro',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'Claude Fable 5.1',
      'anthropic/claude-fable-5.1',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'Claude Fable 5.2',
      'anthropic/claude-fable-5.2',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'Gemini 3.8 Flash',
      'google/gemini-3.8-flash',
      ['high', 'medium', 'low'],
      'low',
    ],
    [
      'Qwen3.8 Max (0902)',
      'qwen/qwen3.8-max-0902',
      ['xhigh', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [
      'Muse Spark 1.3',
      'meta/muse-spark-1.3',
      ['max', 'xhigh', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [
      'Claude Sonnet 5.6',
      'anthropic/claude-sonnet-5.6',
      mandatoryEfforts,
      'low',
    ],
    ['Claude Opus 5.6', 'anthropic/claude-opus-5.6', mandatoryEfforts, 'low'],
    [
      'Claude Sonnet 5.5',
      'anthropic/claude-sonnet-5.5',
      mandatoryEfforts,
      'low',
    ],
    ['Claude Opus 5.5', 'anthropic/claude-opus-5.5', mandatoryEfforts, 'low'],
    ['Grok 4.7', 'x-ai/grok-4.7', ['low', 'medium', 'high', 'xhigh'], 'low'],
    ['GLM-5.4 (OpenRouter)', 'z-ai/glm-5.4', ['max', 'high', 'low'], 'low'],
    [
      'GLM-5.3 FlashX (OpenRouter)',
      'z-ai/glm-5.3-flashx',
      ['low', 'high', 'max'],
      'low',
    ],
    [
      'Solar Pro 4',
      'upstage/solar-pro4',
      ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'],
      'none',
    ],
    [
      'Mistral Large 4',
      'mistralai/mistral-large-4-0',
      ['none', 'high'],
      'none',
    ],
    [
      'Claude Haiku 5.5 (OpenRouter)',
      'anthropic/claude-haiku-5.5',
      ['none', 'low', 'medium', 'high', 'xhigh', 'max'],
      'none',
    ],
    [
      'DeepSeek V4.1 Flash 1017 (OpenRouter)',
      'deepseek/deepseek-v4.1-flash-1017',
      ['none', 'low', 'high', 'max'],
      'none',
    ],
    [
      'DeepSeek V4.1 Flash 1214 (OpenRouter)',
      'deepseek/deepseek-v4.1-flash-1214',
      ['none', 'low', 'high', 'max'],
      'none',
    ],
    [
      'Kimi K3.1 Pro (OpenRouter)',
      'moonshotai/kimi-k3.1-pro',
      ['none', 'low', 'high', 'max'],
      'none',
    ],
    [
      'MiniMax M3.1 Flash',
      'minimax/minimax-m3.1-flash',
      ['low', 'medium', 'high', 'xhigh', 'max'],
      'low',
    ],
    [
      'Gemini 4 Argon (OpenRouter)',
      'google/gemini-4-argon',
      ['high', 'medium', 'low'],
      'low',
    ],
    [
      'Gemini 4 Carbon (OpenRouter)',
      'google/gemini-4-carbon',
      ['high', 'medium', 'low'],
      'low',
    ],
    [
      'Gemini Helium (OpenRouter)',
      'google/gemini-helium',
      ['high', 'medium', 'low'],
      'low',
    ],
    [
      'Gemini 4 Hydrogen (OpenRouter)',
      'google/gemini-4-hydrogen',
      ['high', 'medium', 'low'],
      'low',
    ],
    [
      'Muse Ember (OpenRouter)',
      'meta/muse-ember',
      ['max', 'xhigh', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [
      'Muse Ember 1.1 (Free, OpenRouter)',
      'meta/muse-ember-1.1:free',
      ['max', 'xhigh', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [
      'Inkling 2 Small (OpenRouter)',
      'thinkingmachines/inkling-2-small',
      ['max', 'high', 'medium', 'low', 'minimal'],
      'minimal',
    ],
    [
      'Gemini 4 Neon (OpenRouter)',
      'google/gemini-4-neon',
      ['xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    ['Qwen4 Max', 'qwen/qwen4-max', ['xhigh', 'high', 'low', 'none'], 'none'],
    [
      'Step 5',
      'stepfun/step-5',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'GPT-6.2 Sol (OpenRouter)',
      'openai/gpt-6.2-sol',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'GPT-6.2 Astra (OpenRouter)',
      'openai/gpt-6.2-astra',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'GPT-6.3 Astra (OpenRouter)',
      'openai/gpt-6.3-astra',
      ['max', 'xhigh', 'high', 'medium', 'low'],
      'low',
    ],
    [
      'Inkling 2 Mini (OpenRouter)',
      'thinkingmachines/inkling-2-mini',
      ['max', 'high', 'medium', 'low', 'minimal', 'none'],
      'none',
    ],
  ].map(([label, model, efforts, initialEffort]) => ({
    provider: 'OpenRouter',
    label: label as string,
    model: model as string,
    endpoint: OPENROUTER,
    control: '#openrouter-reasoning-effort',
    efforts: efforts as string[],
    initialEffort: initialEffort as string,
  })),
  {
    provider: 'DeepSeek',
    label: 'DeepSeek V4.1 Flash 1214',
    model: 'deepseek-flash',
    endpoint: DEEPSEEK,
    control: '#deepseek-reasoning-effort',
    efforts: ['none', 'low', 'high', 'max'],
    initialEffort: 'none',
  },
  ...[
    ['Kimi K3.1 Pro', 'kimi-k3.1-pro'],
    ['Kimi K3.1 Pro Highspeed', 'kimi-k3.1-pro-highspeed'],
  ].map(([label, model]) => ({
    provider: 'Kimi',
    label,
    model,
    endpoint: KIMI,
    control: '#kimi-reasoning-effort',
    efforts: ['low', 'high', 'max'],
    initialEffort: 'low',
  })),
  {
    provider: 'OpenAI',
    label: 'GPT-6.1 Terra',
    model: 'gpt-6.1-terra',
    endpoint: OPENAI_RESPONSES,
    control: '#reasoning-effort',
    efforts: ['none', ...mandatoryEfforts],
    initialEffort: 'none',
  },
  {
    provider: 'OpenRouter',
    label: 'GPT-6.1 Terra (OpenRouter)',
    model: 'openai/gpt-6.1-terra',
    endpoint: OPENROUTER,
    control: '#openrouter-reasoning-effort',
    efforts: ['none', ...mandatoryEfforts],
    initialEffort: 'none',
  },
  {
    provider: 'Mistral',
    label: 'GLM-5.3 Flash (Mistral)',
    model: 'zai-glm-5-3-flash',
    endpoint: 'https://api.mistral.ai/v1/chat/completions',
    control: '#mistral-reasoning-effort',
    efforts: ['low', 'high', 'max'],
    initialEffort: 'low',
  },
  {
    provider: 'Z.ai',
    label: 'GLM-5.4',
    model: 'glm-5.4',
    endpoint: ZAI,
    control: '#zai-reasoning-effort',
    efforts: ['low', 'high', 'max'],
    initialEffort: 'low',
  },
  ...remainingOpenRouterReasoningProfiles.map(
    ({ model, efforts, defaultEffort }) => ({
      provider: 'OpenRouter',
      label:
        allModels.find(
          (entry) => entry.provider === 'openrouter' && entry.id === model,
        )?.name ?? model,
      model,
      endpoint: OPENROUTER,
      control: '#openrouter-reasoning-effort',
      efforts: [...efforts],
      initialEffort: defaultEffort,
    }),
  ),
  {
    provider: 'OpenAI',
    label: 'GPT-6.3 Astra',
    model: 'gpt-6.3-astra',
    endpoint: OPENAI_RESPONSES,
    control: '#reasoning-effort',
    efforts: mandatoryEfforts,
    initialEffort: 'low',
  },
  ...['Sol', 'Astra'].map((name) => ({
    provider: 'OpenAI',
    label: `GPT-6.2 ${name}`,
    model: `gpt-6.2-${name.toLowerCase()}`,
    endpoint: OPENAI_RESPONSES,
    control: '#reasoning-effort',
    efforts: ['low', 'medium'],
    initialEffort: 'low',
  })),
  {
    provider: 'OpenRouter',
    label: 'Qwen4 35B A3B (OpenRouter)',
    model: 'qwen/qwen4-35b-a3b',
    endpoint: OPENROUTER,
    control: '#openrouter-reasoning-effort',
    efforts: ['xhigh', 'high', 'low', 'none'],
    initialEffort: 'none',
  },
  {
    provider: 'OpenRouter',
    label: 'MiniMax M4 (OpenRouter)',
    model: 'minimax/minimax-m4',
    endpoint: OPENROUTER,
    control: '#openrouter-reasoning-effort',
    efforts: ['max', 'xhigh', 'high', 'medium', 'low'],
    initialEffort: 'low',
  },
];

type ModelCase = (typeof modelCases)[number];
type PendingRequest = {
  endpoint: string;
  response: Response | Error;
};
let container: HTMLDivElement;
let root: Root;
let pending: PendingRequest[];
let requests: { url: string; body: any; headers: Headers }[];
let unexpectedRequests: string[];

function element<T extends HTMLElement = HTMLElement>(selector: string): T {
  const found = container.querySelector<T>(selector);
  expect(found, `Rendered control ${selector}`).not.toBeNull();
  return found!;
}

async function change(selector: string, value: string) {
  const control = element<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >(selector);
  expect(control.disabled).toBe(false);
  const prototype =
    control instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : control instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(
      control,
      value,
    );
    control.dispatchEvent(
      new Event(control instanceof HTMLSelectElement ? 'change' : 'input', {
        bubbles: true,
      }),
    );
  });
}

async function click(selector: string) {
  await act(async () => element<HTMLButtonElement>(selector).click());
}

async function chooseButton(selector: string, label: string) {
  const found = [
    ...container.querySelectorAll<HTMLButtonElement>(selector),
  ].find(
    (button) =>
      button.querySelector('.provider-name, .model-name')?.textContent ===
      label,
  );
  expect(found, `Selectable ${label}`).toBeDefined();
  expect(found!.disabled).toBe(false);
  await act(async () => found!.click());
  expect(found!.getAttribute('aria-pressed')).toBe('true');
}

async function chooseLocalPreset(label: string) {
  const button = [
    ...container.querySelectorAll<HTMLButtonElement>(
      '.local-llm-presets button',
    ),
  ].find((item) => item.textContent === label);
  await act(async () => button!.click());
}

async function selectModel(model: ModelCase) {
  await chooseButton('.provider-item', model.provider);
  await chooseButton('.model-item', model.label);
}

function streamResponse(endpoint: string) {
  let controller: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({
    start(value) {
      controller = value;
    },
  });
  pending.push({
    endpoint,
    response: new Response(body, {
      headers: { 'Content-Type': 'text/event-stream' },
    }),
  });
  return {
    async text(text: string) {
      const chunk =
        endpoint === OPENAI_RESPONSES
          ? `event: response.output_text.delta\ndata: ${JSON.stringify({ delta: text })}\n\n`
          : `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`;
      const bytes = new TextEncoder().encode(chunk);
      // Transport chunks can split event names, JSON, and UTF-8 code points.
      for (let offset = 0; offset < bytes.length; offset += 7) {
        await act(async () =>
          controller!.enqueue(bytes.slice(offset, offset + 7)),
        );
      }
    },
    async finish() {
      await act(async () => {
        const chunk =
          endpoint === OPENAI_RESPONSES
            ? 'event: response.completed\ndata: {"response":{"status":"completed"}}\n\n'
            : 'data: [DONE]\n\n';
        controller!.enqueue(new TextEncoder().encode(chunk));
        controller!.close();
      });
    },
  };
}

async function send(content: string) {
  await change('.chat-input', content);
  await click('.send-button');
}

async function completeReply(
  endpoint: string,
  prompt = 'Hello',
  reply = 'Mock reply',
) {
  const stream = streamResponse(endpoint);
  await send(prompt);
  await stream.text(reply);
  await stream.finish();
}

beforeEach(async () => {
  pending = [];
  requests = [];
  unexpectedRequests = [];
  localStorage.clear();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  // Fail closed: these tests never delegate to native fetch or another network API.
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      if (url === 'https://openrouter.ai/api/v1/models') {
        expect(init.method).toBe('GET');
        expect(new Headers(init.headers).has('Authorization')).toBe(false);
        return new Response(JSON.stringify(catalogFixture), { status: 200 });
      }
      const next = pending.shift();
      if (!next || next.endpoint !== url) {
        unexpectedRequests.push(String(url));
        throw new Error(`Unexpected network request blocked: ${url}`);
      }
      expect(init.method).toBe('POST');
      const headers = new Headers(init.headers);
      expect(headers.get('Authorization')).toBe(`Bearer ${FAKE_KEY}`);
      expect(headers.get('Content-Type')).toBe('application/json');
      requests.push({ url, headers, body: JSON.parse(init.body as string) });
      if (next.response instanceof Error) throw next.response;
      return next.response;
    }),
  );
  for (const name of ['XMLHttpRequest', 'WebSocket', 'EventSource']) {
    vi.stubGlobal(
      name,
      vi.fn(() => {
        unexpectedRequests.push(name);
        throw new Error(`Unexpected ${name} blocked`);
      }),
    );
  }
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  });
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<App />));
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  expect(unexpectedRequests).toEqual([]);
  expect(pending).toEqual([]);
});

describe('React sample model-to-transport flows (mock network only)', () => {
  it.each(modelCases)(
    '$provider / $label selects settings, streams and repeats',
    async (model) => {
      await selectModel(model);
      const effort = element<HTMLSelectElement>(model.control);
      if (model.model === 'google/gemini-4-neon') {
        const reasoning = element<HTMLInputElement>(
          '#openrouter-include-reasoning',
        );
        expect(reasoning.disabled).toBe(true);
        expect(reasoning.checked).toBe(true);
        expect(container.textContent).toContain(
          'Neon reasoning history is used for continuity on this route',
        );
      }
      if (model.model === 'google/gemini-helium') {
        const reasoning = element<HTMLInputElement>(
          '#openrouter-include-reasoning',
        );
        expect(reasoning.disabled).toBe(true);
        expect(reasoning.checked).toBe(true);
        expect(container.textContent).toContain(
          'Helium reasoning history is used for continuity on this route',
        );
      }
      if (model.model === 'minimax/minimax-m4') {
        const reasoning = element<HTMLInputElement>(
          '#openrouter-include-reasoning',
        );
        expect(reasoning.disabled).toBe(true);
        expect(container.textContent).toContain(
          'marks the MiniMax provider as provisional',
        );
      }
      expect([...effort.options].map((option) => option.value)).toEqual(
        model.efforts,
      );
      expect(effort.value).toBe(model.initialEffort);
      expect(element<HTMLInputElement>('.chat-input').disabled).toBe(true);
      await change('#api-key', FAKE_KEY);
      expect(element<HTMLInputElement>('#image-upload').disabled).toBe(
        [
          'upstage/solar-mini-4-5',
          'upstage/solar-pro4',
          'inception/mercury-3',
        ].includes(model.model),
      );
      const selectedEffort = model.efforts.includes('high') ? 'high' : 'medium';
      await change(model.control, selectedEffort);
      await change('#response-length', 'long');
      const stream = streamResponse(model.endpoint);
      await send('First prompt');
      expect(requests).toHaveLength(1);
      expect(requests[0].body).toMatchObject({
        model: model.model,
        stream: true,
      });
      if (
        model.endpoint === OPENAI_RESPONSES ||
        model.endpoint === OPENROUTER
      ) {
        expect(requests[0].body.reasoning.effort).toBe(selectedEffort);
      } else {
        expect(requests[0].body.reasoning_effort).toBe(selectedEffort);
        if (model.provider === 'Kimi' || model.provider === 'Mistral')
          expect(requests[0].body.thinking).toBeUndefined();
        else expect(requests[0].body.thinking.type).toBe('enabled');
      }
      expect(element<HTMLInputElement>('.chat-input').disabled).toBe(true);
      expect(element<HTMLButtonElement>('.send-button').textContent).toBe(
        'Sending...',
      );
      expect(
        [
          ...container.querySelectorAll<HTMLButtonElement>(
            '.provider-item, .model-item',
          ),
        ].every((button) => button.disabled),
      ).toBe(true);
      await click('.send-button');
      expect(requests).toHaveLength(1);
      await stream.text('こんにちは ');
      expect(element('.assistant .message-text').textContent).toBe(
        'こんにちは ',
      );
      expect(container.querySelector('.streaming-indicator')).not.toBeNull();
      await stream.text('world');
      await stream.finish();
      expect(element('.assistant .message-text').textContent).toBe(
        'こんにちは world',
      );
      expect(container.querySelector('.streaming-indicator')).toBeNull();
      expect(element<HTMLInputElement>('.chat-input').disabled).toBe(false);
      expect(container.querySelector('.error-message')).toBeNull();
      await completeReply(model.endpoint, 'Second prompt', 'Second reply');
      const history = requests[1].body.input ?? requests[1].body.messages;
      expect(history).toEqual([
        { role: 'user', content: 'First prompt' },
        { role: 'assistant', content: 'こんにちは world' },
        { role: 'user', content: 'Second prompt' },
      ]);
      expect(container.querySelectorAll('.message.assistant')).toHaveLength(2);
      await click('.clear-button');
      expect(container.querySelectorAll('.message')).toHaveLength(0);
      expect(element('.empty-state').textContent).toContain('No messages yet');
    },
  );
  it.each(modelCases)(
    '$provider / $label sends every offered reasoning effort',
    async (model) => {
      await selectModel(model);
      await change('#api-key', FAKE_KEY);
      await completeReply(model.endpoint);
      const first = requests[0].body;
      if (model.provider === 'DeepSeek') {
        expect(first.thinking).toEqual({ type: 'disabled' });
        expect(first.reasoning_effort).toBeUndefined();
      } else {
        expect(first.reasoning?.effort ?? first.reasoning_effort).toBe(
          model.initialEffort,
        );
      }
      for (const effort of model.efforts) {
        await change(model.control, effort);
        await completeReply(model.endpoint, `Use ${effort}`);
        const body = requests[requests.length - 1].body;
        if (model.provider === 'DeepSeek') {
          expect(body.thinking).toEqual({
            type: effort === 'none' ? 'disabled' : 'enabled',
          });
          expect(body.reasoning_effort).toBe(
            effort === 'none' ? undefined : effort,
          );
        } else {
          expect(body.reasoning?.effort ?? body.reasoning_effort).toBe(effort);
        }
      }
    },
  );

  it.each(modelCases)(
    '$provider / $label recovers after HTTP rejection without phantom assistant history',
    async (model) => {
      await selectModel(model);
      await change('#api-key', FAKE_KEY);
      pending.push({
        endpoint: model.endpoint,
        response: new Response('{"error":{"message":"mock rejection"}}', {
          status: 401,
          statusText: 'Unauthorized',
        }),
      });
      await send('Rejected prompt');
      expect(element('.error-message').textContent).toContain('401');
      expect(container.querySelectorAll('.message.assistant')).toHaveLength(0);
      expect(container.querySelector('.streaming-indicator')).toBeNull();
      expect(element<HTMLInputElement>('.chat-input').disabled).toBe(false);
      await completeReply(model.endpoint, 'Retry prompt', 'Recovered');
      expect(container.querySelector('.error-message')).toBeNull();
      expect(element('.assistant .message-text').textContent).toBe('Recovered');
      const history = requests[1].body.input ?? requests[1].body.messages;
      expect(history).toEqual([
        { role: 'user', content: 'Rejected prompt' },
        { role: 'user', content: 'Retry prompt' },
      ]);
    },
  );

  it('keeps preset effort across URL edits and omits it when cleared', async () => {
    await chooseButton('.provider-item', 'OpenAI-Compatible');
    const effort = '#openai-compatible-effort';
    const base = 'http://localhost:9000/v1';
    expect(element<HTMLSelectElement>(effort).value).toBe('');

    await chooseLocalPreset('Muse Inference');
    expect(element<HTMLSelectElement>(effort).value).toBe('low');
    await change('#openai-compatible-endpoint', base);
    expect(element<HTMLSelectElement>(effort).value).toBe('low');
    await change('#openai-compatible-model', 'local-model');
    await change('#api-key', FAKE_KEY);
    await completeReply(base + '/chat/completions');
    expect(requests[0].body.reasoning_effort).toBe('low');

    await change(effort, '');
    await completeReply(base + '/chat/completions');
    expect(requests[1].body).not.toHaveProperty('reasoning_effort');

    await change(effort, 'xhigh');
    await chooseLocalPreset('Strata');
    expect(element<HTMLSelectElement>(effort).value).toBe('');
  });

  it('keeps same-URL local presets distinct until the endpoint changes', async () => {
    await chooseButton('.provider-item', 'OpenAI-Compatible');
    const active = () =>
      element('.local-llm-presets [aria-pressed="true"]').textContent;
    const endpoint = '#openai-compatible-endpoint';
    for (const label of ['llama.cpp', 'Strata', 'llama.cpp']) {
      await chooseLocalPreset(label);
      expect(active()).toBe(label);
      expect(element<HTMLInputElement>(endpoint).value).toBe(
        'http://127.0.0.1:8080/v1',
      );
    }
    await change(endpoint, 'http://localhost:8000/v1');
    expect(active()).toBe('Custom');
  });

  it('selects each MiMo Flash variant with its own ID and omits inherited reasoning controls', async () => {
    await chooseButton('.provider-item', 'OpenRouter');
    await chooseButton('.model-item', 'Kimi K2.6 (OpenRouter)');
    await change('#api-key', FAKE_KEY);
    await change('#openrouter-reasoning-effort', 'high');
    await change('#openrouter-reasoning-max-tokens', '512');
    for (const [label, model] of [
      ['MiMo V2.6 Flash MOPD', 'xiaomi/mimo-v2.6-flash-mopd'],
      ['MiMo V2.6 Flash', 'xiaomi/mimo-v2.6-flash'],
    ]) {
      await chooseButton('.model-item', label);
      expect(
        container.querySelector('#openrouter-reasoning-effort'),
      ).toBeNull();
      expect(
        container.querySelector('#openrouter-reasoning-max-tokens'),
      ).toBeNull();
      expect(element<HTMLInputElement>('#image-upload').disabled).toBe(false);
      await completeReply(OPENROUTER);
      expect(requests.at(-1)!.body).toMatchObject({ model, stream: true });
      expect(requests.at(-1)!.body.reasoning).toEqual({ exclude: true });
    }
  });

  it('uses Hy4 Flash without borrowing the base Hy4 effort or image metadata for near matches', async () => {
    await chooseButton('.provider-item', 'OpenRouter');
    await chooseButton('.model-item', 'Hy4');
    await change('#api-key', FAKE_KEY);
    await change('#openrouter-reasoning-effort', 'high');
    await chooseButton('.model-item', 'Hy4 Flash');
    expect(container.querySelector('#openrouter-reasoning-effort')).toBeNull();
    expect(
      container.querySelector('#openrouter-reasoning-max-tokens'),
    ).toBeNull();
    expect(element<HTMLInputElement>('#image-upload').disabled).toBe(false);
    expect(
      getVisionSupportLevel('openrouter', 'tencent/hy4-flash-unknown'),
    ).toBe('unsupported');
    expect(getVisionSupportLevel('openrouter', 'openai/gpt-6.2-sol-pro')).toBe(
      'unsupported',
    );
    await completeReply(OPENROUTER);
    expect(requests[0].body).toMatchObject({
      model: 'tencent/hy4-flash',
      stream: true,
      reasoning: { exclude: true },
    });
    expect(requests[0].body.reasoning).not.toHaveProperty('effort');
    expect(requests[0].body.reasoning).not.toHaveProperty('max_tokens');
  });

  it('selects Hy4.1 Flash with only none/high and independent vision metadata', async () => {
    await chooseButton('.provider-item', 'OpenRouter');
    await chooseButton('.model-item', 'Hy4 Flash');
    await chooseButton('.model-item', 'Hy4.1 Flash');
    await change('#api-key', FAKE_KEY);
    const effort = element<HTMLSelectElement>('#openrouter-reasoning-effort');
    expect(Array.from(effort.options).map((option) => option.value)).toEqual([
      'none',
      'high',
    ]);
    expect(effort.value).toBe('none');
    expect(
      container.querySelector('#openrouter-reasoning-max-tokens'),
    ).toBeNull();
    expect(element<HTMLInputElement>('#image-upload').disabled).toBe(false);
    expect(
      getVisionSupportLevel('openrouter', 'tencent/hy4.1-flash-unknown'),
    ).toBe('unsupported');
    await completeReply(OPENROUTER);
    expect(requests.at(-1)!.body).toMatchObject({
      model: 'tencent/hy4.1-flash',
      stream: true,
      reasoning: { effort: 'none', exclude: true },
    });
    await change('#openrouter-reasoning-effort', 'high');
    await completeReply(OPENROUTER);
    expect(requests.at(-1)!.body.reasoning).toEqual({
      effort: 'high',
      exclude: true,
    });
  });

  it('Ling 3.1 Flash streams repeated replies and recovers from HTTP errors without unsupported settings', async () => {
    await chooseButton('.provider-item', 'OpenRouter');
    await chooseButton('.model-item', 'Ling 3.1 Flash');
    await change('#api-key', FAKE_KEY);
    expect(container.querySelector('#openrouter-reasoning-effort')).toBeNull();
    expect(
      container.querySelector('#openrouter-reasoning-max-tokens'),
    ).toBeNull();
    expect(element<HTMLInputElement>('#image-upload').disabled).toBe(true);
    pending.push({
      endpoint: OPENROUTER,
      response: new Response('{"error":{"message":"Mock rate limit"}}', {
        status: 429,
        statusText: 'Too Many Requests',
      }),
    });
    await send('Rejected prompt');
    expect(element('.error-message').textContent).toContain('429');
    expect(container.querySelectorAll('.message.assistant')).toHaveLength(0);
    expect(element<HTMLInputElement>('.chat-input').disabled).toBe(false);

    const stream = streamResponse(OPENROUTER);
    await send('Retry prompt');
    await stream.text('こんにちは ');
    expect(element('.assistant .message-text').textContent).toBe('こんにちは ');
    expect(container.querySelector('.streaming-indicator')).not.toBeNull();
    await stream.text('world');
    await stream.finish();
    expect(container.querySelector('.error-message')).toBeNull();
    expect(element('.assistant .message-text').textContent).toBe(
      'こんにちは world',
    );
    await completeReply(OPENROUTER, 'Again', 'Second reply');
    expect(requests).toHaveLength(3);
    for (const { url, body } of requests) {
      expect(url).toBe(OPENROUTER);
      expect(body.model).toBe('inclusionai/ling-3.1-flash');
      expect(body.stream).toBe(true);
      expect(body.reasoning).toEqual({ exclude: true });
      expect(body.reasoning_effort).toBeUndefined();
    }
    expect(requests[2].body.messages).toEqual([
      { role: 'user', content: 'Rejected prompt' },
      { role: 'user', content: 'Retry prompt' },
      { role: 'assistant', content: 'こんにちは world' },
      { role: 'user', content: 'Again' },
    ]);
    expect(container.querySelectorAll('.message.assistant')).toHaveLength(2);
  });

  it('Ling 3.2 Flash streams repeated replies and recovers from HTTP errors without unsupported settings', async () => {
    await chooseButton('.provider-item', 'OpenRouter');
    await chooseButton('.model-item', 'Ling 3.2 Flash');
    await change('#api-key', FAKE_KEY);
    expect(container.querySelector('#openrouter-reasoning-effort')).toBeNull();
    expect(
      container.querySelector('#openrouter-reasoning-max-tokens'),
    ).toBeNull();
    expect(element<HTMLInputElement>('#image-upload').disabled).toBe(false);
    pending.push({
      endpoint: OPENROUTER,
      response: new Response('{"error":{"message":"Mock rate limit"}}', {
        status: 429,
        statusText: 'Too Many Requests',
      }),
    });
    await send('Rejected prompt');
    expect(element('.error-message').textContent).toContain('429');
    expect(container.querySelectorAll('.message.assistant')).toHaveLength(0);
    expect(element<HTMLInputElement>('.chat-input').disabled).toBe(false);

    const stream = streamResponse(OPENROUTER);
    await send('Retry prompt');
    await stream.text('こんにちは ');
    expect(element('.assistant .message-text').textContent).toBe('こんにちは ');
    expect(container.querySelector('.streaming-indicator')).not.toBeNull();
    await stream.text('world');
    await stream.finish();
    expect(container.querySelector('.error-message')).toBeNull();
    expect(element('.assistant .message-text').textContent).toBe(
      'こんにちは world',
    );
    await completeReply(OPENROUTER, 'Again', 'Second reply');
    expect(requests).toHaveLength(3);
    for (const { url, body } of requests) {
      expect(url).toBe(OPENROUTER);
      expect(body.model).toBe('inclusionai/ling-3.2-flash');
      expect(body.stream).toBe(true);
      expect(body.reasoning).toEqual({ exclude: true });
      expect(body.reasoning_effort).toBeUndefined();
    }
    expect(requests[2].body.messages).toEqual([
      { role: 'user', content: 'Rejected prompt' },
      { role: 'user', content: 'Retry prompt' },
      { role: 'assistant', content: 'こんにちは world' },
      { role: 'user', content: 'Again' },
    ]);
    expect(container.querySelectorAll('.message.assistant')).toHaveLength(2);
  });

  it('restores reasoning controls after switching away from Ling 3.2 Flash', async () => {
    await selectModel(modelCases[2]);
    await change('#api-key', FAKE_KEY);
    await change('#openrouter-reasoning-effort', 'high');
    await change('#openrouter-reasoning-max-tokens', '1024');
    await chooseButton('.model-item', 'Ling 3.2 Flash');
    expect(container.querySelector('#openrouter-reasoning-effort')).toBeNull();
    expect(
      container.querySelector('#openrouter-reasoning-max-tokens'),
    ).toBeNull();
    await completeReply(OPENROUTER);
    expect(requests.at(-1)!.body.model).toBe('inclusionai/ling-3.2-flash');
    expect(requests.at(-1)!.body.reasoning).toEqual({ exclude: true });
    await chooseButton('.model-item', 'GPT-6.1 Sol');
    expect(
      element<HTMLSelectElement>('#openrouter-reasoning-effort').value,
    ).toBe('low');
    expect(
      element<HTMLInputElement>('#openrouter-reasoning-max-tokens').value,
    ).toBe('1024');
    await completeReply(OPENROUTER);
    expect(requests.at(-1)!.body.reasoning).toMatchObject({
      effort: 'low',
      max_tokens: 1024,
    });
  });

  it.each([
    ['Solar Mini 4.5', 'low'],
    ['Solar Pro 4', 'minimal'],
  ])(
    'keeps %s effort selectable without inheriting a reasoning budget',
    async (label, effort) => {
      await selectModel(modelCases[2]);
      await change('#api-key', FAKE_KEY);
      await change('#openrouter-reasoning-max-tokens', '1024');
      await chooseButton('.model-item', label);
      expect(
        container.querySelector('#openrouter-reasoning-max-tokens'),
      ).toBeNull();
      await change('#openrouter-reasoning-effort', effort);
      await completeReply(OPENROUTER);
      expect(requests[0].body.reasoning).toEqual({
        effort,
        exclude: true,
      });
      expect(element<HTMLInputElement>('#image-upload').disabled).toBe(true);
    },
  );

  it('Mistral Large 4 keeps only None/High and drops inherited reasoning budgets', async () => {
    await selectModel(modelCases[2]);
    await change('#api-key', FAKE_KEY);
    await change('#openrouter-reasoning-effort', 'max');
    await change('#openrouter-reasoning-max-tokens', '1024');
    await chooseButton('.model-item', 'Mistral Large 4');
    expect(container.textContent).toContain('public preview');
    expect(container.textContent).toContain('vendor default is High');
    expect(
      container.querySelector('#openrouter-reasoning-max-tokens'),
    ).toBeNull();
    expect(
      element<HTMLSelectElement>('#openrouter-reasoning-effort').value,
    ).toBe('none');
    for (const effort of ['none', 'high']) {
      await change('#openrouter-reasoning-effort', effort);
      await completeReply(OPENROUTER);
      const { url, body } = requests.at(-1)!;
      expect(url).toBe(OPENROUTER);
      expect(body.model).toBe('mistralai/mistral-large-4-0');
      expect(body.reasoning).toEqual({ effort, exclude: true });
      expect(body.reasoning_effort).toBeUndefined();
      expect(body.reasoning.max_tokens).toBeUndefined();
    }
  });

  it('defaults verbosity to low on both endpoints and resets it after switching providers', async () => {
    expect(element<HTMLSelectElement>('#verbosity').value).toBe('low');
    await change('#api-key', FAKE_KEY);
    await completeReply(OPENAI_CHAT);
    expect(requests[0].body.verbosity).toBe('low');

    await selectModel(modelCases[0]);
    await completeReply(OPENAI_RESPONSES);
    expect(requests[1].body.text.verbosity).toBe('low');
    for (const verbosity of ['medium', 'high']) {
      await change('#verbosity', verbosity);
      await completeReply(OPENAI_RESPONSES);
      expect(requests.at(-1)!.body.text.verbosity).toBe(verbosity);
    }

    await chooseButton('.provider-item', 'OpenRouter');
    await chooseButton('.provider-item', 'OpenAI');
    expect(element<HTMLSelectElement>('#verbosity').value).toBe('low');
    await completeReply(OPENAI_CHAT);
    expect(requests.at(-1)!.body.verbosity).toBe('low');
  });

  it('enables summary for the displayed default Responses endpoint and switches to Chat Completions', async () => {
    await selectModel(modelCases[0]);
    await change('#api-key', FAKE_KEY);
    expect(element<HTMLSelectElement>('#gpt5-endpoint').value).toBe(
      'responses',
    );
    expect(element<HTMLInputElement>('#reasoning-summary').disabled).toBe(
      false,
    );
    await change('#gpt5-endpoint', 'auto');
    expect(element<HTMLInputElement>('#reasoning-summary').disabled).toBe(
      false,
    );
    await click('#reasoning-summary');
    await change('#verbosity', 'high');
    await completeReply(OPENAI_RESPONSES);
    expect(requests[0].body.reasoning.summary).toBe('auto');
    expect(requests[0].body.text.verbosity).toBe('high');
    await change('#gpt5-endpoint', 'chat');
    expect(element<HTMLInputElement>('#reasoning-summary').disabled).toBe(true);
    await change('#reasoning-effort', 'max');
    await completeReply(OPENAI_CHAT);
    expect(requests[1].body.reasoning_effort).toBe('max');
    expect(requests[1].body.reasoning).toBeUndefined();
    expect(requests[1].body.messages).toBeDefined();
  });

  it('replays preserved GLM-5.4 thinking only on the same route', async () => {
    await chooseButton('.provider-item', 'Z.ai');
    await chooseButton('.model-item', 'GLM-5.4');
    await change('#api-key', FAKE_KEY);
    await click('#zai-clear-thinking');
    const delta = {
      reasoning_content: 'context for next turn',
      content: 'Hello',
    };
    pending.push({
      endpoint: ZAI,
      response: new Response(
        'data: ' +
          JSON.stringify({ choices: [{ delta }] }) +
          '\n\ndata: [DONE]\n\n',
      ),
    });
    await send('First turn');
    expect(element('.message.assistant .message-text').textContent).toBe(
      'Hello',
    );
    await completeReply(ZAI);
    expect(requests[1].body.thinking.clear_thinking).toBe(false);
    expect(requests[1].body.messages[1]).toEqual({
      role: 'assistant',
      ...delta,
    });
    await chooseButton('.model-item', 'GLM-5.3 FlashX');
    await completeReply(ZAI);
    expect(requests[2].body.messages[1]).toEqual({
      role: 'assistant',
      content: 'Hello',
    });
  });

  it('normalizes unsupported effort when switching models and keeps provider payloads separate', async () => {
    await selectModel(modelCases[3]);
    await change('#api-key', FAKE_KEY);
    await change('#openrouter-reasoning-effort', 'max');
    await chooseButton('.model-item', 'Grok 4.7');
    expect(
      element<HTMLSelectElement>('#openrouter-reasoning-effort').value,
    ).toBe('low');
    await change('#openrouter-app-name', 'Mock sample');
    await change('#openrouter-app-url', 'https://example.com');
    await click('#openrouter-include-reasoning');
    await change('#openrouter-reasoning-max-tokens', '1024');
    await completeReply(OPENROUTER);
    expect(requests[0].body).toMatchObject({
      model: 'x-ai/grok-4.7',
      reasoning: { effort: 'low', max_tokens: 1024 },
    });
    expect(requests[0].body.reasoning.exclude).toBeUndefined();
    expect(requests[0].headers.get('X-Title')).toBe('Mock sample');
    expect(requests[0].headers.get('HTTP-Referer')).toBe('https://example.com');
    await selectModel(modelCases[0]);
    await completeReply(OPENAI_RESPONSES);
    expect(requests[1].body.model).toBe('gpt-6.1-sol');
    expect(requests[1].body.reasoning.max_tokens).toBeUndefined();
    expect(requests[1].headers.get('HTTP-Referer')).toBeNull();
    await selectModel(modelCases[1]);
    await change('#zai-response-format', 'json_object');
    await click('#zai-clear-thinking');
    await completeReply(ZAI);
    expect(requests[2].body).toMatchObject({
      model: 'glm-5.3-flashx',
      reasoning_effort: 'low',
      response_format: { type: 'json_object' },
      thinking: { type: 'enabled', clear_thinking: false },
    });
    expect(requests[2].body.reasoning).toBeUndefined();
  });

  it('rejects invalid JSON schema before sending and recovers when corrected', async () => {
    await selectModel(modelCases[1]);
    await change('#api-key', FAKE_KEY);
    await change('#zai-response-format', 'json_schema');
    expect(element('.error-message').textContent).toContain(
      'schema is required',
    );
    expect(element<HTMLInputElement>('.chat-input').disabled).toBe(true);
    await change('#zai-response-schema', '{invalid');
    expect(element('.error-message').textContent).toContain(
      'Invalid JSON schema',
    );
    expect(requests).toEqual([]);
    const schema = {
      name: 'answer',
      schema: { type: 'object', properties: { answer: { type: 'string' } } },
    };
    await change('#zai-response-schema', JSON.stringify(schema));
    expect(container.querySelector('.error-message')).toBeNull();
    await completeReply(ZAI);
    expect(requests[0].body.response_format).toEqual({
      type: 'json_schema',
      json_schema: schema,
    });
  });

  it.each([modelCases[0], modelCases[1], modelCases[2]])(
    '$provider recovers from fetch rejection and HTTP rate limits',
    async (model) => {
      await selectModel(model);
      await change('#api-key', FAKE_KEY);
      pending.push({
        endpoint: model.endpoint,
        response: new TypeError('Mock network failure'),
      });
      await send('Disconnected');
      expect(element('.error-message').textContent).toContain(
        'Mock network failure',
      );
      pending.push({
        endpoint: model.endpoint,
        response: new Response('{}', {
          status: 429,
          statusText: 'Too Many Requests',
        }),
      });
      await send('Limited');
      expect(element('.error-message').textContent).toContain('429');
      expect(requests).toHaveLength(2);
      await completeReply(model.endpoint, 'Recovered');
      expect(container.querySelector('.error-message')).toBeNull();
      expect(container.querySelectorAll('.message.assistant')).toHaveLength(1);
    },
  );

  it('keeps Clear effective while a stream is pending and starts a clean next conversation', async () => {
    await selectModel(modelCases[2]);
    await change('#api-key', FAKE_KEY);
    const stream = streamResponse(OPENROUTER);
    await send('Clear me');
    await stream.text('Partial');
    await click('.clear-button');
    await stream.text(' late response');
    await stream.finish();
    expect(container.querySelectorAll('.message')).toHaveLength(0);
    await completeReply(OPENROUTER, 'Fresh start');
    expect(requests[1].body.messages).toEqual([
      { role: 'user', content: 'Fresh start' },
    ]);
  });

  it.each(modelCases.filter((model) => model.provider !== 'Kimi'))(
    '$provider / $label surfaces provider errors inside an HTTP-success stream',
    async (model) => {
      await selectModel(model);
      await change('#api-key', FAKE_KEY);
      const failure =
        model.endpoint === OPENAI_RESPONSES
          ? 'event: response.failed\ndata: {"response":{"status":"failed","error":{"message":"Mock streaming rejection"}}}\n\n'
          : 'data: {"error":{"code":429,"message":"Mock streaming rejection"},"choices":[{"finish_reason":"error"}]}\n\ndata: [DONE]\n\n';
      pending.push({
        endpoint: model.endpoint,
        response: new Response(failure, {
          headers: { 'Content-Type': 'text/event-stream' },
        }),
      });
      await send('Fail during streaming');
      expect(element('.error-message').textContent).toContain(
        'Mock streaming rejection',
      );
      expect(container.querySelectorAll('.message.assistant')).toHaveLength(0);
      await completeReply(model.endpoint);
      expect(container.querySelector('.error-message')).toBeNull();
    },
  );

  it('keeps repeated messages distinct even when the clock has not advanced', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1234);
    await selectModel(modelCases[2]);
    await change('#api-key', FAKE_KEY);
    await completeReply(OPENROUTER, 'First', 'First reply');
    await completeReply(OPENROUTER, 'Second', 'Second reply');
    expect(
      [...container.querySelectorAll('.assistant .message-text')].map(
        (node) => node.textContent,
      ),
    ).toEqual(['First reply', 'Second reply']);
  });

  it.each(
    modelCases.filter(
      (model) =>
        ![
          'upstage/solar-mini-4-5',
          'upstage/solar-pro4',
          'inception/mercury-3',
        ].includes(model.model),
    ),
  )(
    '$provider / $label sends the selected image through its vision path',
    async (model) => {
      await selectModel(model);
      await change('#api-key', FAKE_KEY);
      const file = new File(['mock image bytes'], 'sample.png', {
        type: 'image/png',
      });
      let loaded!: () => void;
      const readComplete = new Promise<void>((resolve) => {
        loaded = resolve;
      });
      const originalRead = FileReader.prototype.readAsDataURL;
      vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(
        function (blob) {
          this.addEventListener('loadend', loaded, { once: true });
          originalRead.call(this, blob);
        },
      );
      await act(async () => {
        const upload = element<HTMLInputElement>('#image-upload');
        Object.defineProperty(upload, 'files', {
          configurable: true,
          value: [file],
        });
        upload.dispatchEvent(new Event('change', { bubbles: true }));
        await readComplete;
      });
      expect(container.querySelector('.selected-image-preview')).not.toBeNull();
      await completeReply(model.endpoint, 'Describe image');
      const request = requests[0].body;
      const message = (request.input ?? request.messages)[0];
      const image = `data:image/png;base64,${btoa('mock image bytes')}`;
      expect(message.content).toEqual(
        model.endpoint === OPENAI_RESPONSES
          ? [
              { type: 'input_text', text: 'Describe image' },
              { type: 'input_image', image_url: image },
            ]
          : [
              { type: 'text', text: 'Describe image' },
              {
                type: 'image_url',
                image_url:
                  model.provider === 'Mistral'
                    ? image
                    : { url: image, detail: 'auto' },
              },
            ],
      );
      expect(container.querySelector('.selected-image-preview')).toBeNull();
      expect(element<HTMLImageElement>('.message-image').src).toBe(image);
    },
  );

  it('surfaces in-stream errors after selecting native Chat Completions', async () => {
    await selectModel(modelCases[0]);
    await change('#api-key', FAKE_KEY);
    await change('#gpt5-endpoint', 'chat');
    pending.push({
      endpoint: OPENAI_CHAT,
      response: new Response(
        'data: {"error":{"message":"Mock chat failure"}}\n\n',
      ),
    });
    await send('Fail');
    expect(element('.error-message').textContent).toContain(
      'Mock chat failure',
    );
    await completeReply(OPENAI_CHAT);
    expect(container.querySelector('.error-message')).toBeNull();
  });
  it('tracks forced Responses routing for earlier Sol/Luna reasoning and presets', async () => {
    await change('#api-key', FAKE_KEY);
    for (const label of ['GPT-6 Sol', 'GPT-6 Luna']) {
      await chooseButton('.model-item', label);
      await change('#gpt5-endpoint', 'chat');
      await change('#reasoning-effort', 'high');
      expect(element<HTMLInputElement>('#reasoning-summary').disabled).toBe(
        false,
      );
      await completeReply(OPENAI_RESPONSES);
      await change('#gpt5-preset', 'casual');
      expect(element<HTMLInputElement>('#reasoning-summary').disabled).toBe(
        true,
      );
      await completeReply(OPENAI_CHAT);
      await change('#gpt5-preset', '');
    }
  });
});
