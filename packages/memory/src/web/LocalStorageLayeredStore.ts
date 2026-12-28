import { emptySnapshot } from '../storage/InMemoryLayeredStore.js';
import { parseLayeredSnapshot } from '../storage/parseLayeredSnapshot.js';
import type {
  LayeredMemoryStore,
  LayeredMemorySnapshot,
} from '../types/layered.js';

export class LocalStorageLayeredStore implements LayeredMemoryStore {
  constructor(private readonly storageKey: string) {}

  async load(): Promise<LayeredMemorySnapshot> {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw === null ? emptySnapshot() : parseLayeredSnapshot(raw);
    } catch {
      return emptySnapshot();
    }
  }

  async save(snapshot: LayeredMemorySnapshot): Promise<void> {
    localStorage.setItem(this.storageKey, JSON.stringify(snapshot));
  }

  async clear(): Promise<void> {
    localStorage.removeItem(this.storageKey);
  }
}
