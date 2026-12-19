import { ChatService } from '../../ChatService.js';
import { NEON_HISTORY } from '../../../utils/neonHistory.js';
import {
  Message,
  MessageWithVision,
  ToolChatBlock,
  ToolChatCompletion,
  ToolDefinition,
  MCPServerConfig,
} from '../../../types/index.js';
import {
  ENDPOINT_GEMINI_API,
  MODEL_GEMINI_3_1_FLASH_LITE,
  MODEL_GEMINI_4_ARGON,
  MODEL_GEMINI_4_CARBON,
  MODEL_GEMINI_4_HYDROGEN,
  MODEL_GEMINI_HELIUM,
  MODEL_GEMINI_4_NEON,
  GEMINI_VISION_SUPPORTED_MODELS,
  normalizeGeminiReasoningEffort,
  type GeminiReasoningEffort,
} from '../../../constants/index.js';
import {
  ChatResponseLength,
  getMaxTokensForResponseLength,
} from '../../../constants/chat.js';
import { StreamTextAccumulator } from '../../../utils/streamTextAccumulator.js';
import { ChatServiceHttpClient } from '../../../utils/chatServiceHttpClient.js';
import { MCPSchemaFetcher } from '../../../utils/mcpSchemaFetcher.js';
import { processChatWithOptionalTools } from '../../../utils/index.js';
import {
  convertMessagesToGeminiFormat,
  convertVisionMessagesToGeminiFormat,
  extractGeminiSystemInstruction,
  type GeminiFunctionCallContext,
} from './geminiMessageConverter.js';
import {
  buildGeminiToolConfig,
  createFallbackMCPToolSchemas,
} from './geminiToolAdapter.js';

/**
 * Gemini implementation of ChatService
 */
export class GeminiChatService implements ChatService {
  /** Provider name */
  readonly provider: string = 'gemini';

  private apiKey: string;
  private model: string;
  private visionModel: string;
  private tools: ToolDefinition[];
  private mcpServers: MCPServerConfig[];
  private mcpToolSchemas: ToolDefinition[] = [];
  private mcpSchemasInitialized = false;
  private mcpSchemaInitializationError?: unknown;
  private responseLength?: ChatResponseLength;
  private reasoningEffort?: GeminiReasoningEffort;

  /** id(OpenAI) → name(Gemini) mapping */
  private callIdMap = new Map<string, string>();
  /** Common tool id → Gemini function-call metadata required for replay. */
  private functionCallContextMap = new Map<string, GeminiFunctionCallContext>();

  private preservesNativeHistory(model: string): boolean {
    return model === MODEL_GEMINI_4_NEON || model === MODEL_GEMINI_HELIUM;
  }

  private isGemma4Model(model: string): boolean {
    return /^gemma-4-/.test(model);
  }

  private isGemini4Model(model: string): boolean {
    return (
      model === MODEL_GEMINI_4_ARGON ||
      model === MODEL_GEMINI_4_CARBON ||
      model === MODEL_GEMINI_4_HYDROGEN ||
      model === MODEL_GEMINI_HELIUM ||
      model === MODEL_GEMINI_4_NEON
    );
  }

  private resolveThinkingConfig(model: string):
    | {
        includeThoughts: false;
        thinkingLevel: 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH' | 'XHIGH';
      }
    | undefined {
    const effort = normalizeGeminiReasoningEffort(model, this.reasoningEffort);
    if (effort) {
      return {
        includeThoughts: false,
        thinkingLevel: effort.toUpperCase() as
          | 'MINIMAL'
          | 'LOW'
          | 'MEDIUM'
          | 'HIGH'
          | 'XHIGH',
      };
    }

    if (this.isGemma4Model(model)) {
      return {
        includeThoughts: false,
        thinkingLevel: 'MINIMAL',
      };
    }

    return undefined;
  }

  private shouldExposeTextPart(part: any, model: string): boolean {
    if (!part.text) return false;

    // A thought summary is history metadata, not visible answer text.
    // Apply this only to Gemma 4, Neon, and Helium to preserve existing behavior.
    if (
      (this.isGemma4Model(model) ||
        model === MODEL_GEMINI_4_NEON ||
        model === MODEL_GEMINI_HELIUM) &&
      part.thought === true
    ) {
      return false;
    }

    return true;
  }

