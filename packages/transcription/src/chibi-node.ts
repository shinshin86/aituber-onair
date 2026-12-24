/*! Includes chibi-runtime (Apache-2.0). See THIRD_PARTY_NOTICES.md and licenses/. */
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fetchModel, resolve } from 'chibi-runtime';
import { createRecognizer } from './providers/chibi/recognizer';
import type { ChibiModel } from './providers/localWorkerProtocol';
import type { TranscriptionProgress } from './types';

function defaultCacheDir() {
  const base =
    process.platform === 'darwin'
      ? join(homedir(), 'Library', 'Caches')
      : process.platform === 'win32'
        ? process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local')
        : process.env.XDG_CACHE_HOME || join(homedir(), '.cache');
  return join(base, 'aituber-onair', 'transcription');
}

export async function modelBytes(
  model: ChibiModel,
  progress: (fraction: number) => void,
  cacheDir: string | false = defaultCacheDir()
) {
  const download = () => fetchModel(model, { progress, cache: false });
  if (cacheDir === false) return download();
  const { file } = resolve(model);
  const path = join(cacheDir, `${file.sha256}.gguf`);
  try {
    const bytes = await readFile(path);
    if (
      bytes.length === file.size &&
      createHash('sha256').update(bytes).digest('hex') === file.sha256
    )
      return bytes;
  } catch {
    // The cache is optional.
  }

  // fetchModel verifies the download against the same catalog.
  const bytes = await download();
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await mkdir(cacheDir, { recursive: true });
    await writeFile(temporary, bytes, { flag: 'wx' });
    await rename(temporary, path);
  } catch {
    await unlink(temporary).catch(() => undefined);
  }
  return bytes;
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
