import { EventEmitter } from '../core/EventEmitter.js';
import { emptySnapshot } from '../storage/InMemoryLayeredStore.js';
import {
  LayeredMemoryEvent as Event,
  type LayeredMemorySnapshot,
  type MemoryFilter,
  type MemoryInput,
  type MemoryItem,
  type MemoryPatch,
  type MemoryScope,
  type PersonalMemoryEngineOptions,
  type ProfileFact,
  type ProfileInput,
  type RecallOptions,
  type RecallResult,
  type ScopeFilter,
  type ScoredMemoryItem,
} from '../types/layered.js';
import {
  fitPrompt,
  isCurrent,
  matchesScope,
  rankMemories,
  unit,
} from './recall.js';

// Check ownership inside the mutation queue, after any pending imports.
type Owner = { entityId?: string };
type ForgetOptions = { hard?: boolean; owner?: Owner };

type ProfileKey = Pick<ProfileFact, 'scope' | 'key' | 'entityId'>;

function sameProfile(a: ProfileKey, b: ProfileKey): boolean {
  return (
    a.scope === b.scope &&
    (a.entityId ?? '') === (b.entityId ?? '') &&
    a.key === b.key
  );
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const byId = new Map(current.map((record) => [record.id, record]));
  for (const record of incoming) byId.set(record.id, record);
  return [...byId.values()];
}

function validateSnapshot(snapshot: LayeredMemorySnapshot) {
  if (
    snapshot?.version !== 1 ||
    !Array.isArray(snapshot.profiles) ||
    !Array.isArray(snapshot.items)
  )
    throw new TypeError('Expected a version 1 layered memory snapshot.');
}

export class PersonalMemoryEngine extends EventEmitter {
  private state = emptySnapshot();
  private readonly now: () => number;
  private readonly id: () => string;
  private hydration: Promise<void>;
  private pending = Promise.resolve();

