import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  AITuberOnAirCore,
  AITuberOnAirCoreOptions,
} from '../../src/core/AITuberOnAirCore';
import type {
  CoreMemoryProvider,
  MemoryStorage,
  MemoryRecord,
} from '../../src/types';

// Create a mock chat service using vi.hoisted
const mockChatService = vi.hoisted(() => ({
  processChat: vi.fn().mockResolvedValue({
    role: 'assistant',
    content: 'テスト応答',
  }),
  processVisionChat: vi.fn().mockResolvedValue({
    role: 'assistant',
    content: '画像に対する応答',
  }),
  chatOnce: vi.fn().mockResolvedValue({
    blocks: [{ type: 'text', text: 'テスト応答' }],
    stop_reason: 'end',
  }),
  visionChatOnce: vi.fn(),
  getModel: vi.fn(),
  getVisionModel: vi.fn(),
}));

// Mock ChatServiceFactory from chat package
vi.mock('@aituber-onair/chat', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@aituber-onair/chat')>();
  return {
    ...actual,
    ChatServiceFactory: {
      createChatService: vi.fn().mockReturnValue(mockChatService),
      getAvailableProviders: vi.fn().mockReturnValue(['openai']),
      getSupportedModels: vi.fn().mockReturnValue(['gpt-4o-mini']),
    },
  };
});

// Skip voice from voice package
vi.mock('@aituber-onair/voice', () => {
  return {
    VoiceEngineAdapter: vi.fn().mockImplementation(() => ({
      speakText: vi.fn(),
      speak: vi.fn(),
      stop: vi.fn(),
      updateOptions: vi.fn(),
    })),
    // Mock other potential exports from voice package
    VoiceService: vi.fn(),
    VoiceServiceOptions: {},
    AudioPlayOptions: {},
  };
});

/**
 * Mock version of MemoryStorage
 */
class MockMemoryStorage implements MemoryStorage {
  private records: MemoryRecord[] = [];
  load = vi.fn().mockImplementation(async () => [...this.records]);
  save = vi.fn().mockImplementation(async (records: MemoryRecord[]) => {
    this.records = [...records];
  });
  clear = vi.fn().mockImplementation(async () => {
    this.records = [];
  });
}

