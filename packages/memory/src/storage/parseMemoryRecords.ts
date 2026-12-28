import type { MemoryRecord } from '../types/memory.js';

export function parseMemoryRecords(raw: string): MemoryRecord[] {
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (item): item is MemoryRecord =>
      typeof item === 'object' &&
      item !== null &&
      ['short', 'mid', 'long'].includes(item.type) &&
      typeof item.summary === 'string' &&
      Number.isFinite(item.timestamp),
  );
}
