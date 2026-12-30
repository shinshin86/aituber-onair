// Shared by the AITuber OnAir examples. In that repository, edit
// packages/core/examples/shared/tts-engines and run the sync script.
import { KOME_TTS_VOICES, type KomeTtsLoader } from '@aituber-onair/core';
import { defineTtsEngine, numericOption } from './types';

// For production, serve a reviewed copy of the standalone folder yourself.
const moduleUrl =
  'https://cdn.jsdelivr.net/gh/satoru-net/kome-tts@6025327e574325dda3394d908d334de88925778c/standalone/index.js';

/** Run the pinned third-party module only when the user requests kome-tts. */
const loadKomeTts: KomeTtsLoader = () =>
  import(/* @vite-ignore */ /* webpackIgnore: true */ moduleUrl);

export const komeTts = defineTtsEngine({
  id: 'komeTts',
  label: 'kome-tts (Browser)',
  idPrefix: 'tts-kome',
  voices: KOME_TTS_VOICES,
  note: '初回のダウンロードは約775KBです。このエンジンを選んで発話すると、jsDelivr から取得した第三者の JavaScript をページ内で実行します。',
  fields: [
    {
      key: 'komeTtsSpeed',
      id: 'speed',
      label: 'Speed (0.25 - 4)',
      min: 0.25,
      max: 4,
      step: 0.05,
      placeholder: '1',
    },
  ],
  toVoiceOptions(tts, onPlay) {
    return {
      engineType: 'komeTts',
      speaker: tts.speaker,
      komeTtsLoader: loadKomeTts,
      ...numericOption('komeTtsSpeed', tts.komeTtsSpeed),
      ...(onPlay && { onPlay }),
    };
  },
});
