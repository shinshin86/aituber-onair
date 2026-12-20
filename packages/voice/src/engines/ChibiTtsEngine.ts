import type { Talk } from '../types/voice.js';
import { float32ToPcm16Wav } from '../utils/wavHeader.js';
import {
  clampNumberWithFallback,
  createConfigurationError,
} from './internal/utils.js';
import type { VoiceEngine } from './VoiceEngine.js';

/** Voices included in the default chibi-tts model. */
export const CHIBI_TTS_VOICES = ['yamato', 'mio'] as const;

const DEFAULT_MODEL = 'chibi-tts';
const DEFAULT_SPEED = 1;
const MIN_SPEED = 0.5;
const MAX_SPEED = 2;

/** The part of chibi-runtime's `Speaker` that this engine uses. */
export interface ChibiTtsSpeaker {
  readonly voices: readonly string[];
  speak(
    text: string,
    options?: { voice?: string; speed?: number },
  ): { audio: Float32Array; sampleRate: number };
}

/** The part of the `chibi-runtime/tts` module that this engine uses. */
export interface ChibiTtsModule {
  load(model?: string, options?: { base?: string }): Promise<ChibiTtsSpeaker>;
}

/**
 * Loads the optional `chibi-runtime` package, normally
 * `() => import('chibi-runtime/tts')`.
 */
export type ChibiTtsLoader = () => Promise<ChibiTtsModule>;

// VoiceEngineAdapter creates an engine per request, so loaded models are shared
// between instances. They are keyed by the module's `load` function because a
// transpiled import() can return a new wrapper object on every call.
const loadedSpeakers = new WeakMap<
  ChibiTtsModule['load'],
  Map<string, Promise<ChibiTtsSpeaker>>
>();

/**
 * Japanese TTS engine that runs chibi-tts in the browser through the optional
 * `chibi-runtime` package. No server or API key is needed.
 */
export class ChibiTtsEngine implements VoiceEngine {
  private loader?: ChibiTtsLoader;
  private model = DEFAULT_MODEL;
  private baseUrl?: string;
  private speed = DEFAULT_SPEED;

  /** Set the function that imports `chibi-runtime/tts`. */
  setLoader(loader?: ChibiTtsLoader): void {
    this.loader = loader;
  }

  /**
   * Set the model: a chibi-runtime catalog name such as `chibi-tts:int8`, or a
   * Hugging Face repository such as `you/your-chibi-tts`.
   */
  setModel(model?: string): void {
    this.model = model?.trim() || DEFAULT_MODEL;
  }

  /** Set the folder URL that serves self-hosted catalog model files. */
  setBaseUrl(baseUrl?: string): void {
    this.baseUrl = baseUrl?.trim() || undefined;
  }

  /** Set the speaking speed, clamped to 0.5-2.0. The default is 1.0. */
  setSpeed(speed?: number): void {
    this.speed =
      speed === undefined
        ? DEFAULT_SPEED
        : clampNumberWithFallback(speed, MIN_SPEED, MAX_SPEED, DEFAULT_SPEED);
  }

  async fetchAudio(input: Talk, speaker: string): Promise<ArrayBuffer> {
    const text = input.message.trim();

    // chibi-runtime throws for text with nothing to read, such as an
    // emoji-only reply. An empty buffer completes the request silently.
    if (!/[\p{L}\p{N}]/u.test(text)) {
      return new ArrayBuffer(0);
    }

    const chibi = await this.loadSpeaker();
    const { audio, sampleRate } = chibi.speak(text, {
      voice: speaker || chibi.voices[0],
      speed: this.speed,
    });

    return float32ToPcm16Wav(audio, sampleRate);
  }

  getTestMessage(textVoiceText?: string): string {
    return textVoiceText || 'こんにちは、テスト音声です。';
  }

  private async loadSpeaker(): Promise<ChibiTtsSpeaker> {
    if (!this.loader) {
      throw createConfigurationError(
        "chibi-tts requires the chibiTtsLoader option. Install chibi-runtime and pass () => import('chibi-runtime/tts').",
      );
    }

    const { model, baseUrl } = this;
    const module = await this.loader();
    const { load } = module;

    let speakers = loadedSpeakers.get(load);
    if (!speakers) {
      speakers = new Map();
      loadedSpeakers.set(load, speakers);
    }

    const key = JSON.stringify([model, baseUrl]);
    const existing = speakers.get(key);
    if (existing) {
      return existing;
    }

    const loading = module.load(model, baseUrl ? { base: baseUrl } : {});
    speakers.set(key, loading);

    try {
      return await loading;
    } catch (error) {
      // Let the next request retry, for example after a network failure.
      speakers.delete(key);
      throw error;
    }
  }
}
