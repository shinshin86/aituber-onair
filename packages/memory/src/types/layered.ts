export type MemoryScope = 'user' | 'viewer' | 'self' | 'session';
export type MemoryKind = 'episodic' | 'semantic' | 'reflection';

interface ScopedRecord {
  id: string;
  scope: MemoryScope;
  entityId?: string;
  createdAt: number;
  updatedAt: number;
  validFrom?: number;
  supersededBy?: string;
  active: boolean;
}

export interface ProfileFact extends ScopedRecord {
  key: string;
  value: string;
  confidence: number;
  source?: string;
}

export interface MemoryItem extends ScopedRecord {
  kind: MemoryKind;
  subject: string;
  content: string;
  tags: string[];
  importance: number;
  lastAccessedAt: number;
  accessCount: number;
  validUntil?: number;
  embedding?: number[];
  metadata?: Record<string, unknown>;
}

export type ProfileInput = Pick<
  ProfileFact,
  'scope' | 'entityId' | 'key' | 'value' | 'source' | 'validFrom'
> & { confidence?: number };

export type MemoryInput = Pick<
  MemoryItem,
  | 'kind'
  | 'scope'
  | 'entityId'
  | 'subject'
  | 'content'
  | 'validFrom'
  | 'validUntil'
  | 'embedding'
  | 'metadata'
> & {
  tags?: string[];
  importance?: number;
};

export type MemoryPatch = Partial<
  Pick<
    MemoryItem,
    'subject' | 'content' | 'tags' | 'importance' | 'validUntil' | 'metadata'
  >
>;

export interface LayeredMemorySnapshot {
  version: 1;
  profiles: ProfileFact[];
  items: MemoryItem[];
}

export interface LayeredMemoryStore {
  load(): Promise<LayeredMemorySnapshot>;
  save(snapshot: LayeredMemorySnapshot): Promise<void>;
  clear(): Promise<void>;
}

export interface EmbeddingProvider {
  embed(text: string): Promise<number[]>;
}

export interface PersonalMemoryEngineOptions {
  store?: LayeredMemoryStore;
  embeddingProvider?: EmbeddingProvider;
  now?: () => number;
  idGenerator?: () => string;
  defaultHalfLifeMs?: number;
  autoSave?: boolean;
}

export interface ScopeFilter {
  scopes?: MemoryScope[];
  entityId?: string;
  includeSelf?: boolean;
  includeSession?: boolean;
}

export interface MemoryFilter extends ScopeFilter {
  kinds?: MemoryKind[];
  includeInactive?: boolean;
}

export interface RecallOptions extends ScopeFilter {
  query?: string;
  queryEmbedding?: number[];
  kinds?: MemoryKind[];
  maxItems?: number;
  maxChars?: number;
  minScore?: number;
  now?: number;
  halfLifeMs?: number;
  touchOnRecall?: boolean;
}

export interface ScoredMemoryItem {
  item: MemoryItem;
  score: number;
  breakdown: {
    lexical: number;
    vector: number;
    recency: number;
    importance: number;
    reinforcement: number;
  };
}

export interface RecallResult {
  profiles: ProfileFact[];
  items: ScoredMemoryItem[];
  promptText: string;
}

export enum LayeredMemoryEvent {
  LOADED = 'loaded',
  SAVED = 'saved',
  PROFILE_UPSERTED = 'profileUpserted',
  PROFILE_FORGOTTEN = 'profileForgotten',
  MEMORY_ADDED = 'memoryAdded',
  MEMORY_UPDATED = 'memoryUpdated',
  MEMORY_SUPERSEDED = 'memorySuperseded',
  MEMORY_FORGOTTEN = 'memoryForgotten',
  RECALLED = 'recalled',
  CLEARED = 'cleared',
  ERROR = 'error',
}
