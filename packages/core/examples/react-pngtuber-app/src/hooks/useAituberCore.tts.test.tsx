// @vitest-environment jsdom
import { AITuberOnAirCore } from '@aituber-onair/core';
import { act, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { fieldDefaults, normalizeSpeaker } from '../ttsEngines';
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
  let controls: ReturnType<typeof useSettings>;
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
    JSON.stringify({ tts: { engine: 'none' } }),
  );
  try {
    await act(async () => root.render(<Harness />));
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
