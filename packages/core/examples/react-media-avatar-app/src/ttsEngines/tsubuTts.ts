// Shared by the AITuber OnAir examples. In that repository, edit
// packages/core/examples/shared/tts-engines and run the sync script.
import { TSUBU_TTS_VOICES } from '@aituber-onair/core';
import { defineTtsEngine, numericOption } from './types';

export const tsubuTts = defineTtsEngine({
  id: 'tsubuTts',
  label: 'tsubu-tts (Browser)',
  idPrefix: 'tts-tsubu',
  voices: TSUBU_TTS_VOICES,
  note: '短いささやき声の演出向けです。漢字の読み間違いが多いため、ひらがなで入力して試聴してください。初回に約23KBの読み変換データを取得します。発話すると、jsDelivr から取得した第三者のコード（WebAssembly）をページ内で実行します。',
  fields: [
    {
      key: 'tsubuTtsSpeed',
      id: 'speed',
      label: 'Speed (0.6 - 1.6)',
      min: 0.6,
      max: 1.6,
      step: 0.05,
      placeholder: '1',
    },
    {
      key: 'tsubuTtsPitch',
      id: 'pitch',
      label: 'Pitch (semitones)',
      min: -6,
      max: 6,
      step: 0.5,
      placeholder: '0',
    },
  ],
  toVoiceOptions(tts, onPlay) {
    return {
      engineType: 'tsubuTts',
      speaker: tts.speaker,
      ...numericOption('tsubuTtsSpeed', tts.tsubuTtsSpeed),
      ...numericOption('tsubuTtsPitch', tts.tsubuTtsPitch),
      ...(onPlay && { onPlay }),
    };
  },
});
