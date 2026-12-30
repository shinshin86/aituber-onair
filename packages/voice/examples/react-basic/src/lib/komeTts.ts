import type { KomeTtsLoader } from '@aituber-onair/voice';

// For production, serve a reviewed copy of the standalone folder yourself.
const moduleUrl =
  'https://cdn.jsdelivr.net/gh/satoru-net/kome-tts@6025327e574325dda3394d908d334de88925778c/standalone/index.js';

/** Run the pinned third-party module only when the user requests kome-tts. */
export const loadKomeTts: KomeTtsLoader = () =>
  import(/* @vite-ignore */ /* webpackIgnore: true */ moduleUrl);
