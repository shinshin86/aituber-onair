import type { MemoryKind, MemoryScope } from '../types/layered.js';
import type {
  ExtractedMemoryOperation,
  ExtractedProfileOperation,
  ExtractionResult,
} from '../types/pipeline.js';

export const scopes: MemoryScope[] = ['user', 'viewer', 'self', 'session'];
export const kinds: MemoryKind[] = ['episodic', 'semantic', 'reflection'];

export function isScope(value: unknown): value is MemoryScope {
  return scopes.some((scope) => scope === value);
}

export function isKind(value: unknown): value is MemoryKind {
  return kinds.some((kind) => kind === value);
}

export function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(nonempty);
}

export function fraction(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= 1;
}

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

// Validate the envelope before any writes. Drop invalid operations individually
// so a bad target cannot cancel unrelated facts from the same turn.
export function parseOperations(
  text: string,
  entityId?: string,
  reflection = false,
): ExtractionResult {
  const raw = text.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1');
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new SyntaxError('Memory generator returned invalid JSON.');
  }
  if (!object(data)) throw new TypeError('Expected a memory operation object.');
  const profiles =
    reflection && data.profiles === undefined
      ? data.profileUpdates
      : data.profiles;
  const memories =
    reflection && data.reflections !== undefined
      ? data.reflections
      : data.memories;
  if (
    (profiles === undefined && memories === undefined) ||
    (profiles !== undefined && !Array.isArray(profiles)) ||
    (memories !== undefined && !Array.isArray(memories))
  ) {
    throw new TypeError('Expected arrays of profile and memory operations.');
  }

  function allowed(op: unknown): op is Record<string, unknown> {
    return (
      object(op) &&
      (op.entityId === undefined || op.entityId === entityId) &&
      (op.scope === undefined || isScope(op.scope))
    );
  }

  const result: ExtractionResult = { profiles: [], memories: [] };
  for (const op of profiles ?? []) {
    if (
      !allowed(op) ||
      !(op.action === 'upsert' || (reflection && op.action === undefined)) ||
      !nonempty(op.key) ||
      !nonempty(op.value) ||
      (op.confidence !== undefined && !fraction(op.confidence))
    )
      continue;
    const fact: ExtractedProfileOperation = {
      action: 'upsert',
      key: op.key.trim(),
      value: op.value.trim(),
    };
    if (isScope(op.scope)) fact.scope = op.scope;
    if (fraction(op.confidence)) fact.confidence = op.confidence;
    result.profiles.push(fact);
  }
  for (const op of memories ?? []) {
    if (!allowed(op)) continue;
    const action = reflection && op.action === undefined ? 'add' : op.action;
    if (reflection && action !== 'add') continue;
    if (action === 'forget' && nonempty(op.targetId)) {
      result.memories.push({ action, targetId: op.targetId });
      continue;
    }
    if (
      !(
        action === 'add' ||
        (action === 'supersede' && nonempty(op.targetId))
      ) ||
      !nonempty(op.subject) ||
      !nonempty(op.content) ||
      (op.kind !== undefined && !isKind(op.kind)) ||
      (op.tags !== undefined && !strings(op.tags)) ||
      (op.importance !== undefined && !fraction(op.importance)) ||
      (op.validUntil !== undefined && !Number.isFinite(op.validUntil))
    )
      continue;
    const memory: ExtractedMemoryOperation = {
      action,
      subject: op.subject.trim(),
      content: op.content.trim(),
    };
    if (action === 'supersede' && nonempty(op.targetId))
      memory.targetId = op.targetId;
    if (isScope(op.scope)) memory.scope = op.scope;
    if (isKind(op.kind)) memory.kind = op.kind;
    if (strings(op.tags)) memory.tags = op.tags;
    if (fraction(op.importance)) memory.importance = op.importance;
    if (typeof op.validUntil === 'number') memory.validUntil = op.validUntil;
    result.memories.push(memory);
  }
  return result;
}
