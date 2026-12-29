import { AWA_TTS_BASE_URL } from '../constants/voiceEngine.js';
import type { Talk } from '../types/voice.js';
import {
  type Runtime,
  loadReader,
  loadRuntime,
  writeText,
} from './internal/awaReader.js';
import type { VoiceEngine } from './VoiceEngine.js';
import {
  cachedLoad,
  hasReadableText,
  splitText,
  joinSpeech,
} from './internal/inBrowserSpeech.js';

/** Voice models supported by awa-tts, with the default model first. */
export const AWA_TTS_VOICES = ['2kb', '754b', '500b'] as const;
const voiceFiles = {
  '2kb': 'awa-voice-2kb.k2fn',
  '754b': 'awa-voice-754b.a5v2',
  '500b': 'awa-voice-500b.a5hf',
};

interface Synth extends Runtime {
  tts_load(ptr: number, length: number): number;
  tts_synth(ptr: number): number;
  tts_pcm_ptr(): number;
}

// WASM memory grows with the length of one call and never shrinks.
const MAX_CHARS_PER_CALL = 200;

const voices = new Map<string, Promise<Synth>>();
function synthesize(synth: Synth, reading: string): Float32Array {
  const count = synth.tts_synth(writeText(synth, reading));
  if (count <= 0) return new Float32Array(0);
  const pcm = new Float32Array(
    synth.memory.buffer,
    synth.tts_pcm_ptr(),
    count,
  ).slice();
  // The module does not report a failed allocation. It overwrites its own data
  // and returns only zeros.
  if (pcm.every((sample) => sample === 0))
    throw new Error('awa-tts: synthesis failed, possibly out of memory');
  return pcm;
}

/** Synthesizes Japanese in the browser using the awa-tts WebAssembly modules. */
export class AwaTtsEngine implements VoiceEngine {
  private baseUrl = AWA_TTS_BASE_URL;

  /** Set the folder serving the WASM files and models, or omit it to use jsDelivr. */
  setBaseUrl(url?: string): void {
    this.baseUrl = (url?.trim() || AWA_TTS_BASE_URL).replace(/\/+$/, '') + '/';
  }

  async fetchAudio(input: Talk, speaker: string): Promise<ArrayBuffer> {
    const text = input.message.trim();
    if (!hasReadableText(text)) return new ArrayBuffer(0);
    const base = this.baseUrl;
    const voice =
      AWA_TTS_VOICES.find((v) => v === speaker) ?? AWA_TTS_VOICES[0];
    const model = base + 'models/' + voiceFiles[voice];
    // Each voice owns its WASM memory. Never replace a loaded model in place.
    const [, synth] = await Promise.all([
      loadReader(base),
      cachedLoad(voices, model, () =>
        loadRuntime<Synth>(base + 'awa_tts.wasm', model, (s, p, n) =>
          s.tts_load(p, n),
        ),
      ),
    ]);
    // Another request may have discarded the shared reader while the voice
    // was loading. This reuses the cached one or loads it again.
    const reader = await loadReader(base);

    // Synchronous, so concurrent requests cannot interleave in WASM memory.
    const parts: Float32Array[] = [];
    try {
      for (const part of splitText(text, MAX_CHARS_PER_CALL))
        parts.push(synthesize(synth, reader.read(part)));
    } catch (error) {
      // The memory may be corrupted, so let the next request start clean.
      reader.invalidate();
      voices.delete(model);
      throw error;
    }
    return joinSpeech(parts);
  }

  getTestMessage(text?: string): string {
    return text || 'こんにちは、てすとおんせいです。';
  }
}
