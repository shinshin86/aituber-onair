import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AITuberOnAirCore,
  SpeechChunkingOptions,
} from '../../src/core/AITuberOnAirCore';

const speak = vi.hoisted(() => vi.fn());

vi.mock('@aituber-onair/voice', () => ({
  VoiceEngineAdapter: vi.fn().mockImplementation(() => ({
    speak,
    speakText: vi.fn(),
    stop: vi.fn(),
    updateOptions: vi.fn(),
  })),
}));

const getSpokenTexts = (
  text: string,
  speechChunking: SpeechChunkingOptions,
): string[] => {
  const core = new AITuberOnAirCore({
    apiKey: 'test-api-key',
    chatOptions: { systemPrompt: 'system' },
    voiceOptions: { engineType: 'openai', speaker: 'alloy', apiKey: 'test' },
    speechChunking: { enabled: true, ...speechChunking },
  });
  const chatProcessor = (core as any).chatProcessor;

  chatProcessor.emit('assistantResponse', {
    message: { role: 'assistant', content: text },
    screenplay: { text },
  });

  return speak.mock.calls.map(([screenplay]) => screenplay.text);
};

describe('AITuberOnAirCore speech chunking', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps the space between merged sentences', () => {
    const spoken = getSpokenTexts('Hi there. How are you? I am fine today.', {
      locale: 'en',
      minWords: 40,
    });

    expect(spoken).toEqual(['Hi there. How are you? I am fine today.']);
  });

  it('keeps line breaks between merged lines', () => {
    const spoken = getSpokenTexts('はい\nいいえ\n\nわかりません', {
      locale: 'ja',
      minWords: 40,
    });

    expect(spoken).toEqual(['はい\nいいえ\n\nわかりません']);
  });

  it('counts characters across line breaks in Japanese text', () => {
    const spoken = getSpokenTexts('今日は晴れ\n明日は雨\n明後日は曇りです', {
      locale: 'ja',
      minWords: 8,
    });

    expect(spoken).toEqual(['今日は晴れ\n明日は雨', '明後日は曇りです']);
  });

  it('trims every segment when merging is off', () => {
    const spoken = getSpokenTexts('Hi there. How are you?\nFine.', {
      locale: 'en',
    });

    expect(spoken).toEqual(['Hi there.', 'How are you?', 'Fine.']);
  });
});
