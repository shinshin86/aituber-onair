// Shared by the AITuber OnAir examples. In that repository, edit
// packages/core/examples/shared/tts-engines and run the sync script.
import { MAME_TTS_VOICES, type MameTtsLoader } from '@aituber-onair/core';
import { defineTtsEngine, numericOption } from './types';

// For production, serve reviewed copies of the src and models folders yourself.
const moduleUrl =
  'https://cdn.jsdelivr.net/gh/shunmoridev/mame-tts@f44c29d238e4d8ee122990a276c34e3d9fbbbfb8/src/index.js';

/** Run the pinned third-party module only when the user requests mame-tts. */
const loadMameTts: MameTtsLoader = () =>
  import(/* @vite-ignore */ /* webpackIgnore: true */ moduleUrl);

export const mameTts = defineTtsEngine({
  id: 'mameTts',
  label: 'mame-tts (Browser)',
  idPrefix: 'tts-mame',
  voices: MAME_TTS_VOICES,
  note: '日本語は yamato と mio、英語は heart と michael を選べます。初回のダウンロードは約634KBです。このエンジンを選んで発話すると、jsDelivr から取得した第三者の JavaScript をページ内で実行します。',
  fields: [
    {
      key: 'mameTtsSpeed',
      id: 'speed',
      label: 'Speed (0.25 - 4)',
      min: 0.25,
      max: 4,
      step: 0.05,
      placeholder: '1',
    },
    {
      key: 'mameTtsPitch',
      id: 'pitch',
      label: 'Pitch (semitones)',
      min: -12,
      max: 12,
      step: 0.5,
      placeholder: '0',
    },
    {
      key: 'mameTtsIntonation',
      id: 'intonation',
      label: 'Intonation',
      min: 0,
      step: 0.05,
      placeholder: '1',
    },
  ],
  toVoiceOptions(tts, onPlay) {
    return {
      engineType: 'mameTts',
      speaker: tts.speaker,
      mameTtsLoader: loadMameTts,
      ...numericOption('mameTtsSpeed', tts.mameTtsSpeed),
      ...numericOption('mameTtsPitch', tts.mameTtsPitch),
      ...numericOption('mameTtsIntonation', tts.mameTtsIntonation),
      ...(onPlay && { onPlay }),
    };
  },
});
