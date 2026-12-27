import { describe, expect, it, vi } from 'vitest';
import { ConversationCompactor, type MemoryMessage } from '../src/index.js';

const messages: MemoryMessage[] = Array.from({ length: 21 }, (_, i) => ({
  role: i % 2 ? 'assistant' : 'user',
  content: `Message ${i}`,
  timestamp: i,
}));

describe('ConversationCompactor', () => {
  it('keeps the same array at both limits regardless of timestamps', async () => {
    const input = messages.slice(0, 2);
    const summarize = vi.fn();
    const compactor = new ConversationCompactor({
      maxMessages: 2,
      maxChars: 18,
      keepRecentMessages: 1,
    });
    const result = await compactor.compact(input, { summarize });
    expect(result.messages).toBe(input);
    expect(result.compacted).toBe(false);
    expect(result.compactedCount).toBe(0);
    expect(summarize).not.toHaveBeenCalled();
  });

  it('summarizes only the older messages once over the count limit', async () => {
    const summarize = vi.fn().mockResolvedValue('Earlier topics');
    const result = await new ConversationCompactor().compact(messages, {
      summarize,
    });
    expect(summarize).toHaveBeenCalledWith(messages.slice(0, 15), 400);
    expect(result).toEqual({
      compacted: true,
      compactedCount: 15,
      summary: 'Earlier topics',
      messages: [
        { role: 'system', content: 'Earlier topics' },
        ...messages.slice(-6),
      ],
    });
    expect(result.messages[1]).toBe(messages[15]);
  });

  it('triggers on characters alone and bounds fallback text deterministically', async () => {
    const compactor = new ConversationCompactor({
      maxChars: 17,
      keepRecentMessages: 1,
      maxSummaryLength: 12,
    });
    const input = messages.slice(0, 2);
    const result = await compactor.compact(input);
    expect(result).toEqual(await compactor.compact(input));
    expect(result.compactedCount).toBe(1);
    expect(result.messages).toEqual([
      { role: 'system', content: 'user: Messag' },
      input[1],
    ]);
  });

  it('supports zero retained turns and trims a long summary without splitting an emoji', async () => {
    const compactor = new ConversationCompactor({
      maxMessages: 1,
      keepRecentMessages: 0,
      maxSummaryLength: 3,
    });
    const result = await compactor.compact(messages, {
      summarize: async () => 'ab😀cd',
    });
    expect(result.messages).toEqual([{ role: 'system', content: 'ab' }]);
    expect(result.compactedCount).toBe(messages.length);
  });

  it('does not discard protected recent messages when there is nothing older', async () => {
    const result = await new ConversationCompactor({ maxChars: 1 }).compact(
      messages.slice(0, 1),
    );
    expect(result.compacted).toBe(false);
  });
});
