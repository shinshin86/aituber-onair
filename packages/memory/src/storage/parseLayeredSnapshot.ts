import { fraction, isKind, isScope, nonempty } from '../engine/operations.js';
import type {
  LayeredMemorySnapshot,
  MemoryItem,
  ProfileFact,
} from '../types/layered.js';

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function common(record: unknown): record is Record<string, unknown> {
  return (
    object(record) &&
    nonempty(record.id) &&
    isScope(record.scope) &&
    (record.entityId === undefined || typeof record.entityId === 'string') &&
    Number.isFinite(record.createdAt) &&
    Number.isFinite(record.updatedAt) &&
    (record.validFrom === undefined || Number.isFinite(record.validFrom)) &&
    (record.supersededBy === undefined || nonempty(record.supersededBy)) &&
    typeof record.active === 'boolean'
  );
}

function profile(record: unknown): record is ProfileFact {
  return (
    common(record) &&
    typeof record.key === 'string' &&
    typeof record.value === 'string' &&
    fraction(record.confidence) &&
    (record.source === undefined || typeof record.source === 'string')
  );
}

function item(record: unknown): record is MemoryItem {
  return (
    common(record) &&
    isKind(record.kind) &&
    typeof record.subject === 'string' &&
    typeof record.content === 'string' &&
    Array.isArray(record.tags) &&
    record.tags.every((tag) => typeof tag === 'string') &&
    fraction(record.importance) &&
    Number.isFinite(record.lastAccessedAt) &&
    typeof record.accessCount === 'number' &&
    Number.isSafeInteger(record.accessCount) &&
    record.accessCount >= 0 &&
    (record.validUntil === undefined || Number.isFinite(record.validUntil)) &&
    (record.embedding === undefined ||
      (Array.isArray(record.embedding) &&
        record.embedding.every(Number.isFinite))) &&
    (record.metadata === undefined || object(record.metadata))
  );
}

export function parseLayeredSnapshot(raw: unknown): LayeredMemorySnapshot {
  const data: unknown = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (
    !object(data) ||
    data.version !== 1 ||
    !Array.isArray(data.profiles) ||
    !Array.isArray(data.items)
  )
    throw new TypeError(
      'Expected a version 1 layered memory snapshot with profiles and items arrays.',
    );
  return {
    version: 1,
    profiles: data.profiles.filter(profile),
    items: data.items.filter(item),
  };
}
