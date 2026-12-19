import { describe, expect, it, vi } from 'vitest';
import {
  ChibiTtsEngine,
  type ChibiTtsModule,
} from '../src/engines/ChibiTtsEngine';
import type { Talk } from '../src/types/voice';

const talk = (message: string): Talk => ({ style: 'talk', message });

function createModule() {
  const speak = vi.fn(() => ({
    audio: new Float32Array([0, 0.5, -1]),
    sampleRate: 24000,
  }));
  const load = vi.fn<
    Parameters<ChibiTtsModule['load']>,
    ReturnType<ChibiTtsModule['load']>
  >(async () => ({ voices: ['yamato', 'mio'], speak }));
  return { load, speak };
}

function createEngine(module: ChibiTtsModule) {
  const engine = new ChibiTtsEngine();
  engine.setLoader(async () => module);
  return engine;
}

describe('ChibiTtsEngine', () => {
  it('returns the synthesized samples as 24 kHz mono 16-bit WAV', async () => {
    const { load, speak } = createModule();
    const engine = createEngine({ load });

    const view = new DataView(
      await engine.fetchAudio(talk('こんにちは'), 'mio'),
    );

    expect(load).toHaveBeenCalledWith('chibi-tts', {});
    expect(speak).toHaveBeenCalledWith('こんにちは', {
      voice: 'mio',
      speed: 1,
    });
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(24000);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.byteLength).toBe(44 + 3 * 2);
    expect(view.getInt16(48, true)).toBe(-32768);
  });

  it('uses the first voice of the model when no speaker is given', async () => {
    const { load, speak } = createModule();

    await createEngine({ load }).fetchAudio(talk('はい'), '');

    expect(speak).toHaveBeenCalledWith('はい', { voice: 'yamato', speed: 1 });
  });

  it.each([
    [undefined, 1],
    [Number.NaN, 1],
    [1.3, 1.3],
    [0.1, 0.5],
    [9, 2],
  ])('maps speed %s to %s', async (speed, expected) => {
    const { load, speak } = createModule();
    const engine = createEngine({ load });
    engine.setSpeed(speed);

    await engine.fetchAudio(talk('はい'), 'mio');

    expect(speak).toHaveBeenCalledWith('はい', {
      voice: 'mio',
      speed: expected,
    });
  });

  it.each(['', '  ', '🎉😊', '…！？'])(
    'returns empty audio without loading the model for %j',
    async (message) => {
      const { load } = createModule();

      const audio = await createEngine({ load }).fetchAudio(
        talk(message),
        'mio',
      );

      expect(audio.byteLength).toBe(0);
      expect(load).not.toHaveBeenCalled();
    },
  );

  it('shares a loaded model between engines, even with new module wrappers', async () => {
    const { load } = createModule();

    await Promise.all([
      createEngine({ load }).fetchAudio(talk('一'), 'mio'),
      createEngine({ load }).fetchAudio(talk('二'), 'mio'),
    ]);
    await createEngine({ load }).fetchAudio(talk('三'), 'yamato');

    expect(load).toHaveBeenCalledTimes(1);
  });

  it('loads each model and base URL separately', async () => {
    const { load } = createModule();
    const engine = createEngine({ load });

    await engine.fetchAudio(talk('一'), 'mio');
    engine.setBaseUrl('/models');
    await engine.fetchAudio(talk('二'), 'mio');
    engine.setBaseUrl(undefined);
    engine.setModel('you/your-chibi-tts');
    await engine.fetchAudio(talk('三'), 'mio');

    expect(load.mock.calls).toEqual([
      ['chibi-tts', {}],
      ['chibi-tts', { base: '/models' }],
      ['you/your-chibi-tts', {}],
    ]);
  });

  it('retries loading after a failure', async () => {
    const { load } = createModule();
    load.mockRejectedValueOnce(new Error('offline'));
    const engine = createEngine({ load });

    await expect(engine.fetchAudio(talk('一'), 'mio')).rejects.toThrow(
      'offline',
    );
    const audio = await engine.fetchAudio(talk('二'), 'mio');

    expect(audio.byteLength).toBeGreaterThan(44);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('explains how to set up the runtime when no loader is given', async () => {
    await expect(
      new ChibiTtsEngine().fetchAudio(talk('はい'), 'mio'),
    ).rejects.toThrow("import('chibi-runtime/tts')");
  });
});
