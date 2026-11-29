import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ChatServiceFactory,
  DEFAULT_SUMMARY_PROMPT_TEMPLATE,
  type ChatProviderName,
  type ChatService,
  type ToolChatCompletion,
} from '@aituber-onair/chat';
import {
  AITuberOnAirCore,
  type AITuberOnAirCoreOptions,
} from '../../src/core/AITuberOnAirCore';

vi.mock('@aituber-onair/chat', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@aituber-onair/chat')>();
  return {
    ...actual,
    ChatServiceFactory: {
      createChatService: vi.fn(),
    },
  };
});

const API_PROVIDERS: ChatProviderName[] = [
  'openai',
  'openai-compatible',
  'openrouter',
  'gemini',
  'claude',
  'zai',
  'xai',
  'kimi',
  'deepseek',
  'mistral',
  'sakana',
  'sarashina',
  'plamo',
  'gemini-nano',
];
const ENDPOINT = 'https://example.invalid/v1/chat/completions';
const MAX_SUMMARY_LENGTH = 128;
const summaryCompletion: ToolChatCompletion = {
  blocks: [{ type: 'text', text: 'Conversation summary' }],
  stop_reason: 'end',
};
const replyCompletion: ToolChatCompletion = {
  blocks: [{ type: 'text', text: 'reply' }],
  stop_reason: 'end',
};

function createChatServiceMock() {
  return {
    provider: 'mock',
    processChat: vi.fn(),
    processVisionChat: vi.fn(),
    chatOnce: vi.fn().mockResolvedValue(replyCompletion),
    visionChatOnce: vi.fn().mockResolvedValue(replyCompletion),
    getModel: vi.fn(),
    getVisionModel: vi.fn(),
    dispose: vi.fn(),
  } satisfies ChatService;
}

function createCore(
  provider: ChatProviderName,
  options: Partial<AITuberOnAirCoreOptions> = {},
) {
  const storage = {
    load: vi.fn().mockResolvedValue([]),
    save: vi.fn().mockResolvedValue(undefined),
    clear: vi.fn().mockResolvedValue(undefined),
  };
  const core = new AITuberOnAirCore({
    chatProvider: provider,
    apiKey: 'dummy-key',
    model: 'dummy-model',
    providerOptions:
      provider === 'openai' || provider === 'openai-compatible'
        ? { endpoint: ENDPOINT }
        : undefined,
    chatOptions: { systemPrompt: 'system' },
    memoryOptions: {
      enableSummarization: true,
      shortTermDuration: 60_000,
      midTermDuration: 240_000,
      longTermDuration: 540_000,
      maxMessagesBeforeSummarization: 20,
      maxSummaryLength: MAX_SUMMARY_LENGTH,
    },
    memoryStorage: storage,
    ...options,
  });
  return { core, storage };
}

async function startChatAndAdvanceTime(core: AITuberOnAirCore) {
  await core.processChat('hello');
  vi.setSystemTime(Date.now() + 120_000);
}

