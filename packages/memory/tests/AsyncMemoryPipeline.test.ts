import { describe, it, expect, vi } from 'vitest';
import {
  AsyncMemoryPipeline,
  PersonalMemoryEngine,
  PipelineEvent,
  type ConversationTurn,
  type MemoryInput,
  type MemoryTextGenerator,
} from '../src/index.js';

const turn: ConversationTurn = {
  scope: 'viewer',
  entityId: 'A',
  messages: [{ role: 'user', content: 'I like jazz.' }],
};
const memory: MemoryInput = {
  scope: 'viewer',
  entityId: 'A',
  kind: 'episodic',
  subject: 'Music',
  content: 'Jazz',
};
const add = { action: 'add', subject: 'Music', content: 'Jazz' };
const fact = { action: 'upsert', key: 'genre', value: 'Jazz' };
const empty = JSON.stringify({ profiles: [], memories: [] });

function setup() {
  let id = 0;
  const engine = new PersonalMemoryEngine({
    idGenerator: () => String(++id),
    now: () => 100,
  });
  const generator = vi
    .fn<Parameters<MemoryTextGenerator>, ReturnType<MemoryTextGenerator>>()
    .mockResolvedValue(empty);
  const pipeline = new AsyncMemoryPipeline({
    engine,
    generator,
    maxExtractionTokens: 321,
    customExtractionPrompt: 'Extract preferences.',
  });
  return { engine, generator, pipeline };
}

