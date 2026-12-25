import { readFileSync } from 'node:fs';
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
  'chibi-runtime',
];

export default defineConfig([
  {
    entry: ['src/index.ts', 'src/node.ts'],
    external: [
      './chibi-node.js',
      './haas-node.js',
      './whisper-node.js',
      './nativeRuntime.js',
      'onnxruntime-node',
    ],
    splitting: false,
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: true,
    shims: true,
    outDir: 'dist',
  },
  {
    entry: ['src/haas-node.ts', 'src/whisper-node.ts', 'src/nativeRuntime.ts'],
    format: ['esm'],
    platform: 'node',
    splitting: false,
    external: ['onnxruntime-node', '@huggingface/transformers'],
    noExternal: ['onnx-proto', 'protobufjs', 'fft.js'],
    esbuildPlugins: [
      {
        name: 'native-onnx',
        setup(build) {
          build.onResolve({ filter: /^onnxruntime-web\/webgpu$/ }, () => ({
            path: 'onnxruntime-node',
            external: true,
          }));
        },
      },
    ],
    banner: {
      js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
    },
    minify: true,
    outDir: 'dist',
  },
  {
    entry: {
      'chibi-node': 'src/chibi-node.ts',
      'chibi-asr.worker': 'src/providers/chibi-asr.worker.ts',
      'local-haas.worker': 'src/providers/local-haas.worker.ts',
      'local-whisper.worker': 'src/providers/local-whisper.worker.ts',
    },
    format: ['esm'],
    platform: 'browser',
    external: ['node:*'],
    loader: { '.wasm': 'file' },
    noExternal: bundledWorkerPackages,
    // esbuild handles file imports but leaves new URL literals untouched.
    // Route both ASR variants (including wasm-bindgen fallbacks) through
    // the file loader so their content hashes disambiguate the same basename.
    esbuildPlugins: [
      {
        name: 'chibi-asr-wasm',
        setup(build) {
          build.onLoad(
            { filter: /chibi-runtime[\\/].*[\\/](asr\.mjs|chibi_asr\.js)$/ },
            ({ path }) => {
              const imports: string[] = [];
              const contents = readFileSync(path, 'utf8').replace(
                /new URL\(["']([^"']*chibi_asr_bg\.wasm)["'], import\.meta\.url\)/g,
                (_, file: string) => {
                  const id = `wasmAsset${imports.length}`;
                  const specifier = file.startsWith('.') ? file : `./${file}`;
                  imports.push(`import ${id} from '${specifier}';`);
                  return `new URL(${id}, import.meta.url)`;
                }
              );
              if (path.endsWith('asr.mjs') && imports.length !== 2) {
                throw new Error('Expected both chibi-asr WASM variants.');
              }
              return {
                contents: [...imports, contents].join('\n'),
                loader: 'js',
              };
            }
          );
        },
      },
    ],
    splitting: false,
    minify: true,
    dts: false,
    outDir: 'dist',
  },
]);
