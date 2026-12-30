import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ENDPOINT_VOIGHT_CHAT_COMPLETIONS_API,
  MODEL_VOIGHT_QWEN_3_8_27B,
  VOIGHT_SUPPORTED_MODELS,
} from '../../src/constants';
import { getChatBackendProviderCapabilities } from '../../src/backend';
import { ChatServiceHttpClient } from '../../src/utils/chatServiceHttpClient';
import { VoightChatService } from '../../src/services/providers/voight/VoightChatService';
import { VoightChatServiceProvider } from '../../src/services/providers/voight/VoightChatServiceProvider';

const okReply = () =>
  new Response(
    JSON.stringify({
      choices: [
        {
          message: { role: 'assistant', content: 'ok' },
          finish_reason: 'stop',
        },
      ],
    }),
  );

describe('VoightChatServiceProvider', () => {
  const provider = new VoightChatServiceProvider();

  afterEach(() => vi.restoreAllMocks());

  it('returns the provider name, models and default model', () => {
    expect(provider.getProviderName()).toBe('voight');
    expect(provider.getSupportedModels()).toEqual(VOIGHT_SUPPORTED_MODELS);
    expect(provider.getDefaultModel()).toBe(MODEL_VOIGHT_QWEN_3_8_27B);
  });

  it('requires an apiKey', () => {
    expect(() => provider.createChatService({ apiKey: ' ' })).toThrow(
      'voight provider requires apiKey',
    );
  });

  it('creates a service with the default model and endpoint', () => {
    const service = provider.createChatService({ apiKey: 'test-key' });

    expect(service).toBeInstanceOf(VoightChatService);
    expect(service.getModel()).toBe(MODEL_VOIGHT_QWEN_3_8_27B);
    expect(service.getVisionModel()).toBe(MODEL_VOIGHT_QWEN_3_8_27B);
    expect((service as any).endpoint).toBe(
      ENDPOINT_VOIGHT_CHAT_COMPLETIONS_API,
    );
  });

  it('accepts other catalog models and reports their vision as unknown', () => {
    const service = provider.createChatService({
      apiKey: 'test-key',
      model: 'openai/gpt-oss-20b',
    });

    expect(service.getModel()).toBe('openai/gpt-oss-20b');
    expect(provider.getVisionSupportLevelForModel('openai/gpt-oss-20b')).toBe(
      'unknown',
    );
    expect(
      provider.getVisionSupportLevelForModel(MODEL_VOIGHT_QWEN_3_8_27B),
    ).toBe('supported');
  });

  it.each([
    [{ baseUrl: 'https://proxy.example.test/v1/' }],
    [{ baseUrl: 'https://proxy.example.test/v1/chat/completions' }],
    [{ endpoint: 'https://proxy.example.test/v1/chat/completions' }],
  ])('resolves %o to a chat completions URL', (options) => {
    const service = provider.createChatService({
      apiKey: 'test-key',
      ...options,
    });

    expect((service as any).endpoint).toBe(
      'https://proxy.example.test/v1/chat/completions',
    );
  });

  it('sends max_tokens and reasoning_effort only when they are set', async () => {
    const post = vi
      .spyOn(ChatServiceHttpClient, 'post')
      .mockImplementation(async () => okReply());
    const messages = [{ role: 'user' as const, content: 'Hi' }];

    await provider
      .createChatService({ apiKey: 'test-key' })
      .chatOnce(messages, false, () => {});
    await provider
      .createChatService({
        apiKey: 'test-key',
        responseLength: 'short',
        reasoning_effort: 'none',
      })
      .chatOnce(messages, false, () => {});

    const [plain, configured] = post.mock.calls.map(([, body]) => body as any);
    expect(plain).not.toHaveProperty('max_tokens');
    expect(plain).not.toHaveProperty('reasoning_effort');
    expect(configured.max_tokens).toBeGreaterThan(0);
    expect(configured).not.toHaveProperty('max_completion_tokens');
    expect(configured.reasoning_effort).toBe('none');
  });

  it('is known to the backend helpers', () => {
    expect(getChatBackendProviderCapabilities('voight')).toEqual({
      text: true,
      streaming: true,
      tools: true,
    });
  });
});
