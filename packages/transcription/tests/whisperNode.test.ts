// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createTranscriber } from '../src/node';

const provider = 'local-whisper';
const input = { sampleRate: 16000 };
const env = Object.freeze({ allowLocalModels: true, localModelPath: 'models' });
const pipeline = vi.fn();
const recognize = Object.assign(vi.fn(), { dispose: vi.fn() });
beforeEach(() => {
  vi.doMock('@huggingface/transformers', () => ({ env, pipeline }));
  pipeline.mockResolvedValue(recognize);
  recognize.mockResolvedValue({ text: ' Thank you. ' });
});
afterEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  vi.doUnmock('node:module');
  vi.doUnmock('../src/whisper-node');
  vi.doUnmock('@huggingface/transformers');
});

it('rejects old Node versions before importing Whisper', async () => {
  vi.stubGlobal('process', {
    versions: { node: '16.0.0' },
    version: 'v16.0.0',
  });
  await expect(createTranscriber({ provider }).load()).rejects.toMatchObject({
    code: 'unsupported-provider',
    message: expect.stringMatching(/18.*16\.0\.0/),
  });
});

it.each([true, false])(
  'keeps the original runtime error (missing: %s)',
  async (missing) => {
    const cause = Object.assign(
      new Error(
        missing
          ? "Cannot find package '@huggingface/transformers'"
          : "Cannot find package 'onnxruntime-node'"
      ),
      { code: 'ERR_MODULE_NOT_FOUND' }
    );
    vi.doMock('../src/whisper-node', () => ({
      get loadWhisper() {
        throw cause;
      },
    }));
    await expect(createTranscriber({ provider }).load()).rejects.toMatchObject({
      code: 'unsupported-provider',
      message: expect.stringMatching(
        missing ? /npm install @huggingface\/transformers/ : /native binary/
      ),
      cause,
    });
  }
);

it('loads pinned CPU weights without changing env, warms up and chunks only long input', async () => {
  const t = createTranscriber({ provider, language: 'ja-JP', cacheDir: false });
  const progress = vi.fn();
  t.onProgress(progress);
  const result = await t.transcribe(new Int16Array(480001), input);
  expect(pipeline).toHaveBeenCalledWith(
    'automatic-speech-recognition',
    'onnx-community/whisper-tiny',
    expect.objectContaining({
      revision: expect.stringMatching(/^[a-f0-9]{40}$/),
      cache_dir: expect.any(String),
      device: 'cpu',
      dtype: { encoder_model: 'fp32', decoder_model_merged: 'q4' },
    })
  );
  expect(recognize.mock.calls[0][0]).toHaveLength(16000);
  expect(recognize.mock.calls[0][1]).toEqual({
    language: 'en',
    task: 'transcribe',
  });
  expect(recognize.mock.calls[1][1]).toEqual({
    language: 'ja',
    task: 'transcribe',
    chunk_length_s: 20,
  });
  expect(result.text).toBe('');
  expect(progress.mock.calls).toEqual([
    [{ phase: 'initialize' }],
    [{ phase: 'ready' }],
  ]);
  await t.dispose();
});

it('releases a failed warm-up and retries on the next utterance', async () => {
  const t = createTranscriber({ provider, cacheDir: false });
  recognize.mockRejectedValueOnce(new Error('warm-up failed'));
  await expect(t.load()).rejects.toMatchObject({ code: 'provider-error' });
  expect(recognize.dispose).toHaveBeenCalledTimes(1);
  await t.transcribe(new Int16Array(1), input);
  expect(pipeline).toHaveBeenCalledTimes(2);
  expect(recognize.mock.calls[2][1]).toEqual({ task: 'transcribe' });
  await t.dispose();
  expect(recognize.dispose).toHaveBeenCalledTimes(2);
});

it.each(['load', 'inference'])(
  'waits for %s before releasing the pipeline',
  async (stage) => {
    const t = createTranscriber({ provider, cacheDir: false });
    if (stage === 'inference') await t.load();
    let resume!: () => void;
    const started = new Promise<void>((resolve) => {
      (stage === 'load' ? pipeline : recognize).mockImplementationOnce(
        () =>
          new Promise((done) => {
            resume = () => done(stage === 'load' ? recognize : { text: 'ok' });
            resolve();
          })
      );
    });
    const result = t.transcribe(new Int16Array(1), input);
    await started;
    const disposing = t.dispose();
    expect(t.dispose()).toBe(disposing);
    await expect(result).rejects.toMatchObject({ code: 'session-disposed' });
    expect(recognize.dispose).not.toHaveBeenCalled();
    resume();
    await disposing;
    expect(recognize.dispose).toHaveBeenCalledTimes(1);
  }
);

it.each(['haas', 'local-whisper'] as const)(
  'serializes simultaneous native imports when %s loads first',
  async (first) => {
    const root = Object.assign(() => ({ version: '1.24.3' }), {
      resolve: () => 'transformers',
    });
    vi.doMock('node:module', () => ({
      createRequire: (path: string) =>
        path === 'transformers' ? () => ({ version: '1.30.0' }) : root,
    }));
    const { importNative } = await import('../src/nativeRuntime');
    const { TranscriptionSessionError } = await import('../src/errors');
    const second = first === 'haas' ? 'local-whisper' : 'haas';
    const load = vi.fn(async () => 'ok');

    const a = importNative(first, load, TranscriptionSessionError);
    const b = importNative(second, load, TranscriptionSessionError);

    await expect(a).resolves.toBe('ok');
    await expect(b).rejects.toMatchObject({
      code: 'unsupported-provider',
      provider: second,
      message: expect.stringContaining('npm install onnxruntime-node@1.30.0'),
    });
    expect(load).toHaveBeenCalledOnce();
  }
);

it('completes a partial cache before falling back to temporary storage', async () => {
  const cacheDir = await mkdtemp(join(tmpdir(), 'whisper-cache-'));
  const t = createTranscriber({ provider, cacheDir });
  try {
    const path = join(
      cacheDir,
      'onnx-community/whisper-tiny',
      'ff4177021cc41f7db950912b73ea4fdf7d01d8e7'
    );
    await mkdir(path, { recursive: true });
    await writeFile(join(path, 'config.json'), '{}');
    recognize
      .mockRejectedValueOnce(new Error('missing processor'))
      .mockRejectedValueOnce(new Error('corrupt processor'));

    await t.load();

    expect(pipeline.mock.calls[0][1]).toBe(path);
    expect(pipeline.mock.calls[0][2]).toMatchObject({
      cache_dir: cacheDir,
      local_files_only: true,
    });
    expect(pipeline.mock.calls[1][1]).toBe('onnx-community/whisper-tiny');
    expect(pipeline.mock.calls[1][2]).toMatchObject({
      cache_dir: cacheDir,
      local_files_only: false,
    });
    expect(pipeline.mock.calls[2][2].cache_dir).not.toBe(cacheDir);
    expect(recognize.dispose).toHaveBeenCalledTimes(2);
  } finally {
    await t.dispose();
    await rm(cacheDir, { recursive: true, force: true });
  }
});
