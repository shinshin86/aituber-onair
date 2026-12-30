import { describe, expect, it, vi } from 'vitest';
import { KomeTtsEngine } from '../src/engines/KomeTtsEngine.js';

const talk = { style: 'talk' as const, message: ' 米 ' };
function fixture() {
  // Encode the input and speed into the waveform so dropped arguments,
  // reordered chunks and unwanted silence are visible in PCM assertions.
  type Options = { speed: number; reading?: string };
  const say = vi.fn((text: string, { speed }: Options) => ({
    pcm: Float32Array.of(
      text.charCodeAt(0) / 65536,
      text.length / 512,
      speed / 8,
    ),
  }));
  const sentences = vi.fn((text: string) => text.match(/[^。]+。?/g) ?? []);
  const reading = vi.fn((text: string) => text);
  const load = vi.fn(async () => ({ say, sentences, reading }));
  const loader = vi.fn(async () => ({ load }));
  function create() {
    const engine = new KomeTtsEngine();
    engine.setLoader(loader);
    return engine;
  }
  return { create, loader, load, say, sentences, reading };
}

describe('KomeTtsEngine', () => {
  it.each([
    [0, 0.25],
    [7, 4],
    [1.25, 1.25],
    [Number.NaN, 1],
    [Number.POSITIVE_INFINITY, 1],
  ])('applies speed %s to the single voice', async (value, speed) => {
    const { create, say } = fixture();
    const engine = create();
    engine.setSpeed(value);
    const wav = await engine.fetchAudio(talk, 'unknown');
    expect(say).toHaveBeenCalledWith('米', { speed });
    expect(new DataView(wav).getUint32(24, true)).toBe(24000);
    expect([...new Int16Array(wav, 44)]).toEqual([
      15929,
      64,
      Math.round((speed / 8) * 32767),
    ]);
  });
  it('shares concurrent loads across loader functions and retries failed loads', async () => {
    const { create, load, loader } = fixture();
    load.mockRejectedValueOnce(new Error('offline'));
    await expect(create().fetchAudio(talk, '')).rejects.toThrow('offline');
    const inline = [create(), create()];
    for (const engine of inline) engine.setLoader(() => loader());
    await Promise.all(inline.map((e) => e.fetchAudio(talk, 'voice-16kb')));
    expect(load).toHaveBeenCalledTimes(2);
  });
  it('skips punctuation and emoji before requiring a loader', async () => {
    const e = new KomeTtsEngine();
    expect(
      (await e.fetchAudio({ ...talk, message: '🍚！' }, '')).byteLength,
    ).toBe(0);
    await expect(e.fetchAudio(talk, '')).rejects.toThrow('komeTtsLoader');
  });
  it('keeps a healthy speaker for empty audio and unreadable input', async () => {
    const { create, say, load } = fixture();
    say
      .mockReturnValueOnce({ pcm: new Float32Array(0) })
      .mockImplementationOnce(() => {
        throw new Error('"nothing to read"');
      });
    for (const message of ['abc', '가'])
      expect(
        (await create().fetchAudio({ ...talk, message }, '')).byteLength,
      ).toBe(0);
    expect((await create().fetchAudio(talk, '')).byteLength).toBeGreaterThan(
      44,
    );
    expect(load).toHaveBeenCalledOnce();
  });
  it('evicts a broken speaker even for an overlapping request', async () => {
    const { create, say, load } = fixture();
    say.mockImplementationOnce(() => {
      throw new Error('WASM error');
    });
    const first = create().fetchAudio(talk, '');
    const next = create().fetchAudio(talk, '');
    await expect(first).rejects.toThrow('WASM error');
    expect((await next).byteLength).toBeGreaterThan(44);
    expect(load).toHaveBeenCalledTimes(2);
  });
  it('keeps the 4800-sample pause only between audible sentences', async () => {
    const { create, say, sentences } = fixture();
    const first = 'あ。';
    const message = first + 'い。가。う。';
    const engine = create();
    engine.setSpeed(2);
    const encode = say.getMockImplementation()!;
    say.mockImplementation((text, options) => {
      if (text === '가。') throw new Error('"nothing to read"');
      return encode(text, options);
    });
    const pcm = new Int16Array(
      await engine.fetchAudio({ ...talk, message }, ''),
      44,
    );
    expect(sentences).toHaveBeenCalledWith(message);
    expect(say.mock.calls).toEqual(
      [first, 'い。', '가。', 'う。'].map((t) => [t, { speed: 2 }]),
    );
    expect(pcm.length).toBe(3 + 4800 + 3 + 4800 + 3);
    expect([pcm[0], pcm[4803]]).toEqual([6177, 6178]);
    expect(pcm.slice(3, 4803).every((v) => v === 0)).toBe(true);
    expect(pcm.slice(4806, 9606).every((v) => v === 0)).toBe(true);
    expect([...pcm.slice(-3)]).toEqual([6179, 128, 8192]);
  });
  it('speaks the readable sentences of a short mixed text', async () => {
    const { create, say } = fixture();
    const encode = say.getMockImplementation()!;
    say.mockImplementation((text, options) => {
      if (text.includes('가')) throw new Error('"nothing to read"');
      return encode(text, options);
    });
    const wav = await create().fetchAudio(
      { ...talk, message: 'い。가。う。' },
      '',
    );
    const pcm = new Int16Array(wav, 44);
    expect(pcm.length).toBe(4806);
    expect([pcm[0], pcm[4803]]).toEqual([6178, 6179]);
  });
  it.each([
    ['ーマジデ', 'マジデ'],
    ["スゴ'イ_ワライ_ー", "スゴ'イ_ワライ"],
    ['ー_ワ/チョーオンキ', 'ワ/チョーオンキ'],
    ["ダブリュー/ー'ー/ア", 'ダブリュー_ア'],
    ['ッー', 'ッ'],
  ])('drops stray long vowels from the reading %s', async (raw, fixed) => {
    const { create, say, reading, load } = fixture();
    reading.mockReturnValue(raw);
    say.mockImplementationOnce(() => {
      throw new Error('"ー with no vowel before it"');
    });
    const wav = await create().fetchAudio(talk, '');
    expect(wav.byteLength).toBeGreaterThan(44);
    expect(say).toHaveBeenLastCalledWith('米', { speed: 1, reading: fixed });
    expect(load).toHaveBeenCalledOnce();
  });
  it('skips a sentence of only long vowel marks and speaks the rest', async () => {
    const { create, say, load } = fixture();
    const encode = say.getMockImplementation()!;
    say.mockImplementation((text, options) => {
      if (text.startsWith('ー'))
        throw new Error('"ー with no vowel before it"');
      return encode(text, options);
    });
    const message = 'い。ーーー。う。';
    const wav = await create().fetchAudio({ ...talk, message }, '');
    expect(wav.byteLength).toBe(44 + (3 + 4800 + 3) * 2);
    await create().fetchAudio(talk, '');
    expect(load).toHaveBeenCalledOnce();
  });
  it('retries an expanded reading as smaller chunks without a pause', async () => {
    const { create, say } = fixture();
    say.mockImplementationOnce(() => {
      throw new Error('too long');
    });
    const wav = await create().fetchAudio({ ...talk, message: 'あいうえ' }, '');
    expect(say.mock.calls.map(([s]) => s)).toEqual([
      'あいうえ',
      'あい',
      'うえ',
    ]);
    expect(wav.byteLength).toBe(44 + 6 * 2);
  });
});
