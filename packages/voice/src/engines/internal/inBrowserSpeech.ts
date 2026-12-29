export function hasReadableText(text: string): boolean {
  return /[\p{L}\p{N}]/u.test(text);
}

// Adapters create new engines per utterance. Share in-flight loads as well as
// successful ones, but allow the next request to retry a failed load.
export function cachedLoad<K, V>(
  cache: {
    get(key: K): Promise<V> | undefined;
    set(key: K, value: Promise<V>): unknown;
    delete(key: K): boolean;
  },
  key: K,
  load: () => Promise<V>,
): Promise<V> {
  const existing = cache.get(key);
  if (existing) return existing;
  const loading = load().catch((error) => {
    cache.delete(key);
    throw error;
  });
  cache.set(key, loading);
  return loading;
}
