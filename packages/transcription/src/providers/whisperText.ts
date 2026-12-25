import { TranscriptionSessionError } from '../errors';
import type {
  LocalWhisperModelSize,
  LocalWhisperTranscriptionOptions,
} from '../types';

export const DEFAULT_WHISPER_MODEL: LocalWhisperModelSize = 'tiny';
const LOCAL_WHISPER_MODEL_SIZES: readonly LocalWhisperModelSize[] = [
  'tiny',
  'base',
  'small',
];

export function validateWhisper(options: LocalWhisperTranscriptionOptions) {
  if (
    options.model !== undefined &&
    !LOCAL_WHISPER_MODEL_SIZES.includes(options.model)
  ) {
    throw new TranscriptionSessionError(
      'invalid-configuration',
      'local-whisper',
      'Local Whisper model must be tiny, base, or small.'
    );
  }

  if (
    options.language !== undefined &&
    (typeof options.language !== 'string' || !options.language.trim())
  ) {
    throw new TranscriptionSessionError(
      'invalid-configuration',
      'local-whisper',
      'The local Whisper language code cannot be empty.'
    );
  }
}

const WHISPER_HALLUCINATIONS = [
  'ご視聴ありがとうございました',
  'ご視聴ありがとうございます',
  'おやすみなさい',
  'チャンネル登録お願いします',
  'Thank you.',
  'Thanks for watching.',
  'Thank you for watching.',
];

const TRAILING_PUNCTUATION = /[。．.！!？?]+$/u;

function normalizedHallucinationText(text: string): string {
  return text
    .trim()
    .normalize('NFKC')
    .toLowerCase()
    .replace(TRAILING_PUNCTUATION, '')
    .trim();
}

const NORMALIZED_WHISPER_HALLUCINATIONS = new Set(
  WHISPER_HALLUCINATIONS.map(normalizedHallucinationText)
);

export function isLikelyWhisperHallucination(text: string): boolean {
  return NORMALIZED_WHISPER_HALLUCINATIONS.has(
    normalizedHallucinationText(text)
  );
}

export function normalizeWhisperLanguage(
  language: string | undefined
): string | undefined {
  return language?.trim().replace(/_/g, '-').toLowerCase().split('-')[0];
}
