import { describe, expect, it, vi } from 'vitest';
import { MameTtsEngine } from '../src/engines/MameTtsEngine.js';

const talk = { style: 'talk' as const, message: ' こんにちは ' };
function fixture() {
  const speak = vi.fn(() => ({
    audio: new Float32Array([0, 0.5, -1]),
    sampleRate: 24000,
  }));
  const load = vi.fn(async () => ({
    voices: ['yamato', 'mio', 'heart', 'michael'],
    speak,
  }));
  function create() {
    const engine = new MameTtsEngine();
    engine.setLoader(async () => ({ load }));
    return engine;
  }
  return { create, load, speak };
}

describe('MameTtsEngine', () => {
  it('shares in-flight loads across module wrappers and writes mono PCM16', async () => {
    const { create, load, speak } = fixture();
    const [wav] = await Promise.all(
      ['mio', 'heart', 'michael'].map((v) => create().fetchAudio(talk, v)),
    );
    expect(load).toHaveBeenCalledOnce();
    expect(speak).toHaveBeenCalledWith('こんにちは', {
      voice: 'heart',
      speed: 1,
      pitch: 0,
      intonation: 1,
    });
    const view = new DataView(wav);
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(24000);
    expect(view.getInt16(48, true)).toBe(-32768);
  });
  it('retries after failed initialization', async () => {
    const { create, load } = fixture();
    load.mockRejectedValueOnce(new Error('unavailable'));
    await expect(create().fetchAudio(talk, 'mio')).rejects.toThrow(
      'unavailable',
    );
    await create().fetchAudio(talk, 'mio');
    expect(load).toHaveBeenCalledTimes(2);
  });
  it.each([
    [0, 42, -1, 0.25, 12, 0],
    [7, -23, 2, 4, -12, 2],
    [Number.NaN, Number.NaN, Number.POSITIVE_INFINITY, 1, 0, 1],
  ])(
    'bounds speed %s and falls back for unknown voices',
    async (speed, pitch, intonation, s, p, i) => {
      const { create, speak } = fixture();
      const e = create();
      e.setSpeed(speed);
      e.setPitch(pitch);
      e.setIntonation(intonation);
      await e.fetchAudio(talk, 'unknown');
      expect(speak).toHaveBeenCalledWith('こんにちは', {
        voice: 'yamato',
        speed: s,
        pitch: p,
        intonation: i,
      });
    },
  );
  it('does not require a loader for silent text', async () => {
    const e = new MameTtsEngine();
    expect(
      (await e.fetchAudio({ ...talk, message: '😀！' }, '')).byteLength,
    ).toBe(0);
    await expect(e.fetchAudio(talk, '')).rejects.toThrow('mameTtsLoader');
  });
  it('only suppresses the upstream empty-plan error', async () => {
    const { create, speak } = fixture();
    const e = create();
    speak.mockImplementationOnce(() => {
      throw new Error('読める文がありません');
    });
    expect((await e.fetchAudio(talk, '')).byteLength).toBe(0);
    speak.mockImplementationOnce(() => {
      throw new Error('synthesis failed');
    });
    await expect(e.fetchAudio(talk, '')).rejects.toThrow('synthesis failed');
  });
});
