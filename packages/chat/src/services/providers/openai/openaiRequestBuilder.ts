import { stripSarashinaReasoning } from '../../../utils/stripSarashinaReasoning.js';
import {
  ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
  ENDPOINT_OPENAI_RESPONSES_API,
  OpenAIReasoningEffort,
  MODEL_GPT_6_1_SOL,
  MODEL_GPT_6_3_ASTRA,
  isGPT62Model,
  normalizeGPT62ReasoningEffort,
  MODEL_GPT_6_1_TERRA,
  MODEL_GPT_6_ASTRA,
  getDefaultReasoningEffortForOpenAIModel,
  isOpenAIReasoningModel,
  normalizeMistralReasoningEffort,
  MODEL_MISTRAL_ZAI_GLM_5_3_FLASH,
  isMistralReasoningEffortModel,
} from '../../../constants/index.js';
import {
  CHAT_RESPONSE_LENGTH,
  ChatResponseLength,
  getMaxTokensForResponseLength,
} from '../../../constants/chat.js';
import type {
  MCPServerConfig,
  Message,
  MessageWithVision,
  ToolDefinition,
} from '../../../types/index.js';
import type { BaseChatServiceOptions } from '../ChatServiceProvider.js';
import { buildOpenAIToolsDefinition } from './openaiToolBuilder.js';

type OpenAIResponseFormat = NonNullable<
  BaseChatServiceOptions['responseFormat']
>;

const GPT5_RESPONSE_LENGTH_MIN_TOKENS: Record<ChatResponseLength, number> = {
  [CHAT_RESPONSE_LENGTH.VERY_SHORT]: 800,
  [CHAT_RESPONSE_LENGTH.SHORT]: 1200,
  [CHAT_RESPONSE_LENGTH.MEDIUM]: 2000,
  [CHAT_RESPONSE_LENGTH.LONG]: 3000,
  [CHAT_RESPONSE_LENGTH.VERY_LONG]: 8000,
  [CHAT_RESPONSE_LENGTH.DEEP]: 25000,
};

const GPT5_REASONING_MIN_TOKENS: Record<OpenAIReasoningEffort, number> = {
  none: 1200,
  minimal: 1600,
  low: 2500,
  medium: 4000,
  high: 8000,
  xhigh: 12000,
  max: 25000,
};

const OPENAI_COMPATIBLE_CHAT_COMPLETIONS_PROVIDERS = new Set([
  'openai-compatible',
  'deepseek',
  'mistral',
  'sakana',
  'plamo',
  'voight',
]);

type BuildOpenAIRequestBodyOptions = {
  provider: string;
  endpoint: string;
  messages: (Message | MessageWithVision)[];
  model: string;
  stream: boolean;
  tools: ToolDefinition[];
  mcpServers: MCPServerConfig[];
  responseLength?: ChatResponseLength;
  verbosity?: 'low' | 'medium' | 'high';
  reasoning_effort?: OpenAIReasoningEffort;
  enableReasoningSummary?: boolean;
  responseFormat?: OpenAIResponseFormat;
  chatTemplateThinking?: boolean;
  maxTokens?: number;
};

function toResponsesTextFormat(responseFormat: OpenAIResponseFormat): any {
  if (responseFormat.type !== 'json_schema') {
    return responseFormat;
  }

  return {
    type: responseFormat.type,
    ...responseFormat.json_schema,
  };
}

/**
 * Build request body based on the endpoint type.
 */
