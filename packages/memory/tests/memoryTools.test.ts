import { describe, expect, it } from 'vitest';
import {
  createMemoryTools,
  PersonalMemoryEngine,
  type CreateMemoryToolsOptions,
} from '../src/index.js';

const input = { subject: 'Music', content: 'Jazz' };
const fact = { key: 'genre', value: 'Jazz' };

function setup(options: CreateMemoryToolsOptions = {}) {
  const engine = new PersonalMemoryEngine();
  const tools = createMemoryTools(engine, options);
  const call = (name: string, input: Record<string, unknown>) => {
    const tool = tools.find((t) => t.definition.name === name);
    if (!tool) throw new Error('Missing memory tool.');
    return tool.handler(input);
  };
  return { engine, tools, call };
}

describe('createMemoryTools', () => {
  it('saves, upserts, recalls and forgets through JSON tool inputs', async () => {
    const { engine, tools, call } = setup({
      defaultScope: 'viewer',
      defaultEntityId: 'A',
    });
    expect(tools.map((t) => t.definition.name)).toEqual([
      'memory_search',
      'memory_save',
      'memory_upsert_profile',
      'memory_forget',
    ]);
    for (const tool of tools)
      expect(tool.definition.parameters.type).toBe('object');
    await expect(
      call('memory_save', {
        ...input,
        tags: ['live'],
        importance: 0.8,
        kind: 'semantic',
      }),
    ).resolves.toMatchObject({
      ok: true,
      memory: {
        scope: 'viewer',
        entityId: 'A',
        tags: ['live'],
        importance: 0.8,
      },
    });
    await expect(
      call('memory_upsert_profile', { ...fact, confidence: 0.9 }),
    ).resolves.toMatchObject({
      ok: true,
      profile: { confidence: 0.9, entityId: 'A' },
    });
    const [memory] = engine.listMemories();
    const [profile] = engine.getActiveProfiles();
    await expect(
      call('memory_search', {
        query: 'jazz',
        scopes: ['viewer'],
        kinds: ['semantic'],
        maxItems: 1,
        maxChars: 200,
      }),
    ).resolves.toMatchObject({
      ok: true,
      profiles: [profile],
      items: [{ item: { id: memory.id } }],
      promptText: expect.stringContaining('Jazz'),
    });
    await expect(call('memory_forget', { id: memory.id })).resolves.toEqual({
      ok: true,
      forgotten: true,
      id: memory.id,
    });
    await expect(
      call('memory_forget', {
        id: profile.id,
        targetType: 'profile',
        hard: true,
      }),
    ).resolves.toEqual({ ok: true, forgotten: true, id: profile.id });
    expect(engine.exportSnapshot().profiles).toEqual([]);
    expect(engine.listMemories({ includeInactive: true })[0].active).toBe(
      false,
    );
    await expect(
      call('memory_forget', { id: 'missing' }),
    ).resolves.toMatchObject({ ok: true, forgotten: false });
  });

  it('omits forget when disabled', () => {
    const { tools } = setup({ allowForget: false });
    expect(tools.map((t) => t.definition.name)).not.toContain('memory_forget');
  });

  it('rejects missing or malformed fields without side effects', async () => {
    const { engine, call } = setup();
    const invalid: [string, Record<string, unknown>][] = [
      ['memory_save', { ...input, subject: ' ' }],
      ['memory_save', { subject: 'Music' }],
      ['memory_save', { ...input, tags: [false] }],
      ['memory_save', { ...input, scope: 'bad' }],
      ['memory_upsert_profile', { ...fact, value: ' ' }],
      ['memory_upsert_profile', { key: 42, value: 'x' }],
      ['memory_search', { scopes: 'viewer' }],
      ['memory_search', { maxChars: -1 }],
      ['memory_forget', { id: 'x', hard: 'false' }],
      ['memory_forget', { id: '' }],
    ];
    for (const [name, args] of invalid)
      await expect(call(name, args)).resolves.toMatchObject({
        ok: false,
        error: expect.any(String),
      });
    expect(engine.exportSnapshot()).toEqual({
      version: 1,
      items: [],
      profiles: [],
    });
  });

  it('forces the locked identity for search, save and upsert, even when another ID is supplied', async () => {
    const { engine, call } = setup({
      defaultScope: 'viewer',
      lockedEntityId: 'A',
      defaultEntityId: 'B',
    });
    const foreign = await engine.remember({
      ...input,
      kind: 'episodic',
      scope: 'viewer',
      entityId: 'B',
      content: 'Private',
    });
    await engine.upsertProfile({
      ...fact,
      scope: 'viewer',
      entityId: 'B',
      value: 'Secret',
    });
    await call('memory_save', { ...input, entityId: 'B' });
    await call('memory_upsert_profile', { ...fact, entityId: 'B' });
    const result = await call('memory_search', { entityId: 'B' });
    expect(result).toMatchObject({
      ok: true,
      items: [{ item: { entityId: 'A' } }],
      profiles: [{ entityId: 'A' }],
    });
    expect(JSON.stringify(result)).not.toMatch(/Private|Secret/);
    expect(engine.listMemories({ entityId: 'B' })).toEqual([foreign]);
  });

  it('refuses foreign and unowned deletions but permits owned records', async () => {
    const { engine, call } = setup({ lockedEntityId: 'A' });
    for (const entityId of ['B', undefined, 'A']) {
      const memory = await engine.remember({
        ...input,
        entityId,
        scope: 'self',
        kind: 'semantic',
      });
      const profile = await engine.upsertProfile({
        ...fact,
        entityId,
        scope: 'user',
      });
      for (const [targetType, id] of [
        ['memory', memory.id],
        ['profile', profile.id],
      ]) {
        const result = await call('memory_forget', {
          id,
          targetType,
          hard: true,
        });
        expect(result).toEqual(
          entityId === 'A'
            ? { ok: true, forgotten: true, id }
            : {
                ok: false,
                error: 'Forbidden: record does not belong to locked entity',
              },
        );
      }
    }
    expect(engine.exportSnapshot().profiles).toHaveLength(2);
    expect(engine.exportSnapshot().items).toHaveLength(2);
  });

  it('checks ownership after pending snapshot replacements', async () => {
    const { engine, call } = setup({ lockedEntityId: 'A' });
    const original = await engine.remember({
      ...input,
      scope: 'viewer',
      entityId: 'A',
      kind: 'semantic',
    });
    const replacement = engine.exportSnapshot();
    replacement.items[0].entityId = 'B';
    const importing = engine.importSnapshot(replacement);
    const forgetting = call('memory_forget', { id: original.id, hard: true });
    await importing;
    await expect(forgetting).resolves.toMatchObject({ ok: false });
    expect(engine.listMemories()).toEqual(replacement.items);
  });
});
