import { describe, expect, it } from 'vitest';
import {
  AIVIS_CLOUD_API_URL,
  ANIWAFFLE_TTS_API_URL,
  ANIWAFFLE_VOICES_API_URL,
  CARTESIA_TTS_API_URL,
  CARTESIA_VOICES_API_URL,
  ELEVENLABS_TTS_API_URL,
  FISH_AUDIO_MODELS_API_URL,
  FISH_AUDIO_TTS_API_URL,
  GEMINI_TTS_API_URL,
  GRADIUM_TTS_API_URL,
  GRADIUM_VOICES_API_URL,
  INWORLD_TTS_API_URL,
  OPENAI_COMPATIBLE_TTS_API_URL,
  UNREAL_SPEECH_TTS_API_URL,
  XAI_TTS_API_URL,
  AivisCloudEngine,
  AniwaffleEngine,
  CHIBI_TTS_VOICES,
  ChibiTtsEngine,
  type ChibiTtsLoader,
  type ChibiTtsModule,
  type ChibiTtsSpeaker,
  type ChibiTtsVoiceServiceOptions,
  MameTtsEngine,
  MAME_TTS_VOICES,
  type MameTtsLoader,
  type MameTtsModule,
  type MameTtsSpeaker,
  type MameTtsVoiceServiceOptions,
  KomeTtsEngine,
  KOME_TTS_VOICES,
  type KomeTtsLoader,
  type KomeTtsModule,
  type KomeTtsSpeaker,
  type KomeTtsVoiceServiceOptions,
  AwaTtsEngine,
  AWA_TTS_VOICES,
  type AwaTtsVoiceServiceOptions,
  TsubuTtsEngine,
  TSUBU_TTS_VOICES,
  type TsubuTtsVoiceServiceOptions,
  VoiceEngineAdapter,
  type AniwaffleModel,
  type AniwaffleVoiceServiceOptions,
  CartesiaEngine,
  ElevenLabsEngine,
  FishAudioEngine,
  GeminiTtsEngine,
  GradiumEngine,
  InworldEngine,
  OpenAiCompatibleEngine,
  PiperPlusEngine,
  WebSpeechEngine,
  UnrealSpeechEngine,
  getAllVoiceEngineCapabilities,
  getVoiceEngineCapabilities,
  getVoiceEngineVoiceList,
  OpenAICompatibleSpeechEndpointError,
  resolveOpenAICompatibleSpeechEndpoint,
  listOpenAICompatibleSpeechModels,
  listOpenAICompatibleSpeechVoices,
  getOpenAICompatibleSpeechServerInfo,
  testOpenAICompatibleSpeech,
  type OpenAICompatibleSpeechTestResult,
  getWebSpeechVoiceList,
  waitForWebSpeechVoices,
  type ElevenLabsApplyTextNormalization,
  type ElevenLabsVoiceSettingsOptions,
  type CartesiaLanguage,
  type CartesiaOutputContainer,
  type FishAudioFormat,
  type FishAudioLatency,
  type FishAudioModel,
  type GradiumOutputFormat,
  type GradiumVoiceServiceOptions,
  type InworldAudioEncoding,
  type InworldDeliveryMode,
  type InworldVoiceServiceOptions,
  type UnrealSpeechCodec,
  type VoiceEngineCapabilities,
  type VoiceEngineVoice,
  type VoiceEngineVoiceListOptions,
  type VoiceServiceOptions,
  type VoicepeakEmotionInput,
  type VoicepeakEmotionWeights,
  type WebSpeechEngineDependencies,
  type WebSpeechVoiceServiceOptions,
  XaiEngine,
} from '../src/index';

