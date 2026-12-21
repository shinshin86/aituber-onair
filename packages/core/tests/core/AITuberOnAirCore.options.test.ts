import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AITuberOnAirCore,
  AITuberOnAirCoreOptions,
} from '../../src/core/AITuberOnAirCore';
import { ChatProcessor } from '../../src/core/ChatProcessor';
import { ChatServiceFactory } from '@aituber-onair/chat';
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const createChatService = vi.hoisted(() => vi.fn().mockReturnValue({}));

vi.mock('@aituber-onair/chat', () => {
  return {
    ChatServiceFactory: {
      createChatService,
    },
    ChatService: vi.fn(),
    Message: {},
    ChatServiceOptions: {},
    textsToScreenplay: vi.fn(),
    textToScreenplay: vi.fn(),
    screenplayToText: vi.fn(),
  };
});

vi.mock('@aituber-onair/voice', () => {
  return {
    VoiceEngineAdapter: vi.fn().mockImplementation(() => ({
      speakText: vi.fn(),
      speak: vi.fn(),
      stop: vi.fn(),
      updateOptions: vi.fn(),
      switchEngine: vi.fn(),
    })),
    VoiceService: vi.fn(),
    VoiceServiceOptions: {},
    AudioPlayOptions: {},
  };
});

const createOptions = (
  overrides: Partial<AITuberOnAirCoreOptions> = {},
): AITuberOnAirCoreOptions => ({
  apiKey: 'test-api-key',
  chatOptions: {
    systemPrompt: 'system',
  },
  ...overrides,
});

describe('AITuberOnAirCore buildChatServiceOptions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('passes base options and provider options to ChatServiceFactory', () => {
    const options = createOptions({
      chatProvider: 'openai',
      model: 'base-model',
      providerOptions: {
        responseLength: 'short',
      },
    });

    new AITuberOnAirCore(options);

    const mockCreate = vi.mocked(ChatServiceFactory.createChatService);
    expect(mockCreate).toHaveBeenCalledWith(
      'openai',
      expect.objectContaining({
        apiKey: 'test-api-key',
        model: 'base-model',
        responseLength: 'short',
        tools: [],
      }),
    );
  });

  it('selects provider-specific options for gemini', () => {
    const options = createOptions({
      chatProvider: 'gemini',
      model: 'gemini-model',
      providerOptions: {
        responseLength: 'long',
      },
    });

    new AITuberOnAirCore(options);

    const mockCreate = vi.mocked(ChatServiceFactory.createChatService);
    expect(mockCreate).toHaveBeenCalledWith(
      'gemini',
      expect.objectContaining({
        apiKey: 'test-api-key',
        model: 'gemini-model',
        responseLength: 'long',
        tools: [],
      }),
    );
  });

  it('passes provider-specific options for gemini-nano', () => {
    const options = createOptions({
      chatProvider: 'gemini-nano',
      providerOptions: {
        responseLength: 'short',
        expectedInputLanguages: ['ja'],
        expectedOutputLanguages: ['ja'],
      },
    });

    new AITuberOnAirCore(options);

    const mockCreate = vi.mocked(ChatServiceFactory.createChatService);
    expect(mockCreate).toHaveBeenCalledWith(
      'gemini-nano',
      expect.objectContaining({
        responseLength: 'short',
        expectedInputLanguages: ['ja'],
        expectedOutputLanguages: ['ja'],
      }),
    );
  });

  it('passes endpoint and reasoning options for openai-compatible provider', () => {
    const options = createOptions({
      chatProvider: 'openai-compatible',
      apiKey: '',
      model: 'local-model',
      providerOptions: {
        reasoning_effort: 'low',
        endpoint: 'http://localhost:11434/v1/chat/completions',
      },
    });

    new AITuberOnAirCore(options);

    const mockCreate = vi.mocked(ChatServiceFactory.createChatService);
    expect(mockCreate).toHaveBeenCalledWith(
      'openai-compatible',
      expect.objectContaining({
        apiKey: '',
        model: 'local-model',
        reasoning_effort: 'low',
        endpoint: 'http://localhost:11434/v1/chat/completions',
        tools: [],
      }),
    );
  });

  it('passes provider-specific options for sakana', () => {
    const options = createOptions({
      chatProvider: 'sakana',
      model: 'fugu-ultra',
      providerOptions: {
        responseLength: 'short',
        endpoint: 'https://example.invalid/v1/chat/completions',
      },
    });

    new AITuberOnAirCore(options);

    const mockCreate = vi.mocked(ChatServiceFactory.createChatService);
    expect(mockCreate).toHaveBeenCalledWith(
      'sakana',
      expect.objectContaining({
        apiKey: 'test-api-key',
        model: 'fugu-ultra',
        responseLength: 'short',
        endpoint: 'https://example.invalid/v1/chat/completions',
        tools: [],
      }),
    );
  });

  it('passes provider-specific options for plamo', () => {
    const options = createOptions({
      chatProvider: 'plamo',
      model: 'plamo-3.0-prime',
      providerOptions: {
        responseLength: 'long',
        reasoning_effort: 'medium',
        baseUrl: 'https://example.invalid/v1',
      },
    });

    new AITuberOnAirCore(options);

    const mockCreate = vi.mocked(ChatServiceFactory.createChatService);
    expect(mockCreate).toHaveBeenCalledWith(
      'plamo',
      expect.objectContaining({
        apiKey: 'test-api-key',
        model: 'plamo-3.0-prime',
        responseLength: 'long',
        reasoning_effort: 'medium',
        baseUrl: 'https://example.invalid/v1',
        tools: [],
      }),
    );
  });

  it('switches voice engine via switchEngine when voice service exists', () => {
    const core = new AITuberOnAirCore(
      createOptions({
        voiceOptions: {
          engineType: 'voicevox',
          speaker: '1',
        },
      }),
    );

    const nextOptions = {
      engineType: 'openai' as const,
      speaker: 'alloy',
      apiKey: 'test-openai-key',
    };

    core.updateVoiceService(nextOptions);

    const voiceAdapterMock = vi.mocked(VoiceEngineAdapter);
    expect(voiceAdapterMock).toHaveBeenCalledTimes(1);

    const instance = voiceAdapterMock.mock.results[0]?.value as {
      switchEngine: ReturnType<typeof vi.fn>;
      updateOptions: ReturnType<typeof vi.fn>;
    };

    expect(instance.switchEngine).toHaveBeenCalledWith(nextOptions);
    expect(instance.updateOptions).not.toHaveBeenCalled();
  });

  it('updates chat options without recreating the core instance', () => {
    const updateOptions = vi.spyOn(ChatProcessor.prototype, 'updateOptions');
    const core = new AITuberOnAirCore(createOptions());

    core.updateChatOptions({ systemPrompt: 'bond-aware system prompt' });

    expect(updateOptions).toHaveBeenCalledWith({
      systemPrompt: 'bond-aware system prompt',
    });
    updateOptions.mockRestore();
  });
});
