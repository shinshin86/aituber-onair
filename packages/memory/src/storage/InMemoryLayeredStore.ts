import type {
  LayeredMemorySnapshot,
  LayeredMemoryStore,
} from '../types/layered.js';

export function emptySnapshot(): LayeredMemorySnapshot {
  return { version: 1, profiles: [], items: [] };
}

export class InMemoryLayeredStore implements LayeredMemoryStore {
  private snapshot = emptySnapshot();

  async load(): Promise<LayeredMemorySnapshot> {
    return structuredClone(this.snapshot);
  }

  async save(snapshot: LayeredMemorySnapshot): Promise<void> {
    this.snapshot = structuredClone(snapshot);
  }

  async clear(): Promise<void> {
    this.snapshot = emptySnapshot();
  }
}
