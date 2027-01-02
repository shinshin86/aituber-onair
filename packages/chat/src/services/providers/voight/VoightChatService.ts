import {
  ENDPOINT_VOIGHT_CHAT_COMPLETIONS_API,
  MODEL_VOIGHT_QWEN_3_8_27B,
} from '../../../constants/voight.js';
import { ChatResponseLength } from '../../../constants/chat.js';
import { ToolDefinition } from '../../../types/toolChat.js';
import type { VoightChatServiceOptions } from '../ChatServiceProvider.js';
import { OpenAIChatService } from '../openai/OpenAIChatService.js';

export class VoightChatService extends OpenAIChatService {
  constructor(
    apiKey: string,
    model: string = MODEL_VOIGHT_QWEN_3_8_27B,
    visionModel: string = model,
    tools?: ToolDefinition[],
    endpoint: string = ENDPOINT_VOIGHT_CHAT_COMPLETIONS_API,
    responseLength?: ChatResponseLength,
    reasoningEffort?: VoightChatServiceOptions['reasoning_effort'],
    responseFormat?: VoightChatServiceOptions['responseFormat'],
  ) {
    super(
      apiKey,
      model,
      visionModel,
      tools,
      endpoint,
      [],
      responseLength,
      undefined,
      reasoningEffort,
      false,
      'voight',
      false,
      responseFormat,
    );
  }
}
