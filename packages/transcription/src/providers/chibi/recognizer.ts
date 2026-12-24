import { resolve } from 'chibi-runtime';
import { load } from 'chibi-runtime/asr';
import type { TranscriptionProgress } from '../../types';
import type { ChibiModel } from '../localWorkerProtocol';

export async function createRecognizer(
  model: ChibiModel,
  onProgress: (progress: TranscriptionProgress) => void,
  getBytes?: (progress: (fraction: number) => void) => Promise<Uint8Array>
) {
  const { file } = resolve(model);
  function progress(fraction: number) {
    const progress = Math.max(0, Math.min(1, fraction));
    onProgress({
      phase: 'download',
      file: file.file,
      totalBytes: file.size,
      loadedBytes: Math.round(file.size * progress),
      progress,
    });
  }
  const recognizer = await load(getBytes ? await getBytes(progress) : model, {
    progress,
  });
  try {
    onProgress({ phase: 'ready' });
  } catch (cause) {
    recognizer.free();
    throw cause;
  }
  const recognize = (audio: Float32Array): string => {
    const pcm = Int16Array.from(audio, (sample) =>
      Math.max(-32768, Math.min(32767, Math.round(sample * 32768)))
    );
    const { sel, ctc } = JSON.parse(recognizer.recognize(pcm));
    return sel?.trim() || ctc?.trim() || '';
  };
  return Object.assign(recognize, { free: () => recognizer.free() });
}
