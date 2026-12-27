import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { InMemoryStorage, type MemoryRecord } from '../src/index.js';
import { JsonFileMemoryStorage } from '../src/node.js';
import {
  createMemoryStorage,
  LocalStorageMemoryStorage,
  IndexedDBMemoryStorage,
} from '../src/web.js';

const record: MemoryRecord = {
  type: 'mid',
  summary: 'Conversation summary',
  timestamp: 123,
};
const mixed = JSON.stringify([
  null,
  42,
  {},
  { ...record, type: 'other' },
  { ...record, summary: false },
  { ...record, timestamp: '123' },
  record,
]);

describe('InMemoryStorage', () => {
  it('isolates saved records from callers and clears them', async () => {
    const storage = new InMemoryStorage();
    const source = [{ ...record }];
    expect(await storage.load()).toEqual([]);
    await storage.save(source);
    source[0].summary = 'Changed';
    const loaded = await storage.load();
    expect(loaded).toEqual([record]);
    loaded[0].summary = 'Changed again';
    expect(await storage.load()).toEqual([record]);
    await storage.clear();
    expect(await storage.load()).toEqual([]);
  });
});

describe('LocalStorageMemoryStorage', () => {
  const key = 'memory-test';
  const storage = new LocalStorageMemoryStorage(key);
  afterEach(() => {
    localStorage.removeItem(key);
    vi.restoreAllMocks();
  });

  it('shares data by key and keeps IndexedDB as a placeholder', async () => {
    expect(await storage.load()).toEqual([]);
    await storage.save([record]);
    expect(await createMemoryStorage(key).load()).toEqual([record]);
    await storage.clear();
    expect(localStorage.getItem(key)).toBeNull();
    expect(createMemoryStorage(key, 'indexedDB')).toBeInstanceOf(
      IndexedDBMemoryStorage,
    );
  });

  it('filters invalid records and ignores non-array values', async () => {
    localStorage.setItem(key, mixed);
    expect(await storage.load()).toEqual([record]);
    localStorage.setItem(key, '{}');
    expect(await storage.load()).toEqual([]);
  });

  it('returns an empty list on corrupt JSON', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem(key, '{');
    expect(await storage.load()).toEqual([]);
  });
});

describe('JsonFileMemoryStorage', () => {
  let dir: string;
  let path: string;
  let storage: JsonFileMemoryStorage;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'memory-test-'));
    path = join(dir, 'nested', 'records.json');
    storage = new JsonFileMemoryStorage(path);
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('creates parent directories and handles missing files', async () => {
    expect(await storage.load()).toEqual([]);
    await storage.save([record]);
    expect(JSON.parse(await readFile(path, 'utf8'))).toEqual([record]);
    expect(await new JsonFileMemoryStorage(path).load()).toEqual([record]);
    await storage.clear();
    await storage.clear();
    expect(await storage.load()).toEqual([]);
  });

  it('filters invalid records and surfaces JSON syntax errors', async () => {
    await storage.save([]);
    await writeFile(path, mixed);
    expect(await storage.load()).toEqual([record]);
    await writeFile(path, '{');
    await expect(storage.load()).rejects.toThrow(SyntaxError);
  });

  it('keeps a pending save from undoing a later clear', async () => {
    await Promise.all([storage.save([record]), storage.clear()]);
    expect(await storage.load()).toEqual([]);
  });
});
