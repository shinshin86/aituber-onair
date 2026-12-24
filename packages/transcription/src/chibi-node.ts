/*! Includes chibi-runtime (Apache-2.0). See THIRD_PARTY_NOTICES.md and licenses/. */
import { cachedModel } from './modelCache';
import { fetchModel, resolve } from 'chibi-runtime';
import { createRecognizer } from './providers/chibi/recognizer';
import type { ChibiModel } from './providers/localWorkerProtocol';
import type { TranscriptionProgress } from './types';

export function modelBytes(
  model: ChibiModel,
  progress: (fraction: number) => void,
  cacheDir?: string | false
) {
  return cachedModel(
    resolve(model).file,
    'gguf',
    () => fetchModel(model, { progress, cache: false }),
    cacheDir
  );
}

export function loadNodeRecognizer(
  model: ChibiModel,
  onProgress: (event: TranscriptionProgress) => void,
  cacheDir?: string | false
) {
  return createRecognizer(model, onProgress, (progress) =>
    modelBytes(model, progress, cacheDir)
  );
}