  /**
   * camelCase → snake_case conversion (v1beta)
   */
  private adaptKeysForApi(obj: any): any {
    const map: Record<string, string> = {
      toolConfig: 'tool_config',
      functionCallingConfig: 'function_calling_config',
      functionDeclarations: 'function_declarations',
      functionCall: 'function_call',
      functionResponse: 'function_response',
      thoughtSignature: 'thought_signature',
    };
    if (Array.isArray(obj)) return obj.map((v) => this.adaptKeysForApi(v));
    if (obj && typeof obj === 'object') {
      return Object.fromEntries(
        Object.entries(obj).map(([k, v]) => [
          map[k] ?? k,
          this.adaptKeysForApi(v),
        ]),
      );
    }
    return obj;
  }

  /**
   * Constructor
   * @param apiKey Google API key
   * @param model Name of the model to use
   * @param visionModel Name of the vision model
   * @param tools Array of tool definitions
   * @param mcpServers Array of MCP server configurations
   */
  constructor(
    apiKey: string,
    model: string = MODEL_GEMINI_3_1_FLASH_LITE,
    visionModel: string = MODEL_GEMINI_3_1_FLASH_LITE,
    tools: ToolDefinition[] = [],
    mcpServers: MCPServerConfig[] = [],
    responseLength?: ChatResponseLength,
    reasoningEffort?: GeminiReasoningEffort,
  ) {
    this.apiKey = apiKey;
    this.model = model;
    this.responseLength = responseLength;
    this.reasoningEffort = reasoningEffort;

    // check if the vision model is supported
    if (!GEMINI_VISION_SUPPORTED_MODELS.includes(visionModel)) {
      throw new Error(
        `Model ${visionModel} does not support vision capabilities.`,
      );
    }
    this.visionModel = visionModel;
    this.tools = tools;
    this.mcpServers = mcpServers;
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
    // Reset initialization flag to re-fetch schemas
    this.mcpSchemasInitialized = false;
    this.mcpSchemaInitializationError = undefined;
  }

  /**
   * Remove MCP server by name
   * @param serverName Name of the server to remove
   */
  removeMCPServer(serverName: string): void {
    this.mcpServers = this.mcpServers.filter(
      (server) => server.name !== serverName,
    );
    // Reset initialization flag to re-fetch schemas
    this.mcpSchemasInitialized = false;
    this.mcpSchemaInitializationError = undefined;
  }

  /**
   * Check if MCP servers are configured
   * @returns True if MCP servers are configured
   */
  hasMCPServers(): boolean {
    return this.mcpServers.length > 0;
  }

  /**
   * Get the last MCP schema initialization error, if schema fallback was used.
   */
  getMCPSchemaInitializationError(): unknown | undefined {
    return this.mcpSchemaInitializationError;
  }

