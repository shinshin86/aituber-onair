import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { emptySnapshot } from '../storage/InMemoryLayeredStore.js';
import { StoreQueue } from '../storage/StoreQueue.js';
import type {
  LayeredMemoryStore,
  LayeredMemorySnapshot,
} from '../types/layered.js';

export abstract class FileLayeredStore implements LayeredMemoryStore {
  private readonly queue = new StoreQueue();
  private readonly path: string;

  constructor(filePath: string) {
    this.path = resolve(filePath);
  }

  protected abstract parse(text: string): LayeredMemorySnapshot;
  protected abstract serialize(snapshot: LayeredMemorySnapshot): string;

  load(): Promise<LayeredMemorySnapshot> {
    return this.queue.run(async () => {
      try {
        return this.parse(await readFile(this.path, 'utf8'));
      } catch (error) {
        if (
          error &&
          typeof error === 'object' &&
          'code' in error &&
          error.code === 'ENOENT'
        )
          return emptySnapshot();
        throw error;
      }
    });
  }

  async save(snapshot: LayeredMemorySnapshot): Promise<void> {
    const text = this.serialize(snapshot);
    return this.queue.run(async () => {
      await mkdir(dirname(this.path), { recursive: true });
      const temp = `${this.path}.${randomUUID()}.tmp`;
      try {
        await writeFile(temp, text, {
          encoding: 'utf8',
          flag: 'wx',
          mode: 0o600,
        });
        await rename(temp, this.path);
      } catch (error) {
        await rm(temp, { force: true }).catch(() => undefined);
        throw error;
      }
    });
  }

  clear(): Promise<void> {
    return this.queue.run(() => rm(this.path, { force: true }));
  }
}
