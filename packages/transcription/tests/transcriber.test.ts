import { createTranscriber, TranscriptionSessionError } from '../src';
import type { LocalWorkerRequest } from '../src/providers/localWorkerProtocol';

const input = { sampleRate: 16000 };
const compatible = {
  provider: 'openai-compatible',
  baseUrl: 'https://example.com',
} as const;
afterEach(() => {
  vi.unstubAllGlobals();
});

it('rejects unsupported providers and precision', () => {
  expect(() => createTranscriber({ provider: 'local-haas' } as never)).toThrow(
    /chibi-asr and openai-compatible/
  );
  expect(() =>
    createTranscriber({ provider: 'chibi-asr', precision: 'other' } as never)
  ).toThrow(TranscriptionSessionError);
});

it('validates PCM and sample rate without loading on empty input', async () => {
  const t = createTranscriber({ provider: 'chibi-asr' });
  for (const sampleRate of [
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    undefined,
  ]) {
    await expect(
      t.transcribe(new Int16Array(), { sampleRate: sampleRate as number })
    ).rejects.toMatchObject({ code: 'invalid-configuration' });
  }
  for (const pcm of [
    new Float32Array([Number.NaN]),
    new Float32Array([Number.POSITIVE_INFINITY]),
    new Float32Array([Number.NEGATIVE_INFINITY]),
    new Uint8Array(1),
  ]) {
    await expect(
      t.transcribe(pcm as Float32Array, input)
    ).rejects.toMatchObject({ code: 'invalid-configuration' });
  }
  await expect(t.transcribe(new Int16Array(), input)).resolves.toEqual({
    text: '',
  });
  await t.dispose();
});

it('retries worker load, forwards progress, and only transfers a private resampled buffer', async () => {
  const terminate = vi.fn();
  const buffers: Float32Array[] = [];
  let attempts = 0;
  class Worker {
    onmessage!: (event: { data: unknown }) => void;
    terminate = terminate;
    constructor(url: string) {
      expect(url).toBe('custom.js');
    }
    postMessage(msg: LocalWorkerRequest, transfer: ArrayBuffer[]) {
      expect(msg.model).toBe('chibi-asr:int4');
      if (msg.type === 'load') {
        if (++attempts === 1) {
          this.onmessage({
            data: { type: 'error', model: msg.model, message: 'failed' },
          });
          return;
        }
        this.onmessage({
          data: { type: 'progress', progress: { phase: 'ready' } },
        });
        this.onmessage({ data: { type: 'ready', model: msg.model } });
      } else {
        expect(transfer).toEqual([msg.audio.buffer]);
        buffers.push(structuredClone(msg.audio, { transfer }));
        this.onmessage({
          data: { type: 'result', requestId: msg.requestId, text: 'ok' },
        });
      }
    }
  }
  vi.stubGlobal('Worker', Worker);
  const t = createTranscriber({
    provider: 'chibi-asr',
    precision: 'int4',
    workerUrl: 'custom.js',
  });
  const progress = vi.fn();
  t.onProgress(progress);
  await expect(t.load()).rejects.toMatchObject({ code: 'provider-error' });
  const pcm = new Float32Array([0.25, -1]);
  await expect(t.transcribe(pcm, input)).resolves.toEqual({ text: 'ok' });
  await t.transcribe(new Int16Array([-32768, 0, 0, 16384, 0, 0]), {
    sampleRate: 48000,
  });
  expect(pcm).toEqual(new Float32Array([0.25, -1]));
  expect(buffers.map((v) => Array.from(v))).toEqual([
    [0.25, -1],
    [-1, 0.5],
  ]);
  expect(progress).toHaveBeenCalledWith({ phase: 'ready' });
  await t.dispose();
  expect(terminate).toHaveBeenCalledTimes(2);
});

it('requires browser acknowledgement and sends browser credentials', async () => {
  const getApiKey = async () => 'example';
  expect(() =>
    createTranscriber({ ...compatible, auth: { type: 'api-key', getApiKey } })
  ).toThrow(/browser-api-key.*acknowledgeBrowserKeyRisk/);
  const fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ text: 'Thanks for watching.' }),
  });
  vi.stubGlobal('fetch', fetch);
  const t = createTranscriber({
    ...compatible,
    auth: {
      type: 'browser-api-key',
      getApiKey,
      acknowledgeBrowserKeyRisk: true,
    },
  });
  await expect(t.transcribe(new Int16Array(0), input)).resolves.toEqual({
    text: '',
  });
  expect(fetch).not.toHaveBeenCalled();
  await expect(t.transcribe(new Int16Array(1), input)).resolves.toEqual({
    text: '',
  });
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer example');
  await t.dispose();
});