describe('AITuberOnAirCore summarizer routing', () => {
  const factory = vi.mocked(ChatServiceFactory.createChatService);
  let service: ReturnType<typeof createChatServiceMock>;
  let fetchMock: ReturnType<typeof vi.fn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ['Date'] });
    fetchMock = vi.fn().mockRejectedValue(new Error('Unexpected HTTP request'));
    vi.stubGlobal('fetch', fetchMock);
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    service = createChatServiceMock();
    factory.mockReturnValue(service);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    errorSpy.mockRestore();
  });

  it.each(API_PROVIDERS)(
    'summarizes with the selected %s chat service',
    async (provider) => {
      // Arrange
      const { core, storage } = createCore(provider);
      await startChatAndAdvanceTime(core);
      service.chatOnce.mockResolvedValueOnce(summaryCompletion);

      // Act
      await core.processChat('how are you?');

      // Assert
      expect(core.isMemoryEnabled()).toBe(true);
      expect(fetchMock).not.toHaveBeenCalled();
      expect(factory).toHaveBeenCalledOnce();
      expect(factory).toHaveBeenCalledWith(
        provider,
        expect.objectContaining({
          model: 'dummy-model',
          ...(provider === 'gemini-nano' ? {} : { apiKey: 'dummy-key' }),
          ...(provider === 'openai' || provider === 'openai-compatible'
            ? { endpoint: ENDPOINT }
            : {}),
        }),
      );
      expect(service.chatOnce).toHaveBeenCalledTimes(3);
      expect(service.chatOnce).toHaveBeenNthCalledWith(
        2,
        [
          {
            role: 'system',
            content: DEFAULT_SUMMARY_PROMPT_TEMPLATE.replace(
              '{maxLength}',
              String(MAX_SUMMARY_LENGTH),
            ),
          },
          {
            role: 'user',
            content: [
              'user: hello',
              'assistant: reply',
              'user: how are you?',
            ].join('\n'),
          },
        ],
        false,
        expect.any(Function),
        MAX_SUMMARY_LENGTH,
      );
      expect(storage.save).toHaveBeenCalledOnce();
      expect(storage.save).toHaveBeenCalledWith([
        {
          type: 'short',
          summary: 'Conversation summary',
          timestamp: Date.now(),
        },
      ]);
    },
  );

  it('stores the fallback without running a tool returned by a summary', async () => {
    // Arrange
    const handler = vi.fn().mockResolvedValue('tool result');
    const { core, storage } = createCore('openai', {
      tools: [
        {
          definition: { name: 'lookup', parameters: { type: 'object' } },
          handler,
        },
      ],
    });
    await startChatAndAdvanceTime(core);
    service.chatOnce.mockResolvedValueOnce({
      blocks: [{ type: 'tool_use', id: 'call-1', name: 'lookup', input: {} }],
      stop_reason: 'tool_use',
    } satisfies ToolChatCompletion);

    // Act
    await core.processChat('how are you?');

    // Assert
    expect(handler).not.toHaveBeenCalled();
    expect(service.chatOnce).toHaveBeenCalledTimes(3);
    expect(storage.save).toHaveBeenCalledOnce();
    expect(storage.save).toHaveBeenCalledWith([
      {
        type: 'short',
        summary: '3 messages. Latest topic: how are you?...',
        timestamp: Date.now(),
      },
    ]);
  });

  it('applies a pending service replacement after a vision turn finishes its summary', async () => {
    // Arrange
    const { core } = createCore('openai');
    const nextService = createChatServiceMock();
    factory.mockReturnValueOnce(nextService);
    await startChatAndAdvanceTime(core);
    let finishSummary!: (completion: ToolChatCompletion) => void;
    service.chatOnce.mockReturnValueOnce(
      new Promise<ToolChatCompletion>((resolve) => {
        finishSummary = resolve;
      }),
    );

    // Act
    const visionTurn = core.processVisionChat('data:image/png;base64,AA==');
    const summaryStarted = service.chatOnce.mock.calls.length === 2;
    core.updateChatOptions({ responseLength: 'long' });
    const disposedDuringSummary = service.dispose.mock.calls.length > 0;
    finishSummary(summaryCompletion);
    await visionTurn;
    await core.processChat('next turn');

    // Assert
    expect(summaryStarted).toBe(true);
    expect(disposedDuringSummary).toBe(false);
    expect(service.visionChatOnce).toHaveBeenCalledOnce();
    expect(service.dispose).toHaveBeenCalledOnce();
    expect(nextService.chatOnce).toHaveBeenCalledTimes(2);
    expect(nextService.chatOnce).toHaveBeenNthCalledWith(
      1,
      expect.any(Array),
      false,
      expect.any(Function),
      MAX_SUMMARY_LENGTH,
    );
  });
});
