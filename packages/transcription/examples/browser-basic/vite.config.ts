import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const exampleRoot = fileURLToPath(new URL('.', import.meta.url));
const packageEntry = fileURLToPath(
  new URL('../../src/index.ts', import.meta.url)
);

export default defineConfig({
  root: exampleRoot,
  plugins: [
    {
      name: 'transcription-license-notices',
      apply: 'build',
      generateBundle() {
        const root = new URL('../../', import.meta.url);
        const licenses = readdirSync(new URL('licenses/', root)).filter(
          (name) => name.endsWith('.txt')
        );
        for (const fileName of [
          'LICENSE',
          'THIRD_PARTY_NOTICES.md',
          ...licenses.map((name) => `licenses/${name}`),
        ]) {
          this.emitFile({
            type: 'asset',
            fileName,
            source: readFileSync(new URL(fileName, root)),
          });
        }
      },
    },
  ],
  optimizeDeps: {
    // Keep import.meta.url relative to chibi-runtime's own WASM files in dev.
    exclude: ['chibi-runtime'],
    include: [
      'onnxruntime-web/webgpu',
      'onnx-proto',
      'fft.js',
      'protobufjs/minimal',
    ],
  },
  worker: {
    format: 'es',
  },
  resolve: {
    alias: {
      '@aituber-onair/transcription': packageEntry,
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5174,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
