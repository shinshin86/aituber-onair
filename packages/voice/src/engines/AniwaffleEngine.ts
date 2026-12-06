import { ANIWAFFLE_TTS_API_URL } from '../constants/voiceEngine.js';
import { Talk, TalkStyle } from '../types/voice.js';
import { createPcm16Wav } from '../utils/wavHeader.js';
import { fetchWithTimeout, throwApiError } from './internal/utils.js';
import { VoiceEngine } from './VoiceEngine.js';

/**
 * Waffle Mono is the API default. Waffle Mono Flash starts speaking sooner.
 * Waffle Stereo returns two channels and supports position tags such as
 * `<left:near>`.
 */
export type AniwaffleModel =
  | 'waffle:0.1-preview'
  | 'waffle:0.1-flash-preview'
  | 'waffle:0.1-stereo-preview';

const SAMPLE_RATE = 48000;

const EMOTION_TAGS: ReadonlySet<TalkStyle> = new Set([
  'happy',
  'sad',
  'angry',
  'surprised',
]);

// Waffle span tags, e.g. <whispering> or <left:near>.
const SPAN_TAG = /<\/?[a-z]+(?::[a-z]+)?>/i;

/**
 * Wraps the line in a Waffle emotion tag. Text that already carries span tags
 * is left alone, since an extra wrapper could break their nesting order.
 */
function applyEmotion(text: string, style: TalkStyle): string {
  if (!EMOTION_TAGS.has(style) || SPAN_TAG.test(text)) {
    return text;
  }
  return `<${style}>${text}</${style}>`;
}

/** Aniwaffle (Waffle TTS) one-shot text-to-speech engine. */
export class AniwaffleEngine implements VoiceEngine {
  private apiEndpoint = ANIWAFFLE_TTS_API_URL;
  private model?: AniwaffleModel;

  setApiEndpoint(apiUrl: string): void {
    this.apiEndpoint = apiUrl.trim() || ANIWAFFLE_TTS_API_URL;
  }

  setModel(model?: AniwaffleModel): void {
    this.model = model;
  }

  async fetchAudio(
    input: Talk,
    speaker: string,
    apiKey?: string,
  ): Promise<ArrayBuffer> {
    if (!apiKey?.trim()) {
      throw new Error('Aniwaffle API key is required');
    }
    if (!speaker.trim()) {
      throw new Error('Aniwaffle voice ID is required');
    }

    const text = input.message.trim();
    if (!text) {
      throw new Error('Input text is empty');
    }

    const body: Record<string, unknown> = {
      text: applyEmotion(text, input.style),
      voice_id: speaker.trim(),
      output_format: `pcm_${SAMPLE_RATE}`,
    };
    if (this.model) {
      body.model = this.model;
    }

    const response = await fetchWithTimeout(this.apiEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return throwApiError('Aniwaffle', response);
    }

    // Raw 16-bit PCM; the model decides the channel count.
    const channels = response.headers.get('X-Audio-Channels') === '2' ? 2 : 1;
    const pcm = new Uint8Array(await response.arrayBuffer());
    return createPcm16Wav(pcm, SAMPLE_RATE, channels);
  }

  getTestMessage(textVoiceText?: string): string {
    return textVoiceText || 'Aniwaffleを使用します';
  }
}
