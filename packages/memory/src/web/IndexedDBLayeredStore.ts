import { emptySnapshot } from '../storage/InMemoryLayeredStore.js';
import { parseLayeredSnapshot } from '../storage/parseLayeredSnapshot.js';
import { StoreQueue } from '../storage/StoreQueue.js';
import type {
  LayeredMemoryStore,
  LayeredMemorySnapshot,
} from '../types/layered.js';

export interface IndexedDBLayeredStoreOptions {
  dbName?: string;
  storeName?: string;
  key?: string;
  indexedDB?: IDBFactory;
}

export class IndexedDBLayeredStore implements LayeredMemoryStore {
  private readonly queue = new StoreQueue();
  private readonly dbName: string;
  private readonly storeName: string;
  private readonly key: string;
  private readonly factory?: IDBFactory;

  constructor(options: IndexedDBLayeredStoreOptions = {}) {
    this.dbName = options.dbName ?? 'aituber-onair-memory';
    this.storeName = options.storeName ?? 'snapshots';
    this.key = options.key ?? 'default';
    this.factory = options.indexedDB ?? globalThis.indexedDB;
  }

  private open(version?: number): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (!this.factory)
        throw new Error('IndexedDB is unavailable in this environment.');
      const request = this.factory.open(this.dbName, version);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(this.storeName))
          db.createObjectStore(this.storeName);
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        if (db.objectStoreNames.contains(this.storeName)) {
          resolve(db);
        } else {
          // An existing database may have been created with another store name.
          db.close();
          resolve(this.open(db.version + 1));
        }
      };
    });
  }

  private transact<T>(
    mode: IDBTransactionMode,
    action: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    return this.queue.run(async () => {
      const db = await this.open();
      try {
        return await new Promise<T>((resolve, reject) => {
          const tx = db.transaction(this.storeName, mode);
          const request = action(tx.objectStore(this.storeName));
          // A successful request can still be followed by a failed commit.
          tx.oncomplete = () => resolve(request.result);
          tx.onabort = () =>
            reject(tx.error ?? new Error('IndexedDB transaction aborted.'));
          tx.onerror = () => reject(tx.error ?? request.error);
        });
      } finally {
        db.close();
      }
    });
  }

  async load(): Promise<LayeredMemorySnapshot> {
    const data: unknown = await this.transact('readonly', (store) =>
      store.get(this.key),
    );
    return data === undefined ? emptySnapshot() : parseLayeredSnapshot(data);
  }

  async save(snapshot: LayeredMemorySnapshot): Promise<void> {
    const copy = structuredClone(snapshot);
    await this.transact('readwrite', (store) => store.put(copy, this.key));
  }

  async clear(): Promise<void> {
    await this.transact('readwrite', (store) => store.delete(this.key));
  }
}