export function buildOpenAIRequestBody({
  provider,
  endpoint,
  messages,
  model,
  stream,
  tools,
  mcpServers,
  responseLength,
  verbosity,
  reasoning_effort,
  enableReasoningSummary,
  responseFormat,
  chatTemplateThinking,
  maxTokens,
}: BuildOpenAIRequestBodyOptions): any {
  if (provider === 'openai' && isGPT62Model(model)) {
    reasoning_effort = normalizeGPT62ReasoningEffort(reasoning_effort);
  }
  if (
    provider !== 'openai-compatible' &&
    (model === MODEL_GPT_6_ASTRA ||
      (provider === 'openai' &&
        (model === MODEL_GPT_6_1_SOL || model === MODEL_GPT_6_3_ASTRA))) &&
    (!reasoning_effort ||
      reasoning_effort === 'none' ||
      reasoning_effort === 'minimal')
  ) {
    reasoning_effort = 'low';
  }
  if (provider === 'openai' && model === MODEL_GPT_6_1_TERRA) {
    reasoning_effort =
      reasoning_effort === 'minimal' ? 'none' : (reasoning_effort ?? 'none');
  }
  const isResponsesAPI = endpoint === ENDPOINT_OPENAI_RESPONSES_API;

  if (
    provider === 'openai' &&
    (model === MODEL_GPT_6_3_ASTRA ||
      isGPT62Model(model) ||
      model === MODEL_GPT_6_1_SOL ||
      model === MODEL_GPT_6_1_TERRA) &&
    (tools.length > 0 || mcpServers.length > 0) &&
    !isResponsesAPI
  ) {
    const modelLabel: Record<string, string> = {
      'gpt-6.1-sol': 'GPT-6.1 Sol',
      'gpt-6.1-terra': 'GPT-6.1 Terra',
      'gpt-6.2-sol': 'GPT-6.2 Sol',
      'gpt-6.2-astra': 'GPT-6.2 Astra',
      [MODEL_GPT_6_3_ASTRA]: 'GPT-6.3 Astra',
    };
    throw new Error(
      `${modelLabel[model]} tool calling requires the OpenAI Responses API endpoint: ` +
        ENDPOINT_OPENAI_RESPONSES_API +
        ". Custom endpoints use Chat Completions and cannot be used with this model's tools.",
    );
  }

  validateMCPCompatibility(endpoint, mcpServers);

  const body: any = {
    model,
    stream,
  };

  // Add max token field based on endpoint/provider compatibility.
  // For openai-compatible providers, omit token limit by default to avoid
  // server-specific context-window errors on local/self-hosted models.
  const tokenLimit = resolveOpenAITokenLimit({
    provider,
    model,
    responseLength,
    reasoning_effort,
    maxTokens,
  });

  if (isResponsesAPI) {
    if (tokenLimit !== undefined) {
      body.max_output_tokens = tokenLimit;
    }
  } else {
    if (tokenLimit !== undefined) {
      // OpenAI-compatible Chat Completions providers expect max_tokens.
      if (usesCompatibleChatCompletions(provider)) {
        // Sakana Fugu recommends max_completion_tokens for new Chat
        // Completions integrations, but accepts legacy max_tokens. Keep
        // max_tokens for compatible providers to preserve existing behavior.
        body.max_tokens = tokenLimit;
      } else {
        body.max_completion_tokens = tokenLimit;
      }
    }
  }

  // Handle messages format based on endpoint.
  if (isResponsesAPI) {
    body.input = cleanMessagesForResponsesAPI(messages);
  } else {
    body.messages =
      provider === 'mistral'
        ? cleanMessagesForMistralChatCompletions(messages)
        : stripSarashinaReasoning(messages);
  }

  // Add GPT-5 specific parameters.
  if (isOpenAIReasoningModel(model)) {
    // For Responses API, use nested structure.
    if (isResponsesAPI) {
      if (reasoning_effort) {
        body.reasoning = {
          ...body.reasoning,
          effort: reasoning_effort,
        };
        // Only add summary if explicitly enabled (requires org verification).
        if (enableReasoningSummary) {
          body.reasoning.summary = 'auto';
        }
      }
      if (verbosity) {
        body.text = {
          ...body.text,
          format: { type: 'text' },
          verbosity,
        };
      }
    } else {
      // For Chat Completions API, add GPT-5 parameters directly.
      if (reasoning_effort) {
        body.reasoning_effort = reasoning_effort;
      }
      if (verbosity) {
        body.verbosity = verbosity;
      }
    }
  }

  if (responseFormat) {
    if (isResponsesAPI) {
      body.text = {
        ...body.text,
        format: toResponsesTextFormat(responseFormat),
      };
    } else {
      body.response_format = responseFormat;
    }
  }

  if (
    provider === 'mistral' &&
    isMistralReasoningEffortModel(model) &&
    (reasoning_effort || model === MODEL_MISTRAL_ZAI_GLM_5_3_FLASH)
  ) {
    body.reasoning_effort = normalizeMistralReasoningEffort(
      model,
      reasoning_effort,
    );
  }

  if (
    (provider === 'plamo' ||
      provider === 'openai-compatible' ||
      provider === 'voight') &&
    reasoning_effort
  ) {
    body.reasoning_effort = reasoning_effort;
  }

  if (provider === 'deepseek' && reasoning_effort) {
    body.thinking = {
      type: reasoning_effort === 'none' ? 'disabled' : 'enabled',
    };
    if (reasoning_effort !== 'none') {
      body.reasoning_effort = reasoning_effort;
    }
  }

  if (provider === 'sakana' && chatTemplateThinking !== undefined) {
    body.chat_template_kwargs = { thinking: chatTemplateThinking };
  }

  const toolDefinitions = buildOpenAIToolsDefinition({
    tools,
    mcpServers,
    isResponsesAPI,
  });
  if (toolDefinitions.length > 0) {
    body.tools = toolDefinitions;

    // Only Chat Completions API requires tool_choice.
    if (!isResponsesAPI) {
      body.tool_choice = 'auto';
    }
  }

  return body;
}

