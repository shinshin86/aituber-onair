import type { PersonalMemoryEngine } from '../engine/PersonalMemoryEngine.js';
import {
  fraction,
  isKind,
  isScope,
  kinds,
  nonempty,
  scopes,
  strings,
} from '../engine/operations.js';
import type { MemoryScope } from '../types/layered.js';

export interface MemoryToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, Record<string, unknown>>;
    required?: string[];
  };
}

export interface MemoryTool<
  TInput = Record<string, unknown>,
  TResult = unknown,
> {
  definition: MemoryToolDefinition;
  handler: (input: TInput) => Promise<TResult>;
}

export interface CreateMemoryToolsOptions {
  defaultScope?: MemoryScope;
  defaultEntityId?: string;
  lockedEntityId?: string;
  allowForget?: boolean;
}

function tool(
  name: string,
  description: string,
  properties: MemoryToolDefinition['parameters']['properties'],
  required: string[],
  handler: MemoryTool['handler'],
): MemoryTool {
  return {
    definition: {
      name,
      description,
      parameters: { type: 'object', properties, required },
    },
    handler: async (input) => {
      if (!input || typeof input !== 'object' || Array.isArray(input))
        return { ok: false, error: 'Expected an object.' };
      return handler(input);
    },
  };
}

function budget(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function createMemoryTools(
  engine: PersonalMemoryEngine,
  options: CreateMemoryToolsOptions = {},
): MemoryTool[] {
  const {
    defaultScope = 'user',
    defaultEntityId,
    lockedEntityId,
    allowForget = true,
  } = options;
  const entity = (input: Record<string, unknown>) =>
    lockedEntityId ?? input.entityId ?? defaultEntityId;
  const text = { type: 'string' };
  const scopeSchema = { type: 'string', enum: [...scopes] };
  const kindSchema = { type: 'string', enum: [...kinds] };
  const score = { type: 'number', minimum: 0, maximum: 1 };
  const limit = { type: 'integer', minimum: 0 };
  const tools = [
    tool(
      'memory_search',
      'Recall relevant profiles and memories.',
      {
        query: text,
        scopes: { type: 'array', items: scopeSchema },
        entityId: text,
        kinds: { type: 'array', items: kindSchema },
        maxItems: limit,
        maxChars: limit,
      },
      [],
      async (input) => {
        const { query, scopes, kinds, maxItems, maxChars } = input;
        const entityId = entity(input);
        if (
          (entityId !== undefined && !nonempty(entityId)) ||
          (query !== undefined && typeof query !== 'string') ||
          (scopes !== undefined &&
            !(Array.isArray(scopes) && scopes.every(isScope))) ||
          (kinds !== undefined &&
            !(Array.isArray(kinds) && kinds.every(isKind))) ||
          (maxItems !== undefined && !budget(maxItems)) ||
          (maxChars !== undefined && !budget(maxChars))
        )
          return { ok: false, error: 'Invalid memory search options.' };
        const result = await engine.recall({
          entityId,
          query,
          scopes,
          kinds,
          maxItems,
          maxChars,
        });
        return { ok: true, ...result };
      },
    ),
    tool(
      'memory_save',
      'Save a durable experience, fact or reflection.',
      {
        subject: text,
        content: text,
        kind: kindSchema,
        scope: scopeSchema,
        entityId: text,
        tags: { type: 'array', items: text },
        importance: score,
      },
      ['subject', 'content'],
      async (input) => {
        const {
          subject,
          content,
          kind = 'episodic',
          scope = defaultScope,
          tags,
          importance,
        } = input;
        const entityId = entity(input);
        if (!nonempty(subject) || !nonempty(content))
          return {
            ok: false,
            error: 'Non-empty subject and content are required.',
          };
        if (
          !isKind(kind) ||
          !isScope(scope) ||
          (entityId !== undefined && !nonempty(entityId)) ||
          (tags !== undefined && !strings(tags)) ||
          (importance !== undefined && !fraction(importance))
        )
          return { ok: false, error: 'Invalid memory fields.' };
        const memory = await engine.remember({
          subject: subject.trim(),
          content: content.trim(),
          kind,
          scope,
          entityId,
          tags,
          importance,
        });
        return { ok: true, memory };
      },
    ),
    tool(
      'memory_upsert_profile',
      'Set or replace a profile fact by key.',
      {
        key: text,
        value: text,
        scope: scopeSchema,
        entityId: text,
        confidence: score,
      },
      ['key', 'value'],
      async (input) => {
        const { key, value, scope = defaultScope, confidence } = input;
        const entityId = entity(input);
        if (!nonempty(key) || !nonempty(value))
          return { ok: false, error: 'Non-empty key and value are required.' };
        if (
          !isScope(scope) ||
          (entityId !== undefined && !nonempty(entityId)) ||
          (confidence !== undefined && !fraction(confidence))
        )
          return { ok: false, error: 'Invalid profile fields.' };
        const profile = await engine.upsertProfile({
          key: key.trim(),
          value: value.trim(),
          scope,
          entityId,
          confidence,
        });
        return { ok: true, profile };
      },
    ),
  ];

  if (allowForget)
    tools.push(
      tool(
        'memory_forget',
        'Forget a memory or profile by ID. Set hard to permanently remove it.',
        {
          id: text,
          targetType: { type: 'string', enum: ['memory', 'profile'] },
          hard: { type: 'boolean' },
        },
        ['id'],
        async (input) => {
          const { id, targetType = 'memory', hard = false } = input;
          if (
            !nonempty(id) ||
            (targetType !== 'memory' && targetType !== 'profile') ||
            typeof hard !== 'boolean'
          )
            return { ok: false, error: 'Invalid id, targetType or hard flag.' };
          const owner =
            lockedEntityId === undefined
              ? undefined
              : { entityId: lockedEntityId };
          const forgotten =
            targetType === 'profile'
              ? await engine.forgetProfile(id, { hard, owner })
              : await engine.forgetMemory(id, { hard, owner });
          if (owner && !forgotten)
            return {
              ok: false,
              error: 'Forbidden: record does not belong to locked entity',
            };
          return { ok: true, forgotten, id };
        },
      ),
    );
  return tools;
}
