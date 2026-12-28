import { describe, it, expect, vi } from 'vitest';
import {
  AsyncMemoryPipeline,
  PersonalMemoryEngine,
  createCoreMemoryProvider,
} from '../src/index.js';

const userMessage = { role: 'user', content: 'Music?' } as const;
const assistantMessage = { role: 'assistant', content: 'Jazz' } as const;

describe('createCoreMemoryProvider', () => {
  it('uses the default identity, honors overrides and clears the engine', async () => {
    const engine = new PersonalMemoryEngine();
    for (const entityId of ['A', 'B'])
      await engine.upsertProfile({
        scope: 'viewer',
        entityId,
        key: 'name',
        value: entityId,
      });
    const provider = createCoreMemoryProvider({
      engine,
      defaultEntityId: 'A',
      recallOptions: { maxItems: 0 },
    });
    expect(await provider.recallForPrompt({ chatLog: [] })).toContain(
      'name: A',
    );
    const prompt = await provider.recallForPrompt({
      chatLog: [],
      entityId: 'B',
    });
    expect(prompt).toContain('name: B');
    expect(prompt).not.toContain('name: A');
    await provider.onTurnCompleted?.({ assistantMessage });
    await provider.clear?.();
    expect(engine.getActiveProfiles()).toEqual([]);
  });

  it('enqueues by default and drains earlier turns before clearing', async () => {
    const engine = new PersonalMemoryEngine();
    const generator = vi
      .fn()
      .mockResolvedValue(
        '{"profiles":[],"memories":[{"action":"add","subject":"Music","content":"Jazz"}]}',
      );
    const pipeline = new AsyncMemoryPipeline({ engine, generator });
    const enqueue = vi.spyOn(pipeline, 'enqueueTurn');
    const provider = createCoreMemoryProvider({
      engine,
      pipeline,
      defaultScope: 'viewer',
      defaultEntityId: 'A',
    });
    await provider.onTurnCompleted?.({
      userMessage,
      assistantMessage,
      chatType: 'chatForm',
    });
    expect(enqueue).toHaveBeenCalledWith({
      messages: [userMessage, assistantMessage],
      scope: 'viewer',
      entityId: 'A',
      source: 'chatForm',
    });
    await provider.clear?.();
    expect(generator).toHaveBeenCalledOnce();
    expect(engine.listMemories()).toEqual([]);
  });

  it('awaits blocking ingestion and passes only present messages', async () => {
    const engine = new PersonalMemoryEngine();
    const pipeline = new AsyncMemoryPipeline({
      engine,
      generator: async () =>
        '{"profiles":[{"action":"upsert","key":"genre","value":"Jazz"}],"memories":[]}',
    });
    const ingest = vi.spyOn(pipeline, 'ingestTurn');
    const provider = createCoreMemoryProvider({
      engine,
      pipeline,
      nonBlockingIngest: false,
      defaultEntityId: 'A',
    });
    await provider.onTurnCompleted?.({ assistantMessage, entityId: 'B' });
    expect(ingest).toHaveBeenCalledWith(
      expect.objectContaining({ entityId: 'B', messages: [assistantMessage] }),
    );
    expect(engine.getActiveProfiles()[0]).toMatchObject({
      entityId: 'B',
      value: 'Jazz',
    });
  });
});