describe('AITuberOnAirCore Memory Integration', () => {
  let mockMemoryStorage: MockMemoryStorage;
  let core: AITuberOnAirCore;

  const createCoreWithMemory = (
    enableMemory: boolean,
    memoryProvider?: CoreMemoryProvider,
  ) => {
    const options: AITuberOnAirCoreOptions = {
      apiKey: 'test-api-key',
      chatOptions: {
        systemPrompt: 'あなたはAIチューバーです',
        memoryNote: memoryProvider ? 'Use context.' : undefined,
        visionSystemPrompt: 'こちらは配信画面です',
        visionPrompt: '配信画面について説明してください',
      },
      voiceOptions: {
        engineType: 'voicevox',
        speaker: '1',
      },
      memoryProvider,
      // memory options and storage settings
      memoryOptions: enableMemory
        ? {
            enableSummarization: true,
            shortTermDuration: 60 * 1000, // 1 minute
            midTermDuration: 4 * 60 * 1000, // 4 minutes
            longTermDuration: 9 * 60 * 1000, // 9 minutes
            maxMessagesBeforeSummarization: 20,
            maxSummaryLength: 256,
          }
        : undefined,
      memoryStorage: enableMemory ? mockMemoryStorage : undefined,
    };

    return new AITuberOnAirCore(options);
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockMemoryStorage = new MockMemoryStorage();
    core = createCoreWithMemory(true);
  });

  it('memory feature is enabled', () => {
    expect(core.isMemoryEnabled()).toBe(true);
  });

  it('memory feature can be disabled', () => {
    const coreWithoutMemory = createCoreWithMemory(false);
    expect(coreWithoutMemory.isMemoryEnabled()).toBe(false);
  });

  it('memory feature is used when processing chat', async () => {
    await core.processChat('こんにちは');

    // processChat should call MemoryManager's createMemoryIfNeeded
    // but, because the test execution time is short, the actual memory is not created

    // memory is enabled
    expect(core.isMemoryEnabled()).toBe(true);
  });

  it('clear chat history also clears memory', async () => {
    // process chat
    await core.processChat('こんにちは');

    // clear chat history
    core.clearChatHistory();

    // memory storage clear is called
    expect(mockMemoryStorage.clear).toHaveBeenCalled();
  });

  it('initial state is loaded from storage', async () => {
    // set test data to mock storage
    const testMemories: MemoryRecord[] = [
      { type: 'short', summary: 'テスト短期メモリ', timestamp: Date.now() },
    ];
    mockMemoryStorage.load = vi.fn().mockResolvedValue(testMemories);

    // create new core instance
    // (load process is executed when initializing)
    const newCore = createCoreWithMemory(true);

    // load is called
    expect(mockMemoryStorage.load).toHaveBeenCalled();

    // memory is enabled
    expect(newCore.isMemoryEnabled()).toBe(true);
  });

  it('can set chat history from external source', () => {
    const messages = [
      { role: 'user' as const, content: 'A', timestamp: 1 },
      { role: 'assistant' as const, content: 'B', timestamp: 2 },
    ];
    core.setChatHistory(messages);
    expect(core.getChatHistory()).toEqual(messages);
  });

  it('injects external memory and reports the original turn after the assistant response', async () => {
    const events: string[] = [];
    const recallForPrompt = vi.fn().mockReturnValue('Prefers jazz.');
    const onTurnCompleted = vi.fn(() => {
      events.push('turn');
    });
    const clear = vi.fn();
    const instance = createCoreWithMemory(false, {
      recallForPrompt,
      onTurnCompleted,
      clear,
    });
    instance.on('assistantResponse', () => events.push('assistant'));

    expect(instance.isMemoryEnabled()).toBe(true);
    await expect(instance.processChat('Music?')).resolves.toBe(true);

    expect(recallForPrompt).toHaveBeenCalledWith({
      query: 'Music?',
      chatType: 'chatForm',
      chatLog: [expect.objectContaining({ role: 'user', content: 'Music?' })],
    });
    expect(mockChatService.chatOnce.mock.calls[0][0][1]).toEqual({
      role: 'system',
      content: 'Prefers jazz.\n\nUse context.',
    });
    expect(onTurnCompleted).toHaveBeenCalledWith({
      chatType: 'chatForm',
      userMessage: expect.objectContaining({ role: 'user', content: 'Music?' }),
      assistantMessage: expect.objectContaining({
        role: 'assistant',
        content: 'テスト応答',
      }),
    });
    expect(events).toEqual(['assistant', 'turn']);
    instance.clearChatHistory();
    expect(clear).toHaveBeenCalledOnce();
    expect(instance.getChatHistory()).toEqual([]);
  });

  it('uses legacy memory and an external provider together without duplicating the note', async () => {
    mockMemoryStorage.load.mockResolvedValueOnce([
      { type: 'short', summary: 'Earlier', timestamp: Date.now() },
    ]);
    const clear = vi.fn();
    const instance = createCoreWithMemory(true, {
      recallForPrompt: async () => 'Recent',
      clear,
    });
    // The built-in manager starts loading in its constructor without a ready hook.
    await new Promise<void>((resolve) => setImmediate(resolve));
    await instance.processChat('Question');
    const messages = mockChatService.chatOnce.mock.calls[0][0];
    expect(messages[1].content).toContain('Earlier');
    expect(messages[2]).toEqual({ role: 'system', content: 'Recent' });
    expect(JSON.stringify(messages).split('Use context.')).toHaveLength(2);
    instance.clearChatHistory();
    expect(clear).toHaveBeenCalledOnce();
    expect(mockMemoryStorage.clear).toHaveBeenCalledOnce();
  });

  it.each([true, false])(
    'isolates provider failures (synchronous: %s)',
    async (synchronous) => {
      const failure = new Error('Memory unavailable');
      const fail = () => {
        if (synchronous) throw failure;
        return Promise.reject(failure);
      };
      const instance = createCoreWithMemory(false, {
        recallForPrompt: fail,
        onTurnCompleted: fail,
        clear: fail,
      });
      const errors = vi.fn();
      instance.on('error', errors);
      await expect(instance.processChat('Hello')).resolves.toBe(true);
      expect(instance.getChatHistory()).toHaveLength(2);
      expect(errors).toHaveBeenCalledTimes(2);
      instance.clearChatHistory();
      await Promise.resolve();
      expect(errors).toHaveBeenCalledTimes(3);
      expect(errors).toHaveBeenCalledWith(failure);
    },
  );

  it('uses only the text prompt for a vision turn and ignores blank recall', async () => {
    const recallForPrompt = vi.fn().mockResolvedValue('  ');
    const onTurnCompleted = vi.fn();
    const instance = createCoreWithMemory(false, {
      recallForPrompt,
      onTurnCompleted,
    });
    mockChatService.visionChatOnce.mockResolvedValueOnce({
      blocks: [{ type: 'text', text: 'A tree' }],
      stop_reason: 'end',
    });
    await instance.processVisionChat(
      'data:image/png;base64,example',
      'What is shown?',
    );
    expect(recallForPrompt).toHaveBeenCalledWith({
      query: 'What is shown?',
      chatLog: [],
      chatType: 'vision',
    });
    expect(mockChatService.visionChatOnce.mock.calls[0][0]).toHaveLength(3);
    expect(onTurnCompleted).toHaveBeenCalledWith({
      chatType: 'vision',
      userMessage: { role: 'user', content: 'What is shown?' },
      assistantMessage: expect.objectContaining({ content: 'A tree' }),
    });
  });

  it('accepts an external provider with an Agent SDK chat provider', () => {
    const instance = new AITuberOnAirCore({
      chatProvider: 'codex-sdk',
      chatOptions: { systemPrompt: 'Test' },
      memoryProvider: { recallForPrompt: () => '' },
    });
    expect(instance.isMemoryEnabled()).toBe(true);
  });
});
