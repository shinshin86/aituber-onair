// @vitest-environment node
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fetchModel, resolve } from 'chibi-runtime';
import { cachedModel } from '../src/modelCache';
import { modelBytes } from '../src/chibi-node';
import { createTranscriber } from '../src/node';
import { makeTranscriber } from '../src/transcriber';

vi.mock('chibi-runtime', () => ({ fetchModel: vi.fn(), resolve: vi.fn() }));
afterEach(() => {
  vi.unstubAllGlobals();
});
const input = { sampleRate: 16000 };
const audio = new Int16Array([16384]);

it('only requires Node 22 for chibi-asr', async () => {
  vi.stubGlobal('process', {
    versions: { node: '20.0.0' },
    version: 'v20.0.0',
  });
  const t = createTranscriber({ provider: 'chibi-asr' });
  await expect(t.load()).rejects.toMatchObject({
    code: 'unsupported-provider',
    message: expect.stringMatching(/22.*20\.0\.0/),
  });
  await t.dispose();
});

it.each(['api-key', 'browser-api-key'] as const)(
  'serializes HTTP requests with %s, recovers and omits CORS hints',
  async (type) => {
    let fail!: () => void;
    const fetch = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((_, reject) => {
            fail = () => reject(new Error('offline'));
          })
      )
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ text: ' done ' }),
      });
    vi.stubGlobal('fetch', fetch);
    const t = createTranscriber({
      provider: 'openai-compatible',
      baseUrl: 'https://example.com',
      auth: {
        type,
        getApiKey: async () => 'example',
        acknowledgeBrowserKeyRisk: true,
      },
    });
    const first = t.transcribe(audio, input);
    const second = t.transcribe(audio, input);
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    fail();
    await expect(first).rejects.toMatchObject({
      code: 'connection-failed',
      message: 'Could not reach the transcription server.',
    });
    await expect(second).resolves.toEqual({ text: 'done' });
    const { headers, body } = fetch.mock.calls[1][1];
    expect(headers.Authorization).toBe('Bearer example');
    const wav = new DataView(await body.get('file').arrayBuffer());
    expect(wav.byteLength).toBe(44 + 32002);
    expect(wav.getInt16(44, true)).toBe(0);
    expect(wav.getInt16(44 + 32000, true)).toBe(16383);
    await t.dispose();
  }
);

it('waits for a late recognizer to free it exactly once', async () => {
  const recognize = Object.assign(
    vi.fn(() => ''),
    { free: vi.fn() }
  );
  let finish!: () => void;
  const t = makeTranscriber(
    { provider: 'chibi-asr' },
    () =>
      new Promise((resolve) => {
        finish = () => resolve(recognize);
      })
  );
  const result = t.transcribe(audio, input);
  await Promise.resolve();
  const cleanup = t.dispose();
  await expect(result).rejects.toMatchObject({ code: 'session-disposed' });
  finish();
  await cleanup;
  await t.dispose();
  expect(recognize).not.toHaveBeenCalled();
  expect(recognize.free).toHaveBeenCalledOnce();
});

it('frees the recognizer after inference returns even on reentrant disposal', async () => {
  const free = vi.fn();
  const t = makeTranscriber({ provider: 'chibi-asr' }, async () =>
    Object.assign(
      () => {
        void t.dispose();
        expect(free).not.toHaveBeenCalled();
        return 'late';
      },
      { free }
    )
  );
  await expect(t.transcribe(audio, input)).rejects.toMatchObject({
    code: 'session-disposed',
  });
  await t.dispose();
  expect(free).toHaveBeenCalledOnce();
});

it('checks size and hash, repairs corrupt cache entries, and tolerates disabled or unavailable caches', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'asr-'));
  const bytes = new Uint8Array([1, 2]);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const path = join(dir, `${sha256}.gguf`);
  vi.mocked(resolve).mockReturnValue({
    file: { sha256, size: 2 },
  } as ReturnType<typeof resolve>);
  vi.mocked(fetchModel).mockImplementation(async (_, options) => {
    options?.progress?.(1);
    return bytes;
  });
  const progress = vi.fn();
  const get = (cacheDir: string | false = dir) =>
    modelBytes('chibi-asr', progress, cacheDir);
  try {
    await get();
    expect(await readdir(dir)).toEqual([`${sha256}.gguf`]);
    expect(Array.from(await get())).toEqual([1, 2]);
    expect(progress).toHaveBeenCalledOnce();
    for (const invalid of [[0, 0], [1]]) {
      await writeFile(path, new Uint8Array(invalid));
      await get();
      expect(Array.from(await readFile(path))).toEqual([1, 2]);
    }
    await expect(get(path)).resolves.toEqual(bytes);
    await expect(get(false)).resolves.toEqual(bytes);
    expect(progress).toHaveBeenCalledTimes(5);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

it('snapshots PCM and sample rate before queued calls can reuse the buffer', async () => {
  const recognize = vi.fn((samples: Float32Array) =>
    Array.from(samples).join(',')
  );
  const t = makeTranscriber({ provider: 'chibi-asr' }, async () =>
    Object.assign(recognize, { free: vi.fn() })
  );
  const pcm = new Int16Array([16384, 0]);
  const options = { sampleRate: 32000 };
  const first = t.transcribe(pcm, options);
  pcm.fill(-32768);
  options.sampleRate = 16000;
  const second = t.transcribe(pcm, options);
  pcm.fill(0);
  await expect(first).resolves.toEqual({ text: '0.5' });
  await expect(second).resolves.toEqual({ text: '-1,-1' });
  await t.dispose();
  await expect(t.transcribe(pcm, { sampleRate: 0 })).rejects.toMatchObject({
    code: 'session-disposed',
  });
});

it('clamps finite overshoot in the private copy before resampling', async () => {
  const recognize = vi.fn(() => 'ok');
  const t = makeTranscriber({ provider: 'chibi-asr' }, async () =>
    Object.assign(recognize, { free: vi.fn() })
  );
  const pcm = new Float32Array([1.1, 0, -1.1]);
  const original = pcm.slice();
  const result = t.transcribe(pcm, { sampleRate: 8000 });
  expect(pcm).toEqual(original);
  pcm.fill(0);
  await result;
  expect(recognize).toHaveBeenCalledWith(
    new Float32Array([1, 0.5, 0, -0.5, -1, -1])
  );
  await t.dispose();
});

it('reads verified Haas cache entries without keeping the checkpoint alive through slices', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'haas-'));
  const bytes = new Uint8Array([1, 2, 3, 4]);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const download = vi.fn(async () => bytes);
  const get = () =>
    cachedModel({ sha256, size: 4 }, 'safetensors', download, dir);
  try {
    await writeFile(join(dir, `${sha256}.safetensors`), new Uint8Array(4));
    await get();
    const hit = await get();
    expect(hit).toEqual(bytes);
    expect(hit.slice(0, 1).buffer).not.toBe(hit.buffer);
    expect(download).toHaveBeenCalledOnce();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
