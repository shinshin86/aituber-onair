import { describe, expect, it, vi } from 'vitest';
import type {
  ChatService,
  Message,
  ToolChatCompletion,
} from '@aituber-onair/chat';
import { ChatServiceSummarizer } from '../../src/core/ChatServiceSummarizer';

function createChatService(completion: ToolChatCompletion) {
  return {
    provider: 'mock',
    getModel: vi.fn(),
    getVisionModel: vi.fn(),
    processChat: vi.fn(),
    processVisionChat: vi.fn(),
    chatOnce: vi.fn().mockResolvedValue(completion),
    visionChatOnce: vi.fn(),
  } satisfies ChatService;
}

const messages: Message[] = [{ role: 'user', content: 'A new topic' }];

describe('ChatServiceSummarizer', () => {
  it('joins only text blocks and accepts a custom prompt', async () => {
    // Arrange
    const service = createChatService({
      blocks: [
        { type: 'text', text: 'A short' },
        { type: 'tool_use', id: 'call-1', name: 'lookup', input: {} },
        { type: 'tool_result', tool_use_id: 'call-1', content: 'ignored' },
        { type: 'text', text: ' summary.' },
      ],
      stop_reason: 'tool_use',
    });
    const summarizer = new ChatServiceSummarizer(() => service);

    // Act
    const summary = await summarizer.summarize(
      messages,
      80,
      'Summarize in {maxLength} characters.',
    );

    // Assert
    expect(summary).toBe('A short summary.');
    expect(service.chatOnce).toHaveBeenCalledOnce();
    expect(service.chatOnce).toHaveBeenCalledWith(
      [
        { role: 'system', content: 'Summarize in 80 characters.' },
        { role: 'user', content: 'user: A new topic' },
      ],
      false,
      expect.any(Function),
      80,
    );
  });

  it('uses the fallback when the completion contains only tool calls', async () => {
    // Arrange
    const service = createChatService({
      blocks: [{ type: 'tool_use', id: 'call-1', name: 'lookup', input: {} }],
      stop_reason: 'tool_use',
    });
    const summarizer = new ChatServiceSummarizer(() => service);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      // Act
      const summary = await summarizer.summarize(messages);

      // Assert
      expect(summary).toBe('1 messages. Latest topic: A new topic...');
      expect(service.chatOnce).toHaveBeenCalledOnce();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('uses the service returned by its getter for each summary', async () => {
    // Arrange
    const first = createChatService({
      blocks: [{ type: 'text', text: 'First summary' }],
      stop_reason: 'end',
    });
    const second = createChatService({
      blocks: [{ type: 'text', text: 'Second summary' }],
      stop_reason: 'end',
    });
    const getService = vi
      .fn()
      .mockReturnValueOnce(first)
      .mockReturnValue(second);
    const summarizer = new ChatServiceSummarizer(() => getService());

    // Act
    const firstSummary = await summarizer.summarize(messages);
    const secondSummary = await summarizer.summarize(messages);

    // Assert
    expect(firstSummary).toBe('First summary');
    expect(secondSummary).toBe('Second summary');
    expect(first.chatOnce).toHaveBeenCalledOnce();
    expect(second.chatOnce).toHaveBeenCalledOnce();
  });
});
