import { OpenAICompatibleTranscriptionSession } from './providers/OpenAICompatibleTranscriptionSession';
import type {
  RealtimeTranscriptionOptions,
  RealtimeTranscriptionSession,
} from './types';
import { LocalTranscriptionSession } from './providers/LocalTranscriptionSession';
import { GeminiLiveTranscriptionSession } from './providers/GeminiLiveTranscriptionSession';
import { OpenAIRealtimeTranscriptionSession } from './providers/OpenAIRealtimeTranscriptionSession';
import { WebSpeechTranscriptionSession } from './providers/WebSpeechTranscriptionSession';

export function createRealtimeTranscriptionSession(
  options: RealtimeTranscriptionOptions
): RealtimeTranscriptionSession {
  switch (options.provider) {
    case 'web-speech':
      return new WebSpeechTranscriptionSession(options);
    case 'openai-realtime':
      return new OpenAIRealtimeTranscriptionSession(options);
    case 'gemini-live':
      return new GeminiLiveTranscriptionSession(options);
    case 'openai-compatible':
      return new OpenAICompatibleTranscriptionSession(options);
    case 'chibi-asr':
    case 'haas':
    case 'local-haas':
    case 'local-whisper':
      return new LocalTranscriptionSession(options);
    default: {
      const exhaustiveProvider: never = options;
      throw new Error(
        `Unsupported transcription options: ${exhaustiveProvider}`
      );
    }
  }
}
