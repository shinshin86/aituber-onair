import type { Talk } from '../types/voice.js';
import type { VoiceEngine } from './VoiceEngine.js';
import {
  cachedLoad,
  hasReadableText,
  joinSpeech,
  splitText,
} from './internal/inBrowserSpeech.js';
import { createConfigurationError } from './internal/utils.js';

/** The bundled 16 KB standalone voice, trained to imitate mio. */
export const KOME_TTS_VOICES = ['voice-16kb'] as const;

/** The subset of the standalone speaker used to produce 24 kHz mono PCM. */
export interface KomeTtsSpeaker {
  /** Normalize text and split it at the runtime's sentence boundaries. */
  sentences(text: string): string[];
  /** Synthesize one sentence at the requested speed. */
  say(sentence: string, options: { speed: number }): { pcm: Float32Array };
}

/** Entry point of the standalone kome-tts ES module. */
export interface KomeTtsModule {
  /** Load the WebAssembly runtime, dictionaries and voice. */
  load(): Promise<KomeTtsSpeaker>;
}

/** Import a trusted copy of standalone/index.js on demand. */
export type KomeTtsLoader = () => Promise<KomeTtsModule>;

const speakers = new WeakMap<KomeTtsLoader, Promise<KomeTtsSpeaker>>();
const MAX_CHARS_PER_CALL = 200;
const SENTENCE_GAP_SAMPLES = 4800;

function appendAudio(
  model: KomeTtsSpeaker,
  text: string,
  speed: number,
  parts: Float32Array[],
): void {
  if (!hasReadableText(text)) return;
  try {
    const { pcm } = model.say(text, { speed });
    if (pcm.length) parts.push(pcm);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    // The runtime reports this one with quotation marks in the message.
    if (error.message.includes('nothing to read')) return;
    // A short input can still expand to a long reading.
    if (!error.message.includes('too long')) throw error;
    const size = Array.from(text).length;
    if (size <= 1) throw error;
    for (const piece of splitText(text, Math.ceil(size / 2)))
      appendAudio(model, piece, speed, parts);
  }
}

/** Synthesizes Japanese speech with the standalone kome-tts WebAssembly runtime. */
export class KomeTtsEngine implements VoiceEngine {
  private loader?: KomeTtsLoader;
  private speed = 1;

  /** Set the function that imports the standalone module. */
  setLoader(loader?: KomeTtsLoader): void {
    this.loader = loader;
  }

  /** Set the speaking speed multiplier (0.25 to 4, default 1). */
  setSpeed(speed = 1): void {
    this.speed = Number.isFinite(speed)
      ? Math.min(4, Math.max(0.25, speed))
      : 1;
  }

  async fetchAudio(input: Talk, _speaker: string): Promise<ArrayBuffer> {
    const text = input.message.trim();
    if (!hasReadableText(text)) return new ArrayBuffer(0);
    const { loader, speed } = this;
    if (!loader)
      throw createConfigurationError(
        'kome-tts requires komeTtsLoader. Import standalone/index.js from a trusted folder.',
      );
    const pending = cachedLoad(speakers, loader, async () =>
      (await loader()).load(),
    );
    const model = await pending;
    // A concurrent call may have discarded this same instance.
    if (speakers.get(loader) !== pending)
      return this.fetchAudio(input, _speaker);
    const parts: Float32Array[] = [];
    let gap: Float32Array | undefined;
    try {
      // Synthesize each sentence separately, so that one unreadable sentence does
      // not silence the others. Keep the runtime's 0.2 s gap between them.
      for (const sentence of model.sentences(text)) {
        const audio: Float32Array[] = [];
        for (const part of splitText(sentence, MAX_CHARS_PER_CALL))
          appendAudio(model, part, speed, audio);
        if (!audio.length) continue;
        if (parts.length)
          parts.push((gap ??= new Float32Array(SENTENCE_GAP_SAMPLES)));
        for (const pcm of audio) parts.push(pcm);
      }
    } catch (error) {
      speakers.delete(loader);
      throw error;
    }
    return joinSpeech(parts);
  }

  getTestMessage(text?: string): string {
    return text || 'こんにちは、テスト音声です。';
  }
}
