// @vitest-environment jsdom
import { AITuberOnAirCore } from '@aituber-onair/core';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { ttsEngines } from '../ttsEngines';
import { useAituberCore } from './useAituberCore';
import { useSettings } from './useSettings';

it('restores saved chibi settings and forwards registered voice options', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const update = vi
    .spyOn(AITuberOnAirCore.prototype, 'updateVoiceService')
    .mockImplementation(() => {});
  const root = createRoot(document.createElement('div'));
  let controls!: ReturnType<typeof useSettings>;
  function App() {
    controls = useSettings();
    useAituberCore({
      settings: controls.settings,
      getApiKeyForProvider: () => 'test-key',
      onAudioPlay: async () => {},
    });
    return null;
  }
  const key = 'react-single-image-avatar-app-settings';
  localStorage.setItem(
    key,
    JSON.stringify({
      tts: { engine: 'chibiTts', speaker: 'mio', chibiTtsSpeed: '1.25' },
    }),
  );
  try {
    await act(async () => root.render(<App />));
    expect(update).toHaveBeenLastCalledWith(
      expect.objectContaining({
        engineType: 'chibiTts',
        speaker: 'mio',
        chibiTtsSpeed: 1.25,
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
  } finally {
    await act(async () => root.unmount());
    localStorage.removeItem(key);
    update.mockRestore();
    vi.unstubAllGlobals();
  }
});
