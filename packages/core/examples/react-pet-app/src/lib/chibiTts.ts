import type { ChibiTtsLoader } from '@aituber-onair/core';

/** Loads chibi-runtime only when chibi-tts is used. */
export const loadChibiTts: ChibiTtsLoader = () => import('chibi-runtime/tts');
