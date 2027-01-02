import {
  ENDPOINT_VOIGHT_CHAT_COMPLETIONS_API,
  MODEL_VOIGHT_QWEN_3_8_27B,
  VOIGHT_SUPPORTED_MODELS,
} from '../../../constants/voight.js';
import { ChatService } from '../../ChatService.js';
import {
  ChatServiceProvider,
  VisionSupportLevel,
  VoightChatServiceOptions,
} from '../ChatServiceProvider.js';
import { VoightChatService } from './VoightChatService.js';

export class VoightChatServiceProvider
  implements ChatServiceProvider<VoightChatServiceOptions>
{
  createChatService(options: VoightChatServiceOptions): ChatService {
    if (!options.apiKey?.trim()) {
      throw new Error('voight provider requires apiKey.');
    }

    const model = options.model || this.getDefaultModel();

    return new VoightChatService(
      options.apiKey,
      model,
      options.visionModel || model,
      options.tools,
      this.resolveEndpoint(options),
      options.responseLength,
      options.reasoning_effort,
      options.responseFormat,
    );
  }

  getProviderName(): string {
    return 'voight';
  }

  getSupportedModels(): string[] {
    return [...VOIGHT_SUPPORTED_MODELS];
  }

  getDefaultModel(): string {
    return MODEL_VOIGHT_QWEN_3_8_27B;
  }

  supportsVision(): boolean {
    return true;
  }

  getVisionSupportLevel(): VisionSupportLevel {
    return 'supported';
  }

  supportsVisionForModel(model: string): boolean {
    return this.getVisionSupportLevelForModel(model) !== 'unsupported';
  }

  /**
   * Every listed model accepts images. Other model IDs from the catalog may
   * be text only, so their support is unknown.
   */
  getVisionSupportLevelForModel(model: string): VisionSupportLevel {
    return VOIGHT_SUPPORTED_MODELS.includes(model) ? 'supported' : 'unknown';
  }

  private resolveEndpoint(options: VoightChatServiceOptions): string {
    if (options.endpoint) {
      return this.normalizeUrl(options.endpoint);
    }

    if (options.baseUrl) {
      const baseUrl = this.normalizeUrl(options.baseUrl);
      return baseUrl.endsWith('/chat/completions')
        ? baseUrl
        : `${baseUrl}/chat/completions`;
    }

    return ENDPOINT_VOIGHT_CHAT_COMPLETIONS_API;
  }

  private normalizeUrl(value: string): string {
    return value.trim().replace(/\/+$/, '');
  }
}
