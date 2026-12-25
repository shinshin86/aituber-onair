import type {
  HaasTranscriptionOptions,
  LocalWhisperModelSize,
  TranscriptionProgress,
} from '../types';

export type ChibiModel = 'chibi-asr' | 'chibi-asr:int4';
export type LocalModel = LocalWhisperModelSize | 'haas-ja' | ChibiModel;

export function chibiModel(precision?: 'int8' | 'int4'): ChibiModel {
  return precision === 'int4' ? 'chibi-asr:int4' : 'chibi-asr';
}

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
      chunk?: boolean;
      mode?: HaasTranscriptionOptions['mode'];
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
