import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LayeredMemorySnapshot } from '../src/index.js';
import { LocalStorageLayeredStore, IndexedDBLayeredStore } from '../src/web.js';
import { JsonFileLayeredStore, MarkdownMemoryStore } from '../src/node.js';

const empty = { version: 1, profiles: [], items: [] };
const common = { createdAt: 10, updatedAt: 20, validFrom: 10, active: true };
const snapshot: LayeredMemorySnapshot = {
  version: 1,
  profiles: [
    {
      ...common,
      id: 'p',
      scope: 'user',
      key: 'nickname',
      value: 'Alice',
      confidence: 0.75,
      source: 'chat',
    },
    {
      ...common,
      id: 'prior',
      scope: 'user',
      key: 'nickname',
      value: 'Old',
      confidence: 1,
      active: false,
      supersededBy: 'p',
    },
  ],
  items: [
    {
      ...common,
      id: 'm',
      scope: 'viewer',
      entityId: 'A',
      kind: 'semantic',
      subject: 'Music',
      content: 'Jazz',
      tags: ['live'],
      importance: 0.7,
      accessCount: 4,
      lastAccessedAt: 30,
      validUntil: 12345678900000,
      embedding: [0.7, 0.1],
      metadata: { note: ['-->'] },
    },
    {
      ...common,
      id: 'hidden',
      scope: 'self',
      kind: 'reflection',
      subject: 'Hidden',
      content: 'Earlier',
      tags: [],
      importance: 0.5,
      accessCount: 0,
      lastAccessedAt: 10,
      active: false,
      supersededBy: 'm',
    },
  ],
};

describe('LocalStorageLayeredStore', () => {
  const key = 'test-layered';
  const store = new LocalStorageLayeredStore(key);
  afterEach(() => localStorage.removeItem(key));

  it('persists a full snapshot and recovers from missing or corrupt data', async () => {
    expect(await store.load()).toEqual(empty);
    await store.save(snapshot);
    expect(await new LocalStorageLayeredStore(key).load()).toEqual(snapshot);
    for (const raw of ['{', 'null', '{"version":2,"profiles":[],"items":[]}']) {
      localStorage.setItem(key, raw);
      expect(await store.load()).toEqual(empty);
    }
    await store.clear();
    expect(localStorage.getItem(key)).toBeNull();
  });

  it('retains valid records alongside invalid fields', async () => {
    const p = snapshot.profiles[0];
    const m = snapshot.items[0];
    localStorage.setItem(
      key,
      JSON.stringify({
        version: 1,
        profiles: [
          null,
          { ...p, scope: 'bad' },
          { ...p, confidence: 2 },
          { ...p, active: 1 },
          p,
        ],
        items: [
          {},
          { ...m, embedding: [null] },
          { ...m, accessCount: -1 },
          { ...m, kind: 'bad' },
          { ...m, tags: [0] },
          { ...m, validUntil: 'bad' },
          m,
        ],
      }),
    );
    expect(await store.load()).toEqual({
      version: 1,
      profiles: [p],
      items: [m],
    });
  });
});

// Requests resolve before the transaction commits, just as in IndexedDB.
function mockFactory() {
  const databases = new Map<string, Map<string, Map<string, unknown>>>();
  const open = vi.fn((name: string, version?: number) => {
    const fresh = !databases.has(name);
    const stores =
      databases.get(name) ?? new Map<string, Map<string, unknown>>();
    databases.set(name, stores);
    const db = {
      version: version ?? 1,
      close: vi.fn(),
      objectStoreNames: { contains: (name: string) => stores.has(name) },
      createObjectStore: (name: string) => stores.set(name, new Map()),
      transaction: (storeName: string) => {
        const data = stores.get(storeName);
        if (!data) throw new Error('Unknown object store');
        const tx = {
          oncomplete: () => {},
          objectStore: () => ({
            get: (key: string) => ({ result: structuredClone(data.get(key)) }),
            put: (value: unknown, key: string) => {
              data.set(key, structuredClone(value));
              return { result: key };
            },
            delete: (key: string) => {
              data.delete(key);
              return { result: undefined };
            },
          }),
        };
        queueMicrotask(() => tx.oncomplete());
        return tx;
      },
    };
    const request = {
      result: db,
      onupgradeneeded: () => {},
      onsuccess: () => {},
    };
    queueMicrotask(() => {
      if (fresh || version) request.onupgradeneeded();
      request.onsuccess();
    });
    return request;
  });
  return { indexedDB: { open } as unknown as IDBFactory, open };
}

