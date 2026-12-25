import { makeTranscriber } from './transcriber';
import type { TranscriberOptions } from './types';

export { resolveOpenAICompatibleTranscriptionEndpoint } from './providers/openaiCompatibleTranscription';
export { createRealtimeTranscriptionSession } from './createRealtimeTranscriptionSession';
export { TranscriptionSessionError } from './errors';
export { isTranscriptionProviderSupported } from './support';
export type {
  ChibiAsrTranscriberOptions,
  OpenAICompatibleTranscriberOptions,
  Transcriber,
  TranscriberOptions,
  TranscribeInputOptions,
  TranscriptionResult,
  ChibiAsrTranscriptionOptions,
  HaasTranscriberOptions,
  HaasTranscriptionOptions,
  GeminiLiveAuth,
  GeminiLiveTranscriptionOptions,
  GeminiTranscriptionMode,
  LocalHaasTranscriptionOptions,
  LocalWhisperModelSize,
  LocalWhisperTranscriberOptions,
  LocalWhisperTranscriptionOptions,
  OpenAICompatibleTranscriptionAuth,
  OpenAICompatibleTranscriptionOptions,
  OpenAIRealtimeAuth,
  OpenAIRealtimeTranscriptionOptions,
  RealtimeTranscriptionOptions,
  RealtimeTranscriptionSession,
  TranscriptUpdate,
  TranscriptionCapabilities,
  TranscriptionDelay,
  TranscriptionError,
  TranscriptionErrorCode,
  TranscriptionProviderName,
  TranscriptionProgress,
  TranscriptionState,
  WebSpeechTranscriptionOptions,
} from './types';

export const createTranscriber = (options: TranscriberOptions) =>
  makeTranscriber(options);
