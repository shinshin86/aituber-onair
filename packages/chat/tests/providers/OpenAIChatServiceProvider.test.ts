import { describe, it, expect, vi, beforeEach, MockedClass } from 'vitest';
import { OpenAIChatServiceProvider } from '../../src/services/providers/openai/OpenAIChatServiceProvider';
import type { OpenAIChatServiceOptions } from '../../src/services/providers/ChatServiceProvider';
import type { ToolDefinition } from '../../src/types/toolChat';
import {
  MODEL_GPT_5_NANO,
  MODEL_GPT_5_MINI,
  MODEL_GPT_5,
  MODEL_GPT_5_1,
  MODEL_GPT_5_4,
  MODEL_GPT_5_5,
  MODEL_GPT_5_6,
  MODEL_GPT_6_2_SOL,
  MODEL_GPT_6_2_ASTRA,
  MODEL_GPT_6_3_ASTRA,
  MODEL_GPT_6_1_SOL,
  MODEL_GPT_6_1_TERRA,
  MODEL_GPT_6_ASTRA,
  MODEL_GPT_6_LUNA,
  MODEL_GPT_6_SOL,
  MODEL_GPT_5_6_SOL,
  MODEL_GPT_5_6_TERRA,
  MODEL_GPT_5_6_LUNA,
  MODEL_GPT_5_4_MINI,
  MODEL_GPT_5_4_NANO,
  MODEL_GPT_5_4_PRO,
  MODEL_GPT_4_1,
  MODEL_GPT_4_1_MINI,
  MODEL_GPT_4_1_NANO,
  MODEL_GPT_4O_MINI,
  MODEL_GPT_4O,
  MODEL_O3_MINI,
  MODEL_O1_MINI,
  MODEL_O1,
  ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
  ENDPOINT_OPENAI_RESPONSES_API,
  OPENAI_DEPRECATED_MODELS,
} from '../../src/constants';

// Mock OpenAIChatService
vi.mock('../../src/services/providers/openai/OpenAIChatService');
import { OpenAIChatService } from '../../src/services/providers/openai/OpenAIChatService';

