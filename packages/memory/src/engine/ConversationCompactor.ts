import type { Summarizer } from '../core/MemoryManager.js';
import type { MemoryMessage } from '../types/memory.js';

export interface ConversationCompactorOptions {
  maxMessages?: number;
  maxChars?: number;
  keepRecentMessages?: number;
  maxSummaryLength?: number;
}

export interface CompactionResult {
  messages: MemoryMessage[];
  compacted: boolean;
  summary?: string;
  compactedCount: number;
}

/** Bounds working context independently of persistent memory and elapsed time. */
export class ConversationCompactor {
  constructor(private readonly options: ConversationCompactorOptions = {}) {}

  async compact(
    messages: MemoryMessage[],
    summarizer?: Summarizer,
  ): Promise<CompactionResult> {
    const {
      maxMessages = 20,
      maxChars = 8000,
      keepRecentMessages = 6,
      maxSummaryLength = 400,
    } = this.options;
    const count = messages.length - Math.max(0, Math.floor(keepRecentMessages));
    if (
      count <= 0 ||
      (messages.length <= maxMessages &&
        messages.reduce((sum, message) => sum + message.content.length, 0) <=
          maxChars)
    ) {
      return { messages, compacted: false, compactedCount: 0 };
    }

    const older = messages.slice(0, count);
    const limit = Math.max(0, Math.floor(maxSummaryLength));
    const text = summarizer
      ? await summarizer.summarize(older, limit)
      : older.map((m) => `${m.role}: ${m.content}`).join('\n');
    const summary = text.slice(0, limit).replace(/[\uD800-\uDBFF]$/, '');
    return {
      messages: [
        { role: 'system', content: summary },
        ...messages.slice(count),
      ],
      compacted: true,
      summary,
      compactedCount: count,
    };
  }
}
