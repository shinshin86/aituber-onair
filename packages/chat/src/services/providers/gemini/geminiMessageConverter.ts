import { MODEL_GEMINI_4_NEON } from '../../../constants/gemini.js';
import { Message, MessageWithVision } from '../../../types/index.js';
import { ChatServiceHttpClient } from '../../../utils/chatServiceHttpClient.js';
import { getNeonHistory } from '../../../utils/neonHistory.js';

type GeminiMessage = {
  role: string | null;
  parts: any[];
};

export type GeminiFunctionCallContext = {
  name: string;
  providerCallId?: string;
  model?: string;
  thoughtSignature?: string;
};

type ConverterOptions = {
  nativeHistoryModel?: string;
  requestModel?: string;
  callIdMap?: Map<string, string>;
  functionCallContextMap?: Map<string, GeminiFunctionCallContext>;
};

type VisionConverterOptions = ConverterOptions & {
  imageFetcher?: (url: string) => Promise<Response>;
  blobToBase64?: (blob: Blob) => Promise<string>;
};

export function mapRoleToGemini(role: string): string {
  switch (role) {
    case 'system':
      return 'model';
    case 'user':
      return 'user';
    case 'assistant':
      return 'model';
    default:
      return 'user';
  }
}

export function convertMessagesToGeminiFormat(
  messages: Message[],
  options: ConverterOptions = {},
): GeminiMessage[] {
  const gemini: GeminiMessage[] = [];
  let currentRole: string | null = null;
  let currentParts: any[] = [];

  const pushCurrent = () => {
    if (currentRole && currentParts.length) {
      gemini.push({ role: currentRole, parts: [...currentParts] });
      currentParts = [];
    }
    currentRole = null;
  };

  for (const msg of messages) {
    if (msg.role === 'system') continue;
    const role = mapRoleToGemini(msg.role);
    const nativeParts = getNativeModelParts(msg, options);
    if (nativeParts) {
      pushCurrent();
      gemini.push({ role: 'model', parts: nativeParts });
      continue;
    }

    if ((msg as any).tool_calls) {
      pushCurrent();
      const parts = (msg as any).tool_calls.map((call: any) =>
        createFunctionCallPart(call, options),
      );
      if (parts.length > 0) {
        gemini.push({
          role: 'model',
          parts,
        });
      }
      continue;
    }

    if (msg.role === 'tool') {
      pushCurrent();
      appendFunctionResponse(gemini, createFunctionResponsePart(msg, options));
      continue;
    }

    if (role !== currentRole) pushCurrent();
    currentRole = role;
    currentParts.push({ text: msg.content });
  }

  pushCurrent();
  return gemini;
}

export async function convertVisionMessagesToGeminiFormat(
  messages: MessageWithVision[],
  options: VisionConverterOptions = {},
): Promise<GeminiMessage[]> {
  const imageFetcher = options.imageFetcher ?? ChatServiceHttpClient.get;
  const encodeBlob = options.blobToBase64 ?? blobToBase64;
  const geminiMessages: GeminiMessage[] = [];
  let currentRole: string | null = null;
  let currentParts: any[] = [];

  const pushCurrent = () => {
    if (currentRole && currentParts.length > 0) {
      geminiMessages.push({
        role: currentRole,
        parts: [...currentParts],
      });
      currentParts = [];
    }
    currentRole = null;
  };

  for (const msg of messages) {
    if (msg.role === 'system') continue;
    const role = mapRoleToGemini(msg.role);
    const nativeParts = getNativeModelParts(msg, options);
    if (nativeParts) {
      pushCurrent();
      geminiMessages.push({ role: 'model', parts: nativeParts });
      continue;
    }

    if ((msg as any).tool_calls) {
      pushCurrent();
      const parts = (msg as any).tool_calls.map((call: any) =>
        createFunctionCallPart(call, options),
      );
      if (parts.length > 0) {
        geminiMessages.push({
          role: 'model',
          parts,
        });
      }
      continue;
    }

    if (msg.role === 'tool') {
      pushCurrent();
      appendFunctionResponse(
        geminiMessages,
        createFunctionResponsePart(msg, options),
      );
      continue;
    }

    if (role !== currentRole && currentParts.length > 0) {
      pushCurrent();
    }

    currentRole = role;

    if (typeof msg.content === 'string') {
      currentParts.push({ text: msg.content });
    } else if (Array.isArray(msg.content)) {
      for (const block of msg.content) {
        if (block.type === 'text') {
          currentParts.push({ text: block.text });
        } else if (block.type === 'image_url') {
          try {
            const imageResponse = await imageFetcher(block.image_url.url);
            const imageBlob = await imageResponse.blob();
            const base64Data = await encodeBlob(imageBlob);

            currentParts.push({
              inlineData: {
                mimeType: imageBlob.type || 'image/jpeg',
                data: base64Data.split(',')[1],
              },
            });
          } catch (error: any) {
            console.error('Error processing image:', error);
            throw new Error(`Failed to process image: ${error.message}`);
          }
        }
      }
    }
  }

  pushCurrent();

  return geminiMessages;
}

