// Generated copies: do not edit directly. Edit shared/tts-engines instead.
import { MAME_TTS_VOICES, type MameTtsLoader } from '@aituber-onair/core';
import { defineTtsEngine, numericOption } from './types';

const loadMameTts: MameTtsLoader = () => import('mame-tts');

export const mameTts = defineTtsEngine({
  id: 'mameTts',
  label: 'mame-tts (Browser)',
  idPrefix: 'tts-mame',
  voices: MAME_TTS_VOICES,
  note: '日本語は yamato と mio、英語は heart と michael を選べます。初回のダウンロードは約634KBです。',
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
