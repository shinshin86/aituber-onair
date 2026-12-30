import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

const fishAudioProxy = {
  target: 'https://api.fish.audio',
  changeOrigin: true,
  rewrite: (path: string) => path.replace(/^\/api\/fish-audio/, ''),
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workspaceThreeRoot = path.resolve(
  __dirname,
  '../../../../node_modules/three',
);

// https://vite.dev/config/
// TypeSafe AI rejects browser origins. Local dev/preview only; production
// apps should call Jev from their own authenticated backend.
const typesafeProxy: ProxyOptions = {
  target: 'https://api.typesafe.ai',
  changeOrigin: true,
  rewrite: () => '/v1/systemone',
  configure(proxy) {
    proxy.on('proxyReq', (request) => {
      request.removeHeader('origin');
    });
  },
};

const deepgramProxy = {
  target: 'https://api.deepgram.com',
  changeOrigin: true,
  rewrite: (path: string) => path.replace(/^\/api\/deepgram/, ''),
};

// Serve the packaged workers unchanged. Haas resolves its WASM next to the worker.
function transcriptionAssets(): Plugin {
  const root = new URL(
    './',
    import.meta.resolve('@aituber-onair/transcription/package.json'),
  );
  const files = new Map<string, URL>();
  for (const name of [
    'local-haas.worker.js',
    'chibi-asr.worker.js',
    'local-whisper.worker.js',
    ...readdirSync(new URL('dist/', root)).filter((file) =>
      file.endsWith('.wasm'),
    ),
  ]) {
    files.set(name, new URL('dist/' + name, root));
  }
  for (const name of [
    'LICENSE',
    'THIRD_PARTY_NOTICES.md',
    ...readdirSync(new URL('licenses/', root))
      .filter((file) => file.endsWith('.txt'))
      .map((file) => 'licenses/' + file),
  ]) {
    files.set(name, new URL(name, root));
  }
  return {
    name: 'transcription-assets',
    configureServer(server) {
      server.middlewares.use(
        server.config.base + 'transcription',
        (req, res, next) => {
          const name = req.url?.split('?')[0].slice(1) ?? '';
          const file = files.get(name);
          if (!file) return next();
          res.setHeader(
            'Content-Type',
            name.endsWith('.js')
              ? 'text/javascript'
              : name.endsWith('.wasm')
                ? 'application/wasm'
                : 'text/plain; charset=utf-8',
          );
          res.end(readFileSync(file));
        },
      );
    },
    generateBundle() {
      for (const [name, file] of files) {
        this.emitFile({
          type: 'asset',
          fileName: 'transcription/' + name,
          source: readFileSync(file),
        });
      }
    },
  };
}

export default defineConfig({
  // Pre-bundling would break the .wasm URLs that chibi-runtime resolves.
  optimizeDeps: { exclude: ['chibi-runtime'] },
  server: {
    proxy: {
      '^/api/typesafe/systemone$': typesafeProxy,
      '/api/fish-audio': fishAudioProxy,
      '/api/deepgram': deepgramProxy,
    },
  },
  preview: {
    proxy: {
      '^/api/typesafe/systemone$': typesafeProxy,
      '/api/fish-audio': fishAudioProxy,
      '/api/deepgram': deepgramProxy,
    },
  },
  resolve: {
    alias: [
      {
        find: /^three$/,
        replacement: path.resolve(workspaceThreeRoot, 'build/three.module.js'),
      },
      {
        find: /^three\/examples\/jsm\/(.*)$/,
        replacement: `${path.resolve(workspaceThreeRoot, 'examples/jsm')}/$1`,
      },
    ],
  },
  plugins: [react(), transcriptionAssets()],
});
