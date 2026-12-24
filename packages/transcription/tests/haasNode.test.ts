// @vitest-environment node
import { createTranscriber } from '../src/node';

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  releaseWeights: vi.fn(),
  decode: vi.fn(),
  cache: vi.fn(),
  encode: vi.fn(),
}));
vi.mock('onnxruntime-web/webgpu', () => ({
  InferenceSession: { create: mocks.create },
}));
vi.mock('../src/modelCache', () => ({ cachedModel: mocks.cache }));
vi.mock('../src/providers/haas/weights', () => ({
  checkpoint: {},
  Weights: class {
    release = mocks.releaseWeights;
  },
}));
vi.mock('../src/providers/haas/decoder', () => ({
  createDecoder: () => mocks.decode,
}));
vi.mock('../src/providers/haas/encoder', () => ({
  async createEncoder(
    _: unknown,
    compile: (bytes: Uint8Array, output: string) => Promise<unknown>
  ) {
    await compile(new Uint8Array(1), 'mel');
    await compile(new Uint8Array(1), 'features');
    return mocks.encode;
  },
}));

const audio = new Int16Array(8);
const input = { sampleRate: 16000 };
const release = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  mocks.create.mockResolvedValue({ release });
  mocks.decode.mockReturnValue('done');
});

it('loads the CPU sessions once, forwards mode, and frees the checkpoint and both sessions', async () => {
  const t = createTranscriber({
    provider: 'haas',
    mode: 'intended',
    device: 'wasm',
    cacheDir: false,
  });
  const progress = vi.fn();
  t.onProgress(progress);
  await t.load();
  expect(mocks.cache).toHaveBeenCalledWith(
    {},
    'safetensors',
    expect.any(Function),
    false
  );
  expect(mocks.releaseWeights).toHaveBeenCalledOnce();
  expect(progress.mock.calls).toEqual([
    [{ phase: 'initialize' }],
    [{ phase: 'ready' }],
  ]);
  await expect(t.transcribe(audio, input)).resolves.toEqual({ text: 'done' });
  expect(mocks.decode).toHaveBeenCalledWith(undefined, 'intended');
  expect(mocks.create).toHaveBeenCalledTimes(2);
  expect(mocks.create).toHaveBeenCalledWith(expect.any(Uint8Array), {
    executionProviders: ['cpu'],
  });
  await Promise.all([t.dispose(), t.dispose()]);
  expect(release).toHaveBeenCalledTimes(2);
});

it('releases a partial load and retries', async () => {
  const t = createTranscriber({ provider: 'haas' });
  mocks.create
    .mockResolvedValueOnce({ release })
    .mockRejectedValueOnce(new Error('second graph'));
  await expect(t.load()).rejects.toMatchObject({ code: 'provider-error' });
  expect(release).toHaveBeenCalledOnce();
  expect(mocks.releaseWeights).toHaveBeenCalledOnce();
  await t.load();
  await t.dispose();
  expect(release).toHaveBeenCalledTimes(3);
  expect(mocks.releaseWeights).toHaveBeenCalledTimes(2);
});

it.each(['load', 'inference'])(
  'waits for %s before releasing sessions',
  async (phase) => {
    const t = createTranscriber({ provider: 'haas' });
    let finish!: () => void;
    const wait = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const operation = phase === 'load' ? mocks.cache : mocks.encode;
    operation.mockReturnValueOnce(wait);
    const pending = t.transcribe(audio, input);
    await vi.waitFor(() => expect(operation).toHaveBeenCalledOnce());
    const cleanup = t.dispose();
    await expect(pending).rejects.toMatchObject({ code: 'session-disposed' });
    expect(release).not.toHaveBeenCalled();
    finish();
    await cleanup;
    expect(release).toHaveBeenCalledTimes(2);
    if (phase === 'load') expect(mocks.encode).not.toHaveBeenCalled();
  }
);
