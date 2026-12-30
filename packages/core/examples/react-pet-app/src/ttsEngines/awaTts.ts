// Generated copies: do not edit directly. Edit shared/tts-engines instead.
import { AWA_TTS_VOICES } from '@aituber-onair/core';
import { defineTtsEngine } from './types';

export const awaTts = defineTtsEngine({
  id: 'awaTts',
  label: 'awa-tts (Browser)',
  idPrefix: 'tts-awa',
  voices: AWA_TTS_VOICES,
  note: '初回のダウンロードは約72KBです。漢字の読み間違いが多いため、ひらがなで入力し、配信前に試聴してください。',
  fields: [],
  toVoiceOptions(tts, onPlay) {
    return {
      engineType: 'awaTts',
      speaker: tts.speaker,
      ...(onPlay && { onPlay }),
    };
  },
});
