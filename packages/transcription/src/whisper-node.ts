import { constants, existsSync } from 'node:fs';
import { access, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { env, pipeline } from '@huggingface/transformers';
import { defaultCacheDir } from './modelCache';
import { DEFAULT_WHISPER_MODEL } from './providers/whisperText';
import {
  LOCAL_WHISPER_MODEL_IDS,
  whisperDtype,
  warmWhisper,
  transcribeWhisper,
} from './providers/whisperPipeline';
import type {
  LocalWhisperTranscriberOptions,
  TranscriptionProgress,
} from './types';

const revisions = {
  tiny: 'ff4177021cc41f7db950912b73ea4fdf7d01d8e7',
  base: '27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c',
  small: '36050c46d777d46dc4b5f43f6d90574fc38f8732',
};

async function loadPipeline({
  model = DEFAULT_WHISPER_MODEL,
  cacheDir = defaultCacheDir(),
}: LocalWhisperTranscriberOptions) {
  const repo = LOCAL_WHISPER_MODEL_IDS[model];
  const revision = revisions[model];
  const open = async (cache_dir: string, path?: string) => {
    const transcriber = await pipeline(
      'automatic-speech-recognition',
      path ?? repo,
      {
        revision,
        cache_dir,
        local_files_only: !!path,
        device: 'cpu',
        dtype: whisperDtype,
      }
    );
    await warmWhisper(transcriber);
    return transcriber;
  };

  // Transformers.js may prefer unversioned local files over a pinned revision.
  const local = join(env.localModelPath, repo);
  if (
    (env.allowLocalModels && existsSync(local)) ||
    (cacheDir && existsSync(join(cacheDir, local)))
  )
    throw new Error(
      'A local Whisper repository conflicts with the pinned model.'
    );

  if (cacheDir !== false) {
    const path = resolve(cacheDir, repo, revision);
    const onnx = join(path, 'onnx');
    try {
      // Hub metadata probes ignore cache_dir and revision, even offline.
      const existing = existsSync(path);
      if (env.allowLocalModels && existsSync(join(path, 'config.json'))) {
        try {
          return await open(cacheDir, path);
        } catch {
          // An interrupted download leaves files missing. Fetch those below.
        }
      }
      await mkdir(onnx, { recursive: true });
      await access(path, constants.W_OK);
      await access(onnx, constants.W_OK);
      // Fall back from a damaged cache, but propagate a cold load failure.
      if (existing) return await open(cacheDir);
      return open(cacheDir);
    } catch {
      // A corrupt or unwritable cache must not prevent a fresh load.
    }
  }

  // Native ONNX sessions need files during initialization.
  const temporary = await mkdtemp(join(tmpdir(), 'whisper-'));
  try {
    return await open(temporary);
  } finally {
    await rm(temporary, { recursive: true, force: true }).catch(
      () => undefined
    );
  }
}

export async function loadWhisper(
  options: LocalWhisperTranscriberOptions,
  progress: (event: TranscriptionProgress) => void
) {
  progress({ phase: 'initialize' });
  const transcriber = await loadPipeline(options);
  try {
    progress({ phase: 'ready' });
  } catch (cause) {
    await transcriber.dispose();
    throw cause;
  }
  return Object.assign(
    (audio: Float32Array) =>
      transcribeWhisper(
        transcriber,
        audio,
        options.language,
        audio.length > 30 * 16_000
      ),
    { free: () => transcriber.dispose() }
  );
}
