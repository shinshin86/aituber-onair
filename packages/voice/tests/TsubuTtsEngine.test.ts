import { afterEach, describe, expect, it, vi } from 'vitest';
import { AwaTtsEngine } from '../src/engines/AwaTtsEngine.js';
import { AWA_TTS_BASE_URL } from '../src/constants/voiceEngine.js';
import { TsubuTtsEngine } from '../src/engines/TsubuTtsEngine.js';
import * as synth from '../src/engines/internal/tsubuSynth.js';
import { float32ToPcm16Wav } from '../src/utils/wavHeader.js';

const talk = { style: 'talk' as const, message: 'あ' };
function fixture(base?: string) {
  const engine = new TsubuTtsEngine();
  // Leave the engine's own default in place unless a test sets a folder.
  if (base) engine.setReaderBaseUrl(base);
  const fetchMock = vi.fn(
    async (_url: string) => new Response(Uint8Array.of(1)),
  );
  vi.stubGlobal('fetch', fetchMock);
  const allocate = vi.fn(() => 8);
  const convert = vi.fn(() => 0);
  let memory: WebAssembly.Memory;
  // Make the reader return this kana instead of the original text.
  const readAs = (reading: string) =>
    convert.mockImplementation(() => {
      const bytes = new TextEncoder().encode(reading);
      new Uint8Array(memory.buffer).set(bytes, 1024);
      return bytes.length;
    });
  vi.spyOn(WebAssembly, 'instantiate').mockImplementation(async () => {
    memory = new WebAssembly.Memory({ initial: 1 });
    new Float32Array(memory.buffer, 4096, 1)[0] = 0.25;
    const exports = {
      memory,
      wasm_reset_all: vi.fn(),
      wasm_reset: vi.fn(),
      wasm_alloc: allocate,
      g2p_load: () => 1,
      g2p_convert: convert,
      g2p_out_ptr: () => 1024,
      tts_load: () => 1,
      tts_synth: () => 1,
      tts_pcm_ptr: () => 4096,
    };
    return {
      exports,
      instance: { exports },
      module: {},
    } as WebAssembly.Instance & WebAssembly.WebAssemblyInstantiatedSource;
  });
  return { engine, fetchMock, allocate, convert, readAs };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('TsubuTtsEngine', () => {
  // Sample counts and values at indices 4000, 9000 and 12000 from upstream aff8c6d.
  it.each([
    [
      "キョ'ウワ、サッカー/デスカ？",
      1,
      0,
      52992,
      [0.029419521, 0.057707205, -0.042064857],
    ],
    [
      "キッテ、スキ'デス！",
      0.6,
      6,
      67072,
      [0.089103229, 0.000088731, -0.000832022],
    ],
    [
      "コ'ンニチワ/ヒトツ_フュー",
      1.6,
      -6,
      25344,
      [-0.064596981, 0.185635373, 0.018759662],
    ],
  ] as const)(
    'matches the original waveform for %s',
    (text, speed, pitch, count, expected) => {
      const pcm = synth.synthesizeTsubu(text, speed, pitch);
      expect(pcm).toHaveLength(count);
      [4000, 9000, 12000].forEach((index, i) =>
        expect(pcm[index]).toBeCloseTo(expected[i], 6),
      );
    },
  );

  it('speaks the kana reading and loads the pinned reader by default', async () => {
    const { engine, fetchMock, readAs } = fixture();
    readAs("ヒミツ'");
    const wav = await engine.fetchAudio({ ...talk, message: '秘密' }, '');
    expect(new Uint8Array(wav)).toEqual(
      new Uint8Array(
        float32ToPcm16Wav(synth.synthesizeTsubu("ヒミツ'"), 24000),
      ),
    );
    expect(fetchMock.mock.calls.map(([url]) => url).sort()).toEqual([
      AWA_TTS_BASE_URL + 'awa_g2p.wasm',
      AWA_TTS_BASE_URL + 'models/awa-g2p.ag2u',
    ]);
  });
  it('rejects a call over the frame limit', () => {
    expect(() => synth.synthesizeTsubu('ア'.repeat(1000), 0.6)).toThrow(
      synth.TsubuFrameLimitError,
    );
  });
  it('keeps an awa request working when the reader is discarded during its voice download', async () => {
    const { engine, fetchMock, allocate } = fixture('/overlap');
    const awa = new AwaTtsEngine();
    awa.setBaseUrl('/overlap');
    await engine.fetchAudio(talk, '');
    let finishVoice = () => {};
    const voiceReady = new Promise<void>((resolve) => {
      finishVoice = resolve;
    });
    fetchMock.mockImplementation(async (url) => {
      if (url.includes('awa-voice')) await voiceReady;
      return new Response(Uint8Array.of(1));
    });
    const pending = awa.fetchAudio(talk, '2kb');
    allocate.mockReturnValueOnce(0);
    await expect(engine.fetchAudio(talk, '')).rejects.toThrow('out of memory');
    finishVoice();
    expect((await pending).byteLength).toBeGreaterThan(44);
  });
  it('skips the download for punctuation and returns no WAV for unreadable Latin text', async () => {
    const { engine, fetchMock } = fixture('/silent');
    expect(
      (await engine.fetchAudio({ ...talk, message: '😶！' }, '')).byteLength,
    ).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      (await engine.fetchAudio({ ...talk, message: 'abc' }, '')).byteLength,
    ).toBe(0);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it.each([
    [0, 10, 0.6, 6],
    [2, -10, 1.6, -6],
    [Number.NaN, Number.POSITIVE_INFINITY, 1, 0],
  ])(
    'clamps speed %s and pitch %s for the single voice',
    async (speed, pitch, s, p) => {
      const { engine } = fixture('/controls' + s);
      engine.setSpeed(speed);
      engine.setPitch(pitch);
      const expected = float32ToPcm16Wav(
        synth.synthesizeTsubu('あ', s, p),
        24000,
      );
      expect(new Uint8Array(await engine.fetchAudio(talk, 'unknown'))).toEqual(
        new Uint8Array(expected),
      );
    },
  );
  it('splits sentences and uninterrupted input before reading and joins their PCM', async () => {
    const { engine, convert } = fixture('/long');
    const message = 'あ。い！う？え\n' + 'a'.repeat(201);
    const result = await engine.fetchAudio({ ...talk, message }, 'sasayaki');
    expect(convert).toHaveBeenCalledTimes(7);
    const samples = ['あ。', 'い！', 'う？', 'え'].reduce(
      (n, s) => n + synth.synthesizeTsubu(s).length,
      0,
    );
    expect(result.byteLength).toBe(44 + samples * 2);
  });
  it('splits an expanded reading at the frame limit without reloading the reader', async () => {
    const { engine, convert } = fixture('/expanded');
    const run = vi
      .spyOn(synth, 'synthesizeTsubu')
      .mockImplementationOnce(() => {
        throw new synth.TsubuFrameLimitError();
      });
    const wav = await engine.fetchAudio(
      { ...talk, message: 'あいうえ' },
      'sasayaki',
    );
    expect(run.mock.calls.map(([text]) => text)).toEqual([
      'あいうえ',
      'あい',
      'うえ',
    ]);
    expect(convert).toHaveBeenCalledOnce();
    expect(wav.byteLength).toBeGreaterThan(44);
  });
  it('retries a failed reader download with the URL in the error', async () => {
    const { engine, fetchMock } = fixture('/retry/');
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }));
    await expect(engine.fetchAudio(talk, '')).rejects.toThrow(
      'HTTP 503 loading /retry/awa_g2p.wasm',
    );
    expect((await engine.fetchAudio(talk, '')).byteLength).toBeGreaterThan(44);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
  it('shares one reader with awa and reloads it after either engine fails', async () => {
    const { engine, fetchMock, allocate, convert } = fixture('/shared');
    const awa = new AwaTtsEngine();
    awa.setBaseUrl('/shared/');
    await Promise.all([
      engine.fetchAudio(talk, ''),
      awa.fetchAudio(talk, '2kb'),
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    allocate.mockReturnValueOnce(0);
    await expect(engine.fetchAudio(talk, '')).rejects.toThrow('out of memory');
    await awa.fetchAudio(talk, '2kb');
    expect(fetchMock).toHaveBeenCalledTimes(6);
    convert.mockImplementationOnce(() => {
      throw new Error('conversion failed');
    });
    await expect(awa.fetchAudio(talk, '2kb')).rejects.toThrow(
      'conversion failed',
    );
    await engine.fetchAudio(talk, '');
    expect(fetchMock).toHaveBeenCalledTimes(8);
  });
});
