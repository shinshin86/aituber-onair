import type { AniwaffleModel, VoiceEngineVoice } from '@aituber-onair/core';

export const ANIWAFFLE_DEFAULT_MODEL = 'waffle:0.1-preview';
export const ANIWAFFLE_DEFAULT_SPEAKER = 'builtin_voice_051';

export const ANIWAFFLE_MODELS: Record<AniwaffleModel, string> = {
  'waffle:0.1-preview': 'Waffle Mono 0.1 Preview (default)',
  'waffle:0.1-flash-preview': 'Waffle Mono 0.1 Flash Preview',
  'waffle:0.1-stereo-preview': 'Waffle Stereo 0.1 Preview',
};

/** Built-in Aniwaffle voices, available in every workspace. */
export const ANIWAFFLE_VOICE_OPTIONS: VoiceEngineVoice[] = [
  { id: 'builtin_voice_051', label: '茉希 (Maki)' },
  { id: 'builtin_voice_062', label: '凪 (Nagi)' },
  { id: 'builtin_voice_065', label: '雪乃 (Yukino)' },
  { id: 'builtin_voice_066', label: '麗華 (Reika)' },
  { id: 'builtin_voice_048', label: '律香 (Ritsuka)' },
  { id: 'builtin_voice_040', label: '直人 (Naoto)' },
  { id: 'builtin_voice_041', label: '悠真 (Yuma)' },
  { id: 'builtin_voice_046', label: '樹 (Itsuki)' },
  { id: 'builtin_voice_052', label: '航生 (Kosei)' },
  { id: 'builtin_voice_054', label: '岳 (Gaku)' },
  { id: 'builtin_voice_056', label: '大悟 (Daigo)' },
  { id: 'builtin_voice_058', label: '怜司 (Reiji)' },
  { id: 'builtin_voice_059', label: '宗介 (Sosuke)' },
  { id: 'builtin_voice_061', label: '健太 (Kenta)' },
  { id: 'builtin_voice_039', label: 'Ellis (English)' },
  { id: 'builtin_voice_053', label: 'Poppy (English)' },
  { id: 'builtin_voice_057', label: 'Julian (English)' },
  { id: 'builtin_voice_063', label: 'Indie (English)' },
];

export function normalizeAniwaffleModel(model: unknown): AniwaffleModel {
  return typeof model === 'string' &&
    Object.prototype.hasOwnProperty.call(ANIWAFFLE_MODELS, model)
    ? (model as AniwaffleModel)
    : ANIWAFFLE_DEFAULT_MODEL;
}
