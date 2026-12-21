import { resolve } from 'chibi-runtime';
import { load } from 'chibi-runtime/asr';
import type { TranscriptionProgress } from '../../types';
import type { ChibiModel } from '../localWorkerProtocol';

export async function createRecognizer(
  model: ChibiModel,
  onProgress: (progress: TranscriptionProgress) => void
) {
  const { file } = resolve(model);
  const recognizer = await load(model, {
    progress(fraction) {
      const progress = Math.max(0, Math.min(1, fraction));
      onProgress({
        phase: 'download',
        file: file.file,
        totalBytes: file.size,
        loadedBytes: Math.round(file.size * progress),
        progress,
      });
    },
  });
  onProgress({ phase: 'ready' });
  return (audio: Float32Array): string => {
    const pcm = Int16Array.from(audio, (sample) =>
      Math.max(-32768, Math.min(32767, Math.round(sample * 32768)))
    );
    const { sel, ctc } = JSON.parse(recognizer.recognize(pcm));
    return sel?.trim() || ctc?.trim() || '';
  };
}
