import { describe, expect, it, vi } from 'vitest';
import * as voicePackage from '../src';
import type {
  OpenRouterTtsModel,
  OpenRouterVoiceServiceOptions,
  OpenRouterVoiceServiceOptionsUpdate,
  GradiumOutputFormat,
  GradiumVoiceServiceOptions,
  FishAudioVoiceServiceOptions,
  CartesiaVoiceServiceOptions,
  InworldVoiceServiceOptions,
  PiperPlusAssets,
  PiperPlusVoiceServiceOptions,
  KomeTtsVoiceServiceOptions,
  MameTtsVoiceServiceOptions,
  TsubuTtsVoiceServiceOptions,
  AwaTtsVoiceServiceOptions,
  ChibiTtsVoiceServiceOptions,
  WebSpeechVoiceServiceOptions,
} from '../src';
import { EmotionParser, VoiceEngineAdapter, textToScreenplay } from '../src';

describe('Voice Package Exports', () => {
  it('exports flat, model-required OpenRouter option types', () => {
    const model: OpenRouterTtsModel = 'microsoft/mai-voice-2.1';
    const options: OpenRouterVoiceServiceOptions = {
      engineType: 'openRouter',
      openRouterModel: model,
      speaker: 'en-US-Harper:MAI-Voice-2.1',
      apiKey: 'test-key',
    };
    const update: OpenRouterVoiceServiceOptionsUpdate = {
      openRouterApiUrl: '/speech',
    };
    expect(options.openRouterModel).toBe(model);
    expect(update.openRouterApiUrl).toBe('/speech');
  });

  it('should export VoiceEngineAdapter', () => {
    expect(VoiceEngineAdapter).toBeDefined();
    expect(typeof VoiceEngineAdapter).toBe('function');
  });

  it('should export textToScreenplay utility', () => {
    expect(textToScreenplay).toBeDefined();
    expect(typeof textToScreenplay).toBe('function');
  });

  it('should export EmotionParser utility', () => {
    expect(EmotionParser).toBeDefined();
    expect(typeof EmotionParser).toBe('function');
  });

  it('should preserve the main engine exports', () => {
    expect(voicePackage.VoiceEngineFactory).toBeDefined();
    expect(voicePackage.VoiceVoxEngine).toBeDefined();
    expect(voicePackage.VoicePeakEngine).toBeDefined();
    expect(voicePackage.AivisSpeechEngine).toBeDefined();
    expect(voicePackage.AivisCloudEngine).toBeDefined();
    expect(voicePackage.OpenAiEngine).toBeDefined();
    expect(voicePackage.OpenRouterEngine).toBeDefined();
    expect(voicePackage.OPENROUTER_TTS_API_URL).toBe(
      'https://openrouter.ai/api/v1/audio/speech',
    );
    expect(voicePackage.OPENROUTER_MODELS_API_URL).toBe(
      'https://openrouter.ai/api/v1/models',
    );
    expect(voicePackage.XaiEngine).toBeDefined();
    expect(voicePackage.UnrealSpeechEngine).toBeDefined();
    expect(voicePackage.ElevenLabsEngine).toBeDefined();
    expect(voicePackage.FishAudioEngine).toBeDefined();
    expect(voicePackage.CartesiaEngine).toBeDefined();
    expect(voicePackage.InworldEngine).toBeDefined();
    expect(voicePackage.GradiumEngine).toBeDefined();
    expect(voicePackage.AniwaffleEngine).toBeDefined();
    expect(voicePackage.ANIWAFFLE_TTS_API_URL).toBe(
      'https://aniwaffle.com/v1/tts',
    );
    expect(voicePackage.GeminiTtsEngine).toBeDefined();
    expect(voicePackage.OpenAiCompatibleEngine).toBeDefined();
    expect(voicePackage.MinimaxEngine).toBeDefined();
    expect(voicePackage.PiperPlusEngine).toBeDefined();
    expect(voicePackage.MameTtsEngine).toBeDefined();
    const whisper: TsubuTtsVoiceServiceOptions = {
      engineType: 'tsubuTts',
      speaker: 'sasayaki',
      tsubuTtsPitch: 2,
    };
    expect(voicePackage.TsubuTtsEngine).toBeDefined();
    expect(voicePackage.TSUBU_TTS_VOICES).toEqual([whisper.speaker]);
    expect(voicePackage.AwaTtsEngine).toBeDefined();
    expect(voicePackage.MAME_TTS_VOICES).toEqual([
      'yamato',
      'mio',
      'heart',
      'michael',
    ]);
    expect(voicePackage.AWA_TTS_VOICES).toEqual(['2kb', '754b', '500b']);
    expect(voicePackage.ChibiTtsEngine).toBeDefined();
    expect(voicePackage.CHIBI_TTS_VOICES).toEqual(['yamato', 'mio']);
    expect(voicePackage.WebSpeechEngine).toBeDefined();
  });

  it('should keep NoneEngine out of the public engine exports', () => {
    expect('NoneEngine' in voicePackage).toBe(false);
  });

  it('should expose PiperPlus public types through the package root', () => {
    const assets: PiperPlusAssets = {
      basePath: '/piper/',
      modelConfigFile: 'model.json',
      modelFile: 'model.onnx',
      voiceFile: 'voice.htsvoice',
    };
    const options: PiperPlusVoiceServiceOptions = {
      engineType: 'piperPlus',
      speaker: 'tsukuyomi',
      piperPlusSpeed: 1.1,
      piperPlusNoiseScale: 0.7,
    };

    expect(assets.modelFile).toBe('model.onnx');
    expect(options.engineType).toBe('piperPlus');
  });

  it('exports the standalone kome-tts engine and loader options', () => {
    const options: KomeTtsVoiceServiceOptions = {
      engineType: 'komeTts',
      speaker: 'voice-16kb',
      komeTtsLoader: vi.fn(),
      komeTtsSpeed: 1.25,
    };
    expect(voicePackage.KomeTtsEngine).toBeDefined();
    expect(voicePackage.KOME_TTS_VOICES).toEqual([options.speaker]);
  });
  it('exposes mame and awa options without installing their runtimes', () => {
    const mame: MameTtsVoiceServiceOptions = {
      engineType: 'mameTts',
      speaker: 'mio',
      mameTtsLoader: async () => ({
        load: async () => ({
          voices: voicePackage.MAME_TTS_VOICES,
          speak: () => ({ audio: new Float32Array(1), sampleRate: 24000 }),
        }),
      }),
    };
    const awa: AwaTtsVoiceServiceOptions = {
      engineType: 'awaTts',
      speaker: '2kb',
      awaTtsBaseUrl: voicePackage.AWA_TTS_BASE_URL,
    };
    expect(mame.engineType).toBe('mameTts');
    expect(awa.awaTtsBaseUrl).toContain(
      'cdn.jsdelivr.net/gh/sizumita/awa-tts@',
    );
  });

  it('should expose chibi-tts public types through the package root', () => {
    const options: ChibiTtsVoiceServiceOptions = {
      engineType: 'chibiTts',
      speaker: 'mio',
      chibiTtsLoader: async () => ({
        load: async () => ({
          voices: ['mio'],
          speak: () => ({ audio: new Float32Array(), sampleRate: 24000 }),
        }),
      }),
      chibiTtsSpeed: 1.2,
    };

    expect(options.engineType).toBe('chibiTts');
  });

  it('should expose Web Speech public types through the package root', () => {
    const options: WebSpeechVoiceServiceOptions = {
      engineType: 'webSpeech',
      speaker: 'Kyoko',
      webSpeechRate: 1.2,
      webSpeechLanguage: 'ja-JP',
    };

    expect(options.engineType).toBe('webSpeech');
  });

  it('should expose Inworld public types through the package root', () => {
    const options: InworldVoiceServiceOptions = {
      engineType: 'inworld',
      speaker: 'Ashley',
      apiKey: 'inworld-basic-key',
      inworldModel: 'inworld-tts-2',
      inworldAudioEncoding: 'MP3',
      inworldSampleRateHertz: 48000,
    };

    expect(options.engineType).toBe('inworld');
  });

  it('should expose Gradium public types through the package root', () => {
    const outputFormat: GradiumOutputFormat = 'wav';
    const options: GradiumVoiceServiceOptions = {
      engineType: 'gradium',
      speaker: 'YTpq7expH9539ERJ',
      apiKey: 'gradium-api-key',
      gradiumOutputFormat: outputFormat,
      gradiumTemperature: 0.3,
    };

    expect(options.engineType).toBe('gradium');
  });

  it('should expose Fish Audio and Cartesia public types', () => {
    const fishAudio: FishAudioVoiceServiceOptions = {
      engineType: 'fishAudio',
      speaker: 'reference-id',
      fishAudioModel: 's2-pro',
    };
    const cartesia: CartesiaVoiceServiceOptions = {
      engineType: 'cartesia',
      speaker: 'voice-id',
      cartesiaModel: 'sonic-3.5',
    };

    expect(fishAudio.engineType).toBe('fishAudio');
    expect(cartesia.engineType).toBe('cartesia');
  });
});

describe('textToScreenplay', () => {
  it('should convert text to screenplay format', () => {
    const result = textToScreenplay('[happy] Hello there!');
    expect(result).toEqual({
      emotion: 'happy',
      text: 'Hello there!',
    });
  });

  it('should handle text without emotion tags', () => {
    const result = textToScreenplay('Hello there!');
    expect(result).toEqual({
      text: 'Hello there!',
    });
  });
});

describe('EmotionParser', () => {
  it('should extract emotion from text', () => {
    const result = EmotionParser.extractEmotion('[happy] Hello!');
    expect(result).toEqual({
      emotion: 'happy',
      cleanText: 'Hello!',
    });
  });

  it('should return clean text when no emotion', () => {
    const result = EmotionParser.extractEmotion('Hello!');
    expect(result).toEqual({
      cleanText: 'Hello!',
    });
  });

  it('should validate emotions', () => {
    expect(EmotionParser.isValidEmotion('happy')).toBe(true);
    expect(EmotionParser.isValidEmotion('invalid')).toBe(false);
  });
});