describe('AsyncMemoryPipeline', () => {
  it('copies turn fields immediately, serializes jobs and flushes background work', async () => {
    const { pipeline, generator } = setup();
    const started = vi.fn();
    const completed = vi.fn();
    pipeline.on(PipelineEvent.INGEST_STARTED, started);
    pipeline.on(PipelineEvent.INGEST_COMPLETED, completed);
    let release!: (output: string) => void;
    const waiting = new Promise<string>((resolve) => {
      release = resolve;
    });
    let notify!: () => void;
    const entered = new Promise<void>((resolve) => {
      notify = resolve;
    });
    generator.mockImplementationOnce(() => {
      notify();
      return waiting;
    });
    const copy = structuredClone(turn);
    expect(pipeline.enqueueTurn(copy)).toBeUndefined();
    copy.messages[0].content = 'Changed';
    copy.entityId = 'B';
    const second = pipeline.ingestTurn(turn);
    expect(generator).not.toHaveBeenCalled();
    expect(pipeline.pendingCount).toBe(2);
    await entered;
    expect(generator).toHaveBeenCalledOnce();
    expect(generator.mock.calls[0][0]).toMatchObject({
      systemPrompt: expect.stringContaining('Extract preferences.'),
      maxTokens: 321,
      userPrompt: expect.stringContaining('I like jazz.'),
    });
    release(empty);
    await pipeline.flush();
    await expect(second).resolves.toMatchObject({ memoriesAdded: [] });
    expect(started).toHaveBeenCalledTimes(2);
    expect(completed).toHaveBeenCalledTimes(2);
    expect(pipeline.pendingCount).toBe(0);
  });

  it('accepts fenced JSON and deduplicates active items by normalized scope, subject and content', async () => {
    const { engine, pipeline, generator } = setup();
    await engine.remember({ ...memory, entityId: 'B' });
    await engine.remember({ ...memory, scope: 'user' });
    generator.mockResolvedValue(
      [
        '```json',
        JSON.stringify({
          profiles: [fact],
          memories: [
            add,
            { ...add, subject: '  MUSIC ', content: ' Ｊａｚｚ' },
          ],
        }),
        '```',
      ].join('\n'),
    );
    const result = await pipeline.ingestTurn({ ...turn, source: 'chat' });
    expect(result.profilesUpserted[0]).toMatchObject({
      entityId: 'A',
      source: 'chat',
      key: 'genre',
    });
    expect(result.memoriesAdded).toHaveLength(1);
    expect((await pipeline.ingestTurn(turn)).memoriesAdded).toEqual([]);
    expect(engine.listMemories()).toHaveLength(3);
    expect(engine.listMemories().every((item) => item.accessCount === 0)).toBe(
      true,
    );
    expect(generator.mock.calls[1][0].userPrompt).toContain(
      result.memoriesAdded[0].id,
    );
  });

  it('skips invalid targets and fields without losing valid sibling operations', async () => {
    const { engine, pipeline, generator } = setup();
    const first = await engine.remember(memory);
    const second = await engine.remember({ ...memory, content: 'Old' });
    generator.mockResolvedValue(
      JSON.stringify({
        profiles: [{ ...fact, value: 3 }],
        memories: [
          { action: 'forget', targetId: 'unknown' },
          { ...add, action: 'supersede', targetId: 'unknown' },
          { ...add, action: 'supersede', targetId: first.id, content: 'Blues' },
          { action: 'forget', targetId: second.id },
          { ...add, tags: [123] },
          { ...add, importance: 3 },
          { ...add, subject: ' ' },
          { ...add, content: 'Rock' },
        ],
      }),
    );
    const result = await pipeline.ingestTurn(turn);
    expect(result.memoriesForgotten).toEqual([second.id]);
    expect(result.memoriesSuperseded[0].content).toBe('Blues');
    expect(result.profilesUpserted).toEqual([]);
    expect(engine.listMemories().map((item) => item.content)).toEqual([
      'Blues',
      'Rock',
    ]);
    expect(engine.exportSnapshot().items[0].supersededBy).toBe(
      result.memoriesSuperseded[0].id,
    );
  });

  it('never includes or changes a different viewer or a shared target', async () => {
    const { engine, pipeline, generator } = setup();
    const foreign = await engine.remember({
      ...memory,
      entityId: 'B',
      content: 'Private jazz',
    });
    const shared = await engine.remember({
      ...memory,
      scope: 'self',
      entityId: undefined,
    });
    await engine.upsertProfile({
      scope: 'viewer',
      entityId: 'B',
      key: 'secret',
      value: 'private',
    });
    generator.mockResolvedValue(
      JSON.stringify({
        profiles: [{ ...fact, entityId: 'B' }],
        memories: [
          { ...add, entityId: 'B' },
          ...[foreign, shared].flatMap((item) => [
            { action: 'forget', targetId: item.id },
            {
              ...add,
              action: 'supersede',
              targetId: item.id,
              content: 'Changed',
            },
          ]),
        ],
      }),
    );
    await pipeline.ingestTurn(turn);
    expect(generator.mock.calls[0][0].userPrompt).not.toMatch(
      /Private jazz|secret/,
    );
    expect(engine.listMemories()).toEqual([foreign, shared]);
    expect(engine.getActiveProfiles()).toHaveLength(1);
  });

  it('reports malformed output and keeps processing after rejected foreground and background jobs', async () => {
    const { pipeline, generator } = setup();
    const error = vi.fn();
    pipeline.on(PipelineEvent.INGEST_ERROR, error);
    generator
      .mockResolvedValueOnce('{')
      .mockResolvedValueOnce('{"profiles":{}}');
    pipeline.enqueueTurn(turn);
    await expect(pipeline.ingestTurn(turn)).rejects.toThrow(/arrays/);
    await expect(pipeline.ingestTurn(turn)).resolves.toMatchObject({
      memoriesAdded: [],
    });
    await pipeline.flush();
    expect(error).toHaveBeenCalledTimes(2);
    expect(error.mock.calls[0][0]).toBeInstanceOf(SyntaxError);
    expect(pipeline.pendingCount).toBe(0);
  });

  it('skips whitespace-only turns and reflections with too little evidence', async () => {
    const { engine, pipeline, generator } = setup();
    await engine.remember(memory);
    await expect(
      pipeline.ingestTurn({ messages: [{ role: 'user', content: '  ' }] }),
    ).resolves.toMatchObject({ skipped: true, memoriesAdded: [] });
    await expect(pipeline.reflect({ entityId: 'A' })).resolves.toEqual({
      skipped: true,
      analyzedCount: 1,
      reflections: [],
      profileUpdates: [],
    });
    expect(generator).not.toHaveBeenCalled();
  });

  it('reflects only on eligible sources and deduplicates new insights', async () => {
    const { engine, pipeline, generator } = setup();
    const completed = vi.fn();
    pipeline.on(PipelineEvent.REFLECTION_COMPLETED, completed);
    await engine.remember(memory);
    await engine.remember({
      ...memory,
      kind: 'semantic',
      subject: 'Live music',
    });
    await engine.remember({
      ...memory,
      kind: 'reflection',
      content: 'Existing insight',
    });
    await engine.remember({ ...memory, entityId: 'B', content: 'Private' });
    generator.mockResolvedValue(
      JSON.stringify({
        profiles: [fact],
        reflections: [{ subject: 'Interests', content: 'Enjoys concerts' }],
      }),
    );
    const options = {
      entityId: 'A',
      minSourceItems: 2,
      customPrompt: 'Patterns',
      maxTokens: 90,
    };
    const result = await pipeline.reflect(options);
    expect(result.analyzedCount).toBe(2);
    expect(result.reflections[0]).toMatchObject({
      kind: 'reflection',
      entityId: 'A',
    });
    expect(result.profileUpdates[0].key).toBe('genre');
    expect(generator.mock.calls[0][0].userPrompt).not.toMatch(
      /Private|Existing insight/,
    );
    expect(generator.mock.calls[0][0]).toMatchObject({
      maxTokens: 90,
      systemPrompt: expect.stringContaining('Patterns'),
    });
    expect((await pipeline.reflect(options)).reflections).toEqual([]);
    expect(
      (await pipeline.reflect({ ...options, since: 101 })).analyzedCount,
    ).toBe(0);
    expect(
      (await pipeline.reflect({ ...options, maxSourceItems: 1 })).skipped,
    ).toBe(true);
    expect(completed).toHaveBeenCalledTimes(4);
  });

  it('reports reflection errors and never applies destructive reflection instructions', async () => {
    const { engine, pipeline, generator } = setup();
    const source = await engine.remember(memory);
    const error = vi.fn();
    pipeline.on(PipelineEvent.REFLECTION_ERROR, error);
    generator.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(
      JSON.stringify({
        memories: [{ action: 'forget', targetId: source.id }],
      }),
    );
    const options = { entityId: 'A', minSourceItems: 1 };
    await expect(pipeline.reflect(options)).rejects.toThrow('Offline');
    await pipeline.reflect(options);
    expect(error).toHaveBeenCalledOnce();
    expect(engine.listMemories()).toEqual([source]);
  });
});
