import { float32ToPcm16Wav } from '../../utils/wavHeader.js';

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

/**
 * Split long text so that one synthesis call stays small. Prefer the last
 * sentence end within the limit, then the last pause, then the limit itself.
 * Kana readings mark pauses with _ and phrases with /.
 */
export function splitText(text: string, maxLength: number): string[] {
  const parts: string[] = [];
  let rest = Array.from(text);
  while (rest.length > maxLength) {
    const head = rest.slice(0, maxLength);
    const cutAfter = (mark: RegExp) =>
      head.reduce((cut, char, index) => (mark.test(char) ? index + 1 : cut), 0);
    const cut = cutAfter(/[。！？!?\n]/) || cutAfter(/[、,\s_/]/) || maxLength;
    parts.push(rest.slice(0, cut).join(''));
    rest = rest.slice(cut);
  }
  if (rest.length) parts.push(rest.join(''));
  return parts;
}

export function joinSpeech(parts: Float32Array[]): ArrayBuffer {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  if (!total) return new ArrayBuffer(0);
  const pcm = new Float32Array(total);
  let offset = 0;
  for (const part of parts) {
    pcm.set(part, offset);
    offset += part.length;
  }
  return float32ToPcm16Wav(pcm, 24000);
}
