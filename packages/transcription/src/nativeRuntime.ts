import { createRequire } from 'node:module';
import type { TranscriptionSessionError } from './errors';

type Provider = 'haas' | 'local-whisper';

// Share import order across ESM and CommonJS. Loading incompatible native
// libraries can crash the process at exit, even after both sessions close.
const loaded: Partial<Record<Provider, string>> = {};
let imports = Promise.resolve();

function runtimeVersion(provider: Provider): string | undefined {
  try {
    const root = createRequire(import.meta.url);
    const from =
      provider === 'haas'
        ? root
        : createRequire(root.resolve('@huggingface/transformers'));
    return from('onnxruntime-node/package.json').version;
  } catch {
    return undefined;
  }
}

export function importNative<T>(
  provider: Provider,
  load: () => Promise<T>,
  SessionError: typeof TranscriptionSessionError
) {
  const result = imports.then(async () => {
    const version = runtimeVersion(provider);
    const haas = provider === 'haas' ? version : loaded.haas;
    const whisper =
      provider === 'local-whisper' ? version : loaded['local-whisper'];
    if (haas && whisper && haas !== whisper)
      throw new SessionError(
        'unsupported-provider',
        provider,
        `Haas uses onnxruntime-node ${haas} and Local Whisper uses ${whisper}. To use both, run npm install onnxruntime-node@${whisper} and restart Node.js.`
      );
    const runtime = await load();
    loaded[provider] = version;
    return runtime;
  });
  imports = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}
