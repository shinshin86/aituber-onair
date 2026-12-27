import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  MemoryManager,
  MemoryEvent,
  type MemoryOptions,
  type MemoryMessage,
  type MemoryRecord,
  type MemoryStorage,
} from '../src/index.js';

/**
 * Mock implementation of MemoryStorage
 */
class MockMemoryStorage implements MemoryStorage {
  private records: MemoryRecord[] = [];
  load = vi.fn().mockImplementation(async () => this.records);
  save = vi.fn().mockImplementation(async (records: MemoryRecord[]) => {
    this.records = records;
  });
  clear = vi.fn().mockImplementation(async () => {
    this.records = [];
  });
}

/**
 * Mock implementation of Summarizer
 */
const createMockSummarizer = () => ({
  summarize: vi.fn().mockImplementation(async (messages: MemoryMessage[]) => {
    return `${messages.length} messages summarized`;
  }),
});

describe('MemoryManager', () => {
  // test settings
  const defaultOptions: MemoryOptions = {
    enableSummarization: true,
    shortTermDuration: 60 * 1000, // 1 minute
    midTermDuration: 4 * 60 * 1000, // 4 minutes
    longTermDuration: 9 * 60 * 1000, // 9 minutes
    maxMessagesBeforeSummarization: 20,
    maxSummaryLength: 256,
  };

  // test chat log
  const chatLog: MemoryMessage[] = [
    { role: 'user', content: 'Hello', timestamp: Date.now() - 5000 },
    {
      role: 'assistant',
      content: 'Hi!',
      timestamp: Date.now() - 3000,
    },
  ];

  // mock setup
  let mockSummarizer: ReturnType<typeof createMockSummarizer>;
  let mockStorage: MockMemoryStorage;
  let memoryManager: MemoryManager;

  beforeEach(() => {
    mockSummarizer = createMockSummarizer();
    mockStorage = new MockMemoryStorage();
    memoryManager = new MemoryManager(
      defaultOptions,
      mockSummarizer,
      mockStorage,
    );

    // mock Date
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('can be instantiated', () => {
    expect(memoryManager).toBeDefined();
  });

  it('can create short memory', async () => {
    const chatStartTime = Date.now() - 2 * 60 * 1000; // 2 minutes ago
    await memoryManager.createMemoryIfNeeded(chatLog, chatStartTime);

    // verify - summarize is called
    expect(mockSummarizer.summarize).toHaveBeenCalledWith(
      chatLog,
      defaultOptions.maxSummaryLength,
    );

    // verify - save is called
    expect(mockStorage.save).toHaveBeenCalled();

    // verify - short memory is created
    const memories = memoryManager.getAllMemories();
    expect(memories.length).toBe(1);
    expect(memories[0].type).toBe('short');
  });

  it('can create mid memory', async () => {
    const chatStartTime = Date.now() - 5 * 60 * 1000; // 5 minutes ago
    await memoryManager.createMemoryIfNeeded(chatLog, chatStartTime);

    // verify - short and mid memories are created
    const memories = memoryManager.getAllMemories();
    expect(memories.length).toBe(2);

    const types = memories.map((m) => m.type);
    expect(types).toContain('short');
    expect(types).toContain('mid');
  });

  it('can create long memory', async () => {
    const chatStartTime = Date.now() - 10 * 60 * 1000; // 10 minutes ago
    await memoryManager.createMemoryIfNeeded(chatLog, chatStartTime);

    // verify - all memories are created
    const memories = memoryManager.getAllMemories();
    expect(memories.length).toBe(3);

    const types = memories.map((m) => m.type);
    expect(types).toContain('short');
    expect(types).toContain('mid');
    expect(types).toContain('long');
  });

  it('can convert memory to prompt text', async () => {
    // create memory
    const shortMemory: MemoryRecord = {
      type: 'short',
      summary: 'Short summary',
      timestamp: Date.now(),
    };
    const midMemory: MemoryRecord = {
      type: 'mid',
      summary: 'Mid summary',
      timestamp: Date.now(),
    };

    // import memory manually
    memoryManager.importMemoryRecords([shortMemory, midMemory]);

    // get prompt text
    const promptText = memoryManager.getMemoryForPrompt();

    // verify - expected string is included
    expect(promptText).toContain('[Short-term memory: 1min]');
    expect(promptText).toContain('Short summary');
    expect(promptText).toContain('[Mid-term memory: 4min]');
    expect(promptText).toContain('Mid summary');
  });

  it('can clean up old memory', async () => {
    // create memory 2 hours ago
    const oldMemory: MemoryRecord = {
      type: 'short',
      summary: 'Old summary',
      timestamp: Date.now() - 2 * 60 * 60 * 1000,
    };

    // create memory 30 minutes ago
    const newMemory: MemoryRecord = {
      type: 'mid',
      summary: 'New summary',
      timestamp: Date.now() - 30 * 60 * 1000,
    };

    // import memory
    memoryManager.importMemoryRecords([oldMemory, newMemory]);

    // execute cleanup
    await memoryManager.cleanupOldMemories();

    // verify - only old memory is deleted
    const memories = memoryManager.getAllMemories();
    expect(memories.length).toBe(1);
    expect(memories[0].type).toBe('mid');
    expect(memories[0].summary).toBe('New summary');
  });

  it('can clear all memories', async () => {
    // create memory
    const memory: MemoryRecord = {
      type: 'short',
      summary: 'Test summary',
      timestamp: Date.now(),
    };

    // import memory
    memoryManager.importMemoryRecords([memory]);

    // clear memory
    await memoryManager.clearAllMemories();

    // verify - memory is empty
    const memories = memoryManager.getAllMemories();
    expect(memories.length).toBe(0);

    // verify - clear is called
    expect(mockStorage.clear).toHaveBeenCalled();
  });

  it('can load memory from storage', async () => {
    // save memory to storage
    const memory: MemoryRecord = {
      type: 'short',
      summary: 'Stored summary',
      timestamp: Date.now(),
    };

    // prepare mock storage
    mockStorage.load = vi.fn().mockResolvedValue([memory]);

    // create new instance with mock storage
    const newMemoryManager = new MemoryManager(
      defaultOptions,
      mockSummarizer,
      mockStorage,
    );

    // verify load is called with spy
    expect(mockStorage.load).toHaveBeenCalled();

    const loaded = new Promise((resolve) =>
      newMemoryManager.once(MemoryEvent.MEMORY_LOADED, resolve),
    );
    await expect(loaded).resolves.toEqual([memory]);

    const memories = newMemoryManager.getAllMemories();
    expect(memories.length).toBe(1);
    expect(memories[0].summary).toBe('Stored summary');
  });

  it('emits the baseline event names and payloads', async () => {
    expect(Object.values(MemoryEvent)).toEqual([
      'memoryCreated',
      'memoryRemoved',
      'memoryLoaded',
      'memorySaved',
      'memoriesImported',
      'storageCleared',
      'error',
    ]);
    const created = vi.fn();
    const saved = vi.fn();
    const removed = vi.fn();
    const imported = vi.fn();
    const cleared = vi.fn();
    memoryManager.on(MemoryEvent.MEMORY_CREATED, created);
    memoryManager.on(MemoryEvent.MEMORY_SAVED, saved);
    memoryManager.on(MemoryEvent.MEMORY_REMOVED, removed);
    memoryManager.on(MemoryEvent.MEMORIES_IMPORTED, imported);
    memoryManager.on(MemoryEvent.STORAGE_CLEARED, cleared);

    await memoryManager.createMemoryIfNeeded(chatLog, Date.now() - 60_000);
    const record = {
      type: 'short',
      summary: '2 messages summarized',
      timestamp: Date.now(),
    };
    expect(created).toHaveBeenCalledWith(record);
    expect(saved).toHaveBeenCalledWith([record]);

    const replacement: MemoryRecord = {
      type: 'short',
      summary: 'Updated',
      timestamp: Date.now(),
    };
    memoryManager.importMemoryRecords([replacement]);
    expect(imported).toHaveBeenCalledWith([replacement]);
    expect(memoryManager.getAllMemories()).toEqual([replacement]);
    await memoryManager.clearAllMemories();
    expect(removed).toHaveBeenCalledWith([replacement]);
    expect(cleared).toHaveBeenCalledOnce();
  });

  it('forwards storage errors to listeners', async () => {
    const failure = new Error('Storage unavailable');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();
    memoryManager.on(MemoryEvent.ERROR, onError);
    mockStorage.save.mockRejectedValueOnce(failure);

    await memoryManager.createMemoryIfNeeded(chatLog, Date.now() - 60_000);

    expect(onError).toHaveBeenCalledWith(failure);
  });
});
