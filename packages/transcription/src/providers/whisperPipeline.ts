import type { AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';
import type { LocalWhisperModelSize } from '../types';

export const LOCAL_WHISPER_MODEL_IDS: Record<LocalWhisperModelSize, string> = {
  tiny: 'onnx-community/whisper-tiny',
  base: 'onnx-community/whisper-base',
  small: 'onnx-community/whisper-small',
};
export const whisperDtype = {
  encoder_model: 'fp32',
  decoder_model_merged: 'q4',
} as const;

export async function warmWhisper(
  pipeline: AutomaticSpeechRecognitionPipeline
) {
  try {
    await pipeline(new Float32Array(16_000), {
      language: 'en',
      task: 'transcribe',
    });
  } catch (cause) {
    await pipeline.dispose();
    throw cause;
  }
}

export async function transcribeWhisper(
  pipeline: AutomaticSpeechRecognitionPipeline,
  audio: Float32Array,
  language?: string,
  chunk?: boolean
) {
  const result = await pipeline(audio, {
    ...(language ? { language } : {}),
    task: 'transcribe',
    // The feature extractor otherwise truncates the input at 30 seconds.
    ...(chunk ? { chunk_length_s: 20 } : {}),
  });
  return result.text.trim();
}
