import { ChatService } from '../../ChatService.js';
import {
  CoreToolChatBlock,
  Message,
  MessageWithVision,
  ToolChatCompletion,
  ToolDefinition,
  MCPServerConfig,
  ClaudeMCPToolUseBlock,
  ClaudeMCPToolResultBlock,
} from '../../../types/index.js';
import {
  ENDPOINT_CLAUDE_API,
  MODEL_CLAUDE_4_5_HAIKU,
  getDefaultClaudeReasoningEffort,
  CLAUDE_VISION_SUPPORTED_MODELS,
  getClaudeSupportedReasoningEfforts,
} from '../../../constants/index.js';
import type { ClaudeReasoningEffort } from '../../../constants/claude.js';
import {
  ChatResponseLength,
  getMaxTokensForResponseLength,
} from '../../../constants/chat.js';
import { ChatServiceHttpClient } from '../../../utils/chatServiceHttpClient.js';
import { processChatWithOptionalTools } from '../../../utils/index.js';
import {
  convertMessagesToClaudeFormat,
  convertVisionMessagesToClaudeFormat,
  extractClaudeSystemPrompt,
} from './claudeMessageConverter.js';

export interface ClaudeToolResultBlock {
  type: 'tool_result';
  tool_use_id: string;
  content: string;
}

type ClaudeToolChatBlock =
  | CoreToolChatBlock
  | ClaudeMCPToolUseBlock
  | ClaudeMCPToolResultBlock;
// type ClaudeCompletion = ToolChatCompletion<ClaudeToolChatBlock>;

// Internal extended completion type for MCP support
type ClaudeInternalCompletion = {
  blocks: ClaudeToolChatBlock[];
  providerContent: Record<string, any>[];
  stop_reason: 'tool_use' | 'end';
  finish_reason?: string;
  stop_details?: {
    type?: string;
    category?: string | null;
    explanation?: string | null;
    [key: string]: any;
  } | null;
};

/**
 * Claude implementation of ChatService
 */
export class ClaudeChatService implements ChatService {
  /** Provider name */
  readonly provider: string = 'claude';

  private apiKey: string;
  private model: string;
  private visionModel: string;
  private tools: ToolDefinition[];
  private mcpServers: MCPServerConfig[];
  private responseLength?: ChatResponseLength;
  private reasoningEffort?: ClaudeReasoningEffort;

  /**
   * Constructor
   * @param apiKey Anthropic API key
   * @param model Name of the model to use
   * @param visionModel Name of the vision model
   * @param tools Array of tool definitions
   * @param mcpServers Array of MCP server configurations (optional)
   * @throws Error if the vision model doesn't support vision capabilities
   */
  constructor(
    apiKey: string,
    model: string = MODEL_CLAUDE_4_5_HAIKU,
    visionModel: string = MODEL_CLAUDE_4_5_HAIKU,
    tools: ToolDefinition[] = [],
    mcpServers: MCPServerConfig[] = [],
    responseLength?: ChatResponseLength,
    reasoningEffort?: ClaudeReasoningEffort,
  ) {
    this.apiKey = apiKey;
    this.model = model || MODEL_CLAUDE_4_5_HAIKU;
    this.visionModel = visionModel || MODEL_CLAUDE_4_5_HAIKU;
    this.tools = tools;
    this.mcpServers = mcpServers;
    this.responseLength = responseLength;
    this.reasoningEffort = reasoningEffort;

    // Validate vision model supports vision capabilities
    if (!CLAUDE_VISION_SUPPORTED_MODELS.includes(this.visionModel)) {
      throw new Error(
        `Model ${this.visionModel} does not support vision capabilities.`,
      );
    }
  }

  /**
   * Get the current model name
   * @returns Model name
   */
  getModel(): string {
    return this.model;
  }

  /**
   * Get the current vision model name
   * @returns Vision model name
   */
  getVisionModel(): string {
    return this.visionModel;
  }

  /**
   * Get configured MCP servers
   * @returns Array of MCP server configurations
   */
  getMCPServers(): MCPServerConfig[] {
    return this.mcpServers;
  }

  /**
   * Add MCP server configuration
   * @param serverConfig MCP server configuration
   */
  addMCPServer(serverConfig: MCPServerConfig): void {
    this.mcpServers.push(serverConfig);
  }

  /**
   * Remove MCP server by name
   * @param serverName Name of the server to remove
   */
  removeMCPServer(serverName: string): void {
    this.mcpServers = this.mcpServers.filter(
      (server) => server.name !== serverName,
    );
  }