describe('IndexedDBLayeredStore', () => {
  it('orders concurrent operations and isolates keys and stores', async () => {
    const { indexedDB, open } = mockFactory();
    const store = new IndexedDBLayeredStore({ indexedDB });
    const other = new IndexedDBLayeredStore({ indexedDB, key: 'other' });
    const custom = new IndexedDBLayeredStore({
      indexedDB,
      storeName: 'custom',
    });
    expect(await store.load()).toEqual(empty);
    expect(open.mock.calls[0][0]).toBe('aituber-onair-memory');
    const copy = structuredClone(snapshot);
    const save = store.save(copy);
    copy.items.splice(0);
    const load = store.load();
    const clear = store.clear();
    await save;
    expect(await load).toEqual(snapshot);
    await clear;
    expect(await store.load()).toEqual(empty);
    await other.save(snapshot);
    await custom.save(snapshot);
    await store.clear();
    expect(await other.load()).toEqual(snapshot);
    expect(await custom.load()).toEqual(snapshot);
  });

  it('reports an unavailable factory without falling back to another store', async () => {
    vi.stubGlobal('indexedDB', undefined);
    try {
      const store = new IndexedDBLayeredStore();
      await expect(store.load()).rejects.toThrow(/IndexedDB is unavailable/);
      await expect(store.save(snapshot)).rejects.toThrow(
        /IndexedDB is unavailable/,
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Node layered stores', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'layered-store-'));
  });
  afterEach(async () => {
    await rm(dir, { force: true, recursive: true });
  });

  it('serializes concurrent writes, reads and clears and surfaces malformed JSON', async () => {
    const path = join(dir, 'nested', 'data.json');
    const store = new JsonFileLayeredStore(path);
    expect(await store.load()).toEqual(empty);
    const first = store.save(snapshot);
    const read = store.load();
    const last = store.save({ ...snapshot, items: [] });
    await Promise.all([first, last]);
    expect(await read).toEqual(snapshot);
    expect(await store.load()).toEqual({ ...snapshot, items: [] });
    expect(await readdir(join(dir, 'nested'))).toEqual(['data.json']);
    await writeFile(path, '{');
    await expect(store.load()).rejects.toThrow(SyntaxError);
    await store.clear();
    expect(await store.load()).toEqual(empty);
  });

  it('removes its temporary file when an atomic rename fails', async () => {
    const path = join(dir, 'occupied');
    await mkdir(path);
    await expect(
      new JsonFileLayeredStore(path).save(snapshot),
    ).rejects.toThrow();
    expect(await readdir(dir)).toEqual(['occupied']);
  });

  it('round-trips Markdown history and metadata and reconciles hand edits', async () => {
    const path = join(dir, 'notes.md');
    const store = new MarkdownMemoryStore(path);
    expect(await store.load()).toEqual(empty);
    await store.save(snapshot);
    const text = await readFile(path, 'utf8');
    expect(text).toContain('# Personal Memory');
    expect(text).toContain('- [user] nickname: Alice');
    expect(text).toContain('- [viewer:A] Music: Jazz');
    expect(text).not.toContain('Hidden');
    expect(await store.load()).toEqual(snapshot);
    await writeFile(
      path,
      text
        .replace('nickname: Alice', 'nickname: Alex')
        .replace('Music: Jazz', 'Music: Blues')
        .replace('## Profiles', '## Profiles\n- [user] coffee: Black')
        .replace('## Memories', '## Memories\n- [user] Trip: Kyoto'),
    );
    const edited = await store.load();
    expect(edited.profiles[0]).toMatchObject({
      id: 'p',
      value: 'Alex',
      source: 'chat',
    });
    expect(edited.profiles[2]).toMatchObject({
      scope: 'user',
      key: 'coffee',
      value: 'Black',
      active: true,
    });
    expect(edited.items[0]).toMatchObject({
      id: 'm',
      content: 'Blues',
      accessCount: 4,
      embedding: [0.7, 0.1],
    });
    expect(edited.items[2]).toMatchObject({
      scope: 'user',
      subject: 'Trip',
      content: 'Kyoto',
      active: true,
    });
    await store.save(edited);
    expect(await store.load()).toEqual(edited);
    const updated = await readFile(path, 'utf8');
    await writeFile(
      path,
      updated
        .replace('- [user] nickname: Alex', '')
        .replace('- [viewer:A] Music: Blues', ''),
    );
    const deleted = await store.load();
    expect(deleted.profiles[0].active).toBe(false);
    expect(deleted.items[0].active).toBe(false);
    expect(deleted.items[1]).toEqual(snapshot.items[1]);
    await store.clear();
    expect(await store.load()).toEqual(empty);
  });

  it('distinguishes repeated subjects and escapes delimiters and multiline text', async () => {
    const path = join(dir, 'duplicate.md');
    const store = new MarkdownMemoryStore(path);
    const copy = structuredClone(snapshot);
    copy.items.push({ ...copy.items[0], id: 'm2', content: 'Blues' });
    copy.profiles.push({
      ...copy.profiles[0],
      id: 'p2',
      key: 'a:b',
      entityId: 'A]\nB',
      value: 'first\n- [user] fake: true',
    });
    await store.save(copy);
    expect(await store.load()).toEqual(copy);
    const text = await readFile(path, 'utf8');
    await writeFile(path, text.replace('- [viewer:A] Music: Jazz', ''));
    const loaded = await store.load();
    expect(loaded.items[0].active).toBe(false);
    expect(loaded.items[2]).toEqual(copy.items[2]);
  });
});
