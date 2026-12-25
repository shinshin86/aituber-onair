import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

export function defaultCacheDir() {
  const base =
    process.platform === 'darwin'
      ? join(homedir(), 'Library', 'Caches')
      : process.platform === 'win32'
        ? process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local')
        : process.env.XDG_CACHE_HOME || join(homedir(), '.cache');
  return join(base, 'aituber-onair', 'transcription');
}

export async function cachedModel(
  file: { size: number; sha256: string },
  extension: 'gguf' | 'safetensors',
  download: () => Promise<Uint8Array>,
  cacheDir: string | false = defaultCacheDir()
) {
  if (cacheDir === false) return download();
  const path = join(cacheDir, `${file.sha256}.${extension}`);
  try {
    const bytes = await readFile(path);
    if (
      bytes.length === file.size &&
      createHash('sha256').update(bytes).digest('hex') === file.sha256
    )
      // Buffer.slice() would retain the whole checkpoint in converted tensors.
      return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  } catch {
    // The cache is optional.
  }

  // Both downloaders verify the checkpoint before returning it.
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
