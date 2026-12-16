import { defineConfig } from 'tsup';

const bundledWorkerPackages = [
  '@huggingface/transformers',
  '@huggingface/jinja',
  '@huggingface/tokenizers',
  'onnxruntime-common',
  'onnxruntime-web',
  'onnx-proto',
  'protobufjs',
  'fft.js',
];

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: true,
    shims: true,
    outDir: 'dist',
  },
  {
    entry: {
      'local-haas.worker': 'src/providers/local-haas.worker.ts',
      'local-whisper.worker': 'src/providers/local-whisper.worker.ts',
    },
    format: ['esm'],
    platform: 'browser',
    loader: { '.wasm': 'file' },
    noExternal: bundledWorkerPackages,
    splitting: false,
    minify: true,
    dts: false,
    outDir: 'dist',
  },
]);
