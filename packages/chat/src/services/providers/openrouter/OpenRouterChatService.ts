import { getNeonHistory, NEON_HISTORY } from '../../../utils/neonHistory.js';
import { stripSarashinaReasoning } from '../../../utils/stripSarashinaReasoning.js';
import { ChatService } from '../../ChatService.js';
import { Message, MessageWithVision } from '../../../types/index.js';
import { ToolDefinition, ToolChatCompletion } from '../../../types/index.js';
import {
  MODEL_UNBIASED_PARETO_26_9,
  MODEL_UNBIASED_PARETO_26_10,
  MODEL_UNBIASED_PARETO_26_10_PREVIEW,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5_1,
  MODEL_ANTHROPIC_CLAUDE_FABLE_5_2,
  MODEL_STEPFUN_STEP_5,
  ENDPOINT_OPENROUTER_API,
  OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET,
  MODEL_GPT_OSS_20B_FREE,
  MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
  MODEL_OPENROUTER_AUTO,
  MODEL_OPENROUTER_AUTO_BETA,
  MODEL_ZAI_GLM_5_3,
  MODEL_ZAI_GLM_5_3_FLASH,
  MODEL_ZAI_GLM_5_2,
  type OpenRouterReasoningEffort,
  MODEL_QWEN_QWEN_3_8_MAX_0902,
  MODEL_META_MUSE_SPARK_1_3,
  MODEL_META_MUSE_EMBER,
  MODEL_META_MUSE_EMBER_1_1_FREE,
  MODEL_THINKINGMACHINES_INKLING_2_SMALL,
  MODEL_THINKINGMACHINES_INKLING_2_MINI,
  MODEL_UPSTAGE_SOLAR_PRO4,
  MODEL_UPSTAGE_SOLAR_MINI4,
  MODEL_OPENAI_GPT_5_MINI,
  MODEL_OPENAI_GPT_5_NANO,
  MODEL_GOOGLE_GEMINI_3_6_FLASH,
  MODEL_GOOGLE_GEMINI_4_ARGON,
  MODEL_GOOGLE_GEMINI_4_CARBON,
  MODEL_GOOGLE_GEMINI_4_HYDROGEN,
  MODEL_GOOGLE_GEMINI_HELIUM,
  MODEL_GOOGLE_GEMINI_4_NEON,
  MODEL_MINIMAX_M4,
  MODEL_OPENROUTER_SAKANA_NAMAZU,
  MODEL_GOOGLE_GEMINI_3_5_FLASH_LITE,
  getDefaultOpenRouterReasoningEffort,
  normalizeOpenRouterReasoningEffort,
  isOpenRouterVisionModel,
  isOpenRouterFreeModel,
  OPENROUTER_FREE_RATE_LIMIT_PER_MINUTE,
} from '../../../constants/openrouter.js';
import {
  ChatResponseLength,
  getMaxTokensForResponseLength,
} from '../../../constants/chat.js';
import { ChatServiceHttpClient } from '../../../utils/chatServiceHttpClient.js';
import {
  buildOpenAICompatibleTools,
  parseOpenAICompatibleOneShot,
  parseOpenAICompatibleTextStream,
  parseOpenAICompatibleToolStream,
  processChatWithOptionalTools,
} from '../../../utils/index.js';

// Kept off the wire unless replayed on the originating service, model, and endpoint.
const M4_REASONING_HISTORY = Symbol('minimax-m4-reasoning-history');
type M4ReasoningHistory = {
  [M4_REASONING_HISTORY]?: {
    owner: symbol;
    endpoint: string;
    details: unknown[];
  };
};

const preservesGeminiReasoningHistory = (model: string): boolean =>
  model === MODEL_GOOGLE_GEMINI_4_NEON || model === MODEL_GOOGLE_GEMINI_HELIUM;

const preservesReasoningHistory = (model: string): boolean =>
  preservesGeminiReasoningHistory(model) || model === MODEL_MINIMAX_M4;

const isOpenRouterAutoModel = (model: string): boolean =>
  [MODEL_OPENROUTER_AUTO, MODEL_OPENROUTER_AUTO_BETA].includes(model.trim());

