export * from './index';
import { makeTranscriber } from './transcriber';
import type { TranscriberOptions } from './types';
import { TranscriptionSessionError } from './errors';
import { chibiModel } from './providers/localWorkerProtocol';

async function haasRuntime() {
  try {
    return (await import('./haas-node.js')).loadHaas;
  } catch (cause) {
    const missing =
      cause instanceof Error &&
      'code' in cause &&
      cause.code === 'ERR_MODULE_NOT_FOUND' &&
      cause.message.includes("Cannot find package 'onnxruntime-node'");
    throw new TranscriptionSessionError(
      'unsupported-provider',
      'haas',
      missing
        ? 'Haas requires onnxruntime-node. Install it with npm install onnxruntime-node.'
        : 'Failed to load the Haas runtime. Check the onnxruntime-node native binary and platform support.',
      { cause }
    );
  }
}

export const createTranscriber = (options: TranscriberOptions) =>
  makeTranscriber(options, async (local, progress) => {
    const minimum = local.provider === 'haas' ? 18 : 22;
    if (Number.parseInt(process.versions.node, 10) < minimum) {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        local.provider,
        `${local.provider} requires Node.js ${minimum} or newer. Current version: ${process.version}.`
      );
    }
    if (local.provider === 'haas') {
      const loadHaas = await haasRuntime();
      return loadHaas(local, progress);
    }
    const { loadNodeRecognizer } = await import('./chibi-node.js');
    return loadNodeRecognizer(
      chibiModel(local.precision),
      progress,
      local.cacheDir
    );
  });