  /**
   * Initialize MCP tool schemas by fetching from servers
   * @private
   */
  private async initializeMCPSchemas(): Promise<void> {
    if (this.mcpSchemasInitialized || this.mcpServers.length === 0) {
      return;
    }

    try {
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('MCP schema fetch timeout')), 5000),
      );

      const schemasPromise = MCPSchemaFetcher.fetchAllToolSchemasWithStatus(
        this.mcpServers,
      );
      const result = await Promise.race([schemasPromise, timeoutPromise]);
      this.mcpToolSchemas = result.schemas;
      this.mcpSchemasInitialized = true;
      this.mcpSchemaInitializationError = result.failures[0]?.error;
    } catch (error) {
      console.warn('Failed to initialize MCP schemas, using fallback:', error);
      this.mcpSchemaInitializationError = error;
      this.mcpToolSchemas = createFallbackMCPToolSchemas(this.mcpServers);
      this.mcpSchemasInitialized = true;
    }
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
    try {
      await processChatWithOptionalTools({
        hasTools: this.tools.length > 0 || this.mcpServers.length > 0,
        runWithoutTools: async () => {
          const res = await this.callGemini(messages, this.model, true);
          const completion = await this.parseStream(
            res,
            onPartialResponse,
            this.model,
          );
          return this.preservesNativeHistory(this.model)
            ? completion
            : StreamTextAccumulator.getFullText(completion.blocks);
        },
        runWithTools: () => this.chatOnce(messages, true, onPartialResponse),
        onCompleteResponse,
        toolErrorMessage:
          'Received functionCall. Use chatOnce() loop when tools are enabled.',
      });
    } catch (err) {
      if (!this.preservesNativeHistory(this.model))
        console.error('Error in processChat:', err);
      throw err;
    }
  }

  async processVisionChat(
    messages: MessageWithVision[],
    onPartialResponse: (text: string) => void,
    onCompleteResponse: (
      text: string,
      completion?: ToolChatCompletion,
    ) => Promise<void>,
  ): Promise<void> {
    try {
      await processChatWithOptionalTools({
        hasTools: this.tools.length > 0 || this.mcpServers.length > 0,
        runWithoutTools: async () => {
          const res = await this.callGemini(messages, this.visionModel, true);
          const completion = await this.parseStream(
            res,
            onPartialResponse,
            this.visionModel,
          );
          return this.preservesNativeHistory(this.visionModel)
            ? completion
            : StreamTextAccumulator.getFullText(completion.blocks);
        },
        runWithTools: () => this.visionChatOnce(messages),
        onToolBlocks: (blocks) => {
          blocks
            .filter(
              (b): b is { type: 'text'; text: string } => b.type === 'text',
            )
            .forEach((b) => onPartialResponse(b.text));
        },
        onCompleteResponse,
        toolErrorMessage:
          'Received functionCall. Use visionChatOnce() loop when tools are enabled.',
      });
    } catch (err) {
      if (!this.preservesNativeHistory(this.visionModel))
        console.error('Error in processVisionChat:', err);
      throw err;
    }
  }

  /* ────────────────────────────────── */
  /*  HTTP call                           */
  /* ────────────────────────────────── */
  private async callGemini(
    messages: (Message | MessageWithVision)[],
    model: string,
    stream = false,
    maxTokens?: number,
  ): Promise<Response> {
    const hasVision = messages.some(
      (m) =>
        Array.isArray((m as any).content) &&
        (m as any).content.some(
          (b: any) => b?.type === 'image_url' || b?.inlineData,
        ),
    );
    const isNeon = model === MODEL_GEMINI_4_NEON;
    const preservesNativeHistory = this.preservesNativeHistory(model);
    // Native history is explicit and request-scoped, not keyed by answer text.
    // Copies of the call maps keep signatures for tool calls that callers
    // rebuild from blocks without the in-memory assistant_message.
    const converterOptions = preservesNativeHistory
      ? {
          nativeHistoryModel: model,
          requestModel: model,
          callIdMap: new Map(this.callIdMap),
          functionCallContextMap: new Map<string, GeminiFunctionCallContext>(
            this.functionCallContextMap,
          ),
        }
      : {
          requestModel: model,
          callIdMap: this.callIdMap,
          functionCallContextMap: this.functionCallContextMap,
        };
    const contents =
      hasVision ||
      (preservesNativeHistory &&
        messages.some((message) => Array.isArray(message.content)))
        ? await convertVisionMessagesToGeminiFormat(
            messages as MessageWithVision[],
            converterOptions,
          )
        : convertMessagesToGeminiFormat(
            messages as Message[],
            converterOptions,
          );

    // Gemini 4 models include thinking in their output budget. Neon uses its
    // documented 64K synchronous limit; preserve other models and lower
    // explicit caller limits.
    const implicitMaxTokens = getMaxTokensForResponseLength(
      this.responseLength,
    );
    const maxOutputTokens = this.isGemini4Model(model)
      ? Math.min(
          maxTokens ?? (isNeon ? 65_536 : Math.max(32_768, implicitMaxTokens)),
          stream ||
            isNeon ||
            model === MODEL_GEMINI_4_HYDROGEN ||
            model === MODEL_GEMINI_HELIUM
            ? 65_536
            : 32_768,
        )
      : (maxTokens ?? implicitMaxTokens);
    const body: any = {
      contents,
      generationConfig: {
        maxOutputTokens,
      },
    };
    const systemInstruction = extractGeminiSystemInstruction(messages);
    if (systemInstruction) body.systemInstruction = systemInstruction;

    const thinkingConfig = this.resolveThinkingConfig(model);
    if (thinkingConfig) {
      body.generationConfig.thinkingConfig = thinkingConfig;
    }
    let activeMCPToolSchemas: ToolDefinition[] = [];
    if (this.mcpServers.length > 0) {
      try {
        await this.initializeMCPSchemas();
        activeMCPToolSchemas = this.mcpToolSchemas;
      } catch (error) {
        console.warn('MCP initialization failed, skipping MCP tools:', error);
      }
    }

    const toolConfig = buildGeminiToolConfig(this.tools, activeMCPToolSchemas);
    if (toolConfig) {
      Object.assign(body, toolConfig);
    }

    const fetchOnce = async (
      ver: 'v1' | 'v1beta',
      payload: any,
    ): Promise<Response> => {
      const fn = stream ? 'streamGenerateContent' : 'generateContent';
      const alt = stream ? '?alt=sse' : '';
      const url = `${ENDPOINT_GEMINI_API}/${ver}/models/${model}:${fn}${alt}${alt ? '&' : '?'}key=${this.apiKey}`;
      return ChatServiceHttpClient.post(url, payload);
    };

    const isLite = /flash[-_]lite/.test(model);
    const isGemma4 = this.isGemma4Model(model);
    const isGemini25 = /gemini-2\.5/.test(model);
    const isGemini3 = /^gemini-3(?:\.[0-9]+)?-/.test(model);
    const requiresV1beta =
      isLite ||
      isGemma4 ||
      isGemini25 ||
      isGemini3 ||
      this.isGemini4Model(model);
    const firstVer: 'v1' | 'v1beta' = requiresV1beta ? 'v1beta' : 'v1';

    const tryApi = async (): Promise<Response> => {
      try {
        // REST accepts camelCase; avoid recursively rewriting opaque history or tool arguments.
        const payload =
          firstVer === 'v1' || preservesNativeHistory
            ? body
            : this.adaptKeysForApi(body);
        return await fetchOnce(firstVer, payload);
      } catch (e: any) {
        // Retry with v1beta when a v1 request looks unsupported for this model.
        const looksLikeVersionMismatch =
          /Unknown name|Cannot find field|404/.test(e?.message || '') ||
          e?.status === 404;
        if (!requiresV1beta && looksLikeVersionMismatch) {
          try {
            return await fetchOnce('v1beta', this.adaptKeysForApi(body));
          } catch (fallbackError) {
            if (fallbackError instanceof Error) {
              (fallbackError as Error & { cause?: unknown }).cause = e;
            }
            throw fallbackError;
          }
        }
        throw e; // otherwise, throw to upper layer
      }
    };

    try {
      const res = await tryApi();
      return res;
    } catch (error: any) {
      // Enhanced error logging for debugging
      if (error.body && !preservesNativeHistory) {
        console.error('Gemini API Error Details:', error.body);
        console.error('Request Body:', JSON.stringify(body, null, 2));
      }
      throw error;
    }
  }

  private createFunctionCallBlock(
    part: any,
    model: string,
  ): ToolChatBlock | undefined {
    const functionCall = part.functionCall ?? part.function_call;
    if (!functionCall) return undefined;

    const toolUseId = functionCall.id ?? this.genUUID();
    this.callIdMap.set(toolUseId, functionCall.name);
    this.functionCallContextMap.set(toolUseId, {
      name: functionCall.name,
      model,
      providerCallId: functionCall.id,
      thoughtSignature: part.thoughtSignature ?? part.thought_signature,
    });

    return {
      type: 'tool_use',
      id: toolUseId,
      name: functionCall.name,
      input: functionCall.args ?? {},
    };
  }

  private createFunctionResponseBlock(part: any): ToolChatBlock | undefined {
    const functionResponse = part.functionResponse ?? part.function_response;
    if (!functionResponse) return undefined;

    return {
      type: 'tool_result',
      tool_use_id: functionResponse.id ?? functionResponse.name,
      content: JSON.stringify(functionResponse.response),
    };
  }

  /* ────────────────────────────────────────────────────────── */
  /*  Convert NDJSON stream to common format             */
  /* ────────────────────────────────────────────────────────── */
  private async parseStream(
    res: Response,
    onPartial: (chunk: string) => void,
    model: string,
  ): Promise<ToolChatCompletion> {
    const reader = res.body!.getReader();
    const dec = new TextDecoder();

    const textBlocks: ToolChatBlock[] = [];
    const toolBlocks: ToolChatBlock[] = [];
    const modelParts: unknown[] = [];
    let buf = '';

    const flush = (payload: string) => {
      if (!payload || payload === '[DONE]') return;
      let obj: any;
      try {
        obj = JSON.parse(payload);
      } catch {
        return;
      }

      for (const cand of obj.candidates ?? []) {
        for (const part of cand.content?.parts ?? []) {
          if (this.preservesNativeHistory(model)) modelParts.push(part);
          if (this.shouldExposeTextPart(part, model)) {
            onPartial(part.text);
            StreamTextAccumulator.addTextBlock(textBlocks, part.text);
          }
          const functionCallBlock = this.createFunctionCallBlock(part, model);
          if (functionCallBlock) toolBlocks.push(functionCallBlock);
          const functionResponseBlock = this.createFunctionResponseBlock(part);
          if (functionResponseBlock) toolBlocks.push(functionResponseBlock);
        }
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });

      let nl;
      while ((nl = buf.indexOf('\n')) !== -1) {
        let line = buf.slice(0, nl);
        buf = buf.slice(nl + 1);

        if (line.endsWith('\r')) line = line.slice(0, -1); // CRLF support
        if (!line.trim()) {
          flush('');
          continue;
        } // keep-alive empty line

        if (line.startsWith('data:')) line = line.slice(5).trim();
        if (!line) continue;

        flush(line);
      }
    }
    if (buf) flush(buf);

    return this.createCompletion(textBlocks, toolBlocks, modelParts, model);
  }

  /* ────────────────────────────────────────────────────────── */
  /*  Convert JSON of non-stream (= generateContent)        */
  /* ────────────────────────────────────────────────────────── */
  private parseOneShot(data: any, model: string): ToolChatCompletion {
    const textBlocks: ToolChatBlock[] = [];
    const toolBlocks: ToolChatBlock[] = [];
    const modelParts: unknown[] = [];

    for (const cand of data.candidates ?? []) {
      for (const part of cand.content?.parts ?? []) {
        if (this.preservesNativeHistory(model)) modelParts.push(part);
        if (this.shouldExposeTextPart(part, model)) {
          textBlocks.push({ type: 'text', text: part.text });
        }
        const functionCallBlock = this.createFunctionCallBlock(part, model);
        if (functionCallBlock) toolBlocks.push(functionCallBlock);
        const functionResponseBlock = this.createFunctionResponseBlock(part);
        if (functionResponseBlock) toolBlocks.push(functionResponseBlock);
      }
    }

    return this.createCompletion(textBlocks, toolBlocks, modelParts, model);
  }

  private createCompletion(
    textBlocks: ToolChatBlock[],
    toolBlocks: ToolChatBlock[],
    modelParts: unknown[],
    model: string,
  ): ToolChatCompletion {
    const calls = toolBlocks.filter((block) => block.type === 'tool_use');
    return {
      blocks: [...textBlocks, ...toolBlocks],
      stop_reason: calls.length ? 'tool_use' : 'end',
      ...(this.preservesNativeHistory(model) && modelParts.length
        ? {
            assistant_message: {
              role: 'assistant',
              content: StreamTextAccumulator.getFullText(textBlocks),
              [NEON_HISTORY]: {
                route: 'native' as const,
                model,
                parts: modelParts,
              },
              ...(calls.length
                ? {
                    tool_calls: calls.map((call) => ({
                      id: call.id,
                      type: 'function' as const,
                      function: {
                        name: call.name,
                        arguments: JSON.stringify(call.input),
                      },
                    })),
                  }
                : {}),
            },
          }
        : {}),
    };
  }

  /* ────────────────────────────────────────────────────────── */
  /*  chatOnce (text)                                       */
  /* ────────────────────────────────────────────────────────── */

  async chatOnce(
    messages: Message[],
    stream = true,
    onPartialResponse: (t: string) => void = () => {},
    maxTokens?: number,
  ): Promise<ToolChatCompletion> {
    const res = await this.callGemini(messages, this.model, stream, maxTokens);
    return stream
      ? this.parseStream(res, onPartialResponse, this.model)
      : this.parseOneShot(await res.json(), this.model);
  }

  /* ────────────────────────────────────────────────────────── */
  /*  visionChatOnce (images)                               */
  /* ────────────────────────────────────────────────────────── */
  async visionChatOnce(
    messages: MessageWithVision[],
    stream = false,
    onPartialResponse: (t: string) => void = () => {},
    maxTokens?: number,
  ): Promise<ToolChatCompletion> {
    const res = await this.callGemini(
      messages,
      this.visionModel,
      stream,
      maxTokens,
    );
    return stream
      ? this.parseStream(res, onPartialResponse, this.visionModel)
      : this.parseOneShot(await res.json(), this.visionModel);
  }

  /* ────────────────────────────────────────────────────────── */
  /*  UUID helper                                           */
  /* ────────────────────────────────────────────────────────── */
  private genUUID(): string {
    return typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          const v = c === 'x' ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        });
  }
}
