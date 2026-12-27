import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseMemoryRecords } from '../storage/parseMemoryRecords.js';
import type { MemoryRecord, MemoryStorage } from '../types/memory.js';

export class JsonFileMemoryStorage implements MemoryStorage {
  private readonly filePath: string;
  private pending = Promise.resolve();

  constructor(filePath: string) {
    this.filePath = resolve(filePath);
  }

  load(): Promise<MemoryRecord[]> {
    return this.enqueue(async () => {
      try {
        return parseMemoryRecords(await readFile(this.filePath, 'utf8'));
      } catch (error) {
        if (
          error instanceof Error &&
          'code' in error &&
          error.code === 'ENOENT'
        )
          return [];
        throw error;
      }
    });
  }

  // Imports can schedule a save without awaiting it. Keep file operations
  // in call order even when a previous operation failed.
  private enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.pending.then(operation);
    this.pending = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  async save(records: MemoryRecord[]): Promise<void> {
    const data = JSON.stringify(records);
    return this.enqueue(async () => {
      await mkdir(dirname(this.filePath), { recursive: true });
      await writeFile(this.filePath, data, 'utf8');
    });
  }

  clear(): Promise<void> {
    return this.enqueue(() => rm(this.filePath, { force: true }));
  }
}
