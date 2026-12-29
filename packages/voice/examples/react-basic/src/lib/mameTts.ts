import type { MameTtsLoader } from '@aituber-onair/voice';

/** Loads mame-tts only when it is used. */
export const loadMameTts: MameTtsLoader = () => import('mame-tts');
