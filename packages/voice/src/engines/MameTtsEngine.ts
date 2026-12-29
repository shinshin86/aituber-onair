import type { Talk } from '../types/voice.js';
import { float32ToPcm16Wav } from '../utils/wavHeader.js';
import type { VoiceEngine } from './VoiceEngine.js';
import { cachedLoad, hasReadableText } from './internal/inBrowserSpeech.js';
import {
  clampNumberWithFallback,
  createConfigurationError,
} from './internal/utils.js';

/** Voices bundled with mame-tts, with the default voice first. */
export const MAME_TTS_VOICES = ['yamato', 'mio', 'heart', 'michael'] as const;

/** The part of the loaded mame-tts speaker used for synthesis. */
export interface MameTtsSpeaker {
  readonly voices: readonly string[];
  speak(
    text: string,
    options: {
      voice: (typeof MAME_TTS_VOICES)[number];
      speed: number;
      pitch: number;
      intonation: number;
    },
  ): { audio: Float32Array; sampleRate: number };
}

/** The entry point used to load the mame-tts speaker. */
export interface MameTtsModule {
  load(): Promise<MameTtsSpeaker>;
}

/** Loads the optional mame-tts package, usually via `() => import('mame-tts')`. */
export type MameTtsLoader = () => Promise<MameTtsModule>;

const speakers = new WeakMap<MameTtsModule['load'], Promise<MameTtsSpeaker>>();

/** Synthesizes Japanese and English in the browser using the optional mame-tts package. */
export class MameTtsEngine implements VoiceEngine {
  private loader?: MameTtsLoader;
  private speed = 1;
  private pitch = 0;
  private intonation = 1;

  /** Set the function that imports mame-tts on demand. */
  setLoader(loader?: MameTtsLoader): void {
    this.loader = loader;
  }

  /** Set the speaking speed multiplier (0.25 to 4, default 1). */
  setSpeed(speed = 1): void {
    this.speed = clampNumberWithFallback(speed, 0.25, 4, 1);
  }

  /** Set the pitch shift in semitones (-12 to 12, default 0). */
  setPitch(pitch = 0): void {
    // Limit the frequency shift to one octave in either direction.
    this.pitch = clampNumberWithFallback(pitch, -12, 12, 0);
  }

  /** Set the non-negative intonation multiplier (default 1). */
  setIntonation(intonation = 1): void {
    this.intonation = Number.isFinite(intonation) ? Math.max(0, intonation) : 1;
  }

  async fetchAudio(input: Talk, speaker: string): Promise<ArrayBuffer> {
    const text = input.message.trim();
    if (!hasReadableText(text)) return new ArrayBuffer(0);
    if (!this.loader)
      throw createConfigurationError(
        "mame-tts requires mameTtsLoader. Pass () => import('mame-tts').",
      );
    const module = await this.loader();
    const model = await cachedLoad(speakers, module.load, () => module.load());
    const voice =
      MAME_TTS_VOICES.find((v) => v === speaker) ?? MAME_TTS_VOICES[0];
    try {
      const { audio, sampleRate } = model.speak(text, {
        voice,
        speed: this.speed,
        pitch: this.pitch,
        intonation: this.intonation,
      });
      return audio.length
        ? float32ToPcm16Wav(audio, sampleRate)
        : new ArrayBuffer(0);
    } catch (error) {
      if (error instanceof Error && error.message === '読める文がありません')
        return new ArrayBuffer(0);
      throw error;
    }
  }

  getTestMessage(text?: string): string {
    return text || 'こんにちは、テスト音声です。';
  }
}
