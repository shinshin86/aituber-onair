import { afterEach, expect, it, vi } from 'vitest';
import {
  ChatServiceFactory,
  ENDPOINT_OPENROUTER_API,
  MODEL_MINIMAX_M4,
  MODEL_QWEN_QWEN_4_35B_A3B,
  type MessageWithVision,
} from '../../src';
import { ChatServiceHttpClient } from '../../src/utils/chatServiceHttpClient';

const user = { role: 'user', content: 'Hello' } as const;
const image: MessageWithVision = {
  role: 'user',
  content: [
    { type: 'text', text: 'Describe' },
    { type: 'image_url', image_url: { url: 'https://example.com/mock.png' } },
  ],
};
const response = (message: unknown) =>
  new Response(JSON.stringify({ choices: [{ message }] }));
const stream = (...deltas: Record<string, unknown>[]) =>
  new Response(
    deltas
      .map((delta) => `data: ${JSON.stringify({ choices: [{ delta }] })}\n\n`)
      .join('') + 'data: [DONE]\n\n',
  );

afterEach(() => vi.restoreAllMocks());

it.each([
  [MODEL_QWEN_QWEN_4_35B_A3B, { effort: 'none', exclude: true }],
  [MODEL_MINIMAX_M4, { effort: 'low' }],
] as const)(
  'uses Chat Completions with image input and model-specific reasoning for %s',
  async (model, reasoning) => {
    const post = vi
      .spyOn(ChatServiceHttpClient, 'post')
      .mockResolvedValueOnce(response({ content: 'Image reply' }))
      .mockResolvedValueOnce(
        stream({ content: 'Visible ' }, { content: 'reply' }),
      );
    const chat = ChatServiceFactory.createChatService('openrouter', {
      model,
      apiKey: 'mock-key',
      reasoning_effort: 'minimal',
      reasoningMaxTokens: 2048,
    });
    expect(
      ChatServiceFactory.getVisionSupportLevelForModel('openrouter', model),
    ).toBe('supported');
    const once = await chat.visionChatOnce!([image], false);
    expect(once.blocks).toEqual([{ type: 'text', text: 'Image reply' }]);
    expect(post.mock.calls[0][0]).toBe(ENDPOINT_OPENROUTER_API);
    expect(post.mock.calls[0][1]).toMatchObject({
      model,
      stream: false,
      messages: [image],
      reasoning,
    });
    expect(post.mock.calls[0][1].reasoning).toEqual(reasoning);
    expect(post.mock.calls[0][1]).not.toHaveProperty('provider');
    const complete = vi.fn(async () => {});
    await chat.processChat([user], () => {}, complete);
    expect(complete.mock.calls[0][0]).toBe('Visible reply');
    expect(post.mock.calls[1][1]).toMatchObject({ model, stream: true });
  },
);

it('continues an M4 reasoning/tool turn without leaking thought data across routes or service instances', async () => {
  const details = { type: 'reasoning.text', index: 0, text: 'Mock thought' };
  const post = vi
    .spyOn(ChatServiceHttpClient, 'post')
    .mockResolvedValueOnce(
      stream(
        { reasoning_details: [{ ...details, text: 'Mock ' }] },
        {
          reasoning_details: [{ index: 0, text: 'thought' }],
          tool_calls: [
            {
              index: 0,
              id: 'mock-call',
              type: 'function',
              function: { name: 'lookup', arguments: '{}' },
            },
          ],
        },
      ),
    )
    .mockImplementation(async () => response({ content: 'Done' }));
  const makeChat = (model: string, endpoint?: string, apiKey = 'mock-key') =>
    ChatServiceFactory.createChatService('openrouter', {
      model,
      endpoint,
      apiKey,
      tools: [{ name: 'lookup', parameters: { type: 'object' } }],
    });
  const chat = makeChat(MODEL_MINIMAX_M4);
  const partial = vi.fn();
  const result = await chat.chatOnce!([user], true, partial);
  expect(post.mock.calls[0][1].tool_choice).toBe('auto');
  expect(post.mock.calls[0][1].tools[0].function.name).toBe('lookup');
  expect(result.stop_reason).toBe('tool_use');
  expect(partial).not.toHaveBeenCalled();
  const assistant = result.assistant_message!;
  expect(JSON.stringify(assistant)).not.toContain('Mock thought');
  const messages = [
    user,
    assistant,
    { role: 'tool', content: 'Found', tool_call_id: 'mock-call' } as const,
  ];
  await chat.chatOnce!(messages, false);
  expect(post.mock.calls[1][1].messages[1].reasoning_details).toEqual([
    details,
  ]);
  await makeChat(MODEL_QWEN_QWEN_4_35B_A3B).chatOnce!(messages, false);
  await makeChat(MODEL_MINIMAX_M4, 'https://example.com/chat').chatOnce!(
    messages,
    false,
  );
  await makeChat(MODEL_MINIMAX_M4, undefined, 'another-mock-key').chatOnce!(
    messages,
    false,
  );
  expect(post.mock.calls[4][0]).toBe(post.mock.calls[1][0]);
  for (const request of post.mock.calls.slice(2)) {
    expect(JSON.stringify(request[1])).not.toContain('Mock thought');
  }
});

it('returns Qwen function calls and accepts the tool result continuation', async () => {
  const toolCall = {
    id: 'mock-qwen-call',
    type: 'function',
    function: { name: 'lookup', arguments: '{}' },
  } as const;
  const post = vi
    .spyOn(ChatServiceHttpClient, 'post')
    .mockResolvedValueOnce(response({ tool_calls: [toolCall] }))
    .mockResolvedValueOnce(response({ content: 'Done' }));
  const chat = ChatServiceFactory.createChatService('openrouter', {
    model: MODEL_QWEN_QWEN_4_35B_A3B,
    apiKey: 'mock-key',
    tools: [{ name: 'lookup', parameters: { type: 'object' } }],
  });
  const first = await chat.chatOnce!([user], false);
  expect(first.blocks).toEqual([
    { type: 'tool_use', id: toolCall.id, name: 'lookup', input: {} },
  ]);
  expect(post.mock.calls[0][1]).toMatchObject({
    reasoning: { effort: 'none' },
    tool_choice: 'auto',
  });
  const assistant = {
    role: 'assistant',
    content: '',
    tool_calls: [toolCall],
  } as const;
  const result = {
    role: 'tool',
    content: 'Found',
    tool_call_id: toolCall.id,
  } as const;
  const second = await chat.chatOnce!(
    [user, { ...assistant, tool_calls: [toolCall] }, result],
    false,
  );
  expect(post.mock.calls[1][1].messages).toEqual([user, assistant, result]);
  expect(second.blocks).toEqual([{ type: 'text', text: 'Done' }]);
});
