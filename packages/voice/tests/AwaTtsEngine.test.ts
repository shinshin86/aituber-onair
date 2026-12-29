import { afterEach, describe, expect, it, vi } from 'vitest';
import { AwaTtsEngine } from '../src/engines/AwaTtsEngine.js';
import { splitText } from '../src/engines/internal/inBrowserSpeech.js';
import { AWA_TTS_BASE_URL } from '../src/constants/voiceEngine.js';

const talk = { style: 'talk' as const, message: 'あ' };
function fixture(base?: string) {
  let failOnce = false;
  const fetchMock = vi.fn(async (url: string) => {
    if (failOnce && url.endsWith('754b.a5v2')) {
      failOnce = false;
      return new Response(null, { status: 503 });
    }
    const value = url.endsWith('500b.a5hf')
      ? 3
      : url.endsWith('754b.a5v2')
        ? 2
        : 1;
    return new Response(Uint8Array.of(value));
  });
  vi.stubGlobal('fetch', fetchMock);
  const reset = vi.fn();
  // Grow on every allocation to invalidate any view retained by the caller.
  vi.spyOn(WebAssembly, 'instantiate').mockImplementation(async () => {
    const memory = new WebAssembly.Memory({ initial: 1 });
    let voice = 0;
    const bytes = () => new Uint8Array(memory.buffer);
    const exports = {
      memory,
      wasm_reset_all: vi.fn(),
      wasm_reset: reset,
      wasm_alloc: () => {
        memory.grow(1);
        return 8;
      },
      g2p_load: () => 1,
      g2p_convert: (ptr: number) => {
        expect(Array.from(bytes().slice(ptr, ptr + 4))).toEqual([
          227, 129, 130, 0,
        ]);
        bytes().set([227, 129, 132], 32);
        return 3;
      },
      g2p_out_ptr: () => 32,
      tts_load: (ptr: number) => {
        voice = bytes()[ptr];
        return 1;
      },
      tts_synth: (ptr: number) => {
        expect(Array.from(bytes().slice(ptr, ptr + 4))).toEqual([
          227, 129, 132, 0,
        ]);
        new Float32Array(memory.buffer, 64, 1)[0] = voice / 4;
        return voice === 3 ? 0 : 1;
      },
      tts_pcm_ptr: () => 64,
    };
    return {
      exports,
      instance: { exports },
      module: {},
    } as WebAssembly.Instance & WebAssembly.WebAssemblyInstantiatedSource;
  });
  function create() {
    const e = new AwaTtsEngine();
    e.setBaseUrl(base);
    return e;
  }
  return {
    create,
    reset,
    fetchMock,
    fail: () => {
      failOnce = true;
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
describe('AwaTtsEngine', () => {
  it('uses the pinned reader and shares the default voice for unknown names', async () => {
    const { create, fetchMock, reset } = fixture();
    const [a, b] = await Promise.all(
      ['unknown', '2kb'].map((v) => create().fetchAudio(talk, v)),
    );
    expect(a).toEqual(b);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(fetchMock.mock.calls.map(([url]) => url).sort()).toEqual(
      [
        'awa_g2p.wasm',
        'awa_tts.wasm',
        'models/awa-g2p.ag2u',
        'models/awa-voice-2kb.k2fn',
      ].map((file) => AWA_TTS_BASE_URL + file),
    );
    expect(reset).toHaveBeenCalledTimes(4);
    expect(new DataView(a).getUint32(24, true)).toBe(24000);
    expect(new DataView(a).getInt16(44, true)).toBe(8192);
  });
  it('keeps simultaneous voices isolated and retries only the failed model', async () => {
    const { create, fail, fetchMock } = fixture('/local');
    fail();
    const e = create();
    const [ok] = await Promise.all([
      e.fetchAudio(talk, '2kb'),
      expect(e.fetchAudio(talk, '754b')).rejects.toThrow(
        '503 loading /local/models/awa-voice-754b.a5v2',
      ),
    ]);
    const other = await create().fetchAudio(talk, '754b');
    expect(new DataView(other).getInt16(44, true)).toBe(16384);
    expect(await e.fetchAudio(talk, '2kb')).toEqual(ok);
    expect(new DataView(ok).getInt16(44, true)).toBe(8192);
    expect(
      fetchMock.mock.calls.filter(([url]) => url.endsWith('2kb.k2fn')),
    ).toHaveLength(1);
  });
  it('skips punctuation and emoji before loading and handles zero samples', async () => {
    const { create, fetchMock } = fixture('/silent/');
    for (const message of ['!!!', '😀'])
      expect(
        (await create().fetchAudio({ ...talk, message }, '')).byteLength,
      ).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
    expect((await create().fetchAudio(talk, '500b')).byteLength).toBe(0);
  });
});

describe('AwaTtsEngine recovery', () => {
  // Echo the text length as PCM so that tests can see each synthesis call.
  function lengthFixture() {
    const state = { alloc: 8, silent: false, converts: true };
    const texts: string[] = [];
    const fetchMock = vi.fn(
      async (_url: string, _init?: RequestInit) =>
        new Response(Uint8Array.of(1)),
    );
    vi.stubGlobal('fetch', fetchMock);
    const instantiate = vi
      .spyOn(WebAssembly, 'instantiate')
      .mockImplementation(async () => {
        const memory = new WebAssembly.Memory({ initial: 1 });
        const read = (ptr: number) => {
          const bytes = new Uint8Array(memory.buffer).slice(ptr);
          return new TextDecoder().decode(bytes.slice(0, bytes.indexOf(0)));
        };
        const exports = {
          memory,
          wasm_reset_all: () => {},
          wasm_reset: () => {},
          wasm_alloc: () => state.alloc,
          g2p_load: () => 1,
          g2p_convert: () => {
            if (!state.converts) return 0;
            new Uint8Array(memory.buffer).set([227, 129, 132], 4096);
            return 3;
          },
          g2p_out_ptr: () => 4096,
          tts_load: () => 1,
          tts_synth: (ptr: number) => {
            texts.push(read(ptr));
            new Float32Array(memory.buffer, 8192, 1)[0] = state.silent
              ? 0
              : 0.5;
            return 1;
          },
          tts_pcm_ptr: () => 8192,
        };
        return { instance: { exports }, module: {} } as never;
      });
    return { state, texts, fetchMock, instantiate };
  }
  function engineAt(base: string) {
    const engine = new AwaTtsEngine();
    engine.setBaseUrl(base);
    return engine;
  }
  const say = (engine: AwaTtsEngine, message = 'あ') =>
    engine.fetchAudio({ ...talk, message }, '2kb');

  it.each([
    ['a refused allocation', { alloc: 0 }, { alloc: 8 }, 'out of memory'],
    ['all-zero audio', { silent: true }, { silent: false }, 'failed'],
  ])(
    'reports %s and reloads the runtime for the next request',
    async (name, broken, healthy, message) => {
      const { state, instantiate } = lengthFixture();
      const engine = engineAt('/recovery/' + name);
      await say(engine);
      expect(instantiate).toHaveBeenCalledTimes(2);
      Object.assign(state, broken);
      await expect(say(engine)).rejects.toThrow(message);
      Object.assign(state, healthy);
      expect((await say(engine)).byteLength).toBe(46);
      expect(instantiate).toHaveBeenCalledTimes(4);
    },
  );

  it('splits long text and joins the audio', async () => {
    const { state, texts } = lengthFixture();
    state.converts = false;
    const first = 'あ'.repeat(150) + '。';
    const second = 'い'.repeat(120) + '。';
    const wav = await say(engineAt('/long'), first + second);
    expect(texts).toEqual([first, second]);
    expect(wav.byteLength).toBe(44 + 2 * 2);
  });

  it('times out when the response body stalls, then allows a retry', async () => {
    vi.useFakeTimers();
    try {
      const { fetchMock } = lengthFixture();
      fetchMock.mockImplementationOnce(
        async (_url, init) =>
          new Response(
            new ReadableStream({
              start(controller) {
                init?.signal?.addEventListener('abort', () =>
                  controller.error(new Error('aborted')),
                );
              },
            }),
          ),
      );
      const engine = engineAt('/stalled');
      const failed = expect(say(engine)).rejects.toThrow(
        'network error loading /stalled/awa_g2p.wasm',
      );
      await vi.advanceTimersByTimeAsync(30_000);
      await failed;
      expect((await say(engine)).byteLength).toBe(46);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('splitText', () => {
  it.each([
    ['short', 10, ['short']],
    ['あ。い。うえお', 5, ['あ。い。', 'うえお']],
    ['あい、うえおか', 5, ['あい、', 'うえおか']],
    ['アイ/ウエオカ', 5, ['アイ/', 'ウエオカ']],
    ['あいうえおかき', 3, ['あいう', 'えおか', 'き']],
    ['𠮷𠮷𠮷', 2, ['𠮷𠮷', '𠮷']],
  ])('splits %s within %i characters', (text, max, expected) => {
    expect(splitText(text, max)).toEqual(expected);
  });
});
