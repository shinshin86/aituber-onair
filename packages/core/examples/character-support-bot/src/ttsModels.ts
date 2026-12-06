export const ANIWAFFLE_VOICES = Object.entries({
  builtin_voice_051: '茉希 (Maki)',
  builtin_voice_062: '凪 (Nagi)',
  builtin_voice_065: '雪乃 (Yukino)',
  builtin_voice_066: '麗華 (Reika)',
  builtin_voice_048: '律香 (Ritsuka)',
  builtin_voice_040: '直人 (Naoto)',
  builtin_voice_041: '悠真 (Yuma)',
  builtin_voice_046: '樹 (Itsuki)',
  builtin_voice_052: '航生 (Kosei)',
  builtin_voice_054: '岳 (Gaku)',
  builtin_voice_056: '大悟 (Daigo)',
  builtin_voice_058: '怜司 (Reiji)',
  builtin_voice_059: '宗介 (Sosuke)',
  builtin_voice_061: '健太 (Kenta)',
  builtin_voice_039: 'Ellis (English)',
  builtin_voice_053: 'Poppy (English)',
  builtin_voice_057: 'Julian (English)',
  builtin_voice_063: 'Indie (English)',
}).map(([id, label]) => ({ id, label }));

const ANIWAFFLE_MODELS: Record<string, string> = {
  'waffle:0.1-preview': 'Waffle Mono 0.1 Preview',
  'waffle:0.1-flash-preview': 'Waffle Mono 0.1 Flash Preview',
  'waffle:0.1-stereo-preview': 'Waffle Stereo 0.1 Preview',
};

export const OPENAI_TTS_MODELS = ['tts-1', 'tts-1-hd', 'gpt-4o-mini-tts'];

const OPENAI_SPEAKERS = [
  'alloy',
  'ash',
  'ballad',
  'coral',
  'echo',
  'fable',
  'nova',
  'onyx',
  'sage',
  'shimmer',
  'verse',
  'marin',
  'cedar',
];

export function getOpenAiSpeakers(model = 'tts-1'): string[] {
  return OPENAI_SPEAKERS.filter(
    (voice) =>
      model === 'gpt-4o-mini-tts' ||
      !['ballad', 'verse', 'marin', 'cedar'].includes(voice),
  );
}

export function getTtsModelLabel(model: string, language: 'en' | 'ja'): string {
  if (Object.prototype.hasOwnProperty.call(ANIWAFFLE_MODELS, model)) {
    return ANIWAFFLE_MODELS[model];
  }

  if (
    [
      'gemini-3.1-flash-tts-preview',
      'gemini-2.5-flash-preview-tts',
      'gemini-2.5-pro-preview-tts',
    ].includes(model)
  ) {
    return language === 'ja'
      ? `${model}（非推奨・最短で2026-12-18に提供終了）`
      : `${model} (deprecated, earliest shutdown 2026-12-18)`;
  }
  if (model === 's1')
    return language === 'ja'
      ? 's1（非推奨・2026-12-31に提供終了・タグを角括弧形式へ移行）'
      : 's1 (deprecated, retires 2026-12-31; migrate tags to brackets)';
  if (model === 's2.1-pro-free')
    return language === 'ja'
      ? 's2.1-pro-free（無料期間は2026-11-30まで・SLAなし）'
      : 's2.1-pro-free (free through 2026-11-30, no SLA)';
  return model;
}
