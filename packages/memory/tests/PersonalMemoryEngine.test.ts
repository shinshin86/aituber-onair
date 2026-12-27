import { describe, expect, it, vi } from 'vitest';
import {
  InMemoryLayeredStore,
  LayeredMemoryEvent as Event,
  PersonalMemoryEngine,
  type MemoryInput,
  type PersonalMemoryEngineOptions,
} from '../src/index.js';

const input: MemoryInput = {
  scope: 'user',
  kind: 'episodic',
  subject: 'Music',
  content: 'Jazz concert',
};
const profile = {
  scope: 'viewer',
  entityId: 'A',
  key: 'name',
  value: 'Alice',
} as const;
function setup(options: PersonalMemoryEngineOptions = {}) {
  let id = 0;
  let time = 1000;
  const engine = new PersonalMemoryEngine({
    now: () => time,
    idGenerator: () => String(++id),
    ...options,
  });
  return {
    engine,
    advance: (ms: number) => {
      time += ms;
    },
  };
}

describe('PersonalMemoryEngine', () => {
  it('retains profile history by identity and respects validity and confidence', async () => {
    const { engine, advance } = setup();
    const listener = vi.fn();
    engine.on(Event.PROFILE_UPSERTED, listener);
    const first = await engine.upsertProfile(profile);
    await engine.upsertProfile({ ...profile, entityId: 'B', value: 'Bob' });
    advance(5);
    const next = await engine.upsertProfile({
      ...profile,
      value: 'Alex',
      confidence: 2,
      validFrom: 1010,
    });
    expect(engine.getProfileHistory('viewer', 'name', 'A')).toEqual([
      { ...first, active: false, updatedAt: 1005, supersededBy: next.id },
      next,
    ]);
    expect(first.confidence).toBe(1);
    expect(next.confidence).toBe(1);
    expect(engine.getActiveProfiles({ entityId: 'A' })).toEqual([]);
    advance(5);
    expect(engine.getActiveProfiles({ entityId: 'A' })).toEqual([next]);
    expect(listener).toHaveBeenLastCalledWith(next);
    await engine.forgetProfile(next.id);
    expect(engine.getActiveProfiles({ entityId: 'A' })).toEqual([]);
    await engine.forgetProfile(first.id, { hard: true });
    expect(engine.getProfileHistory('viewer', 'name', 'A')).toHaveLength(1);
  });

  it('matches Japanese bigrams, exact tags and normalized English words', async () => {
    const { engine } = setup();
    const music = await engine.remember({
      ...input,
      subject: '好きな洋楽と音楽',
      tags: ['ジャズ', 'A42'],
    });
    await engine.remember({ ...input, subject: 'Weather', content: 'Rain' });
    for (const query of ['好きな音楽', 'ジャズ', 'jAZz CONCERT', 'a42']) {
      const result = await engine.recall({ query });
      expect(result.items.map((entry) => entry.item.id)).toEqual([music.id]);
      expect(result.items[0].breakdown.lexical).toBeGreaterThan(0);
    }
  });

  it('fuses vectors and text and refreshes embeddings only on text changes', async () => {
    const embed = vi.fn(async (_text: string) => [1, 0]);
    const { engine, advance } = setup({ embeddingProvider: { embed } });
    const best = await engine.remember(input);
    await engine.remember({ ...input, embedding: [-1, 0] });
    await engine.remember({
      ...input,
      subject: 'Gig',
      content: 'Live',
      embedding: [2, 0],
    });
    await engine.remember({ ...input, embedding: [1] });
    await engine.remember({ ...input, embedding: [0, 0] });
    const result = await engine.recall({ query: 'jazz' });
    expect(embed).toHaveBeenCalledTimes(2);
    expect(result.items[0].item.id).toBe(best.id);
    expect(result.items[0].breakdown).toMatchObject({ vector: 1, lexical: 1 });
    expect(result.items.map((entry) => entry.breakdown.vector).sort()).toEqual([
      0, 0, 0, 1, 1,
    ]);
    await engine.recall({ query: 'gig', queryEmbedding: [1, 0] });
    await engine.updateMemory(best.id, { tags: ['concert'], importance: -1 });
    expect(embed).toHaveBeenCalledTimes(2);
    advance(10);
    const updated = await engine.updateMemory(best.id, { content: 'Blues' });
    expect(updated).toMatchObject({
      tags: ['concert'],
      importance: 0,
      updatedAt: 1010,
    });
    expect(embed).toHaveBeenLastCalledWith('Music\nBlues');
  });

  it('isolates viewers, including scoped self and session records and unowned viewer data', async () => {
    const { engine } = setup();
    await engine.upsertProfile(profile);
    await engine.upsertProfile({ ...profile, entityId: 'B', value: 'Bob' });
    for (const scope of ['user', 'viewer', 'self', 'session'] as const) {
      await engine.remember({
        ...input,
        scope,
        entityId: 'A',
        content: 'Private',
      });
      await engine.remember({ ...input, scope, content: scope });
    }
    await engine.remember({
      ...input,
      scope: 'viewer',
      entityId: 'B',
      content: 'Public to Bob',
    });
    const result = await engine.recall({ entityId: 'B' });
    expect(result.profiles.map((f) => f.value)).toEqual(['Bob']);
    expect(result.items.map((x) => x.item.content)).toEqual([
      'user',
      'self',
      'session',
      'Public to Bob',
    ]);
    expect(result.promptText).not.toMatch(/Private|Alice/);
    expect(
      engine.listMemories({ entityId: 'B', scopes: ['viewer'] }),
    ).toHaveLength(1);
    expect(
      (
        await engine.recall({
          entityId: 'B',
          includeSelf: false,
          includeSession: false,
        })
      ).items,
    ).toHaveLength(2);
  });

  it('decays by half-life, reinforces on recall and leaves read-only queries untouched', async () => {
    const { engine, advance } = setup({ defaultHalfLifeMs: 100 });
    await engine.remember(input);
    advance(100);
    const first = await engine.recall({ touchOnRecall: false });
    expect(first.items[0].breakdown).toMatchObject({
      recency: 0.5,
      reinforcement: 0,
      importance: 0.5,
    });
    expect(engine.listMemories()[0].accessCount).toBe(0);
    await engine.recall();
    const second = await engine.recall({ touchOnRecall: false });
    expect(second.items[0].breakdown.recency).toBe(1);
    expect(second.items[0].breakdown.reinforcement).toBeGreaterThan(0);
    expect(second.items[0].item).toMatchObject({
      accessCount: 1,
      lastAccessedAt: 1100,
    });
    expect(second.items[0].score).toBeGreaterThan(first.items[0].score);
  });

  it('honors valid intervals, kind filters, supersession and soft/hard deletion', async () => {
    const { engine, advance } = setup();
    const first = await engine.remember({ ...input, validUntil: 1010 });
    const future = await engine.remember({
      ...input,
      validFrom: 1010,
      kind: 'semantic',
    });
    expect(engine.listMemories()).toEqual([first]);
    advance(10);
    expect(engine.listMemories()).toEqual([future]);
    const next = await engine.supersedeMemory(future.id, {
      ...input,
      kind: 'reflection',
    });
    expect(engine.listMemories({ includeInactive: true })[1]).toMatchObject({
      active: false,
      supersededBy: next.id,
    });
    expect((await engine.recall({ kinds: ['semantic'] })).items).toEqual([]);
    expect(engine.listMemories()).toEqual([next]);
    await engine.forgetMemory(next.id);
    expect((await engine.recall()).items).toEqual([]);
    expect(engine.listMemories({ includeInactive: true })).toHaveLength(3);
    await engine.forgetMemory(next.id, { hard: true });
    expect(engine.listMemories({ includeInactive: true })).toHaveLength(2);
  });

  it('counts headings, separators and whole entries and touches only selected items', async () => {
    const { engine } = setup();
    await engine.upsertProfile(profile);
    await engine.remember({ ...input, content: 'x'.repeat(100) });
    await engine.remember(input);
    const expected =
      '[Profile Memory]\n- name: Alice\n\n[Recalled Memories]\n- Music: Jazz concert';
    const result = await engine.recall({
      maxItems: 1,
      maxChars: expected.length,
    });
    expect(result.promptText).toBe(expected);
    expect(engine.formatForPrompt(result.profiles, result.items)).toBe(
      expected,
    );
    expect(engine.listMemories().map((i) => i.accessCount)).toEqual([0, 1]);
    expect((await engine.recall({ maxChars: 0 })).promptText).toBe('');
    expect((await engine.recall({ minScore: 1 })).items).toEqual([]);
  });

  it('isolates snapshots, merges by ID and exports only active records by scope', async () => {
    const { engine } = setup();
    await engine.upsertProfile(profile);
    const original = await engine.remember({
      ...input,
      metadata: { nested: { value: 1 } },
      tags: ['live'],
    });
    const snapshot = engine.exportSnapshot();
    const other = new PersonalMemoryEngine();
    await other.importSnapshot(snapshot);
    await other.importSnapshot(snapshot, { merge: true });
    snapshot.items[0].tags.push('changed');
    expect(other.listMemories()).toEqual([original]);
    expect(other.exportMarkdown()).toContain('## viewer');
    expect(other.exportMarkdown()).toContain('Alice');
    expect(other.exportMarkdown()).toContain('## user');
    await other.forgetMemory(original.id);
    expect(other.exportMarkdown()).not.toContain('Jazz concert');
    await other.clear();
    expect(other.exportSnapshot()).toEqual({
      version: 1,
      profiles: [],
      items: [],
    });
  });

  it('deep clones store snapshots and waits for hydration before mutating', async () => {
    const store = new InMemoryLayeredStore();
    const { engine } = setup({ store });
    await engine.remember({ ...input, metadata: { nested: [123] } });
    const copy = await store.load();
    await store.save(copy);
    const nested = copy.items[0].metadata?.nested;
    if (Array.isArray(nested)) nested.push(4);
    expect((await store.load()).items[0].metadata).toEqual({ nested: [123] });
    const restored = new PersonalMemoryEngine({ store });
    const loaded = vi.fn();
    restored.on(Event.LOADED, loaded);
    const adding = restored.remember({ ...input, subject: 'New' });
    await restored.ready();
    expect(loaded).toHaveBeenCalledOnce();
    await adding;
    expect(restored.listMemories()).toHaveLength(2);
    await restored.recall();
    expect((await store.load()).items[0].accessCount).toBe(1);
    await restored.clear();
    expect((await store.load()).items).toEqual([]);
  });

  it('supports manual saves and reports failures without poisoning later operations', async () => {
    const store = new InMemoryLayeredStore();
    const { engine } = setup({ store, autoSave: false });
    const listener = vi.fn();
    engine.on(Event.ERROR, listener);
    await engine.remember(input);
    expect((await store.load()).items).toEqual([]);
    vi.spyOn(store, 'save').mockRejectedValueOnce(new Error('Unavailable'));
    await expect(engine.save()).rejects.toThrow('Unavailable');
    expect(listener).toHaveBeenCalledOnce();
    await engine.save();
    expect((await store.load()).items).toHaveLength(1);
  });

  it('captures the viewer identity before queued work and embedding lookup', async () => {
    const { engine } = setup({ embeddingProvider: { embed: async () => [1] } });
    const data: MemoryInput = { ...input, scope: 'viewer', entityId: 'A' };
    const adding = engine.remember(data);
    data.entityId = 'B';
    await adding;
    const request = { entityId: 'B', query: 'jazz' };
    const recall = engine.recall(request);
    request.entityId = 'A';
    expect((await recall).items).toEqual([]);
    expect((await engine.recall(request)).items).toHaveLength(1);
  });

  it('does not overwrite unread storage and allows an explicit reload after failure', async () => {
    const store = new InMemoryLayeredStore();
    vi.spyOn(store, 'load').mockRejectedValueOnce(new Error('Unavailable'));
    const save = vi.spyOn(store, 'save');
    const { engine } = setup({ store });
    await expect(engine.ready()).rejects.toThrow('Unavailable');
    await expect(engine.remember(input)).rejects.toThrow('Unavailable');
    await expect(engine.save()).rejects.toThrow('Unavailable');
    expect(save).not.toHaveBeenCalled();
    await engine.load();
    await engine.remember(input);
    expect(save).toHaveBeenCalledOnce();
  });
});
