export * from './index';
import { makeTranscriber } from './transcriber';
import type { TranscriberOptions } from './types';
import { TranscriptionSessionError } from './errors';
import { chibiModel } from './providers/localWorkerProtocol';

async function nativeRuntime<T>(
  provider: 'haas' | 'local-whisper',
  load: () => Promise<T>
) {
  const { importNative } = await import('./nativeRuntime.js');
  const haas = provider === 'haas';
  const dependency = haas ? 'onnxruntime-node' : '@huggingface/transformers';
  const name = haas ? 'Haas' : 'Local Whisper';
  try {
    return await importNative(provider, load, TranscriptionSessionError);
  } catch (cause) {
    if (cause instanceof TranscriptionSessionError) throw cause;
    const missing =
      cause instanceof Error &&
      'code' in cause &&
      cause.code === 'ERR_MODULE_NOT_FOUND' &&
      cause.message.includes(`Cannot find package '${dependency}'`);
    throw new TranscriptionSessionError(
      'unsupported-provider',
      provider,
      missing
        ? `${name} requires ${dependency}. Install it with npm install ${dependency}.`
        : `Failed to load the ${name} runtime. Check the ${dependency} native binary and platform support.`,
      { cause }
    );
  }
}

export const createTranscriber = (options: TranscriberOptions) =>
  makeTranscriber(options, async (local, progress) => {
    const minimum = local.provider === 'chibi-asr' ? 22 : 18;
    if (Number.parseInt(process.versions.node, 10) < minimum) {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        local.provider,
        `${local.provider} requires Node.js ${minimum} or newer. Current version: ${process.version}.`
      );
    }
    if (local.provider === 'local-whisper') {
      const loadWhisper = await nativeRuntime(
        local.provider,
        async () => (await import('./whisper-node.js')).loadWhisper
      );
      return loadWhisper(local, progress);
    }
    if (local.provider === 'haas') {
      const loadHaas = await nativeRuntime(
        local.provider,
        async () => (await import('./haas-node.js')).loadHaas
      );
      return loadHaas(local, progress);
    }
    const { loadNodeRecognizer } = await import('./chibi-node.js');
    return loadNodeRecognizer(
      chibiModel(local.precision),
      progress,
      local.cacheDir
    );
  });