it('aborts in-flight requests and rejects queued and future work on disposal', async () => {
  const fetch = vi.fn(() => new Promise(() => {}));
  vi.stubGlobal('fetch', fetch);
  const t = createTranscriber(compatible);
  const pending = Promise.allSettled([
    t.transcribe(new Float32Array(2), input),
    t.load(),
  ]);
  await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());
  await Promise.all([t.dispose(), t.dispose()]);
  expect(await pending).toMatchObject(
    [0, 1].map(() => ({
      status: 'rejected',
      reason: { code: 'session-disposed' },
    }))
  );
  await expect(t.load()).rejects.toMatchObject({ code: 'session-disposed' });
  await expect(t.transcribe(new Int16Array(), input)).rejects.toMatchObject({
    code: 'session-disposed',
  });
});

it.each([{ mode: 'other' }, { device: 'cpu' }])(
  'rejects unsupported Haas options %o',
  (options) => {
    expect(() =>
      createTranscriber({ provider: 'haas', ...options } as never)
    ).toThrow(expect.objectContaining({ code: 'invalid-configuration' }));
  }
);

it.each([
  {},
  { device: 'wasm', mode: 'intended', workerUrl: 'custom.js' },
] as const)('sends Haas worker settings %o', async (options) => {
  const messages: LocalWorkerRequest[] = [];
  const terminate = vi.fn();
  class Worker {
    onmessage!: (event: { data: unknown }) => void;
    terminate = terminate;
    constructor(url: string | URL) {
      expect(String(url)).toMatch(options.workerUrl ?? '/local-haas.worker.js');
    }
    postMessage(msg: LocalWorkerRequest) {
      messages.push(msg);
      this.onmessage({
        data:
          msg.type === 'load'
            ? { type: 'ready', model: msg.model }
            : { type: 'result', requestId: msg.requestId, text: 'done' },
      });
    }
  }
  vi.stubGlobal('Worker', Worker);
  const t = createTranscriber({ provider: 'haas', ...options });
  await expect(t.transcribe(new Float32Array(), input)).resolves.toEqual({
    text: '',
  });
  expect(messages).toHaveLength(0);
  await expect(t.transcribe(new Float32Array(8), input)).resolves.toEqual({
    text: 'done',
  });
  expect(messages).toMatchObject([
    {
      type: 'load',
      model: 'haas-ja',
      device: options.device ?? 'auto',
    },
    {
      type: 'transcribe',
      model: 'haas-ja',
      mode: options.mode ?? 'verbatim',
    },
  ]);
  await t.dispose();
  expect(terminate).toHaveBeenCalledOnce();
});

it('validates Whisper settings and checks WebGPU before starting a worker', async () => {
  const provider = 'local-whisper';
  for (const option of [{ model: 'large' }, { language: '  ' }]) {
    expect(() => createTranscriber({ provider, ...option } as never)).toThrow(
      TranscriptionSessionError
    );
  }
  vi.stubGlobal('navigator', {});
  const worker = vi.fn();
  vi.stubGlobal('Worker', worker);
  const t = createTranscriber({ provider });
  await expect(t.transcribe(new Float32Array(), input)).resolves.toEqual({
    text: '',
  });
  await expect(t.load()).rejects.toMatchObject({
    code: 'unsupported-provider',
    message: expect.stringMatching(/WebGPU/),
  });
  expect(worker).not.toHaveBeenCalled();
});

it('sends Whisper options and long audio to the worker and filters hallucinations', async () => {
  const messages: LocalWorkerRequest[] = [];
  class Worker {
    onmessage!: (event: { data: unknown }) => void;
    terminate = vi.fn();
    constructor(url: URL) {
      expect(url.pathname).toMatch(/local-whisper.worker.js$/);
    }
    postMessage(message: LocalWorkerRequest) {
      messages.push(message);
      this.onmessage({
        data:
          message.type === 'load'
            ? { type: 'ready', model: message.model }
            : {
                type: 'result',
                requestId: message.requestId,
                text: 'Thanks for watching.',
              },
      });
    }
  }
  vi.stubGlobal('Worker', Worker);
  vi.stubGlobal('navigator', { gpu: {} });
  const t = createTranscriber({
    provider: 'local-whisper',
    model: 'base',
    language: ' EN_us ',
  });
  const result = await t.transcribe(new Float32Array(480001), input);
  expect(messages).toMatchObject([
    { type: 'load', model: 'base' },
    { type: 'transcribe', model: 'base', language: 'en', chunk: true },
  ]);
  expect(result).toEqual({ text: '' });
  await t.dispose();
});
