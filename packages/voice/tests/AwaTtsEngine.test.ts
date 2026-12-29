import { afterEach, describe, expect, it, vi } from 'vitest';
import { AwaTtsEngine } from '../src/engines/AwaTtsEngine.js';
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
    expect(fetchMock.mock.calls.map(([url]) => url)).toContain(
      AWA_TTS_BASE_URL + 'models/awa-g2p.ag2u',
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
