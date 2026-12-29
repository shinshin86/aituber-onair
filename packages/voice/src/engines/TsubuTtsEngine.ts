import { AWA_TTS_BASE_URL } from '../constants/voiceEngine.js';
import type { Talk } from '../types/voice.js';
import type { VoiceEngine } from './VoiceEngine.js';
import { loadReader } from './internal/awaReader.js';
import {
  hasReadableText,
  joinSpeech,
  splitText,
} from './internal/inBrowserSpeech.js';
import {
  synthesizeTsubu,
  TsubuFrameLimitError,
} from './internal/tsubuSynth.js';

/** The single whisper voice bundled with tsubu-tts. */
export const TSUBU_TTS_VOICES = ['sasayaki'] as const;

// Allow for longer readings of kanji and numbers at the slowest speed.
const MAX_CHARS_PER_CALL = 100;

function appendSpeech(
  parts: Float32Array[],
  reading: string,
  speed: number,
  pitch: number,
): void {
  try {
    parts.push(synthesizeTsubu(reading, speed, pitch));
  } catch (error) {
    // Only the duration predictor knows the exact frame count. Split the
    // reading again without repeating the kanji conversion.
    const size = Array.from(reading).length;
    if (!(error instanceof TsubuFrameLimitError) || size < 2) throw error;
    for (const part of splitText(reading, Math.ceil(size / 2)))
      appendSpeech(parts, part, speed, pitch);
  }
}

/** Synthesizes Japanese whispers in the browser using the shared awa reader. */
export class TsubuTtsEngine implements VoiceEngine {
  private baseUrl = AWA_TTS_BASE_URL;
  private speed = 1;
  private pitch = 0;

  /** Set the reader asset folder, or omit it to use jsDelivr. */
  setReaderBaseUrl(url?: string): void {
    this.baseUrl = (url?.trim() || AWA_TTS_BASE_URL).replace(/\/+$/, '') + '/';
  }

  /** Set the speaking speed multiplier (0.6 to 1.6, default 1). */
  setSpeed(speed = 1): void {
    this.speed = Number.isFinite(speed)
      ? Math.min(1.6, Math.max(0.6, speed))
      : 1;
  }

  /** Set the pitch shift in semitones (-6 to 6, default 0). */
  setPitch(pitch = 0): void {
    this.pitch = Number.isFinite(pitch) ? Math.min(6, Math.max(-6, pitch)) : 0;
  }

  async fetchAudio(input: Talk, _speaker: string): Promise<ArrayBuffer> {
    const text = input.message.trim();
    if (!hasReadableText(text)) return new ArrayBuffer(0);
    const { speed, pitch } = this;
    const reader = await loadReader(this.baseUrl);
    const parts: Float32Array[] = [];
    // Avoid lookbehind: older Safari versions fail to parse the whole module.
    const sentences = text.match(/[^。！？!?\n]*[。！？!?\n]|[^。！？!?\n]+$/g);
    for (const sentence of sentences ?? []) {
      for (const part of splitText(sentence, MAX_CHARS_PER_CALL)) {
        if (hasReadableText(part))
          appendSpeech(parts, reader.read(part), speed, pitch);
      }
    }
    return joinSpeech(parts);
  }

  getTestMessage(text?: string): string {
    return text || 'こんにちは、こっそりおはなししましょう。';
  }
}
