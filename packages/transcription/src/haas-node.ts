/*! Includes Haas-ja v1.5 inference code (Apache-2.0). See THIRD_PARTY_NOTICES.md. */
import { createHash } from 'node:crypto';
// The Node bundle aliases the encoder and this import to the same external native runtime.
import { InferenceSession } from 'onnxruntime-web/webgpu';
import { cachedModel } from './modelCache';
import { createEncoder } from './providers/haas/encoder';
import { createDecoder } from './providers/haas/decoder';
import { checkpoint, readCheckpoint, Weights } from './providers/haas/weights';
import type { HaasTranscriberOptions, TranscriptionProgress } from './types';

async function loadCheckpoint(
  progress: (p: TranscriptionProgress) => void,
  cacheDir?: string | false
) {
  const data = await cachedModel(
    checkpoint,
    'safetensors',
    async () => {
      const response = await fetch(checkpoint.url, { credentials: 'omit' });
      const bytes = await readCheckpoint(response, progress);
      if (
        bytes.length !== checkpoint.size ||
        createHash('sha256').update(bytes).digest('hex') !== checkpoint.sha256
      )
        throw new Error('Haas model integrity check failed. Please retry.');
      return bytes;
    },
    cacheDir
  );
  progress({ phase: 'initialize' });
  return new Weights(data);
}

export async function loadHaas(
  options: HaasTranscriberOptions,
  progress: (p: TranscriptionProgress) => void
) {
  const weights = await loadCheckpoint(progress, options.cacheDir);
  const sessions: InferenceSession[] = [];
  async function free() {
    await Promise.all(sessions.splice(0).map((session) => session.release()));
  }
  try {
    const encode = await createEncoder(weights, async (bytes, output) => {
      const session = await InferenceSession.create(bytes, {
        executionProviders: ['cpu'],
      });
      sessions.push(session);
      return async (feeds) => (await session.run(feeds))[output];
    });
    const decode = createDecoder(weights);
    progress({ phase: 'ready' });
    return Object.assign(
      async (audio: Float32Array) => decode(await encode(audio), options.mode),
      { free }
    );
  } catch (error) {
    await free();
    throw error;
  } finally {
    weights.release();
  }
}