export function extractGeminiSystemInstruction(
  messages: readonly (Message | MessageWithVision)[],
): { parts: { text: string }[] } | undefined {
  const parts = messages.flatMap((message) => {
    if (message.role !== 'system') return [];
    if (typeof message.content === 'string') {
      return message.content ? [{ text: message.content }] : [];
    }
    return message.content.flatMap((block) =>
      block.type === 'text' && block.text ? [{ text: block.text }] : [],
    );
  });
  return parts.length > 0 ? { parts } : undefined;
}

/** Replay opaque provider parts only for the same native model. */
function getNativeModelParts(
  message: Message | MessageWithVision,
  options: ConverterOptions,
): unknown[] | undefined {
  if (!options.nativeHistoryModel || message.role !== 'assistant')
    return undefined;
  const history = getNeonHistory(message);
  if (
    history?.route !== 'native' ||
    (history.model ?? MODEL_GEMINI_4_NEON) !== options.nativeHistoryModel
  )
    return undefined;

  // Restore provider call IDs for the matching tool results in this request.
  const calls = history.parts.flatMap((part: any) => {
    const call = part?.functionCall ?? part?.function_call;
    return call ? [call] : [];
  });
  for (const [index, call] of (message.tool_calls ?? []).entries()) {
    const providerCall = calls[index];
    if (providerCall?.name !== call.function.name) continue;
    options.functionCallContextMap?.set(call.id, {
      name: providerCall.name,
      providerCallId: providerCall.id,
      model: options.nativeHistoryModel,
    });
  }
  return history.parts;
}

function getFunctionCallContext(id: string, options: ConverterOptions) {
  const context = options.functionCallContextMap?.get(id);
  return context?.model && context.model !== options.requestModel
    ? undefined
    : context;
}

function createFunctionCallPart(call: any, options: ConverterOptions) {
  options.callIdMap?.set(call.id, call.function.name);
  const context = getFunctionCallContext(call.id, options);
  const part: any = {
    functionCall: {
      ...(context?.providerCallId ? { id: context.providerCallId } : {}),
      name: call.function.name,
      args: JSON.parse(call.function.arguments || '{}'),
    },
  };

  if (context?.thoughtSignature) {
    part.thoughtSignature = context.thoughtSignature;
  }

  return part;
}

function createFunctionResponsePart(msg: any, options: ConverterOptions) {
  const toolCallId = msg.tool_call_id;
  const context = getFunctionCallContext(toolCallId, options);
  const functionResponse: any = {
    ...(context?.providerCallId ? { id: context.providerCallId } : {}),
    name:
      msg.name ??
      context?.name ??
      options.callIdMap?.get(toolCallId) ??
      'result',
    response: normalizeToolResult(safeJsonParse(msg.content as string)),
  };

  return { functionResponse };
}

function appendFunctionResponse(
  messages: GeminiMessage[],
  part: { functionResponse: any },
) {
  const previous = messages[messages.length - 1];
  const isFunctionResponseGroup =
    previous?.role === 'user' &&
    previous.parts.every((item) => item.functionResponse);

  if (isFunctionResponseGroup) {
    previous.parts.push(part);
    return;
  }

  messages.push({ role: 'user', parts: [part] });
}

function safeJsonParse(str: string) {
  try {
    return JSON.parse(str);
  } catch {
    return str;
  }
}

function normalizeToolResult(val: any) {
  if (val === null) return { content: null };
  if (typeof val === 'object') return val;
  return { content: val };
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