describe('OpenAIChatServiceProvider', () => {
  let provider: OpenAIChatServiceProvider;

  beforeEach(() => {
    provider = new OpenAIChatServiceProvider();
    vi.clearAllMocks();
  });

  describe('getProviderName', () => {
    it('should return "openai"', () => {
      expect(provider.getProviderName()).toBe('openai');
    });
  });

  describe('getSupportedModels', () => {
    it('should return array of supported models', () => {
      const models = provider.getSupportedModels();
      expect(models).toEqual([
        MODEL_GPT_5_4,
        MODEL_GPT_5_5,
        MODEL_GPT_5_6,
        MODEL_GPT_6_3_ASTRA,
        MODEL_GPT_6_2_SOL,
        MODEL_GPT_6_2_ASTRA,
        MODEL_GPT_6_1_SOL,
        MODEL_GPT_6_ASTRA,
        MODEL_GPT_6_SOL,
        MODEL_GPT_6_LUNA,
        MODEL_GPT_5_6_SOL,
        MODEL_GPT_5_6_TERRA,
        MODEL_GPT_5_6_LUNA,
        MODEL_GPT_5_4_MINI,
        MODEL_GPT_5_4_PRO,
        MODEL_GPT_6_1_TERRA,
      ]);
    });

    it('should not advertise deprecated or shut-down models', () => {
      const models = provider.getSupportedModels();
      for (const model of OPENAI_DEPRECATED_MODELS) {
        expect(models).not.toContain(model);
      }
    });
  });

  describe('getDefaultModel', () => {
    it('should return GPT-5.6 Luna as default model', () => {
      expect(provider.getDefaultModel()).toBe(MODEL_GPT_5_6_LUNA);
    });
  });

  describe('supportsVision', () => {
    it('should return true', () => {
      expect(provider.supportsVision()).toBe(true);
      expect(provider.getVisionSupportLevel()).toBe('supported');
    });
  });

  describe('supportsVisionForModel', () => {
    it('should return true for vision-supported models', () => {
      expect(provider.supportsVisionForModel(MODEL_GPT_5_NANO)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_6_1_SOL)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_6_SOL)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_6_LUNA)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_MINI)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_1)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_4)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_5)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_6)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_6_SOL)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_6_TERRA)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_6_LUNA)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_4_MINI)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_4_NANO)).toBe(true);
      expect(provider.supportsVisionForModel(MODEL_GPT_5_4_PRO)).toBe(true);
    });

    it('should return false for non-vision models', () => {
      expect(provider.supportsVisionForModel('gpt-3.5-turbo')).toBe(false);
      expect(provider.supportsVisionForModel('text-davinci-003')).toBe(false);
      expect(provider.getVisionSupportLevelForModel('gpt-3.5-turbo')).toBe(
        'unsupported',
      );
    });
  });

  describe('createChatService', () => {
    it('should create OpenAIChatService with default values', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_6_LUNA,
        MODEL_GPT_5_6_LUNA,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'none', // default reasoning_effort for GPT-5.6 Luna
        undefined, // enableReasoningSummary
        'openai',
      );
    });

    it('should create OpenAIChatService with custom model', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_4O,
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_4O,
        MODEL_GPT_4O,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        undefined,
        undefined,
        'openai',
      );
    });

    it('should default reasoning effort to none for GPT-5.1 models', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_1,
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_1,
        MODEL_GPT_5_1,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should default reasoning effort to none for GPT-5.4 models', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4,
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4,
        MODEL_GPT_5_4,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should default reasoning effort to none for GPT-5.5 models', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_5,
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_5,
        MODEL_GPT_5_5,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should use Chat Completions with max reasoning for GPT-5.6 by default', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_6,
        reasoning_effort: 'max',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_6,
        MODEL_GPT_5_6,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'max',
        undefined,
        'openai',
      );
    });

    it('should use Responses API for GPT-5.6 Terra when requested', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_6_TERRA,
        gpt5EndpointPreference: 'responses',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_6_TERRA,
        MODEL_GPT_5_6_TERRA,
        undefined,
        ENDPOINT_OPENAI_RESPONSES_API,
        [],
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should round max reasoning down to xhigh for GPT-5.5', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_5,
        reasoning_effort: 'max',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_5,
        MODEL_GPT_5_5,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'xhigh',
        undefined,
        'openai',
      );
    });

    it('should force Responses API for GPT-5.4 Pro', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_PRO,
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_PRO,
        MODEL_GPT_5_4_PRO,
        undefined,
        ENDPOINT_OPENAI_RESPONSES_API,
        [],
        undefined,
        undefined,
        'medium',
        undefined,
        'openai',
      );
    });

    it('should allow xhigh reasoning for GPT-5.5', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_5,
        reasoning_effort: 'xhigh',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_5,
        MODEL_GPT_5_5,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'xhigh',
        undefined,
        'openai',
      );
    });

    it('should allow xhigh reasoning for GPT-5.4 Mini', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_MINI,
        reasoning_effort: 'xhigh',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_MINI,
        MODEL_GPT_5_4_MINI,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'xhigh',
        undefined,
        'openai',
      );
    });

    it('should allow none reasoning for GPT-5.4 Mini', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_MINI,
        reasoning_effort: 'none',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_MINI,
        MODEL_GPT_5_4_MINI,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should allow xhigh reasoning for GPT-5.4 Nano', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_NANO,
        reasoning_effort: 'xhigh',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_NANO,
        MODEL_GPT_5_4_NANO,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'xhigh',
        undefined,
        'openai',
      );
    });

    it('should allow none reasoning for GPT-5.4 Nano', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_NANO,
        reasoning_effort: 'none',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_NANO,
        MODEL_GPT_5_4_NANO,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should round none up to minimal when none is not supported', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5,
        reasoning_effort: 'none',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5,
        MODEL_GPT_5,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'minimal',
        undefined,
        'openai',
      );
    });

    it('should map minimal reasoning to none for GPT-5.5 models', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_5,
        reasoning_effort: 'minimal',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_5,
        MODEL_GPT_5_5,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should map minimal reasoning to none for GPT-5.1 models', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_1,
        reasoning_effort: 'minimal',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_1,
        MODEL_GPT_5_1,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should round xhigh down to high when xhigh is not supported', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_1,
        reasoning_effort: 'xhigh',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_1,
        MODEL_GPT_5_1,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'high',
        undefined,
        'openai',
      );
    });

    it('should resolve casual preset to none for GPT-5.4 Nano', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_NANO,
        gpt5Preset: 'casual',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_NANO,
        MODEL_GPT_5_4_NANO,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        'low',
        'none',
        undefined,
        'openai',
      );
    });

    it('should resolve casual preset to minimal for GPT-5 Nano', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_NANO,
        gpt5Preset: 'casual',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_NANO,
        MODEL_GPT_5_NANO,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        'low',
        'minimal',
        undefined,
        'openai',
      );
    });

    it('should resolve casual preset to medium for GPT-5.4 Pro', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_PRO,
        gpt5Preset: 'casual',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_PRO,
        MODEL_GPT_5_4_PRO,
        undefined,
        ENDPOINT_OPENAI_RESPONSES_API,
        [],
        undefined,
        'low',
        'medium',
        undefined,
        'openai',
      );
    });

    it('should fallback low reasoning to medium for GPT-5.4 Pro', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_PRO,
        reasoning_effort: 'low',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_PRO,
        MODEL_GPT_5_4_PRO,
        undefined,
        ENDPOINT_OPENAI_RESPONSES_API,
        [],
        undefined,
        undefined,
        'medium',
        undefined,
        'openai',
      );
    });

    it('should allow xhigh reasoning for GPT-5.4 Pro', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_PRO,
        reasoning_effort: 'xhigh',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_PRO,
        MODEL_GPT_5_4_PRO,
        undefined,
        ENDPOINT_OPENAI_RESPONSES_API,
        [],
        undefined,
        undefined,
        'xhigh',
        undefined,
        'openai',
      );
    });

    it('should force Responses API for GPT-5.4 Pro even when chat is preferred', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5_4_PRO,
        gpt5EndpointPreference: 'chat',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_4_PRO,
        MODEL_GPT_5_4_PRO,
        undefined,
        ENDPOINT_OPENAI_RESPONSES_API,
        [],
        undefined,
        undefined,
        'medium',
        undefined,
        'openai',
      );
    });

    it('should use custom vision model when provided', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: 'gpt-3.5-turbo',
        visionModel: MODEL_GPT_5_NANO,
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        'gpt-3.5-turbo',
        MODEL_GPT_5_NANO,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        undefined,
        undefined,
        'openai',
      );
    });

    it('should use default model for vision when model does not support vision', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: 'gpt-3.5-turbo',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        'gpt-3.5-turbo',
        MODEL_GPT_5_6_LUNA,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        undefined,
        undefined,
        'openai',
      );
    });

    it('should pass tools when provided', () => {
      const tools: ToolDefinition[] = [
        {
          name: 'test-tool',
          description: 'A test tool',
          parameters: {
            type: 'object',
            properties: {
              param: { type: 'string' },
            },
          },
        },
      ];

      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        tools,
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_6_LUNA,
        MODEL_GPT_5_6_LUNA,
        tools,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        undefined,
        undefined,
        'none', // default reasoning_effort for GPT-5.6 Luna
        undefined,
        'openai',
      );
    });

    it('should use custom endpoint when provided', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        endpoint: 'https://custom.api.endpoint',
      };

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_6_LUNA,
        MODEL_GPT_5_6_LUNA,
        undefined,
        'https://custom.api.endpoint',
        [],
        undefined,
        undefined,
        'none', // default reasoning_effort for GPT-5.6 Luna
        undefined,
        'openai',
      );
    });

    it('should use Responses API when MCP servers are configured regardless of model', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        mcpServers: [
          {
            name: 'test-server',
            command: 'test-command',
            args: ['arg1'],
          },
        ],
      } as any;

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_6_LUNA,
        MODEL_GPT_5_6_LUNA,
        undefined,
        ENDPOINT_OPENAI_RESPONSES_API, // MCP requires Responses API regardless of model
        options.mcpServers,
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should prioritize custom endpoint over MCP-based endpoint selection', () => {
      const customEndpoint = 'https://custom.endpoint';
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        endpoint: customEndpoint,
        mcpServers: [
          {
            name: 'test-server',
            command: 'test-command',
            args: ['arg1'],
          },
        ],
      } as any;

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_6_LUNA,
        MODEL_GPT_5_6_LUNA,
        undefined,
        customEndpoint,
        options.mcpServers,
        undefined,
        undefined,
        'none',
        undefined,
        'openai',
      );
    });

    it('should handle all options together', () => {
      const tools: ToolDefinition[] = [
        {
          name: 'calculator',
          description: 'Perform calculations',
          parameters: {
            type: 'object',
            properties: {
              expression: { type: 'string' },
            },
          },
        },
      ];

      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_4O,
        visionModel: MODEL_GPT_4O_MINI,
        tools,
        endpoint: 'https://custom.endpoint',
        mcpServers: [
          {
            name: 'mcp-server',
            command: 'mcp',
            args: [],
          },
        ],
      } as any;

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_4O,
        MODEL_GPT_4O_MINI,
        tools,
        'https://custom.endpoint',
        options.mcpServers,
        undefined,
        undefined,
        undefined,
        undefined,
        'openai',
      );
    });

    it('should pass responseLength when provided', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        responseLength: 'medium',
      } as any;

      provider.createChatService(options);

      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5_6_LUNA,
        MODEL_GPT_5_6_LUNA,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
        [],
        'medium',
        undefined,
        'none',
        undefined,
        'openai',
      );
    });
    it('should pass GPT-5 specific parameters correctly', () => {
      const options: OpenAIChatServiceOptions = {
        apiKey: 'test-api-key',
        model: MODEL_GPT_5,
        verbosity: 'high',
        reasoning_effort: 'medium',
      };

      provider.createChatService(options);

      // Verify OpenAIChatService is called with correct parameters including GPT-5 specific ones
      expect(OpenAIChatService).toHaveBeenCalledWith(
        'test-api-key',
        MODEL_GPT_5,
        MODEL_GPT_5,
        undefined,
        ENDPOINT_OPENAI_CHAT_COMPLETIONS_API, // Chat API is default
        [],
        undefined,
        'high', // verbosity
        'medium', // reasoning_effort
        undefined, // enableReasoningSummary
        'openai',
      );
    });

    it('should create services for all GPT-5 models correctly', () => {
      const gpt5Models: Array<{
        model: string;
        defaultEffort: 'none' | 'minimal' | 'medium';
      }> = [
        { model: MODEL_GPT_5_NANO, defaultEffort: 'minimal' },
        { model: MODEL_GPT_5_MINI, defaultEffort: 'minimal' },
        { model: MODEL_GPT_5, defaultEffort: 'minimal' },
        { model: MODEL_GPT_5_4_MINI, defaultEffort: 'none' },
        { model: MODEL_GPT_5_4_NANO, defaultEffort: 'none' },
      ];

      gpt5Models.forEach(({ model, defaultEffort }) => {
        // Clear previous calls
        vi.clearAllMocks();

        const options: OpenAIChatServiceOptions = {
          apiKey: 'test-api-key',
          model,
        };

        provider.createChatService(options);

        // Verify that OpenAIChatService is called with the correct model
        expect(OpenAIChatService).toHaveBeenCalledWith(
          'test-api-key',
          model,
          model,
          undefined,
          ENDPOINT_OPENAI_CHAT_COMPLETIONS_API,
          [],
          undefined,
          undefined,
          defaultEffort,
          undefined,
          'openai',
        );
      });
    });
  });
});
