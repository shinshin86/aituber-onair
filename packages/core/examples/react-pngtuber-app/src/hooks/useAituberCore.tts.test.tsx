// @vitest-environment jsdom
import { AITuberOnAirCore } from '@aituber-onair/core';
import { act, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { fieldDefaults, normalizeSpeaker, ttsEngines } from '../ttsEngines';
import { chibiTts } from '../ttsEngines/chibiTts';
import { useAituberCore } from './useAituberCore';
import { useSettings } from './useSettings';

const onPlay = async () => {};

it('uses the first voice as fallback and keeps known voices', () => {
  expect(normalizeSpeaker('chibiTts', 'unknown')).toBe('yamato');
  expect(normalizeSpeaker('chibiTts', 'mio')).toBe('mio');
  expect(normalizeSpeaker('openai', 'alloy')).toBe('alloy');
  expect(fieldDefaults.chibiTtsSpeed).toBe('');
});

it('maps voice, speed, lazy loader and playback callback', () => {
  expect(
    chibiTts.toVoiceOptions({ speaker: 'mio', chibiTtsSpeed: '1.2' }, onPlay),
  ).toEqual({
    engineType: 'chibiTts',
    speaker: 'mio',
    chibiTtsSpeed: 1.2,
    chibiTtsLoader: expect.any(Function),
    onPlay,
  });
});

it.each([undefined, '', '  ', 'invalid', '1.2x', 'Infinity'])(
  'omits speed for %j',
  (chibiTtsSpeed) => {
    const options = chibiTts.toVoiceOptions(
      { speaker: 'yamato', chibiTtsSpeed },
      onPlay,
    );
    expect(options).not.toHaveProperty('chibiTtsSpeed');
  },
);

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('refreshes voice options on field changes but not unrelated settings', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const update = vi
    .spyOn(AITuberOnAirCore.prototype, 'updateVoiceService')
    .mockImplementation(() => {});
  const root = createRoot(document.createElement('div'));
  let controls!: ReturnType<typeof useSettings>;
  function Harness() {
    const state = useSettings();
    useAituberCore({
      settings: state.settings,
      getApiKeyForProvider: () => 'test-key',
      onAudioPlay: onPlay,
    });
    useLayoutEffect(() => {
      controls = state;
    });
    return null;
  }
  localStorage.setItem(
    'react-pngtuber-app-settings',
    JSON.stringify({
      tts: { engine: 'chibiTts', speaker: 'mio', chibiTtsSpeed: '1.3' },
    }),
  );
  try {
    await act(async () => root.render(<Harness />));
    expect(update).toHaveBeenLastCalledWith(
      expect.objectContaining({
        engineType: 'chibiTts',
        speaker: 'mio',
        chibiTtsSpeed: 1.3,
      }),
    );
    for (const engine of ttsEngines) {
      await act(async () => controls.updateTTSEngine(engine.id));
      await act(async () => {
        controls.updateTTSSpeaker(engine.voices[engine.voices.length - 1]);
        for (const field of engine.fields)
          controls.updateTtsField(field.key, '1');
      });
      expect(update).toHaveBeenLastCalledWith(
        engine.toVoiceOptions(controls.settings.tts, expect.any(Function)),
      );
    }
    await act(async () => controls.updateTTSEngine('chibiTts'));
    expect(update).toHaveBeenLastCalledWith(
      expect.objectContaining({ engineType: 'chibiTts', speaker: 'yamato' }),
    );
    update.mockClear();
    await act(async () => controls.updateTtsField('chibiTtsSpeed', '1.25'));
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ chibiTtsSpeed: 1.25 }),
    );
    await act(async () =>
      controls.updateVisualShowInputInBroadcast(
        !controls.settings.visual.showInputInBroadcast,
      ),
    );
    expect(update).toHaveBeenCalledTimes(1);
    await act(async () => controls.updateTTSEngine('none'));
    update.mockClear();
    await act(async () => controls.updateTtsField('chibiTtsSpeed', '1.5'));
    expect(update).not.toHaveBeenCalled();
  } finally {
    await act(async () => root.unmount());
  }
});

it('keeps IDs, DOM prefixes and storage keys unique in menu order', () => {
  expect(ttsEngines.map((engine) => engine.id)).toEqual([
    'chibiTts',
    'mameTts',
    'komeTts',
    'awaTts',
    'tsubuTts',
  ]);
  for (const names of [
    ttsEngines.map((engine) => engine.id),
    ttsEngines.map((engine) => engine.idPrefix),
    ttsEngines.flatMap((engine) => engine.fields.map((field) => field.key)),
  ]) {
    expect(new Set(names).size).toBe(names.length);
  }
});

it('maps only finite values and preserves negative pitch and zero intonation', () => {
  const [, mame, kome, awa, tsubu] = ttsEngines;
  expect(
    mame.toVoiceOptions(
      {
        speaker: 'heart',
        mameTtsSpeed: ' 1.2 ',
        mameTtsPitch: '-3',
        mameTtsIntonation: '0',
      },
      onPlay,
    ),
  ).toEqual({
    engineType: 'mameTts',
    speaker: 'heart',
    mameTtsLoader: expect.any(Function),
    mameTtsSpeed: 1.2,
    mameTtsPitch: -3,
    mameTtsIntonation: 0,
    onPlay,
  });
  expect(
    kome.toVoiceOptions(
      { speaker: 'voice-16kb', komeTtsSpeed: '1.25' },
      onPlay,
    ),
  ).toEqual({
    engineType: 'komeTts',
    speaker: 'voice-16kb',
    komeTtsSpeed: 1.25,
    komeTtsLoader: expect.any(Function),
    onPlay,
  });
  expect(awa.toVoiceOptions({ speaker: '500b' }, onPlay)).toEqual({
    engineType: 'awaTts',
    speaker: '500b',
    onPlay,
  });
  expect(
    tsubu.toVoiceOptions(
      { speaker: 'sasayaki', tsubuTtsSpeed: '1.1', tsubuTtsPitch: '-2' },
      onPlay,
    ),
  ).toEqual({
    engineType: 'tsubuTts',
    speaker: 'sasayaki',
    tsubuTtsSpeed: 1.1,
    tsubuTtsPitch: -2,
    onPlay,
  });
});
