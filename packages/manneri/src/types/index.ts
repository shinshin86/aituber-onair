export interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  timestamp?: number;
}

import type { LocalizedPrompts, LocalizedPromptOverrides } from './prompts.js';

export interface ManneriConfig {
  similarityThreshold: number;
  /** @deprecated This field is not used in detection logic and will be removed in a future major version. */
  repetitionLimit: number;
  lookbackWindow: number;
  interventionCooldown: number;
  minMessageLength: number;
  excludeKeywords: string[];
  enableTopicTracking: boolean;
  enableKeywordAnalysis: boolean;
  allowedTopics?: string[];
  repetitionRoles?: Message['role'][];
  debugMode: boolean;
  // Language and prompt settings
  language?: string;
  customPrompts?: LocalizedPromptOverrides;
}

export interface SimilarityResult {
  score: number;
  isRepeated: boolean;
  matchedMessages: Message[];
}

export interface ConversationPattern {
  id: string;
  pattern: string;
  frequency: number;
  firstSeen: number;
  lastSeen: number;
  messages: Message[];
}

export interface TopicInfo {
  keywords: string[];
  score: number;
  confidence: number;
}

export interface DraftReviewResult {
  draft: string;
  analysis: AnalysisResult;
  shouldRewrite: boolean;
  suggestion?: DiversificationPrompt;
}

export type SignalType =
  | 'repeated_reply'
  | 'repeated_opening'
  | 'repeated_ending'
  | 'topic_bias'
  | 'repeated_user_message';
export interface StalenessSignal {
  type: SignalType;
  strength: number;
  count: number;
  evidence?: string;
  triggered: boolean;
}
export interface Staleness {
  score: number;
  level: 'fresh' | 'warming' | 'stale' | 'critical';
  primarySignal: StalenessSignal | null;
  signals: StalenessSignal[];
}
export interface AnalysisResult {
  staleness: Staleness;
  similarity: SimilarityResult;
  topics: TopicInfo[];
  patterns: ConversationPattern[];
  shouldIntervene: boolean;
  interventionReason: string;
  lastIntervention: number;
}

export interface DiversificationPrompt {
  content: string;
  type: 'topic_change' | 'pattern_break' | 'keyword_shift';
  priority: 'low' | 'medium' | 'high';
  context: string;
}

export interface TextAnalysisOptions {
  minWordLength: number;
  maxNgrams: number;
  includeStopWords: boolean;
  caseSensitive: boolean;
  language: 'ja' | 'en' | 'auto';
}

export interface StorageData {
  patterns: ConversationPattern[];
  interventions: number[];
  settings: Partial<ManneriConfig>;
  lastCleanup: number;
}

export interface ManneriEvent {
  pattern_detected: AnalysisResult;
  intervention_triggered: DiversificationPrompt;
  topic_changed: { oldTopics: string[]; newTopics: string[] };
  similarity_calculated: { score: number; threshold: number };
  config_updated: Partial<ManneriConfig>;
  storage_cleaned: { removedItems: number };
  save_success: { timestamp: number };
  save_error: { error: Error };
  load_success: { data: StorageData; timestamp: number };
  load_error: { error: Error };
  cleanup_completed: { removedItems: number; timestamp: number };
  cleanup_error: { error: Error };
}

export type ManneriEventHandler<T = unknown> = (data: T) => void;

export const DEFAULT_MANNERI_CONFIG: ManneriConfig = {
  similarityThreshold: 0.75,
  repetitionLimit: 3,
  lookbackWindow: 10,
  interventionCooldown: 300000,
  minMessageLength: 10,
  excludeKeywords: [
    'はい',
    'そうですね',
    'そうです',
    'いいえ',
    'yes',
    'no',
    'ok',
    'okay',
  ],
  enableTopicTracking: true,
  enableKeywordAnalysis: true,
  debugMode: false,
  language: 'ja',
  customPrompts: undefined,
};

// Export prompt types
export type {
  PromptTemplates,
  LocalizedPrompts,
  LocalizedPromptOverrides,
} from './prompts.js';

// Export persistence types
export type {
  PersistenceProvider,
  PersistenceConfig,
  PersistenceEvents,
} from './persistence.js';

// Re-export utility functions
export { getPromptTemplate, overridePrompts } from './prompts.js';
