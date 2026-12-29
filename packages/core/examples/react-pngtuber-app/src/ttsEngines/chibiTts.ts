import { CHIBI_TTS_VOICES, type ChibiTtsLoader } from '@aituber-onair/core';
import { defineTtsEngine } from './types';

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
    const value = String(tts.chibiTtsSpeed ?? '').trim();
    const speed = value ? Number(value) : Number.NaN;
    return {
      engineType: 'chibiTts',
      speaker: tts.speaker,
      chibiTtsLoader: loadChibiTts,
      ...(Number.isFinite(speed) && { chibiTtsSpeed: speed }),
      onPlay,
    };
  },
});