  constructor(private readonly options: PersonalMemoryEngineOptions = {}) {
    super();
    this.now = options.now ?? Date.now;
    this.id =
      options.idGenerator ??
      (() =>
        globalThis.crypto?.randomUUID?.() ??
        `${this.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
    this.hydration = this.load();
  }

  // Serialize hydration, mutations and persistence so a slow save cannot
  // overwrite a newer snapshot. Keep the queue usable after a rejection.
  private run<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.pending.then(operation);
    this.pending = result.then(
      () => undefined,
      (error) => this.emit(Event.ERROR, error),
    );
    return result;
  }

  ready(): Promise<void> {
    return this.hydration;
  }

  load(): Promise<void> {
    this.hydration = this.run(async () => {
      if (this.options.store) {
        const snapshot = await this.options.store.load();
        validateSnapshot(snapshot);
        this.state = structuredClone(snapshot);
      }
      this.emit(Event.LOADED, this.exportSnapshot());
    });
    return this.hydration;
  }

  private whenReady<T>(operation: () => Promise<T>): Promise<T> {
    // Capture the load ahead of this operation, never a later queued reload.
    const ready = this.ready();
    return this.run(async () => {
      await ready;
      return operation();
    });
  }

  private change<T>(operation: () => T | Promise<T>): Promise<T> {
    return this.whenReady(async () => {
      const result = await operation();
      // A refused or missing target must not trigger a storage write.
      if (result !== false && this.options.autoSave !== false)
        await this.persist();
      return structuredClone(result);
    });
  }

  private async persist(): Promise<void> {
    if (!this.options.store) return;
    await this.options.store.save(this.exportSnapshot());
    this.emit(Event.SAVED);
  }

  save(): Promise<void> {
    return this.whenReady(() => this.persist());
  }

  upsertProfile(data: ProfileInput): Promise<ProfileFact> {
    const input = { ...data };
    return this.change(() => {
      const now = this.now();
      const fact: ProfileFact = {
        ...input,
        id: this.id(),
        active: true,
        createdAt: now,
        updatedAt: now,
        confidence: unit(input.confidence ?? 1),
      };
      for (const previous of this.state.profiles) {
        if (previous.active && sameProfile(previous, fact))
          this.retire(previous, now, fact.id);
      }
      this.state.profiles.push(fact);
      this.emit(Event.PROFILE_UPSERTED, structuredClone(fact));
      return fact;
    });
  }

  private retire(
    record: ProfileFact | MemoryItem,
    now: number,
    nextId?: string,
  ) {
    record.active = false;
    record.updatedAt = now;
    if (nextId !== undefined) record.supersededBy = nextId;
  }

  getActiveProfiles(filter: ScopeFilter = {}): ProfileFact[] {
    const now = this.now();
    return structuredClone(
      this.state.profiles.filter(
        (fact) => matchesScope(fact, filter) && isCurrent(fact, now),
      ),
    );
  }

  getProfileHistory(
    scope: MemoryScope,
    key: string,
    entityId?: string,
  ): ProfileFact[] {
    return structuredClone(
      this.state.profiles
        .filter((fact) => sameProfile(fact, { scope, key, entityId }))
        .sort((a, b) => a.createdAt - b.createdAt),
    );
  }

  private forget(
    records: (MemoryItem | ProfileFact)[],
    id: string,
    hard: boolean,
    event: Event,
    owner?: Owner,
  ) {
    const index = records.findIndex((record) => record.id === id);
    if (index < 0) return false;
    const record = records[index];
    if (owner && record.entityId !== owner.entityId) return false;
    if (hard) records.splice(index, 1);
    else this.retire(record, this.now());
    this.emit(event, structuredClone(record));
    return true;
  }

  forgetProfile(
    id: string,
    { hard = false, owner }: ForgetOptions = {},
  ): Promise<boolean> {
    return this.change(() =>
      this.forget(
        this.state.profiles,
        id,
        hard,
        Event.PROFILE_FORGOTTEN,
        owner,
      ),
    );
  }

  private async makeItem(input: MemoryInput): Promise<MemoryItem> {
    const now = this.now();
    const item: MemoryItem = {
      ...input,
      id: this.id(),
      createdAt: now,
      updatedAt: now,
      lastAccessedAt: now,
      accessCount: 0,
      active: true,
      tags: input.tags ?? [],
      importance: unit(input.importance ?? 0.5),
    };
    if (!item.embedding && this.options.embeddingProvider)
      item.embedding = await this.embed(item);
    return item;
  }

  private async embed(item: MemoryItem) {
    const vector = await this.options.embeddingProvider?.embed(
      `${item.subject}\n${item.content}`,
    );
    return vector?.slice();
  }

  remember(data: MemoryInput): Promise<MemoryItem> {
    const input = structuredClone(data);
    return this.change(async () => {
      const item = await this.makeItem(input);
      this.state.items.push(item);
      this.emit(Event.MEMORY_ADDED, structuredClone(item));
      return item;
    });
  }

  private findItem(id: string): MemoryItem {
    const item = this.state.items.find((record) => record.id === id);
    if (!item) throw new Error(`Unknown memory ID: ${id}`);
    return item;
  }

  updateMemory(id: string, changes: MemoryPatch): Promise<MemoryItem> {
    const patch = structuredClone(changes);
    return this.change(async () => {
      const item = this.findItem(id);
      const updated = { ...item, updatedAt: this.now() };
      if (patch.subject !== undefined) updated.subject = patch.subject;
      if (patch.content !== undefined) updated.content = patch.content;
      if (patch.tags !== undefined) updated.tags = patch.tags;
      if (patch.importance !== undefined)
        updated.importance = unit(patch.importance);
      if ('validUntil' in patch) updated.validUntil = patch.validUntil;
      if ('metadata' in patch) updated.metadata = patch.metadata;
      if (
        updated.content !== item.content ||
        updated.subject !== item.subject
      ) {
        updated.embedding = await this.embed(updated);
      }
      Object.assign(item, updated);
      this.emit(Event.MEMORY_UPDATED, structuredClone(item));
      return item;
    });
  }

  supersedeMemory(
    oldId: string,
    data: MemoryInput,
    owner: Owner,
  ): Promise<MemoryItem | undefined>;
  supersedeMemory(oldId: string, data: MemoryInput): Promise<MemoryItem>;
  supersedeMemory(
    oldId: string,
    data: MemoryInput,
    owner?: Owner,
  ): Promise<MemoryItem | undefined> {
    const nextInput = structuredClone(data);
    return this.change(async () => {
      const previous = this.state.items.find((item) => item.id === oldId);
      if (
        owner &&
        (!previous || !previous.active || previous.entityId !== owner.entityId)
      )
        return undefined;
      if (!previous) throw new Error(`Unknown memory ID: ${oldId}`);
      const next = await this.makeItem(nextInput);
      this.retire(previous, next.createdAt, next.id);
      this.state.items.push(next);
      this.emit(
        Event.MEMORY_SUPERSEDED,
        structuredClone(previous),
        structuredClone(next),
      );
      return next;
    });
  }

  forgetMemory(
    id: string,
    { hard = false, owner }: ForgetOptions = {},
  ): Promise<boolean> {
    return this.change(() =>
      this.forget(this.state.items, id, hard, Event.MEMORY_FORGOTTEN, owner),
    );
  }

  listMemories(filter: MemoryFilter = {}): MemoryItem[] {
    const now = this.now();
    return structuredClone(
      this.state.items.filter(
        (item) =>
          matchesScope(item, filter) &&
          (filter.includeInactive || isCurrent(item, now)) &&
          (!filter.kinds || filter.kinds.includes(item.kind)),
      ),
    );
  }

  recall(request: RecallOptions = {}): Promise<RecallResult> {
    // A caller may reuse a request object for a different viewer immediately.
    const options = structuredClone(request);
    return this.whenReady(async () => {
      const now = options.now ?? this.now();
      const queryEmbedding =
        options.queryEmbedding ??
        (options.query?.trim()
          ? await this.options.embeddingProvider?.embed(options.query)
          : undefined);
      const profiles = this.state.profiles.filter(
        (fact) => matchesScope(fact, options) && isCurrent(fact, now),
      );
      const ranked = rankMemories(
        this.state.items,
        {
          ...options,
          queryEmbedding,
          halfLifeMs: options.halfLifeMs ?? this.options.defaultHalfLifeMs,
        },
        now,
      );
      const result = fitPrompt(
        profiles,
        ranked,
        options.maxChars,
        options.maxItems,
      );
      if (options.touchOnRecall !== false && result.items.length) {
        for (const { item } of result.items) {
          item.lastAccessedAt = now;
          item.accessCount++;
        }
        if (this.options.autoSave !== false) await this.persist();
      }
      this.emit(Event.RECALLED, structuredClone(result));
      return structuredClone(result);
    });
  }

  formatForPrompt(
    profiles: ProfileFact[],
    items: ScoredMemoryItem[],
    options: { maxChars?: number } = {},
  ): string {
    const now = this.now();
    return fitPrompt(
      profiles.filter((p) => isCurrent(p, now)),
      items.filter(({ item }) => isCurrent(item, now)),
      options.maxChars,
      items.length,
    ).promptText;
  }

  exportSnapshot(): LayeredMemorySnapshot {
    return structuredClone(this.state);
  }

  importSnapshot(
    snapshot: LayeredMemorySnapshot,
    { merge = false } = {},
  ): Promise<void> {
    const incoming = structuredClone(snapshot);
    return this.change(() => {
      validateSnapshot(incoming);
      if (!merge) {
        this.state = incoming;
        return;
      }
      for (const fact of incoming.profiles) {
        if (!fact.active) continue;
        for (const previous of this.state.profiles) {
          if (
            previous.active &&
            previous.id !== fact.id &&
            sameProfile(previous, fact)
          )
            this.retire(previous, this.now(), fact.id);
        }
      }
      this.state.profiles = mergeById(this.state.profiles, incoming.profiles);
      this.state.items = mergeById(this.state.items, incoming.items);
    });
  }

  exportMarkdown(): string {
    const sections = ['# Personal Memory'];
    const profiles = this.getActiveProfiles();
    const items = this.listMemories();
    for (const scope of ['user', 'viewer', 'self', 'session']) {
      const lines: string[] = [];
      for (const fact of profiles) {
        if (fact.scope === scope)
          lines.push(
            `- ${fact.entityId ? `[${fact.entityId}] ` : ''}${fact.key}: ${fact.value}`,
          );
      }
      for (const item of items) {
        if (item.scope === scope)
          lines.push(
            `- ${item.entityId ? `[${item.entityId}] ` : ''}${item.subject}: ${item.content}`,
          );
      }
      if (lines.length) sections.push(`## ${scope}\n\n${lines.join('\n')}`);
    }
    return sections.join('\n\n');
  }

  clear(): Promise<void> {
    return this.run(async () => {
      await this.options.store?.clear();
      this.state = emptySnapshot();
      this.emit(Event.CLEARED);
    });
  }
}
