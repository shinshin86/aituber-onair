import type { PersonalMemoryEngine } from '../engine/PersonalMemoryEngine.js';
import type {
  MemoryItem,
  MemoryKind,
  MemoryScope,
  ProfileFact,
} from './layered.js';
import type { MemoryMessage } from './memory.js';

export type MemoryTextGenerator = (input: {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
}) => Promise<string>;

export interface ConversationTurn {
  messages: MemoryMessage[];
  scope?: MemoryScope;
  entityId?: string;
  source?: string;
  timestamp?: number;
}

export interface ExtractedProfileOperation {
  action: 'upsert';
  scope?: MemoryScope;
  key: string;
  value: string;
  confidence?: number;
}

export interface ExtractedMemoryOperation {
  action: 'add' | 'supersede' | 'forget';
  targetId?: string;
  kind?: MemoryKind;
  scope?: MemoryScope;
  subject?: string;
  content?: string;
  tags?: string[];
  importance?: number;
  validUntil?: number;
}

export interface ExtractionResult {
  profiles: ExtractedProfileOperation[];
  memories: ExtractedMemoryOperation[];
}

export interface IngestSummary {
  profilesUpserted: ProfileFact[];
  memoriesAdded: MemoryItem[];
  memoriesSuperseded: MemoryItem[];
  memoriesForgotten: string[];
  skipped?: boolean;
}

export interface ReflectionOptions {
  scope?: MemoryScope;
  entityId?: string;
  since?: number;
  maxSourceItems?: number;
  minSourceItems?: number;
  maxTokens?: number;
  customPrompt?: string;
}

export interface ReflectionResult {
  reflections: MemoryItem[];
  profileUpdates: ProfileFact[];
  analyzedCount: number;
  skipped?: boolean;
}

export interface AsyncMemoryPipelineOptions {
  engine: PersonalMemoryEngine;
  generator: MemoryTextGenerator;
  defaultScope?: MemoryScope;
  maxRecallContextItems?: number;
  maxExtractionTokens?: number;
  customExtractionPrompt?: string;
  customReflectionPrompt?: string;
}

export enum PipelineEvent {
  INGEST_STARTED = 'ingestStarted',
  INGEST_COMPLETED = 'ingestCompleted',
  INGEST_ERROR = 'ingestError',
  REFLECTION_COMPLETED = 'reflectionCompleted',
  REFLECTION_ERROR = 'reflectionError',
}