  /**
   * Check if MCP servers are configured
   * @returns True if MCP servers are configured
   */
  hasMCPServers(): boolean {
    return this.mcpServers.length > 0;
  }

  /**
   * Process chat messages
   * @param messages Array of messages to send
   * @param onPartialResponse Callback to receive each part of streaming response
   * @param onCompleteResponse Callback to execute when response is complete
   */
  async processChat(
    messages: Message[],
    onPartialResponse: (text: string) => void,
    onCompleteResponse: (
      text: string,
      completion?: ToolChatCompletion,
    ) => Promise<void>,
  ): Promise<void> {
    await processChatWithOptionalTools({
      hasTools: this.tools.length > 0 || this.mcpServers.length > 0,
      runWithoutTools: async () => {
        const res = await this.callClaude(messages, this.model, true);
        return this.convertToStandardCompletion(
          await this.parseStream(res, onPartialResponse),
        );
      },
      runWithTools: () => this.chatOnce(messages, true, onPartialResponse),
      onCompleteResponse,
      toolErrorMessage:
        'processChat received tool_calls. ChatProcessor must use chatOnce() loop when tools are enabled.',
    });
  }

  /**
   * Process chat messages with images
   * @param messages Array of messages to send (including images)
   * @param onPartialResponse Callback to receive each part of streaming response
   * @param onCompleteResponse Callback to execute when response is complete
   */
  async processVisionChat(
    messages: MessageWithVision[],
    onPartialResponse: (text: string) => void,
    onCompleteResponse: (
      text: string,
      completion?: ToolChatCompletion,
    ) => Promise<void>,
  ): Promise<void> {
    await processChatWithOptionalTools({
      hasTools: this.tools.length > 0 || this.mcpServers.length > 0,
      runWithoutTools: async () => {
        const res = await this.callClaude(messages, this.visionModel, true);
        return this.convertToStandardCompletion(
          await this.parseStream(res, onPartialResponse),
        );
      },
      runWithTools: () => this.visionChatOnce(messages),
      onCompleteResponse,
      toolErrorMessage:
        'processVisionChat received tool_calls. ChatProcessor must use chatOnce() loop when tools are enabled.',
    });
  }

  /**
   * Call Claude API
   * @param messages Array of messages to send
   * @param model Model name
   * @param stream Whether to stream the response
   * @param maxTokens Maximum tokens for response (optional)
   * @returns Response
   */
  private async callClaude(
    messages: (Message | MessageWithVision)[],
    model: string,
    stream: boolean,
    maxTokens?: number,
  ): Promise<Response> {
    const system = extractClaudeSystemPrompt(messages);
    const content = messages.filter((m) => m.role !== 'system');

    const hasVision = content.some(
      (m) =>
        Array.isArray((m as any).content) &&
        (m as any).content.some(
          (b: any) => b.type === 'image_url' || b.type === 'image',
        ),
    );

    const body: any = {
      model,
      system,
      messages: hasVision
        ? convertVisionMessagesToClaudeFormat(content as MessageWithVision[])
        : convertMessagesToClaudeFormat(content as Message[]),
      stream,
      max_tokens:
        maxTokens !== undefined
          ? maxTokens
          : getMaxTokensForResponseLength(this.responseLength),
    };

    // Send the package's low default instead of relying on the API default.
    const reasoningEffort =
      this.reasoningEffort ?? getDefaultClaudeReasoningEffort(model);
    if (
      reasoningEffort !== undefined &&
      getClaudeSupportedReasoningEfforts(model).includes(reasoningEffort)
    ) {
      body.output_config = { effort: reasoningEffort };
    }

    if (this.tools.length) {
      body.tools = this.tools.map((t) => ({
        name: t.name,
        description: t.description,
        input_schema: t.parameters,
      }));

      body.tool_choice = { type: 'auto' };
    }

    // Add MCP servers if configured
    if (this.mcpServers.length > 0) {
      body.mcp_servers = this.mcpServers;
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-api-key': this.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    };

    // Add beta header if MCP servers are configured
    if (this.mcpServers.length > 0) {
      headers['anthropic-beta'] = 'mcp-client-2025-04-04';
    }

    const res = await ChatServiceHttpClient.post(
      ENDPOINT_CLAUDE_API,
      body,
      headers,
    );
    return res;
  }

  /**
   * Parse stream response
   * @param res Response
   * @param onPartial Callback to receive each part of streaming response
   * @returns ClaudeInternalCompletion
   */
  private async parseStream(
    res: Response,
    onPartial: (t: string) => void,
  ): Promise<ClaudeInternalCompletion> {
    const reader = res.body!.getReader();
    const dec = new TextDecoder();

    const textBlocks: ClaudeToolChatBlock[] = [];
    const providerBlocks = new Map<number, Record<string, any>>();
    const toolCalls = new Map<
      number,
      { id: string; name: string; args: string; server_name?: string }
    >();
    let finishReason: string | undefined;
    let stopDetails: ClaudeInternalCompletion['stop_details'];

    let buf = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });

      let nl;
      while ((nl = buf.indexOf('\n')) !== -1) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line.startsWith('data:')) continue;

        const payload = line.slice(5).trim();
        if (payload === '[DONE]') break;

        const ev = JSON.parse(payload);

        if (ev.type === 'message_delta') {
          if (typeof ev.delta?.stop_reason === 'string') {
            finishReason = ev.delta.stop_reason;
          }
          if (
            ev.delta?.stop_details !== undefined ||
            ev.stop_details !== undefined
          ) {
            stopDetails = ev.delta?.stop_details ?? ev.stop_details;
          }
        }

        if (
          ev.type === 'content_block_start' &&
          ev.content_block &&
          typeof ev.index === 'number'
        ) {
          providerBlocks.set(ev.index, { ...ev.content_block });
        }

        /* content delta */
        if (
          ev.type === 'content_block_delta' &&
          ev.delta?.type === 'text_delta'
        ) {
          onPartial(ev.delta.text);
          textBlocks.push({ type: 'text', text: ev.delta.text });

          const block = providerBlocks.get(ev.index);
          if (block?.type === 'text') {
            block.text = `${block.text ?? ''}${ev.delta.text}`;
          }
        }

        if (
          ev.type === 'content_block_delta' &&
          ev.delta?.type === 'thinking_delta'
        ) {
          const block = providerBlocks.get(ev.index);
          if (block?.type === 'thinking') {
            block.thinking = `${block.thinking ?? ''}${ev.delta.thinking ?? ''}`;
          }
        }

        if (
          ev.type === 'content_block_delta' &&
          ev.delta?.type === 'signature_delta'
        ) {
          const block = providerBlocks.get(ev.index);
          if (block?.type === 'thinking') {
            block.signature = `${block.signature ?? ''}${
              ev.delta.signature ?? ''
            }`;
          }
        }

        /* tool_call delta */
        if (
          ev.type === 'content_block_start' &&
          ev.content_block?.type === 'tool_use'
        ) {
          toolCalls.set(ev.index, {
            id: ev.content_block.id,
            name: ev.content_block.name,
            args: '',
          });
        } else if (
          ev.type === 'content_block_start' &&
          ev.content_block?.type === 'mcp_tool_use'
        ) {
          // Handle MCP tool use
          toolCalls.set(ev.index, {
            id: ev.content_block.id,
            name: ev.content_block.name,
            args: '',
            server_name: ev.content_block.server_name,
          });
        } else if (
          ev.type === 'content_block_start' && // case of non-stream
          ev.content_block?.type === 'tool_result'
        ) {
          textBlocks.push({
            type: 'tool_result',
            tool_use_id: ev.content_block.tool_use_id,
            content: ev.content_block.content ?? '',
          });
        } else if (
          ev.type === 'content_block_start' &&
          ev.content_block?.type === 'mcp_tool_result'
        ) {
          // Handle MCP tool result
          textBlocks.push({
            type: 'mcp_tool_result',
            tool_use_id: ev.content_block.tool_use_id,
            is_error: ev.content_block.is_error ?? false,
            content: ev.content_block.content ?? [],
          });
        }

        /* case of input_json_delta */
        if (
          ev.type === 'content_block_delta' &&
          ev.delta?.type === 'input_json_delta'
        ) {
          const entry = toolCalls.get(ev.index);
          if (entry) entry.args += ev.delta.partial_json || '';
        }

        /* case of content_block_stop */
        if (ev.type === 'content_block_stop' && toolCalls.has(ev.index)) {
          const { id, name, args, server_name } = toolCalls.get(ev.index)!;
          const input = JSON.parse(args || '{}');
          const providerBlock = providerBlocks.get(ev.index);
          if (providerBlock) {
            providerBlock.input = input;
          }

          if (server_name) {
            // MCP tool use
            textBlocks.push({
              type: 'mcp_tool_use',
              id,
              name,
              server_name,
              input,
            });
          } else {
            // Standard tool use
            textBlocks.push({
              type: 'tool_use',
              id,
              name,
              input,
            });
          }
          toolCalls.delete(ev.index);
        }
      }
    }

    const hasToolUse = textBlocks.some(
      (b) => b.type === 'tool_use' || b.type === 'mcp_tool_use',
    );

    return {
      blocks: textBlocks,
      providerContent: [...providerBlocks.entries()]
        .sort(([a], [b]) => a - b)
        .map(([, block]) => block),
      stop_reason: hasToolUse ? 'tool_use' : 'end',
      finish_reason: finishReason,
      stop_details: stopDetails,
    };
  }

  private parseOneShot(data: any): ClaudeInternalCompletion {
    const blocks: ClaudeToolChatBlock[] = [];

    (data.content ?? []).forEach((c: any) => {
      if (c.type === 'text') {
        blocks.push({ type: 'text', text: c.text });
      } else if (c.type === 'tool_use') {
        blocks.push({
          type: 'tool_use',
          id: c.id,
          name: c.name,
          input: c.input ?? {},
        });
      } else if (c.type === 'mcp_tool_use') {
        blocks.push({
          type: 'mcp_tool_use',
          id: c.id,
          name: c.name,
          server_name: c.server_name,
          input: c.input ?? {},
        });
      } else if (c.type === 'tool_result') {
        blocks.push({
          type: 'tool_result',
          tool_use_id: c.tool_use_id,
          content: c.content ?? '',
        });
      } else if (c.type === 'mcp_tool_result') {
        blocks.push({
          type: 'mcp_tool_result',
          tool_use_id: c.tool_use_id,
          is_error: c.is_error ?? false,
          content: c.content ?? [],
        });
      }
    });

    const hasToolUse = blocks.some(
      (b) => b.type === 'tool_use' || b.type === 'mcp_tool_use',
    );

    return {
      blocks,
      providerContent: (data.content ?? []).map((block: any) => ({ ...block })),
      stop_reason: hasToolUse ? 'tool_use' : 'end',
      finish_reason: data.stop_reason,
      stop_details: data.stop_details,
    };
  }

  /**
   * Process chat messages
   * @param messages Array of messages to send
   * @param stream Whether to stream the response
   * @param onPartial Callback to receive each part of streaming response
   * @param maxTokens Maximum tokens for response (optional)
   * @returns ToolChatCompletion
   */
  async chatOnce(
    messages: Message[],
    stream: boolean = true,
    onPartial: (t: string) => void = () => {},
    maxTokens?: number,
  ): Promise<ToolChatCompletion> {
    const res = await this.callClaude(messages, this.model, stream, maxTokens);
    const internalResult = stream
      ? await this.parseStream(res, onPartial)
      : this.parseOneShot(await res.json());

    // Convert ClaudeInternalCompletion to ToolChatCompletion for compatibility
    return this.convertToStandardCompletion(internalResult);
  }

  /**
   * Process vision chat messages
   * @param messages Array of messages to send
   * @param stream Whether to stream the response
   * @param onPartial Callback to receive each part of streaming response
   * @param maxTokens Maximum tokens for response (optional)
   * @returns ToolChatCompletion
   */
  async visionChatOnce(
    messages: MessageWithVision[],
    stream: boolean = false,
    onPartial: (t: string) => void = () => {},
    maxTokens?: number,
  ): Promise<ToolChatCompletion> {
    const res = await this.callClaude(
      messages,
      this.visionModel,
      stream,
      maxTokens,
    );
    const internalResult = stream
      ? await this.parseStream(res, onPartial)
      : this.parseOneShot(await res.json());

    // Convert ClaudeInternalCompletion to ToolChatCompletion for compatibility
    return this.convertToStandardCompletion(internalResult);
  }

  /**
   * Convert internal completion to standard ToolChatCompletion
   * @param completion Internal completion result
   * @returns Standard ToolChatCompletion
   */
  private convertToStandardCompletion(
    completion: ClaudeInternalCompletion,
  ): ToolChatCompletion {
    // Filter out MCP-specific blocks and convert to standard format
    const standardBlocks = completion.blocks.filter(
      (block): block is CoreToolChatBlock => {
        return (
          block.type === 'text' ||
          block.type === 'tool_use' ||
          block.type === 'tool_result'
        );
      },
    );

    return {
      blocks: standardBlocks,
      stop_reason: completion.stop_reason,
      finish_reason: completion.finish_reason,
      stop_details: completion.stop_details,
      assistant_message: {
        role: 'assistant',
        content: standardBlocks
          .filter((block) => block.type === 'text')
          .map((block) => block.text)
          .join(''),
        provider_content: completion.providerContent,
      },
    };
  }
}