const isTokenLimitUnsupportedModel = (model: string): boolean =>
  [
    MODEL_OPENROUTER_SAKANA_NAMAZU,
    MODEL_GPT_OSS_20B_FREE,
    MODEL_ZAI_GLM_5_3,
    MODEL_ZAI_GLM_5_3_FLASH,
    MODEL_ZAI_GLM_5_2,
  ].includes(model.trim());

const ensureAutoRouterOutput = (
  model: string,
  hasVisibleOutput: boolean,
): void => {
  if (isOpenRouterAutoModel(model) && !hasVisibleOutput) {
    throw new Error(
      'OpenRouter Auto Router returned no visible content. Please retry.',
    );
  }
};

const hasUsableCompletionOutput = (completion: ToolChatCompletion): boolean =>
  completion.blocks.some(
    (block) => block.type !== 'text' || block.text.trim().length > 0,
  );

/**
 * OpenRouter implementation of ChatService
 * OpenRouter provides access to multiple AI models through a unified API
 */
export class OpenRouterChatService implements ChatService {
  /** Provider name */
  readonly provider: string = 'openrouter';

  private readonly m4HistoryOwner = Symbol();
  private apiKey: string;
  private model: string;
  private visionModel: string;
  private tools: ToolDefinition[];
  private endpoint: string;
  private responseLength?: ChatResponseLength;
  private appName?: string;
  private appUrl?: string;
  private reasoning_effort?: OpenRouterReasoningEffort;
  private includeReasoning?: boolean;
  private reasoningMaxTokens?: number;
  private lastRequestTime = 0;
  private requestCount = 0;