describe('Core index voice re-exports', () => {
  it('re-exports the Aniwaffle engine, endpoints, and option types', () => {
    const model: AniwaffleModel = 'waffle:0.1-preview';
    const options: AniwaffleVoiceServiceOptions = {
      engineType: 'aniwaffle',
      speaker: 'builtin_voice_051',
      aniwaffleModel: model,
      aniwaffleApiUrl: ANIWAFFLE_TTS_API_URL,
    };
    expect(new AniwaffleEngine().fetchAudio).toBeTypeOf('function');
    expect(options.aniwaffleApiUrl).toBe('https://aniwaffle.com/v1/tts');
    expect(ANIWAFFLE_VOICES_API_URL).toBe('https://aniwaffle.com/v1/voices');
  });

  it('re-exports the chibi-tts engine, voices, and option types', () => {
    const speaker: ChibiTtsSpeaker = {
      voices: CHIBI_TTS_VOICES,
      speak: () => ({ audio: new Float32Array(), sampleRate: 24000 }),
    };
    const module: ChibiTtsModule = { load: async () => speaker };
    const loader: ChibiTtsLoader = async () => module;
    const options: ChibiTtsVoiceServiceOptions = {
      engineType: 'chibiTts',
      speaker: CHIBI_TTS_VOICES[0],
      chibiTtsLoader: loader,
    };
    expect(new ChibiTtsEngine().fetchAudio).toBeTypeOf('function');
    expect(options.speaker).toBe('yamato');
    expect(CHIBI_TTS_VOICES).toEqual(['yamato', 'mio']);
  });

  it('re-exports the mame, kome, awa and tsubu engines and option types', async () => {
    const pcm = new Float32Array([0.5]);
    const mameSpeaker: MameTtsSpeaker = {
      speak: () => ({ audio: pcm, sampleRate: 24000 }),
    };
    const mameModule: MameTtsModule = { load: async () => mameSpeaker };
    const mameTtsLoader: MameTtsLoader = async () => mameModule;
    const komeSpeaker: KomeTtsSpeaker = {
      sentences: (text) => [text],
      reading: (text) => text,
      say: () => ({ pcm }),
    };
    const komeModule: KomeTtsModule = { load: async () => komeSpeaker };
    const komeTtsLoader: KomeTtsLoader = async () => komeModule;
    const played: number[] = [];
    const onPlay = async (audio: ArrayBuffer) => {
      played.push(audio.byteLength);
    };
    const mame: MameTtsVoiceServiceOptions = {
      engineType: 'mameTts',
      speaker: MAME_TTS_VOICES[0],
      mameTtsLoader,
      onPlay,
    };
    const kome: KomeTtsVoiceServiceOptions = {
      engineType: 'komeTts',
      speaker: KOME_TTS_VOICES[0],
      komeTtsLoader,
      onPlay,
    };
    const awa: AwaTtsVoiceServiceOptions = {
      engineType: 'awaTts',
      speaker: AWA_TTS_VOICES[0],
    };
    const tsubu: TsubuTtsVoiceServiceOptions = {
      engineType: 'tsubuTts',
      speaker: TSUBU_TTS_VOICES[0],
    };

    for (const options of [mame, kome])
      await new VoiceEngineAdapter(options).speak({ text: 'テスト' });

    expect(played).toEqual([46, 46]);
    expect([awa.speaker, tsubu.speaker]).toEqual(['2kb', 'sasayaki']);
    for (const Engine of [
      MameTtsEngine,
      KomeTtsEngine,
      AwaTtsEngine,
      TsubuTtsEngine,
    ])
      expect(new Engine().fetchAudio).toBeTypeOf('function');
  });

  it('re-exports voice engine classes', () => {
    expect(typeof AivisCloudEngine).toBe('function');
    expect(typeof CartesiaEngine).toBe('function');
    expect(typeof ElevenLabsEngine).toBe('function');
    expect(typeof FishAudioEngine).toBe('function');
    expect(typeof GeminiTtsEngine).toBe('function');
    expect(typeof GradiumEngine).toBe('function');
    expect(typeof InworldEngine).toBe('function');
    expect(typeof OpenAiCompatibleEngine).toBe('function');
    expect(typeof PiperPlusEngine).toBe('function');
    expect(typeof WebSpeechEngine).toBe('function');
    expect(typeof UnrealSpeechEngine).toBe('function');
    expect(typeof XaiEngine).toBe('function');
  });

  it('re-exports Web Speech helpers and option types', () => {
    const dependencies: WebSpeechEngineDependencies = {
      voiceLoadTimeoutMs: 100,
    };
    const options: WebSpeechVoiceServiceOptions = {
      engineType: 'webSpeech',
      speaker: '',
      webSpeechRate: 1,
      webSpeechPitch: 1,
      webSpeechVolume: 1,
      webSpeechLanguage: 'ja-JP',
    };

    expect(typeof getWebSpeechVoiceList).toBe('function');
    expect(typeof waitForWebSpeechVoices).toBe('function');
    expect(dependencies.voiceLoadTimeoutMs).toBe(100);
    expect(options.engineType).toBe('webSpeech');
  });

  it('re-exports voice endpoint constants', () => {
    expect(AIVIS_CLOUD_API_URL).toBe(
      'https://api.aivis-project.com/v1/tts/synthesize',
    );
    expect(GEMINI_TTS_API_URL).toBe(
      'https://generativelanguage.googleapis.com/v1beta',
    );
    expect(OPENAI_COMPATIBLE_TTS_API_URL).toBe(
      'http://localhost:8880/v1/audio/speech',
    );
    expect(UNREAL_SPEECH_TTS_API_URL).toBe(
      'https://api.v8.unrealspeech.com/stream',
    );
    expect(ELEVENLABS_TTS_API_URL).toBe(
      'https://api.elevenlabs.io/v1/text-to-speech',
    );
    expect(FISH_AUDIO_TTS_API_URL).toBe('https://api.fish.audio/v1/tts');
    expect(FISH_AUDIO_MODELS_API_URL).toBe('https://api.fish.audio/model');
    expect(CARTESIA_TTS_API_URL).toBe('https://api.cartesia.ai/tts/bytes');
    expect(CARTESIA_VOICES_API_URL).toBe('https://api.cartesia.ai/voices');
    expect(INWORLD_TTS_API_URL).toBe('https://api.inworld.ai/tts/v1/voice');
    expect(GRADIUM_TTS_API_URL).toBe(
      'https://api.gradium.ai/api/post/speech/tts',
    );
    expect(GRADIUM_VOICES_API_URL).toBe('https://api.gradium.ai/api/voices/');
    expect(XAI_TTS_API_URL).toBe('https://api.x.ai/v1/tts');
  });

  it('re-exports Unreal Speech and ElevenLabs option types', () => {
    const codec: UnrealSpeechCodec = 'libmp3lame';
    const textNormalization: ElevenLabsApplyTextNormalization = 'auto';
    const voiceSettings: ElevenLabsVoiceSettingsOptions = {
      stability: 0.4,
      similarity_boost: 0.8,
    };

    expect(codec).toBe('libmp3lame');
    expect(textNormalization).toBe('auto');
    expect(voiceSettings).toEqual({
      stability: 0.4,
      similarity_boost: 0.8,
    });
  });

  it('re-exports VoicePeak weighted emotion types', () => {
    const weighted: VoicepeakEmotionWeights = { happy: 40, fun: 60 };
    const input: VoicepeakEmotionInput = weighted;

    expect(input).toEqual({ happy: 40, fun: 60 });
  });

  it('re-exports Inworld option types', () => {
    const encoding: InworldAudioEncoding = 'MP3';
    const deliveryMode: InworldDeliveryMode = 'BALANCED';
    const options: InworldVoiceServiceOptions = {
      engineType: 'inworld',
      speaker: 'Ashley',
      apiKey: 'inworld-basic-key',
      inworldModel: 'inworld-tts-2',
      inworldAudioEncoding: encoding,
      inworldDeliveryMode: deliveryMode,
    };

    expect(options.inworldAudioEncoding).toBe('MP3');
    expect(options.inworldDeliveryMode).toBe('BALANCED');
  });

  it('re-exports Gradium option types', () => {
    const outputFormat: GradiumOutputFormat = 'wav';
    const options: GradiumVoiceServiceOptions = {
      engineType: 'gradium',
      speaker: 'YTpq7expH9539ERJ',
      apiKey: 'gradium-key',
      gradiumOutputFormat: outputFormat,
      gradiumTemperature: 0.7,
      gradiumVoiceSimilarity: 2,
    };

    expect(options.gradiumOutputFormat).toBe('wav');
    expect(options.gradiumVoiceSimilarity).toBe(2);
  });

  it('re-exports Fish Audio and Cartesia option types', () => {
    const fishModel: FishAudioModel = 's2-pro';
    const fishFormat: FishAudioFormat = 'mp3';
    const fishLatency: FishAudioLatency = 'normal';
    const fishOptions: Extract<
      VoiceServiceOptions,
      { engineType: 'fishAudio' }
    > = {
      engineType: 'fishAudio',
      speaker: 'reference-id',
      apiKey: 'fish-key',
      fishAudioModel: fishModel,
      fishAudioFormat: fishFormat,
      fishAudioLatency: fishLatency,
    };
    const cartesiaLanguage: CartesiaLanguage = 'ja';
    const cartesiaContainer: CartesiaOutputContainer = 'wav';
    const cartesiaOptions: Extract<
      VoiceServiceOptions,
      { engineType: 'cartesia' }
    > = {
      engineType: 'cartesia',
      speaker: 'voice-id',
      apiKey: 'cartesia-key',
      cartesiaLanguage,
      cartesiaOutputContainer: cartesiaContainer,
    };

    expect(fishOptions.fishAudioModel).toBe('s2-pro');
    expect(cartesiaOptions.cartesiaLanguage).toBe('ja');
  });

  it('re-exports OpenAI-compatible speech endpoint helpers', () => {
    // Arrange / Act
    const resolved = resolveOpenAICompatibleSpeechEndpoint(
      'http://localhost:8880/v1',
    );
    const failed: OpenAICompatibleSpeechTestResult = {
      ok: false,
      error: new OpenAICompatibleSpeechEndpointError('network', 'offline'),
    };

    // Assert
    expect(resolved.speechUrl).toBe('http://localhost:8880/v1/audio/speech');
    expect(typeof listOpenAICompatibleSpeechModels).toBe('function');
    expect(typeof listOpenAICompatibleSpeechVoices).toBe('function');
    expect(typeof getOpenAICompatibleSpeechServerInfo).toBe('function');
    expect(typeof testOpenAICompatibleSpeech).toBe('function');
    expect(failed.ok).toBe(false);
  });

  it('re-exports voice engine capability helpers', () => {
    expect(typeof getVoiceEngineVoiceList).toBe('function');

    const capabilities = getVoiceEngineCapabilities('gradium');
    const sampleCapabilities: VoiceEngineCapabilities = capabilities;
    const voiceListOptions: VoiceEngineVoiceListOptions = {
      apiKey: 'test-key',
    };
    const voice: VoiceEngineVoice = {
      id: 'YTpq7expH9539ERJ',
      label: 'Sample Voice',
    };

    expect(sampleCapabilities).toEqual(
      expect.objectContaining({
        engineType: 'gradium',
        requiresApiKey: true,
        supportsVoiceList: true,
      }),
    );
    expect(voiceListOptions.apiKey).toBe('test-key');
    expect(voice.id).toBe('YTpq7expH9539ERJ');
    expect(getAllVoiceEngineCapabilities().length).toBeGreaterThan(0);
  });
});
