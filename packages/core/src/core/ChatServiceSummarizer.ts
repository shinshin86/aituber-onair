import {
  DEFAULT_SUMMARY_PROMPT_TEMPLATE,
  type ChatService,
  type Message,
} from '@aituber-onair/chat';
import {
  createSummaryContext,
  summarizeWithFallback,
} from '../services/chat/providers/summarizerUtils.js';
import type { Summarizer } from './MemoryManager.js';

/**
 * Summarizer that sends summary requests through the chat service selected
 * for normal chat, so summaries use the same provider, model, endpoint, and
 * API key. Tool blocks in the response are ignored and never executed.
 */
export class ChatServiceSummarizer implements Summarizer {
  /**
   * @param getChatService Returns the chat service currently in use
   * @param defaultPromptTemplate Default prompt template for summarization
   */
  constructor(
    private readonly getChatService: () => ChatService,
    private readonly defaultPromptTemplate = DEFAULT_SUMMARY_PROMPT_TEMPLATE,
  ) {}

  async summarize(
    messages: Message[],
    maxLength = 256,
    customPrompt?: string,
  ): Promise<string> {
    const { systemPrompt, conversationText } = createSummaryContext(
      messages,
      maxLength,
      this.defaultPromptTemplate,
      customPrompt,
    );

    return summarizeWithFallback(messages, async () => {
      const { blocks } = await this.getChatService().chatOnce(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: conversationText },
        ],
        false,
        () => {},
        maxLength,
      );
      const summary = blocks
        .filter((block) => block.type === 'text')
        .map((block) => block.text)
        .join('');

      if (!summary.trim()) {
        throw new Error('The chat service returned no summary text.');
      }
      return summary;
    });
  }
}
