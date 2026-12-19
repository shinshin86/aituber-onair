import type {
  LocalHaasTranscriptionOptions,
  LocalWhisperModelSize,
  TranscriptionProgress,
} from '../types';

export type LocalModel = LocalWhisperModelSize | 'haas-ja';

export type LocalWorkerRequest<M extends LocalModel = LocalModel> =
  | {
      type: 'load';
      device?: 'auto' | 'wasm';
      model: M;
      debug?: boolean;
    }
  | {
      type: 'transcribe';
      requestId: string;
      audio: Float32Array;
      model: M;
      language?: string;
      mode?: LocalHaasTranscriptionOptions['mode'];
      debug?: boolean;
    };

export type LocalWorkerResponse<M extends LocalModel = LocalModel> =
  | {
      type: 'ready';
      model: M;
    }
  | {
      type: 'progress';
      progress: TranscriptionProgress;
    }
  | {
      type: 'result';
      requestId: string;
      text: string;
    }
  | {
      type: 'error';
      requestId?: string;
      model?: M;
      message: string;
    };