type ResolveOpenAITokenLimitOptions = {
  provider: string;
  model: string;
  responseLength?: ChatResponseLength;
  reasoning_effort?: OpenAIReasoningEffort;
  maxTokens?: number;
};

export function resolveOpenAITokenLimit({
  provider,
  model,
  responseLength,
  reasoning_effort,
  maxTokens,
}: ResolveOpenAITokenLimitOptions): number | undefined {
  if (maxTokens !== undefined) {
    return maxTokens;
  }

  const baseTokenLimit = usesCompatibleChatCompletions(provider)
    ? responseLength !== undefined
      ? getMaxTokensForResponseLength(responseLength)
      : undefined
    : getMaxTokensForResponseLength(responseLength);

  if (
    provider !== 'openai' ||
    !isOpenAIReasoningModel(model) ||
    responseLength === undefined
  ) {
    return baseTokenLimit;
  }

  const effectiveReasoningEffort =
    reasoning_effort ?? getDefaultReasoningEffortForOpenAIModel(model);

  return Math.max(
    baseTokenLimit ?? 0,
    GPT5_RESPONSE_LENGTH_MIN_TOKENS[responseLength],
    GPT5_REASONING_MIN_TOKENS[effectiveReasoningEffort],
  );
}

function validateMCPCompatibility(
  endpoint: string,
  mcpServers: MCPServerConfig[],
): void {
  if (
    mcpServers.length > 0 &&
    endpoint === ENDPOINT_OPENAI_CHAT_COMPLETIONS_API
  ) {
    throw new Error(
      `MCP servers are not supported with Chat Completions API. ` +
        `Current endpoint: ${endpoint}. ` +
        `Please use OpenAI Responses API endpoint: ${ENDPOINT_OPENAI_RESPONSES_API}. ` +
        `MCP tools are only available in the Responses API endpoint.`,
    );
  }
}

export function cleanMessagesForResponsesAPI(
  messages: (Message | MessageWithVision)[],
): any[] {
  return messages.flatMap((msg) => {
    if (msg.role === 'assistant' && msg.provider_content?.length) {
      return msg.provider_content;
    }

    if (msg.role === 'tool' && msg.tool_call_id) {
      return [
        {
          type: 'function_call_output',
          call_id: msg.tool_call_id,
          output: msg.content,
        },
      ];
    }

    const items: any[] = [];

    const cleanMsg: any = {
      role: msg.role === 'tool' ? 'user' : msg.role,
    };

    // Handle content (text or vision).
    if (typeof msg.content === 'string') {
      cleanMsg.content = msg.content;
    } else if (Array.isArray(msg.content)) {
      // Vision message case - convert VisionBlock types for Responses API.
      cleanMsg.content = msg.content.map((block: any) => {
        if (block.type === 'text') {
          // Convert 'text' to 'input_text' for Responses API.
          return {
            type: 'input_text',
            text: block.text,
          };
        } else if (block.type === 'image_url') {
          // For Responses API, image_url should be a direct string.
          return {
            type: 'input_image',
            image_url: block.image_url.url,
          };
        }
        return block;
      });
    } else {
      cleanMsg.content = msg.content;
    }

    const hasContent =
      typeof cleanMsg.content !== 'string' || cleanMsg.content.length > 0;
    if (hasContent) items.push(cleanMsg);

    if (msg.role === 'assistant' && msg.tool_calls) {
      items.push(
        ...msg.tool_calls.map((call) => ({
          type: 'function_call',
          call_id: call.id,
          name: call.function.name,
          arguments: call.function.arguments,
        })),
      );
    }

    return items;
  });
}

export function cleanMessagesForMistralChatCompletions(
  messages: (Message | MessageWithVision)[],
): any[] {
  return messages.map((msg) => {
    const cleanMsg: any = {
      role: msg.role,
    };

    // Preserve the identifiers required to continue a function-calling turn.
    if (msg.role === 'assistant' && msg.tool_calls) {
      cleanMsg.tool_calls = msg.tool_calls;
    }
    if (msg.role === 'tool') {
      if (msg.tool_call_id !== undefined)
        cleanMsg.tool_call_id = msg.tool_call_id;
      if (msg.name !== undefined) cleanMsg.name = msg.name;
    }

    if (!Array.isArray(msg.content)) {
      cleanMsg.content = msg.content;
      return cleanMsg;
    }

    cleanMsg.content = msg.content.map((block: any) => {
      if (
        block.type === 'image_url' &&
        typeof block.image_url === 'object' &&
        typeof block.image_url?.url === 'string'
      ) {
        return {
          type: 'image_url',
          image_url: block.image_url.url,
        };
      }
      return block;
    });

    return cleanMsg;
  });
}

function usesCompatibleChatCompletions(provider: string): boolean {
  return OPENAI_COMPATIBLE_CHAT_COMPLETIONS_PROVIDERS.has(provider);
}
