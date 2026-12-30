import { describe, expect, it } from 'vitest';
import {
  getAllVoiceEngineCapabilities,
  getVoiceEngineCapabilities,
} from '../src/index';

describe('voice engine capabilities', () => {
  it('describes API key and endpoint requirements for cloud engines', () => {
    const openai = getVoiceEngineCapabilities('openai');

    expect(openai.requiresApiKey).toBe(true);
    expect(openai.supportsCustomEndpoint).toBe(false);
    expect(openai.runtimes).toContain('browser');
  });

  it('describes local endpoint engines', () => {
    const voicevox = getVoiceEngineCapabilities('voicevox');

    expect(voicevox.requiresApiKey).toBe(false);
    expect(voicevox.supportsCustomEndpoint).toBe(true);
    expect(voicevox.supportsEmotion).toBe(true);
    expect(voicevox.supportsVoiceList).toBe(true);
  });

  it('describes silent mode as agent-safe and keyless', () => {
    const none = getVoiceEngineCapabilities('none');

    expect(none.requiresApiKey).toBe(false);
    expect(none.supportsEmotion).toBe(true);
    expect(none.runtimes).toEqual(['browser', 'node', 'server']);
  });

  it('marks engines with package voice-list support', () => {
    expect(getVoiceEngineCapabilities('aivisSpeech').supportsVoiceList).toBe(
      true,
    );
    expect(getVoiceEngineCapabilities('xai').supportsVoiceList).toBe(true);
    expect(getVoiceEngineCapabilities('elevenLabs').supportsVoiceList).toBe(
      true,
    );
    expect(getVoiceEngineCapabilities('inworld').supportsVoiceList).toBe(true);
    expect(getVoiceEngineCapabilities('gradium').supportsVoiceList).toBe(true);
    expect(getVoiceEngineCapabilities('fishAudio').supportsVoiceList).toBe(
      true,
    );
    expect(getVoiceEngineCapabilities('cartesia').supportsVoiceList).toBe(true);
    expect(getVoiceEngineCapabilities('minimax').supportsVoiceList).toBe(false);
    expect(getVoiceEngineCapabilities('aivisCloud').supportsVoiceList).toBe(
      true,
    );
    expect(getVoiceEngineCapabilities('webSpeech').supportsVoiceList).toBe(
      true,
    );
  });

  it('describes Aniwaffle as a cloud engine with emotion and voices', () => {
    expect(getVoiceEngineCapabilities('aniwaffle')).toEqual({
      engineType: 'aniwaffle',
      requiresApiKey: true,
      supportsEmotion: true,
      supportsVoiceList: true,
      supportsCustomEndpoint: true,
      runtimes: ['browser', 'node', 'server'],
    });
  });

  it('marks MiniMax as emotion-capable', () => {
    expect(getVoiceEngineCapabilities('minimax').supportsEmotion).toBe(true);
  });

  it('describes Web Speech as browser-only and keyless', () => {
    const webSpeech = getVoiceEngineCapabilities('webSpeech');

    expect(webSpeech.requiresApiKey).toBe(false);
    expect(webSpeech.supportsCustomEndpoint).toBe(false);
    expect(webSpeech.runtimes).toEqual(['browser']);
  });

  it.each(['chibiTts', 'komeTts', 'mameTts', 'awaTts', 'tsubuTts'] as const)(
    'describes %s as an in-browser engine without an API key',
    (engineType) => {
      expect(getVoiceEngineCapabilities(engineType)).toEqual({
        engineType,
        requiresApiKey: false,
        supportsEmotion: false,
        supportsVoiceList: false,
        supportsCustomEndpoint: false,
        runtimes: ['browser', 'node', 'server'],
      });
    },
  );

  it('lists all voice engine capabilities', () => {
    const capabilities = getAllVoiceEngineCapabilities();

    expect(capabilities.map((item) => item.engineType)).toContain('minimax');
    expect(capabilities.map((item) => item.engineType)).toContain(
      'openaiCompatible',
    );
    expect(capabilities.map((item) => item.engineType)).toContain('webSpeech');
  });
});
