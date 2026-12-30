// Shared by the AITuber OnAir examples. In that repository, edit
// packages/core/examples/shared/tts-engines and run the sync script.
import { CHIBI_TTS_VOICES, type ChibiTtsLoader } from '@aituber-onair/core';
import { defineTtsEngine, numericOption } from './types';

const loadChibiTts: ChibiTtsLoader = () => import('chibi-runtime/tts');

export const chibiTts = defineTtsEngine({
  id: 'chibiTts',
  label: 'chibi-tts (Browser WASM)',
  idPrefix: 'tts-chibi',
  voices: CHIBI_TTS_VOICES,
  fields: [
    {
      key: 'chibiTtsSpeed',
      id: 'speed',
      label: 'Speed (0.5 - 2.0)',
      min: 0.5,
      max: 2,
      step: 0.05,
      placeholder: '1',
      note: '日本語専用です。初回の発話時に約10MBのモデルをダウンロードします。',
    },
  ],
  toVoiceOptions(tts, onPlay) {
    return {
      engineType: 'chibiTts',
      speaker: tts.speaker,
      chibiTtsLoader: loadChibiTts,
      ...numericOption('chibiTtsSpeed', tts.chibiTtsSpeed),
      ...(onPlay && { onPlay }),
    };
  },
});
