import { afterEach, describe, expect, it, vi } from 'vitest';
import { MODEL_GEMINI_4_NEON, MODEL_GEMINI_HELIUM } from '../../src/constants';
import { GeminiChatService } from '../../src/services/providers/gemini/GeminiChatService';
import type { Message, ToolChatCompletion } from '../../src/types';
import { ChatServiceHttpClient } from '../../src/utils/chatServiceHttpClient';

const user: Message = { role: 'user', content: 'Hello' };
const thought = { thought: true, text: 'Hidden summary' };
const spoken = { text: 'One moment', thoughtSignature: 'mock-text-signature' };
const call = {
  functionCall: {
    id: 'mock-call',
    name: 'lookup',
    args: { functionCall: 'unchanged key' },
  },
  thoughtSignature: 'mock-call-signature',
};
const empty = { text: '', thoughtSignature: 'mock-empty-signature' };
const reply = { text: 'Done' };

const responseBody = (parts: unknown[]) =>
  JSON.stringify({ candidates: [{ content: { parts } }] });
const respond = (stream: boolean, parts: unknown[]) =>
  new Response(
    stream
      ? parts.map((part) => `data: ${responseBody([part])}\n\n`).join('')
      : responseBody(parts),
  );

afterEach(() => vi.restoreAllMocks());

describe('Gemini Helium native history', () => {
  it.each([false, true])(
    'passes signed history to the high-level completion callback (vision=%s)',
    async (vision) => {
      const post = vi
        .spyOn(ChatServiceHttpClient, 'post')
        .mockResolvedValueOnce(respond(true, [thought, spoken, empty]))
        .mockResolvedValueOnce(respond(true, [reply]));
      const service = new GeminiChatService(
        'test-key',
        MODEL_GEMINI_HELIUM,
        MODEL_GEMINI_HELIUM,
      );
      const partial = vi.fn();
      const complete = vi.fn(
        async (_text: string, _turn?: ToolChatCompletion) => {},
      );
      if (vision) {
        await service.processVisionChat(
          [{ role: 'user', content: [{ type: 'text', text: user.content }] }],
          partial,
          complete,
        );
      } else {
        await service.processChat([user], partial, complete);
      }
      expect(partial.mock.calls).toEqual([[spoken.text]]);
      const [text, turn] = complete.mock.calls[0];
      expect(text).toBe(spoken.text);
      const assistant = turn?.assistant_message;
      if (!assistant) throw new Error('Expected high-level assistant history');
      expect(JSON.stringify(assistant)).not.toContain(thought.text);
      await service.chatOnce([user, assistant, user], true);
      expect(post.mock.calls[1][1].contents[1]).toEqual({
        role: 'model',
        parts: [thought, spoken, empty],
      });
    },
  );

  it.each([false, true])(
    'replays ordered signed text and calls, keeping thought text hidden (stream=%s)',
    async (stream) => {
      const parts = [thought, spoken, call, empty];
      const post = vi
        .spyOn(ChatServiceHttpClient, 'post')
        .mockResolvedValueOnce(respond(stream, parts))
        .mockResolvedValueOnce(respond(stream, [reply]));
      const service = new GeminiChatService(
        'test-key',
        MODEL_GEMINI_HELIUM,
        MODEL_GEMINI_HELIUM,
        [{ name: 'lookup', parameters: { type: 'object' } }],
      );
      const partial = vi.fn();
      const turn = await service.chatOnce([user], stream, partial);
      expect(partial.mock.calls).toEqual(stream ? [[spoken.text]] : []);
      expect(turn.blocks).toEqual([
        { type: 'text', text: spoken.text },
        {
          type: 'tool_use',
          id: 'mock-call',
          name: 'lookup',
          input: call.functionCall.args,
        },
      ]);
      expect(turn.assistant_message?.content).toBe(spoken.text);
      const assistant = turn.assistant_message;
      if (!assistant) throw new Error('Expected native assistant history');
      expect(JSON.stringify(assistant)).not.toContain(thought.text);
      await service.visionChatOnce(
        [
          { role: 'user', content: [{ type: 'text', text: user.content }] },
          { ...assistant },
          { role: 'tool', content: '7', tool_call_id: 'mock-call' },
        ],
        stream,
      );
      const sent = post.mock.calls[1][1].contents;
      expect(sent[1]).toEqual({ role: 'model', parts });
      expect(sent[2]).toEqual({
        role: 'user',
        parts: [
          {
            functionResponse: {
              id: 'mock-call',
              name: 'lookup',
              response: { content: 7 },
            },
          },
        ],
      });
    },
  );

  it.each([
    [MODEL_GEMINI_HELIUM, MODEL_GEMINI_4_NEON],
    [MODEL_GEMINI_4_NEON, MODEL_GEMINI_HELIUM],
  ])(
    'does not forward %s signatures to %s on the same service',
    async (model, visionModel) => {
      const post = vi
        .spyOn(ChatServiceHttpClient, 'post')
        .mockResolvedValueOnce(respond(false, [spoken, call]))
        .mockResolvedValueOnce(respond(false, [reply]));
      const service = new GeminiChatService('test-key', model, visionModel);
      const turn = await service.chatOnce([user], false);
      const assistant = turn.assistant_message ?? {
        role: 'assistant',
        content: spoken.text,
        tool_calls: [
          {
            id: 'mock-call',
            type: 'function' as const,
            function: {
              name: 'lookup',
              arguments: JSON.stringify(call.functionCall.args),
            },
          },
        ],
      };
      await service.visionChatOnce(
        [
          { role: 'user', content: [{ type: 'text', text: user.content }] },
          assistant,
          { role: 'tool', content: '7', tool_call_id: 'mock-call' },
        ],
        false,
      );
      expect(JSON.stringify(post.mock.calls[1][1])).not.toContain(
        'mock-text-signature',
      );
      expect(JSON.stringify(post.mock.calls[1][1])).not.toContain(
        'mock-call-signature',
      );
    },
  );
});
