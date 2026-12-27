import type { MemoryRecord, MemoryStorage } from '../types/memory.js';

export class InMemoryStorage implements MemoryStorage {
  private records: MemoryRecord[] = [];

  async load(): Promise<MemoryRecord[]> {
    return this.records.map((record) => ({ ...record }));
  }

  async save(records: MemoryRecord[]): Promise<void> {
    this.records = records.map((record) => ({ ...record }));
  }

  async clear(): Promise<void> {
    this.records = [];
  }
}
