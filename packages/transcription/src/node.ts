export * from './index';
import { makeTranscriber } from './transcriber';
import type { TranscriberOptions } from './types';
import { TranscriptionSessionError } from './errors';

export const createTranscriber = (options: TranscriberOptions) =>
  makeTranscriber(options, async (model, progress, cacheDir) => {
    if (Number.parseInt(process.versions.node, 10) < 22) {
      throw new TranscriptionSessionError(
        'unsupported-provider',
        'chibi-asr',
        `chibi-asr requires Node.js 22 or newer. Current version: ${process.version}.`
      );
    }
    const { loadNodeRecognizer } = await import('./chibi-node.js');
    return loadNodeRecognizer(model, progress, cacheDir);
  });
