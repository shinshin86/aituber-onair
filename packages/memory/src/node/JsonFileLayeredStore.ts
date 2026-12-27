import { parseLayeredSnapshot } from '../storage/parseLayeredSnapshot.js';
import type { LayeredMemorySnapshot } from '../types/layered.js';
import { FileLayeredStore } from './FileLayeredStore.js';

export class JsonFileLayeredStore extends FileLayeredStore {
  protected parse(text: string): LayeredMemorySnapshot {
    return parseLayeredSnapshot(text);
  }

  protected serialize(snapshot: LayeredMemorySnapshot): string {
    return `${JSON.stringify(snapshot, null, 2)}\n`;
  }
}
