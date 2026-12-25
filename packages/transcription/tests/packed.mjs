import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = await mkdtemp(join(tmpdir(), 'transcriber-'));
const server = createServer((req, res) => {
  req.resume();
  if (req.url !== '/v1/audio/transcriptions' || req.method !== 'POST')
    res.statusCode = 404;
  res.end(JSON.stringify({ text: 'test' }));
});

function npm(cwd, ...args) {
  return execFileSync(
    process.execPath,
    [
      process.env.npm_execpath,
      ...args,
      '--offline',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--cache',
      join(root, 'cache'),
    ],
    { cwd, encoding: 'utf8' }
  );
}

try {
  const [{ filename, files }] = JSON.parse(
    npm(process.cwd(), 'pack', '--json', '--pack-destination', root)
  );
  assert(!files.some(({ path }) => path.endsWith('.node')));
  await writeFile(join(root, 'package.json'), '{"private":true}');
  npm(root, 'install', join(root, filename));
  await new Promise((resolve, reject) =>
    server.once('error', reject).listen(0, '127.0.0.1', resolve)
  );
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  for (const [ext, statement] of [
    ['mjs', "import { createTranscriber } from '@aituber-onair/transcription'"],
    [
      'cjs',
      "const { createTranscriber } = require('@aituber-onair/transcription')",
    ],
  ]) {
    const entry = join(root, `check.${ext}`);
    await writeFile(
      entry,
      `${statement};
    const t = createTranscriber({provider:'openai-compatible', baseUrl:'${baseUrl}',auth:{type:'api-key',getApiKey:async()=> 'test'}});
    const haas = createTranscriber({provider:'haas'});
    const whisper = createTranscriber({provider:'local-whisper'});
    const result = Promise.allSettled([t.transcribe(new Int16Array(1),{sampleRate:16000}),haas.load(),whisper.load()])
      .finally(()=>Promise.all([t.dispose(),haas.dispose(),whisper.dispose()]));
    ${ext === 'mjs' ? 'export default result' : 'module.exports = result'};`
    );
    const mod = await import(pathToFileURL(entry).href);
    const [http, haas, whisper] = await mod.default;
    assert.deepEqual(http, { status: 'fulfilled', value: { text: 'test' } });
    assert.equal(whisper.status, 'rejected');
    assert.equal(whisper.reason.code, 'unsupported-provider');
    assert.match(
      whisper.reason.message,
      /npm install @huggingface\/transformers/
    );
    assert.equal(haas.status, 'rejected');
    assert.equal(haas.reason.code, 'unsupported-provider');
    assert.match(haas.reason.message, /npm install onnxruntime-node/);
  }
  const entry = join(root, 'browser.js');
  await writeFile(
    entry,
    "import { createTranscriber } from '@aituber-onair/transcription'; window.createTranscriber = createTranscriber;"
  );
  const bundle = await build({
    root,
    configFile: false,
    logLevel: 'error',
    build: { write: false, rollupOptions: { input: entry } },
  });
  for (const file of bundle.output) {
    if (file.type === 'chunk')
      assert.doesNotMatch(
        file.code,
        /node:|__vite-browser-external|chibi-node|haas-node|whisper-node|nativeRuntime|onnxruntime-node/
      );
  }
  console.log('Packed ESM, CommonJS and Vite checks passed.');
} finally {
  server.close();
  await rm(root, { force: true, recursive: true });
}
