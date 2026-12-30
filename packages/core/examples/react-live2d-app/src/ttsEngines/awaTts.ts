// Shared by the AITuber OnAir examples. In that repository, edit
// packages/core/examples/shared/tts-engines and run the sync script.
import { AWA_TTS_VOICES } from '@aituber-onair/core';
import { defineTtsEngine } from './types';

export const awaTts = defineTtsEngine({
  id: 'awaTts',
  label: 'awa-tts (Browser)',
  idPrefix: 'tts-awa',
  voices: AWA_TTS_VOICES,
  note: '初回のダウンロードは約72KBです。漢字の読み間違いが多いため、ひらがなで入力し、配信前に試聴してください。発話すると、jsDelivr から取得した第三者のコード（WebAssembly）をページ内で実行します。',
  fields: [],
  toVoiceOptions(tts, onPlay) {
    return {
      engineType: 'awaTts',
      speaker: tts.speaker,
      ...(onPlay && { onPlay }),
    };
  },
});
