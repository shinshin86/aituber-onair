import type { ChatType } from '@aituber-onair/chat';

/**
 * Memory storage interface for persistence
 * Implementations can use various storage mechanisms (LocalStorage, IndexedDB, files, etc.)
 */
export interface MemoryStorage {
  /**
   * Load memory records from storage
   * @returns Promise resolving to array of memory records
   */
  load(): Promise<MemoryRecord[]>;

  /**
   * Save memory records to storage
   * @param records Memory records to save
   * @returns Promise resolving when save is complete
   */
  save(records: MemoryRecord[]): Promise<void>;

  /**
   * Clear all stored memory records
   * @returns Promise resolving when clear is complete
   */
  clear(): Promise<void>;
}

/**
 * Memory record type
 */
export type MemoryType = 'short' | 'mid' | 'long';

/**
 * Memory record type
 */
export interface MemoryRecord {
  type: MemoryType;
  summary: string;
  timestamp: number;
}

/** Text-only messages shared with an optional external memory provider. */
export interface CoreMemoryMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  timestamp?: number;
}

export interface CoreMemoryRecallContext {
  query?: string;
  chatType?: string;
  chatLog: CoreMemoryMessage[];
  entityId?: string;
}

export interface CoreMemoryTurnContext {
  userMessage?: CoreMemoryMessage;
  assistantMessage: CoreMemoryMessage;
  chatType?: string;
  entityId?: string;
}

export interface CoreMemoryProvider {
  recallForPrompt(context: CoreMemoryRecallContext): Promise<string> | string;
  onTurnCompleted?(context: CoreMemoryTurnContext): Promise<void> | void;
  clear?(): Promise<void> | void;
}

export interface ProcessChatOptions {
  /** Application-supplied identity for external memory on this turn. */
  entityId?: string;
  chatType?: ChatType;
}

export interface ProcessVisionChatOptions {
  /** Application-supplied identity for external memory on this turn. */
  entityId?: string;
}

export interface ClearChatHistoryOptions {
  /** Override the instance default. This can erase memory for all viewers. */
  clearMemoryProvider?: boolean;
}