  /**
   * Constructor
   * @param apiKey OpenRouter API key
   * @param model Name of the model to use
   * @param visionModel Name of the vision model
   * @param tools Tool definitions (optional)
   * @param endpoint API endpoint (optional)
   * @param responseLength Response length configuration (optional)
   * @param appName Application name for OpenRouter analytics (optional)
   * @param appUrl Application URL for OpenRouter analytics (optional)
   * @param reasoning_effort Reasoning effort level (optional)
   * @param includeReasoning Whether to include reasoning in response (optional)
   * @param reasoningMaxTokens Maximum tokens for reasoning (optional)
   */
  constructor(
    apiKey: string,
    model: string = MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
    visionModel: string = MODEL_GOOGLE_GEMMA_4_31B_IT_FREE,
    tools?: ToolDefinition[],
    endpoint: string = ENDPOINT_OPENROUTER_API,
    responseLength?: ChatResponseLength,
    appName?: string,
    appUrl?: string,
    reasoning_effort?: OpenRouterReasoningEffort,
    includeReasoning?: boolean,
    reasoningMaxTokens?: number,
  ) {
    this.apiKey = apiKey;
    this.model = model;
    this.tools = tools || [];
    this.endpoint = endpoint;
    this.responseLength = responseLength;
    this.appName = appName;
    this.appUrl = appUrl;
    this.reasoning_effort = reasoning_effort;
    this.includeReasoning = includeReasoning;
    this.reasoningMaxTokens = reasoningMaxTokens;

    // Store vision model without validation at construction time
    // Validation will be performed when vision methods are actually called
    this.visionModel = visionModel;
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
   * Apply rate limiting for free tier models
   */
  private async applyRateLimiting(): Promise<void> {
    if (!isOpenRouterFreeModel(this.model)) {
      return;
    }

    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;

    // Reset counter if more than a minute has passed
    if (timeSinceLastRequest > 60000) {
      this.requestCount = 0;
    }

    // If we've hit the rate limit, wait
    if (this.requestCount >= OPENROUTER_FREE_RATE_LIMIT_PER_MINUTE) {
      const waitTime = 60000 - timeSinceLastRequest;
      if (waitTime > 0) {
        console.log(
          `Rate limit reached for free tier. Waiting ${waitTime}ms...`,
        );
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        this.requestCount = 0;
      }
    }

    this.lastRequestTime = now;
    this.requestCount++;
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
    // Apply rate limiting for free tier
    await this.applyRateLimiting();

    await processChatWithOptionalTools({
      hasTools: this.tools.length > 0,
      runWithoutTools: async () => {
        const res = await this.callOpenRouter(messages, this.model, true);
        return preservesReasoningHistory(this.model)
          ? this.parseStream(res, onPartialResponse, this.model)
          : this.handleStream(res, onPartialResponse, this.model);
      },
      runWithTools: () => this.chatOnce(messages, true, onPartialResponse),
      onCompleteResponse,
      toolErrorMessage:
        'processChat received tool_calls. ' +
        'ChatProcessor must use chatOnce() loop when tools are enabled.',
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
    // Always validate vision capabilities when vision methods are called
    if (!isOpenRouterVisionModel(this.visionModel)) {
      throw new Error(
        `Model ${this.visionModel} does not support vision capabilities.`,
      );
    }

    // Apply rate limiting for free tier
    await this.applyRateLimiting();

    try {
      await processChatWithOptionalTools({
        hasTools: this.tools.length > 0,
        runWithoutTools: async () => {
          const res = await this.callOpenRouter(
            messages,
            this.visionModel,
            true,
          );
          return preservesReasoningHistory(this.visionModel)
            ? this.parseStream(res, onPartialResponse, this.visionModel)
            : this.handleStream(res, onPartialResponse, this.visionModel);
        },
        runWithTools: () =>
          this.visionChatOnce(messages, true, onPartialResponse),
        onCompleteResponse,
        toolErrorMessage:
          'processVisionChat received tool_calls. ' +
          'ChatProcessor must use visionChatOnce() loop when tools are enabled.',
      });
    } catch (error) {
      if (this.visionModel !== MODEL_MINIMAX_M4) {
        console.error('Error in processVisionChat:', error);
      }
      throw error;
    }
  }

  /**
   * Process chat messages with tools (text only)
   * @param messages Array of messages to send
   * @param stream Whether to use streaming
   * @param onPartialResponse Callback for partial responses
   * @param maxTokens Maximum tokens for response (optional)
   * @returns Tool chat completion
   */
  async chatOnce(
    messages: Message[],
    stream = true,
    onPartialResponse: (text: string) => void = () => {},
    maxTokens?: number,
  ): Promise<ToolChatCompletion> {
    await this.applyRateLimiting();
    const res = await this.callOpenRouter(
      messages,
      this.model,
      stream,
      maxTokens,
    );
    return stream
      ? this.parseStream(res, onPartialResponse, this.model)
      : this.parseOneShot(await res.json(), this.model);
  }

  /**
   * Process vision chat messages with tools
   * @param messages Array of messages to send (including images)
   * @param stream Whether to use streaming
   * @param onPartialResponse Callback for partial responses
   * @param maxTokens Maximum tokens for response (optional)
   * @returns Tool chat completion
   */
  async visionChatOnce(
    messages: MessageWithVision[],
    stream: boolean = false,
    onPartialResponse: (text: string) => void = () => {},
    maxTokens?: number,
  ): Promise<ToolChatCompletion> {
    // Always validate vision capabilities when vision methods are called
    if (!isOpenRouterVisionModel(this.visionModel)) {
      throw new Error(
        `Model ${this.visionModel} does not support vision capabilities.`,
      );
    }

    await this.applyRateLimiting();
    const res = await this.callOpenRouter(
      messages,
      this.visionModel,
      stream,
      maxTokens,
    );
    return stream
      ? this.parseStream(res, onPartialResponse, this.visionModel)
      : this.parseOneShot(await res.json(), this.visionModel);
  }

  /**
   * Call OpenRouter API
   */
  private async callOpenRouter(
    messages: (Message | MessageWithVision)[],
    model: string,
    stream: boolean = false,
    maxTokens?: number,
  ): Promise<Response> {
    const body = this.buildRequestBody(messages, model, stream, maxTokens);

    // Build headers
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
    };

    // Add optional analytics headers
    if (this.appUrl) {
      headers['HTTP-Referer'] = this.appUrl;
    }
    if (this.appName) {
      headers['X-Title'] = this.appName;
    }

    const res = await ChatServiceHttpClient.post(this.endpoint, body, headers);

    return res;
  }

  /**
   * Build request body for OpenRouter API (OpenAI-compatible format)
   */
  private buildRequestBody(
    messages: (Message | MessageWithVision)[],
    model: string,
    stream: boolean,
    maxTokens?: number,
  ): any {
    const body: any = {
      model,
      messages: stripSarashinaReasoning(messages).map((message) => {
        const history = getNeonHistory(message);
        if (
          preservesGeminiReasoningHistory(model) &&
          message.role === 'assistant' &&
          history?.route === 'openrouter' &&
          history.endpoint === this.endpoint &&
          (history.model ?? MODEL_GOOGLE_GEMINI_4_NEON) === model
        ) {
          return { ...message, reasoning_details: history.details };
        }
        if (model === MODEL_MINIMAX_M4 && message.role === 'assistant') {
          const m4History = (message as M4ReasoningHistory)[
            M4_REASONING_HISTORY
          ];
          if (
            m4History?.owner === this.m4HistoryOwner &&
            m4History.endpoint === this.endpoint
          ) {
            return { ...message, reasoning_details: m4History.details };
          }
        }
        return message;
      }),
      stream,
    };

    // Add max_tokens if specified
    const tokenLimit =
      maxTokens !== undefined
        ? preservesGeminiReasoningHistory(model)
          ? Math.min(maxTokens, 65_536)
          : maxTokens
        : model === MODEL_GOOGLE_GEMINI_4_NEON
          ? 65_536
          : model === MODEL_GOOGLE_GEMINI_4_ARGON ||
              model === MODEL_GOOGLE_GEMINI_4_CARBON ||
              model === MODEL_GOOGLE_GEMINI_4_HYDROGEN ||
              model === MODEL_GOOGLE_GEMINI_HELIUM
            ? Math.max(
                32_768,
                getMaxTokensForResponseLength(this.responseLength),
              )
            : getMaxTokensForResponseLength(this.responseLength);

    // Dynamic routers and some reasoning models can spend the whole budget on
    // reasoning tokens before emitting visible content.
    const shouldOmitTokenLimit =
      isTokenLimitUnsupportedModel(model) ||
      (isOpenRouterAutoModel(model) && maxTokens === undefined);

    if (tokenLimit && shouldOmitTokenLimit) {
      console.warn(
        model.trim() === MODEL_OPENROUTER_SAKANA_NAMAZU
          ? `OpenRouter: max_tokens is unsupported for ${model} and is omitted, including explicit caller limits.`
          : `OpenRouter: Token limits are disabled for ${model} because this model can return empty content when a token limit is set.`,
      );
    } else if (tokenLimit) {
      body.max_tokens = tokenLimit;
    }

    const reasoningMaxTokens =
      OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET.includes(model.trim())
        ? undefined
        : this.reasoningMaxTokens;

    // Models without documented reasoning controls must not inherit them.
    if (
      ![
        MODEL_UNBIASED_PARETO_26_10_PREVIEW,
        MODEL_UNBIASED_PARETO_26_9,
        MODEL_UNBIASED_PARETO_26_10,
      ].includes(model.trim())
    ) {
      // Add OpenRouter reasoning control
      const defaultReasoningEffort = getDefaultOpenRouterReasoningEffort(model);
      const reasoningEffort = normalizeOpenRouterReasoningEffort(
        model,
        this.reasoning_effort,
      );
      if (
        reasoningEffort !== undefined ||
        this.includeReasoning !== undefined ||
        reasoningMaxTokens ||
        defaultReasoningEffort
      ) {
        body.reasoning = {};

        if (reasoningEffort) {
          // Preserve documented minimal effort; older profiles normalize it to low.
          const effort =
            reasoningEffort === 'minimal' &&
            model !== MODEL_QWEN_QWEN_3_8_MAX_0902 &&
            model !== MODEL_META_MUSE_SPARK_1_3 &&
            model !== MODEL_META_MUSE_EMBER &&
            model !== MODEL_META_MUSE_EMBER_1_1_FREE &&
            model !== MODEL_THINKINGMACHINES_INKLING_2_SMALL &&
            model !== MODEL_THINKINGMACHINES_INKLING_2_MINI &&
            model !== MODEL_UPSTAGE_SOLAR_PRO4 &&
            model !== MODEL_UPSTAGE_SOLAR_MINI4 &&
            model !== MODEL_OPENAI_GPT_5_MINI &&
            model !== MODEL_OPENAI_GPT_5_NANO &&
            model !== MODEL_GOOGLE_GEMINI_3_6_FLASH &&
            model !== MODEL_GOOGLE_GEMINI_3_5_FLASH_LITE
              ? 'low'
              : reasoningEffort;
          body.reasoning.effort = effort;
        } else if (defaultReasoningEffort) {
          body.reasoning.effort = defaultReasoningEffort;
        }

        // These routes preserve reasoning details without displaying them.
        if (
          !preservesReasoningHistory(model) &&
          (reasoningEffort === 'none' || this.includeReasoning !== true)
        ) {
          body.reasoning.exclude = true;
        }

        if (reasoningMaxTokens) {
          body.reasoning.max_tokens = reasoningMaxTokens;
        }
      } else {
        // Default behavior: exclude reasoning to avoid empty responses
        body.reasoning = { exclude: true };
      }
    }

    // Add tools if available
    if (this.tools.length > 0) {
      body.tools = buildOpenAICompatibleTools(this.tools, 'chat-completions');
      if (
        model !== MODEL_ANTHROPIC_CLAUDE_FABLE_5_1 &&
        model !== MODEL_ANTHROPIC_CLAUDE_FABLE_5_2 &&
        model !== MODEL_STEPFUN_STEP_5
      ) {
        body.tool_choice = 'auto';
      }
    }

    return body;
  }

  /**
   * Handle streaming response from OpenRouter
   * OpenRouter uses SSE format with potential comment lines
   */
  private async handleStream(
    res: Response,
    onPartial: (t: string) => void,
    model: string,
  ): Promise<string> {
    const text = await parseOpenAICompatibleTextStream(res, onPartial, {
      onJsonError: (payload) =>
        console.debug('Failed to parse SSE data:', payload),
      throwOnApiError: true,
    });
    ensureAutoRouterOutput(model, text.trim().length > 0);
    return text;
  }

  /**
   * Parse streaming response with tool support
   */
  private async parseStream(
    res: Response,
    onPartial: (t: string) => void,
    model: string,
  ): Promise<ToolChatCompletion> {
    const preserveHistory = preservesReasoningHistory(model);
    const completion = await parseOpenAICompatibleToolStream(res, onPartial, {
      preserveAssistantMessage: preserveHistory,
      preserveReasoningDetails: preserveHistory,
      onJsonError: (payload) => {
        if (!preserveHistory)
          console.debug('Failed to parse SSE data:', payload);
      },
      throwOnApiError: true,
    });
    ensureAutoRouterOutput(model, hasUsableCompletionOutput(completion));
    return this.attachReasoningHistory(completion, model);
  }

  /**
   * Parse non-streaming response
   */
  private parseOneShot(data: any, model: string): ToolChatCompletion {
    const completion = parseOpenAICompatibleOneShot(data, {
      preserveAssistantMessage: preservesReasoningHistory(model),
      throwOnApiError: true,
    });
    ensureAutoRouterOutput(model, hasUsableCompletionOutput(completion));
    return this.attachReasoningHistory(completion, model);
  }

  private attachReasoningHistory(
    completion: ToolChatCompletion,
    model: string,
  ): ToolChatCompletion {
    const message = completion.assistant_message;
    if (!preservesReasoningHistory(model) || !message) return completion;

    const details = message.reasoning_details;
    const toolCalls = message.tool_calls?.map(({ id, type, function: fn }) => ({
      id,
      type,
      function: { name: fn.name, arguments: fn.arguments },
    }));
    return {
      ...completion,
      assistant_message: {
        role: 'assistant',
        content: message.content,
        ...(toolCalls?.length ? { tool_calls: toolCalls } : {}),
        ...(Array.isArray(details) && details.length
          ? model === MODEL_MINIMAX_M4
            ? {
                [M4_REASONING_HISTORY]: {
                  owner: this.m4HistoryOwner,
                  endpoint: this.endpoint,
                  details,
                },
              }
            : {
                [NEON_HISTORY]: {
                  route: 'openrouter',
                  endpoint: this.endpoint,
                  model,
                  details,
                },
              }
          : {}),
      },
    };
  }
}
