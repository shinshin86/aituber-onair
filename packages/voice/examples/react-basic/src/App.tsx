import {
  VoiceEngineAdapter,
  getVoiceEngineVoiceList,
  resolveOpenAICompatibleSpeechEndpoint,
  type AivisSpeechQueryParameterOverrides,
  type AniwaffleModel,
  type CartesiaLanguage,
  type CartesiaOutputContainer,
  type ElevenLabsApplyTextNormalization,
  type FishAudioFormat,
  type FishAudioLatency,
  type FishAudioModel,
  type GeminiTtsModel,
  type GradiumModel,
  type GradiumOutputFormat,
  type InworldAudioEncoding,
  type InworldDeliveryMode,
  type MinimaxAudioFormat,
  type MinimaxModel,
  type OpenRouterTtsModel,
  type UnrealSpeechCodec,
  type VoiceServiceOptions,
  type VoicepeakEmotionInput,
  type VoicepeakEmotionWeights,
  type VoiceVoxQueryParameterOverrides,
  type VoiceEngineType,
  type XaiBitRate,
  type XaiCodec,
  type XaiSampleRate,
} from '@aituber-onair/voice';
import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import { EngineParameters } from './components/EngineParameters';
import { EngineSelector } from './components/EngineSelector';
import { SpeakControls } from './components/SpeakControls';
import {
  ANIWAFFLE_MODELS,
  ANIWAFFLE_VOICE_OPTIONS,
  ELEVENLABS_MODELS,
  ELEVENLABS_OUTPUT_FORMATS,
  ENGINE_DEFAULTS,
  getOpenAIVoices,
  type OpenAIModel,
  GEMINI_TTS_MODELS,
  GRADIUM_MODELS,
  GRADIUM_OUTPUT_FORMATS,
  INWORLD_AUDIO_ENCODINGS,
  INWORLD_DELIVERY_MODES,
  INWORLD_MODELS,
  XAI_VOICE_OPTIONS,
  type AivisCloudBooleanOption,
  type AivisCloudOutputChannelOption,
  type AivisCloudOutputFormatOption,
  type AivisCloudOutputSamplingRateOption,
  type DefaultBooleanOption,
  type ElevenLabsApplyTextNormalizationOption,
  type EngineType,
  type InworldDeliveryModeOption,
  type InworldVoiceLanguageOption,
  type LocalOutputSamplingRateOption,
  type OutputStereoOption,
  type SpeakerOption,
  type WebSpeechVoiceLanguageOption,
  type VoicePeakEmotionOption,
  type VoicepeakEmotionMode,
  VOICEPEAK_WEIGHT_KEYS,
} from './constants';
import { usePiperPlusStatus } from './hooks/usePiperPlusStatus';
import { loadChibiTts } from './lib/chibiTts';
import { loadKomeTts } from './lib/komeTts';
import { loadMameTts } from './lib/mameTts';

const createInitialVoicepeakEmotionWeights = (): Record<
  (typeof VOICEPEAK_WEIGHT_KEYS)[number],
  string
> => ({
  happy: '',
  fun: '',
  angry: '',
  sad: '',
  surprised: '',
});

function formatSpeakerFetchError(error: unknown): string {
  const message =
    error instanceof Error ? error.message : 'Failed to fetch speakers';

  if (
    message === 'Failed to fetch' ||
    message.includes('NetworkError') ||
    message.includes('Load failed')
  ) {
    return `${message}. This may be a browser CORS or network failure. If the provider does not allow direct browser requests, use a backend proxy for voice list lookups.`;
  }

  return message;
}

const DEFAULT_DEMO_TEXT =
  'こんにちは！AITuber OnAir Voice のReactデモへようこそ。';
const ENGLISH_DEMO_TEXT =
  'Hello! Welcome to the AITuber OnAir Voice React demo.';

function App() {
  const speakerFetchRequestId = useRef(0);
  const [engine, setEngine] = useState<EngineType>('openai');
  const [apiKey, setApiKey] = useState('');
  const [minimaxGroupId, setMinimaxGroupId] = useState('');
  const [speaker, setSpeaker] = useState<string>(
    String(ENGINE_DEFAULTS.openai.speaker),
  );
  const [apiUrl, setApiUrl] = useState('');
  const [openRouterModel, setOpenRouterModel] = useState<
    OpenRouterTtsModel | ''
  >('');
  const [openRouterModelsApiUrl, setOpenRouterModelsApiUrl] = useState<string>(
    ENGINE_DEFAULTS.openRouter.modelsApiUrl,
  );
  const [minimaxModel, setMinimaxModel] = useState<MinimaxModel>(
    ENGINE_DEFAULTS.minimax.defaultModel,
  );
  const [minimaxLanguageBoost, setMinimaxLanguageBoost] = useState('Japanese');
  const [minimaxSpeed, setMinimaxSpeed] = useState('');
  const [minimaxVolume, setMinimaxVolume] = useState('');
  const [minimaxPitch, setMinimaxPitch] = useState('');
  const [minimaxSampleRate, setMinimaxSampleRate] = useState('32000');
  const [minimaxBitrate, setMinimaxBitrate] = useState('128000');
  const [minimaxAudioFormat, setMinimaxAudioFormat] =
    useState<MinimaxAudioFormat>('mp3');
  const [minimaxAudioChannel, setMinimaxAudioChannel] = useState<'1' | '2'>(
    '1',
  );
  const [voicevoxSpeedScale, setVoicevoxSpeedScale] = useState('');
  const [voicevoxPitchScale, setVoicevoxPitchScale] = useState('');
  const [voicevoxIntonationScale, setVoicevoxIntonationScale] = useState('');
  const [voicevoxVolumeScale, setVoicevoxVolumeScale] = useState('');
  const [voicevoxPrePhonemeLength, setVoicevoxPrePhonemeLength] = useState('');
  const [voicevoxPostPhonemeLength, setVoicevoxPostPhonemeLength] =
    useState('');
  const [voicevoxPauseLength, setVoicevoxPauseLength] = useState('');
  const [voicevoxPauseLengthScale, setVoicevoxPauseLengthScale] = useState('');
  const [voicevoxOutputSamplingRate, setVoicevoxOutputSamplingRate] =
    useState<LocalOutputSamplingRateOption>('default');
  const [voicevoxOutputStereo, setVoicevoxOutputStereo] =
    useState<OutputStereoOption>('default');
  const [voicevoxEnableKatakanaEnglish, setVoicevoxEnableKatakanaEnglish] =
    useState<DefaultBooleanOption>('default');
  const [
    voicevoxEnableInterrogativeUpspeak,
    setVoicevoxEnableInterrogativeUpspeak,
  ] = useState<DefaultBooleanOption>('default');
  const [voicevoxCoreVersion, setVoicevoxCoreVersion] = useState('');
  const [voicepeakEmotion, setVoicepeakEmotion] =
    useState<VoicePeakEmotionOption>('neutral');
  const [voicepeakEmotionMode, setVoicepeakEmotionMode] =
    useState<VoicepeakEmotionMode>('single');
  const [voicepeakEmotionWeights, setVoicepeakEmotionWeights] = useState<
    Record<(typeof VOICEPEAK_WEIGHT_KEYS)[number], string>
  >(createInitialVoicepeakEmotionWeights);
  const [voicepeakSpeed, setVoicepeakSpeed] = useState('');
  const [voicepeakPitch, setVoicepeakPitch] = useState('');
  const [openaiModel, setOpenaiModel] = useState<OpenAIModel>('tts-1');
  const [openaiSpeed, setOpenaiSpeed] = useState('');
  const [xaiLanguage, setXaiLanguage] = useState<string>(
    ENGINE_DEFAULTS.xai.defaultLanguage,
  );
  const [xaiCodec, setXaiCodec] = useState<XaiCodec>(
    ENGINE_DEFAULTS.xai.defaultCodec,
  );
  const [xaiSampleRate, setXaiSampleRate] = useState<`${XaiSampleRate}`>(
    String(ENGINE_DEFAULTS.xai.defaultSampleRate) as `${XaiSampleRate}`,
  );
  const [xaiBitRate, setXaiBitRate] = useState<`${XaiBitRate}`>(
    String(ENGINE_DEFAULTS.xai.defaultBitRate) as `${XaiBitRate}`,
  );
  const [unrealSpeechBitrate, setUnrealSpeechBitrate] = useState<string>(
    ENGINE_DEFAULTS.unrealSpeech.defaultBitrate,
  );
  const [unrealSpeechSpeed, setUnrealSpeechSpeed] = useState('');
  const [unrealSpeechPitch, setUnrealSpeechPitch] = useState('');
  const [unrealSpeechCodec, setUnrealSpeechCodec] = useState<UnrealSpeechCodec>(
    ENGINE_DEFAULTS.unrealSpeech.defaultCodec,
  );
  const [unrealSpeechTemperature, setUnrealSpeechTemperature] = useState('');
  const [elevenLabsModel, setElevenLabsModel] = useState<string>(
    ENGINE_DEFAULTS.elevenLabs.defaultModel,
  );
  const [elevenLabsOutputFormat, setElevenLabsOutputFormat] = useState<string>(
    ENGINE_DEFAULTS.elevenLabs.defaultOutputFormat,
  );
  const [elevenLabsLanguageCode, setElevenLabsLanguageCode] = useState('');
  const [elevenLabsStability, setElevenLabsStability] = useState('');
  const [elevenLabsSimilarityBoost, setElevenLabsSimilarityBoost] =
    useState('');
  const [elevenLabsStyle, setElevenLabsStyle] = useState('');
  const [elevenLabsUseSpeakerBoost, setElevenLabsUseSpeakerBoost] =
    useState<DefaultBooleanOption>('default');
  const [elevenLabsSpeed, setElevenLabsSpeed] = useState('');
  const [elevenLabsSeed, setElevenLabsSeed] = useState('');
  const [elevenLabsPreviousText, setElevenLabsPreviousText] = useState('');
  const [elevenLabsNextText, setElevenLabsNextText] = useState('');
  const [
    elevenLabsApplyTextNormalization,
    setElevenLabsApplyTextNormalization,
  ] = useState<ElevenLabsApplyTextNormalizationOption>('default');
  const [
    elevenLabsApplyLanguageTextNormalization,
    setElevenLabsApplyLanguageTextNormalization,
  ] = useState<DefaultBooleanOption>('default');
  const [elevenLabsEnableLogging, setElevenLabsEnableLogging] =
    useState<DefaultBooleanOption>('default');
  const [fishAudioModel, setFishAudioModel] = useState<FishAudioModel>(
    ENGINE_DEFAULTS.fishAudio.defaultModel,
  );
  const [fishAudioFormat, setFishAudioFormat] = useState<FishAudioFormat>(
    ENGINE_DEFAULTS.fishAudio.defaultFormat,
  );
  const [fishAudioLatency, setFishAudioLatency] = useState<FishAudioLatency>(
    ENGINE_DEFAULTS.fishAudio.defaultLatency,
  );
  const [fishAudioSampleRate, setFishAudioSampleRate] = useState<string>(
    ENGINE_DEFAULTS.fishAudio.defaultSampleRate,
  );
  const [fishAudioMp3Bitrate, setFishAudioMp3Bitrate] = useState<string>(
    ENGINE_DEFAULTS.fishAudio.defaultMp3Bitrate,
  );
  const [fishAudioSpeed, setFishAudioSpeed] = useState('');
  const [deepgramSpeed, setDeepgramSpeed] = useState('');
  const [cartesiaModel, setCartesiaModel] = useState<string>(
    ENGINE_DEFAULTS.cartesia.defaultModel,
  );
  const [cartesiaLanguage, setCartesiaLanguage] = useState<CartesiaLanguage>(
    ENGINE_DEFAULTS.cartesia.defaultLanguage,
  );
  const [cartesiaOutputContainer, setCartesiaOutputContainer] =
    useState<CartesiaOutputContainer>(
      ENGINE_DEFAULTS.cartesia.defaultOutputContainer,
    );
  const [cartesiaSampleRate, setCartesiaSampleRate] = useState<string>(
    ENGINE_DEFAULTS.cartesia.defaultSampleRate,
  );
  const [cartesiaMp3Bitrate, setCartesiaMp3Bitrate] = useState<string>(
    ENGINE_DEFAULTS.cartesia.defaultMp3Bitrate,
  );
  const [inworldModel, setInworldModel] = useState<string>(
    ENGINE_DEFAULTS.inworld.defaultModel,
  );
  const [inworldAudioEncoding, setInworldAudioEncoding] =
    useState<InworldAudioEncoding>(
      ENGINE_DEFAULTS.inworld.defaultAudioEncoding,
    );
  const [inworldSampleRateHertz, setInworldSampleRateHertz] = useState(
    String(ENGINE_DEFAULTS.inworld.defaultSampleRateHertz),
  );
  const [inworldBitRate, setInworldBitRate] = useState('');
  const [inworldSpeakingRate, setInworldSpeakingRate] = useState('');
  const [inworldLanguage, setInworldLanguage] = useState<string>(
    ENGINE_DEFAULTS.inworld.defaultLanguage,
  );
  const [inworldVoiceLanguage, setInworldVoiceLanguage] =
    useState<InworldVoiceLanguageOption>(
      ENGINE_DEFAULTS.inworld.defaultLanguage,
    );
  const [webSpeechVoiceLanguage, setWebSpeechVoiceLanguage] =
    useState<WebSpeechVoiceLanguageOption>('all');
  const [inworldDeliveryMode, setInworldDeliveryMode] =
    useState<InworldDeliveryModeOption>('default');
  const [inworldTemperature, setInworldTemperature] = useState('');
  const [gradiumModel, setGradiumModel] = useState<GradiumModel>(
    ENGINE_DEFAULTS.gradium.defaultModel,
  );
  const [gradiumOutputFormat, setGradiumOutputFormat] =
    useState<GradiumOutputFormat>(ENGINE_DEFAULTS.gradium.defaultOutputFormat);
  const [gradiumTemperature, setGradiumTemperature] = useState('');
  const [gradiumVoiceSimilarity, setGradiumVoiceSimilarity] = useState('');
  const [gradiumPaddingBonus, setGradiumPaddingBonus] = useState('');
  const [gradiumRewriteRules, setGradiumRewriteRules] = useState('');
  const [aniwaffleModel, setAniwaffleModel] = useState<AniwaffleModel>(
    ENGINE_DEFAULTS.aniwaffle.defaultModel,
  );
  const [geminiTtsModel, setGeminiTtsModel] = useState<string>(
    ENGINE_DEFAULTS.geminiTts.defaultModel,
  );
  const [geminiTtsLanguageCode, setGeminiTtsLanguageCode] = useState<string>(
    ENGINE_DEFAULTS.geminiTts.defaultLanguageCode,
  );
  const [geminiTtsPrompt, setGeminiTtsPrompt] = useState<string>('');
  const [openaiCompatibleModel, setOpenaiCompatibleModel] = useState('');
  const [openaiCompatibleInstructions, setOpenaiCompatibleInstructions] =
    useState('');
  const [aivisCloudModelUuid, setAivisCloudModelUuid] = useState('');
  const [aivisCloudSpeakerUuid, setAivisCloudSpeakerUuid] = useState('');
  const [aivisCloudStyleId, setAivisCloudStyleId] = useState('');
  const [aivisCloudStyleName, setAivisCloudStyleName] = useState('');
  const [aivisCloudUseSsml, setAivisCloudUseSsml] =
    useState<AivisCloudBooleanOption>('default');
  const [aivisCloudLanguage, setAivisCloudLanguage] = useState('ja');
  const [aivisCloudSpeakingRate, setAivisCloudSpeakingRate] = useState('');
  const [aivisCloudEmotionalIntensity, setAivisCloudEmotionalIntensity] =
    useState('');
  const [aivisCloudTempoDynamics, setAivisCloudTempoDynamics] = useState('');
  const [aivisCloudPitch, setAivisCloudPitch] = useState('');
  const [aivisCloudVolume, setAivisCloudVolume] = useState('');
  const [aivisCloudLeadingSilence, setAivisCloudLeadingSilence] = useState('');
  const [aivisCloudTrailingSilence, setAivisCloudTrailingSilence] =
    useState('');
  const [aivisCloudLineBreakSilence, setAivisCloudLineBreakSilence] =
    useState('');
  const [aivisCloudOutputFormat, setAivisCloudOutputFormat] =
    useState<AivisCloudOutputFormatOption>('default');
  const [aivisCloudOutputBitrate, setAivisCloudOutputBitrate] = useState('');
  const [aivisCloudOutputSamplingRate, setAivisCloudOutputSamplingRate] =
    useState<AivisCloudOutputSamplingRateOption>('default');
  const [aivisCloudOutputChannels, setAivisCloudOutputChannels] =
    useState<AivisCloudOutputChannelOption>('default');
  const [aivisCloudUserDictionaryUuid, setAivisCloudUserDictionaryUuid] =
    useState('');
  const [aivisCloudEnableBillingLogs, setAivisCloudEnableBillingLogs] =
    useState<AivisCloudBooleanOption>('default');
  const [aivisSpeedScale, setAivisSpeedScale] = useState('');
  const [aivisPitchScale, setAivisPitchScale] = useState('');
  const [aivisIntonationScale, setAivisIntonationScale] = useState('');
  const [aivisTempoDynamicsScale, setAivisTempoDynamicsScale] = useState('');
  const [aivisVolumeScale, setAivisVolumeScale] = useState('');
  const [aivisPrePhonemeLength, setAivisPrePhonemeLength] = useState('');
  const [aivisPostPhonemeLength, setAivisPostPhonemeLength] = useState('');
  const [aivisPauseLength, setAivisPauseLength] = useState('');
  const [aivisPauseLengthScale, setAivisPauseLengthScale] = useState('');
  const [aivisOutputSamplingRate, setAivisOutputSamplingRate] =
    useState<LocalOutputSamplingRateOption>('default');
  const [aivisOutputStereo, setAivisOutputStereo] =
    useState<OutputStereoOption>('default');
  const [piperPlusSpeed, setPiperPlusSpeed] = useState('');
  const [piperPlusNoiseScale, setPiperPlusNoiseScale] = useState('');
  const [tsubuTtsSpeed, setTsubuTtsSpeed] = useState('');
  const [komeTtsSpeed, setKomeTtsSpeed] = useState('');
  const [mameTtsSpeed, setMameTtsSpeed] = useState('');
  const [tsubuTtsPitch, setTsubuTtsPitch] = useState('');
  const [mameTtsPitch, setMameTtsPitch] = useState('');
  const [mameTtsIntonation, setMameTtsIntonation] = useState('');
  const [chibiTtsSpeed, setChibiTtsSpeed] = useState('');
  const [text, setText] = useState(DEFAULT_DEMO_TEXT);
  const [status, setStatus] = useState(
    'Ready! Select an engine and enter text.',
  );
  const [statusType, setStatusType] = useState<'info' | 'success' | 'error'>(
    'info',
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [speakerOptions, setSpeakerOptions] = useState<SpeakerOption[]>([]);
  const [isFetchingSpeakers, setIsFetchingSpeakers] = useState(false);
  const [speakerFetchError, setSpeakerFetchError] = useState<string | null>(
    null,
  );
  const [voiceService, setVoiceService] = useState<VoiceEngineAdapter | null>(
    null,
  );
  const { available: piperPlusAvailable, loading: piperPlusLoading } =
    usePiperPlusStatus();
  const voicepeakWeightSum = VOICEPEAK_WEIGHT_KEYS.reduce((sum, key) => {
    const parsedValue = Number.parseInt(voicepeakEmotionWeights[key], 10);
    return Number.isInteger(parsedValue) && parsedValue > 0
      ? sum + parsedValue
      : sum;
  }, 0);
  const isVoicepeakWeightedInvalid =
    engine === 'voicepeak' &&
    voicepeakEmotionMode === 'weighted' &&
    voicepeakWeightSum > 100;
  const isOpenRouterSelectionInvalid =
    engine === 'openRouter' &&
    (!openRouterModel ||
      !speakerOptions.some((option) => option.id === speaker));

  const invalidateOpenRouterVoices = () => {
    // Invalidate synchronously, including an A -> B -> A model change, before
    // a queued catalog reply can update the next render's voice selection.
    speakerFetchRequestId.current += 1;
    setSpeaker('');
    setSpeakerOptions([]);
    setIsFetchingSpeakers(false);
    setSpeakerFetchError(null);
  };

  const changeOpenAIModel = (nextModel: OpenAIModel) => {
    setOpenaiModel(nextModel);
    if (
      !Object.prototype.hasOwnProperty.call(getOpenAIVoices(nextModel), speaker)
    ) {
      setSpeaker('alloy');
    }
  };

  const changeOpenRouterModel = (nextModel: OpenRouterTtsModel | '') => {
    invalidateOpenRouterVoices();
    setOpenRouterModel(nextModel);
  };

  const changeOpenRouterModelsApiUrl = (nextUrl: string) => {
    invalidateOpenRouterVoices();
    setOpenRouterModelsApiUrl(nextUrl);
  };

  const changeApiKey = (nextKey: string) => {
    if (engine === 'openRouter') invalidateOpenRouterVoices();
    setApiKey(nextKey);
  };

  const changeEngine = (nextEngine: EngineType) => {
    speakerFetchRequestId.current += 1;
    setEngine(nextEngine);
  };

  const setVoicepeakEmotionWeight = (
    key: (typeof VOICEPEAK_WEIGHT_KEYS)[number],
    value: string,
  ) => {
    setVoicepeakEmotionWeights((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const changeInworldVoiceLanguage = (
    nextLanguage: InworldVoiceLanguageOption,
  ) => {
    setInworldVoiceLanguage(nextLanguage);

    if (nextLanguage !== 'all') {
      setInworldLanguage(nextLanguage);
    }
  };

  const changeWebSpeechVoiceLanguage = (
    nextLanguage: WebSpeechVoiceLanguageOption,
  ) => {
    setWebSpeechVoiceLanguage(nextLanguage);

    if (nextLanguage === 'all') {
      setSpeaker((currentSpeaker) =>
        speakerOptions.some((option) => option.id === currentSpeaker)
          ? currentSpeaker
          : (speakerOptions[0]?.id ?? ''),
      );
      return;
    }

    const matchingSpeakers = speakerOptions.filter((option) =>
      option.language?.toLowerCase().startsWith(nextLanguage),
    );
    setSpeaker((currentSpeaker) =>
      matchingSpeakers.some((option) => option.id === currentSpeaker)
        ? currentSpeaker
        : (matchingSpeakers[0]?.id ?? ''),
    );
  };

  useEffect(() => {
    // A catalog fetched for an old provider must never replace the new voice.
    speakerFetchRequestId.current += 1;
    const defaults = ENGINE_DEFAULTS[engine];
    const minimaxDefaults = ENGINE_DEFAULTS.minimax;
    setText((current) => {
      const usesEnglishDemo = engine === 'deepgram' || engine === 'openRouter';
      if (usesEnglishDemo && current === DEFAULT_DEMO_TEXT) {
        return ENGLISH_DEMO_TEXT;
      }
      if (!usesEnglishDemo && current === ENGLISH_DEMO_TEXT) {
        return DEFAULT_DEMO_TEXT;
      }
      return current;
    });
    setApiUrl(defaults.apiUrl);
    setSpeaker(String(defaults.speaker));
    setApiKey('');
    setOpenaiModel('tts-1');
    setOpenRouterModel('');
    setOpenRouterModelsApiUrl(ENGINE_DEFAULTS.openRouter.modelsApiUrl);
    setMinimaxGroupId('');
    setMinimaxModel(minimaxDefaults.defaultModel);
    setMinimaxLanguageBoost('Japanese');
    setMinimaxSpeed('');
    setMinimaxVolume('');
    setMinimaxPitch('');
    setMinimaxSampleRate('32000');
    setMinimaxBitrate('128000');
    setMinimaxAudioFormat('mp3');
    setMinimaxAudioChannel('1');
    setVoicevoxSpeedScale('');
    setVoicevoxPitchScale('');
    setVoicevoxIntonationScale('');
    setVoicevoxVolumeScale('');
    setVoicevoxPrePhonemeLength('');
    setVoicevoxPostPhonemeLength('');
    setVoicevoxPauseLength('');
    setVoicevoxPauseLengthScale('');
    setVoicevoxOutputSamplingRate('default');
    setVoicevoxOutputStereo('default');
    setVoicevoxEnableKatakanaEnglish('default');
    setVoicevoxEnableInterrogativeUpspeak('default');
    setVoicevoxCoreVersion('');
    setVoicepeakEmotion('neutral');
    setVoicepeakEmotionMode('single');
    setVoicepeakEmotionWeights(createInitialVoicepeakEmotionWeights());
    setVoicepeakSpeed('');
    setVoicepeakPitch('');
    setOpenaiSpeed('');
    setXaiLanguage(ENGINE_DEFAULTS.xai.defaultLanguage);
    setXaiCodec(ENGINE_DEFAULTS.xai.defaultCodec);
    setXaiSampleRate(
      String(ENGINE_DEFAULTS.xai.defaultSampleRate) as `${XaiSampleRate}`,
    );
    setXaiBitRate(
      String(ENGINE_DEFAULTS.xai.defaultBitRate) as `${XaiBitRate}`,
    );
    setUnrealSpeechBitrate(ENGINE_DEFAULTS.unrealSpeech.defaultBitrate);
    setUnrealSpeechSpeed('');
    setUnrealSpeechPitch('');
    setUnrealSpeechCodec(ENGINE_DEFAULTS.unrealSpeech.defaultCodec);
    setUnrealSpeechTemperature('');
    setElevenLabsModel(ENGINE_DEFAULTS.elevenLabs.defaultModel);
    setElevenLabsOutputFormat(ENGINE_DEFAULTS.elevenLabs.defaultOutputFormat);
    setElevenLabsLanguageCode('');
    setElevenLabsStability('');
    setElevenLabsSimilarityBoost('');
    setElevenLabsStyle('');
    setElevenLabsUseSpeakerBoost('default');
    setElevenLabsSpeed('');
    setElevenLabsSeed('');
    setElevenLabsPreviousText('');
    setElevenLabsNextText('');
    setElevenLabsApplyTextNormalization('default');
    setElevenLabsApplyLanguageTextNormalization('default');
    setElevenLabsEnableLogging('default');
    setFishAudioModel(ENGINE_DEFAULTS.fishAudio.defaultModel);
    setFishAudioFormat(ENGINE_DEFAULTS.fishAudio.defaultFormat);
    setFishAudioLatency(ENGINE_DEFAULTS.fishAudio.defaultLatency);
    setFishAudioSampleRate(ENGINE_DEFAULTS.fishAudio.defaultSampleRate);
    setFishAudioMp3Bitrate(ENGINE_DEFAULTS.fishAudio.defaultMp3Bitrate);
    setFishAudioSpeed('');
    setDeepgramSpeed('');
    setCartesiaModel(ENGINE_DEFAULTS.cartesia.defaultModel);
    setCartesiaLanguage(ENGINE_DEFAULTS.cartesia.defaultLanguage);
    setCartesiaOutputContainer(ENGINE_DEFAULTS.cartesia.defaultOutputContainer);
    setCartesiaSampleRate(ENGINE_DEFAULTS.cartesia.defaultSampleRate);
    setCartesiaMp3Bitrate(ENGINE_DEFAULTS.cartesia.defaultMp3Bitrate);
    setInworldModel(ENGINE_DEFAULTS.inworld.defaultModel);
    setInworldAudioEncoding(ENGINE_DEFAULTS.inworld.defaultAudioEncoding);
    setInworldSampleRateHertz(
      String(ENGINE_DEFAULTS.inworld.defaultSampleRateHertz),
    );
    setInworldBitRate('');
    setInworldSpeakingRate('');
    setInworldLanguage(ENGINE_DEFAULTS.inworld.defaultLanguage);
    setInworldVoiceLanguage(ENGINE_DEFAULTS.inworld.defaultLanguage);
    setWebSpeechVoiceLanguage('all');
    setInworldDeliveryMode('default');
    setInworldTemperature('');
    setGradiumModel(ENGINE_DEFAULTS.gradium.defaultModel);
    setAniwaffleModel(ENGINE_DEFAULTS.aniwaffle.defaultModel);
    setGradiumOutputFormat(ENGINE_DEFAULTS.gradium.defaultOutputFormat);
    setGradiumTemperature('');
    setGradiumVoiceSimilarity('');
    setGradiumPaddingBonus('');
    setGradiumRewriteRules('');
    setGeminiTtsModel(ENGINE_DEFAULTS.geminiTts.defaultModel);
    setGeminiTtsLanguageCode(ENGINE_DEFAULTS.geminiTts.defaultLanguageCode);
    setGeminiTtsPrompt('');
    setOpenaiCompatibleModel('');
    setOpenaiCompatibleInstructions('');
    setAivisCloudModelUuid('');
    setAivisCloudSpeakerUuid('');
    setAivisCloudStyleId('');
    setAivisCloudStyleName('');
    setAivisCloudUseSsml('default');
    setAivisCloudLanguage('ja');
    setAivisCloudSpeakingRate('');
    setAivisCloudEmotionalIntensity('');
    setAivisCloudTempoDynamics('');
    setAivisCloudPitch('');
    setAivisCloudVolume('');
    setAivisCloudLeadingSilence('');
    setAivisCloudTrailingSilence('');
    setAivisCloudLineBreakSilence('');
    setAivisCloudOutputFormat('default');
    setAivisCloudOutputBitrate('');
    setAivisCloudOutputSamplingRate('default');
    setAivisCloudOutputChannels('default');
    setAivisCloudUserDictionaryUuid('');
    setAivisCloudEnableBillingLogs('default');
    setAivisSpeedScale('');
    setAivisPitchScale('');
    setAivisIntonationScale('');
    setAivisTempoDynamicsScale('');
    setAivisVolumeScale('');
    setAivisPrePhonemeLength('');
    setAivisPostPhonemeLength('');
    setAivisPauseLength('');
    setAivisPauseLengthScale('');
    setAivisOutputSamplingRate('default');
    setAivisOutputStereo('default');
    setSpeakerOptions([]);
    setIsFetchingSpeakers(false);
    setSpeakerFetchError(null);
    setStatus(
      engine === 'piperPlus'
        ? 'Switched to piperPlus. Place assets in public/piper/ and review the setup guide below.'
        : engine === 'webSpeech'
          ? 'Switched to webSpeech. Browser SpeechSynthesis will play audio directly.'
          : engine === 'chibiTts'
            ? 'Switched to chibiTts. The first use downloads about 10 MB of model files.'
            : engine === 'komeTts' ||
                engine === 'mameTts' ||
                engine === 'awaTts' ||
                engine === 'tsubuTts'
              ? `Switched to ${engine}. Speech is generated in this browser.`
              : `Switched to ${engine}. Default URL: ${defaults.apiUrl}`,
    );
    setStatusType('success');
  }, [engine]);

  const fetchSpeakers = useCallback(async () => {
    if (
      engine !== 'voicevox' &&
      engine !== 'aivisSpeech' &&
      engine !== 'xai' &&
      engine !== 'elevenLabs' &&
      engine !== 'fishAudio' &&
      engine !== 'cartesia' &&
      engine !== 'deepgram' &&
      engine !== 'openRouter' &&
      engine !== 'inworld' &&
      engine !== 'gradium' &&
      engine !== 'aniwaffle' &&
      engine !== 'webSpeech'
    ) {
      return;
    }

    if (engine === 'openRouter' && (!openRouterModel || !apiKey.trim())) {
      return;
    }

    const requestId = ++speakerFetchRequestId.current;
    setIsFetchingSpeakers(true);
    setSpeakerFetchError(null);

    try {
      const voices = await getVoiceEngineVoiceList(engine as VoiceEngineType, {
        apiKey,
        apiUrl,
        openRouterModel: openRouterModel || undefined,
        openRouterModelsApiUrl:
          engine === 'openRouter'
            ? openRouterModelsApiUrl.trim() || undefined
            : undefined,
        voiceListApiUrl:
          engine === 'fishAudio'
            ? ENGINE_DEFAULTS.fishAudio.voicesApiUrl
            : engine === 'deepgram'
              ? ENGINE_DEFAULTS.deepgram.voicesApiUrl
              : engine === 'aniwaffle' && apiUrl.trim()
                ? // The voice list lives next to the configured TTS endpoint.
                  new URL('voices', apiUrl.trim()).href
                : undefined,
        language:
          engine === 'inworld'
            ? inworldVoiceLanguage
            : engine === 'cartesia'
              ? cartesiaLanguage
              : undefined,
      });
      if (requestId !== speakerFetchRequestId.current) {
        return;
      }
      const nextSpeakerOptions: SpeakerOption[] = voices.map((voice) => ({
        id: voice.id,
        label: voice.label,
        language: voice.metadata?.language,
      }));

      if (nextSpeakerOptions.length === 0) {
        if (engine === 'openRouter') {
          setSpeakerOptions([]);
          setSpeaker('');
        }
        if (engine === 'deepgram') {
          setStatus(
            'No Flux voices in the public model catalog. Keeping the current selection and available voices; the Haley preset remains available.',
          );
          setStatusType('info');
          return;
        }

        if (engine === 'webSpeech') {
          setSpeakerOptions([]);
          setSpeaker('');
          setStatus('No browser voices found. Using browser default voice.');
          setStatusType('info');
          return;
        }

        throw new Error('No speakers found');
      }

      setSpeakerOptions(nextSpeakerOptions);
      if (engine === 'deepgram') {
        setStatus(
          `Loaded ${nextSpeakerOptions.length} Flux voices from the public model catalog. Current selection kept.`,
        );
        setStatusType('success');
        return;
      }
      setSpeaker((currentSpeaker) =>
        nextSpeakerOptions.some((option) => option.id === currentSpeaker)
          ? currentSpeaker
          : engine === 'openRouter'
            ? ''
            : nextSpeakerOptions[0].id,
      );
    } catch (error) {
      if (requestId !== speakerFetchRequestId.current) {
        return;
      }
      console.error('Failed to fetch speaker list:', error);
      if (engine === 'openRouter') {
        setSpeakerOptions([]);
        setSpeaker('');
      }
      if (engine === 'xai' || engine === 'aniwaffle') {
        const presets =
          engine === 'xai' ? XAI_VOICE_OPTIONS : ANIWAFFLE_VOICE_OPTIONS;
        setSpeakerOptions([]);
        setSpeaker((currentSpeaker) =>
          presets.some((option) => option.id === currentSpeaker)
            ? currentSpeaker
            : String(ENGINE_DEFAULTS[engine].speaker),
        );
      }
      setSpeakerFetchError(formatSpeakerFetchError(error));
      if (engine === 'deepgram') {
        setStatus(
          'Could not refresh the public model catalog. Current selection and available voices kept.',
        );
        setStatusType('error');
      }
    } finally {
      if (requestId === speakerFetchRequestId.current) {
        setIsFetchingSpeakers(false);
      }
    }
  }, [
    apiKey,
    apiUrl,
    cartesiaLanguage,
    engine,
    inworldVoiceLanguage,
    openRouterModel,
    openRouterModelsApiUrl,
  ]);

  useEffect(() => {
    if (engine !== 'webSpeech') {
      return;
    }

    void fetchSpeakers();
  }, [engine, fetchSpeakers]);

  const speak = async () => {
    if (!text) {
      setStatus('Please enter some text to speak');
      setStatusType('error');
      return;
    }

    if (isVoicepeakWeightedInvalid) {
      setStatus(
        '合計が 100 を超えています。weight は合計 100 以下に抑えてください。',
      );
      setStatusType('error');
      return;
    }

    if (isOpenRouterSelectionInvalid) {
      setStatus(
        'Select an OpenRouter model, fetch its voices, and select a voice.',
      );
      setStatusType('error');
      return;
    }

    const defaults = ENGINE_DEFAULTS[engine];
    const apiKeyIsRequired =
      engine !== 'openaiCompatible' && defaults.needsApiKey;

    if (apiKeyIsRequired && !apiKey) {
      setStatus(`API key is required for ${engine}`);
      setStatusType('error');
      return;
    }

    if (engine === 'openaiCompatible' && !openaiCompatibleModel.trim()) {
      setStatus('Model is required for openaiCompatible');
      setStatusType('error');
      return;
    }

    if (
      (engine === 'voicevox' ||
        engine === 'aivisSpeech' ||
        engine === 'minimax' ||
        engine === 'elevenLabs' ||
        engine === 'fishAudio' ||
        engine === 'cartesia' ||
        engine === 'inworld') &&
      !speaker.trim()
    ) {
      setStatus('話者一覧を取得してSpeakerを選択してください');
      setStatusType('error');
      return;
    }

    setIsPlaying(true);
    setStatus('Initializing voice service...');
    setStatusType('info');

    try {
      const options: {
        engineType: EngineType;
        speaker: string;
        apiKey?: string;
        onComplete: () => void;
        [key: string]: unknown;
      } = {
        engineType: engine,
        speaker,
        onComplete: () => {
          setIsPlaying(false);
          setStatus('Playback completed');
          setStatusType('success');
        },
      };

      if (apiKey) {
        options.apiKey = apiKey;
      }

      if (engine === 'minimax') {
        if (minimaxGroupId.trim()) {
          options.groupId = minimaxGroupId.trim();
        }
        options.minimaxModel = minimaxModel;

        if (minimaxLanguageBoost.trim()) {
          options.minimaxLanguageBoost = minimaxLanguageBoost.trim();
        }

        const voiceSettings: {
          speed?: number;
          vol?: number;
          pitch?: number;
        } = {};

        const parsedSpeed = Number.parseFloat(minimaxSpeed);
        if (!Number.isNaN(parsedSpeed)) {
          options.minimaxSpeed = parsedSpeed;
          voiceSettings.speed = parsedSpeed;
        }

        const parsedVolume = Number.parseFloat(minimaxVolume);
        if (!Number.isNaN(parsedVolume)) {
          options.minimaxVolume = parsedVolume;
          voiceSettings.vol = parsedVolume;
        }

        const parsedPitch = Number.parseFloat(minimaxPitch);
        if (!Number.isNaN(parsedPitch)) {
          options.minimaxPitch = parsedPitch;
          voiceSettings.pitch = parsedPitch;
        }

        if (Object.keys(voiceSettings).length > 0) {
          options.minimaxVoiceSettings = voiceSettings;
        }

        const audioSettings: {
          sampleRate?: number;
          bitrate?: number;
          format?: MinimaxAudioFormat;
          channel?: 1 | 2;
        } = {};

        const parsedSampleRate = Number.parseInt(minimaxSampleRate, 10);
        if (!Number.isNaN(parsedSampleRate)) {
          options.minimaxSampleRate = parsedSampleRate;
          audioSettings.sampleRate = parsedSampleRate;
        }

        const parsedBitrate = Number.parseInt(minimaxBitrate, 10);
        if (!Number.isNaN(parsedBitrate)) {
          options.minimaxBitrate = parsedBitrate;
          audioSettings.bitrate = parsedBitrate;
        }

        if (minimaxAudioFormat) {
          options.minimaxAudioFormat = minimaxAudioFormat;
          audioSettings.format = minimaxAudioFormat;
        }

        const parsedChannel = Number.parseInt(minimaxAudioChannel, 10);
        if (
          !Number.isNaN(parsedChannel) &&
          (parsedChannel === 1 || parsedChannel === 2)
        ) {
          options.minimaxAudioChannel = parsedChannel as 1 | 2;
          audioSettings.channel = parsedChannel as 1 | 2;
        }

        if (Object.keys(audioSettings).length > 0) {
          options.minimaxAudioSettings = audioSettings;
        }
      } else if (engine === 'fishAudio') {
        options.fishAudioModel = fishAudioModel;
        options.fishAudioFormat = fishAudioFormat;
        options.fishAudioLatency = fishAudioLatency;

        const parsedSampleRate = Number.parseInt(fishAudioSampleRate, 10);
        if (!Number.isNaN(parsedSampleRate)) {
          options.fishAudioSampleRate = parsedSampleRate;
        }

        const parsedMp3Bitrate = Number.parseInt(fishAudioMp3Bitrate, 10);
        if (
          parsedMp3Bitrate === 64 ||
          parsedMp3Bitrate === 128 ||
          parsedMp3Bitrate === 192
        ) {
          options.fishAudioMp3Bitrate = parsedMp3Bitrate;
        }

        const parsedSpeed = Number.parseFloat(fishAudioSpeed);
        if (!Number.isNaN(parsedSpeed)) {
          options.fishAudioSpeed = parsedSpeed;
        }
      } else if (engine === 'deepgram') {
        const parsedSpeed = Number.parseFloat(deepgramSpeed);
        if (!Number.isNaN(parsedSpeed)) {
          options.deepgramSpeed = parsedSpeed;
        }
      } else if (engine === 'cartesia') {
        options.cartesiaModel = cartesiaModel;
        options.cartesiaLanguage = cartesiaLanguage;
        options.cartesiaOutputContainer = cartesiaOutputContainer;

        const parsedSampleRate = Number.parseInt(cartesiaSampleRate, 10);
        if (!Number.isNaN(parsedSampleRate)) {
          options.cartesiaSampleRate = parsedSampleRate;
        }

        const parsedMp3Bitrate = Number.parseInt(cartesiaMp3Bitrate, 10);
        if (!Number.isNaN(parsedMp3Bitrate)) {
          options.cartesiaMp3Bitrate = parsedMp3Bitrate;
        }
      } else if (engine === 'aivisCloud') {
        if (aivisCloudModelUuid.trim()) {
          options.aivisCloudModelUuid = aivisCloudModelUuid.trim();
        }

        if (aivisCloudSpeakerUuid.trim()) {
          options.aivisCloudSpeakerUuid = aivisCloudSpeakerUuid.trim();
        }

        const parsedStyleId = Number.parseInt(aivisCloudStyleId, 10);
        if (!Number.isNaN(parsedStyleId)) {
          options.aivisCloudStyleId = parsedStyleId;
        } else if (aivisCloudStyleName.trim()) {
          options.aivisCloudStyleName = aivisCloudStyleName.trim();
        }

        if (aivisCloudUseSsml !== 'default') {
          options.aivisCloudUseSSML = aivisCloudUseSsml === 'true';
        }

        if (aivisCloudLanguage.trim()) {
          options.aivisCloudLanguage = aivisCloudLanguage.trim();
        }

        const parsedSpeakingRate = Number.parseFloat(aivisCloudSpeakingRate);
        if (!Number.isNaN(parsedSpeakingRate)) {
          options.aivisCloudSpeakingRate = parsedSpeakingRate;
        }

        const parsedEmotionalIntensity = Number.parseFloat(
          aivisCloudEmotionalIntensity,
        );
        if (!Number.isNaN(parsedEmotionalIntensity)) {
          options.aivisCloudEmotionalIntensity = parsedEmotionalIntensity;
        }

        const parsedTempoDynamics = Number.parseFloat(aivisCloudTempoDynamics);
        if (!Number.isNaN(parsedTempoDynamics)) {
          options.aivisCloudTempoDynamics = parsedTempoDynamics;
        }

        const parsedPitch = Number.parseFloat(aivisCloudPitch);
        if (!Number.isNaN(parsedPitch)) {
          options.aivisCloudPitch = parsedPitch;
        }

        const parsedVolume = Number.parseFloat(aivisCloudVolume);
        if (!Number.isNaN(parsedVolume)) {
          options.aivisCloudVolume = parsedVolume;
        }

        const parsedLeadingSilence = Number.parseFloat(
          aivisCloudLeadingSilence,
        );
        const parsedTrailingSilence = Number.parseFloat(
          aivisCloudTrailingSilence,
        );
        const parsedLineBreakSilence = Number.parseFloat(
          aivisCloudLineBreakSilence,
        );

        if (!Number.isNaN(parsedLeadingSilence)) {
          options.aivisCloudLeadingSilence = parsedLeadingSilence;
        }
        if (!Number.isNaN(parsedTrailingSilence)) {
          options.aivisCloudTrailingSilence = parsedTrailingSilence;
        }
        if (!Number.isNaN(parsedLineBreakSilence)) {
          options.aivisCloudLineBreakSilence = parsedLineBreakSilence;
        }

        if (aivisCloudOutputFormat !== 'default') {
          options.aivisCloudOutputFormat = aivisCloudOutputFormat as Exclude<
            AivisCloudOutputFormatOption,
            'default'
          >;
        }

        if (aivisCloudOutputBitrate.trim()) {
          const parsedBitrate = Number.parseInt(aivisCloudOutputBitrate, 10);
          if (!Number.isNaN(parsedBitrate)) {
            options.aivisCloudOutputBitrate = parsedBitrate;
          }
        }

        if (aivisCloudOutputSamplingRate !== 'default') {
          options.aivisCloudOutputSamplingRate = Number(
            aivisCloudOutputSamplingRate,
          ) as 8000 | 11025 | 12000 | 16000 | 22050 | 24000 | 44100 | 48000;
        }

        if (aivisCloudOutputChannels !== 'default') {
          options.aivisCloudOutputChannels = aivisCloudOutputChannels as
            | 'mono'
            | 'stereo';
        }

        if (aivisCloudUserDictionaryUuid.trim()) {
          options.aivisCloudUserDictionaryUuid =
            aivisCloudUserDictionaryUuid.trim();
        }

        if (aivisCloudEnableBillingLogs !== 'default') {
          options.aivisCloudEnableBillingLogs =
            aivisCloudEnableBillingLogs === 'true';
        }
      } else if (engine === 'openRouter') {
        options.openRouterModel = openRouterModel;
      } else if (engine === 'openai') {
        options.openAiModel = openaiModel;
        const parsedSpeed = Number.parseFloat(openaiSpeed);
        if (!Number.isNaN(parsedSpeed)) {
          options.openAiSpeed = parsedSpeed;
        }
      } else if (engine === 'xai') {
        if (xaiLanguage.trim()) {
          options.xaiLanguage = xaiLanguage.trim();
        }

        options.xaiCodec = xaiCodec;
        options.xaiSampleRate = Number(xaiSampleRate) as XaiSampleRate;

        if (xaiCodec === 'mp3') {
          options.xaiBitRate = Number(xaiBitRate) as XaiBitRate;
        }
      } else if (engine === 'unrealSpeech') {
        if (unrealSpeechBitrate.trim()) {
          options.unrealSpeechBitrate = unrealSpeechBitrate.trim();
        }

        const parsedSpeed = Number.parseFloat(unrealSpeechSpeed);
        if (!Number.isNaN(parsedSpeed)) {
          options.unrealSpeechSpeed = parsedSpeed;
        }

        const parsedPitch = Number.parseFloat(unrealSpeechPitch);
        if (!Number.isNaN(parsedPitch)) {
          options.unrealSpeechPitch = parsedPitch;
        }

        options.unrealSpeechCodec = unrealSpeechCodec;

        const parsedTemperature = Number.parseFloat(unrealSpeechTemperature);
        if (!Number.isNaN(parsedTemperature)) {
          options.unrealSpeechTemperature = parsedTemperature;
        }
      } else if (engine === 'elevenLabs') {
        options.elevenLabsModel = elevenLabsModel;
        options.elevenLabsOutputFormat = elevenLabsOutputFormat;

        if (elevenLabsLanguageCode.trim()) {
          options.elevenLabsLanguageCode = elevenLabsLanguageCode.trim();
        }

        const voiceSettings: {
          stability?: number;
          similarityBoost?: number;
          style?: number;
          useSpeakerBoost?: boolean;
          speed?: number;
        } = {};

        const parsedStability = Number.parseFloat(elevenLabsStability);
        if (!Number.isNaN(parsedStability)) {
          options.elevenLabsStability = parsedStability;
          voiceSettings.stability = parsedStability;
        }

        const parsedSimilarityBoost = Number.parseFloat(
          elevenLabsSimilarityBoost,
        );
        if (!Number.isNaN(parsedSimilarityBoost)) {
          options.elevenLabsSimilarityBoost = parsedSimilarityBoost;
          voiceSettings.similarityBoost = parsedSimilarityBoost;
        }

        if (elevenLabsModel !== 'eleven_v4') {
          const parsedStyle = Number.parseFloat(elevenLabsStyle);
          if (!Number.isNaN(parsedStyle)) {
            options.elevenLabsStyle = parsedStyle;
            voiceSettings.style = parsedStyle;
          }

          if (elevenLabsUseSpeakerBoost !== 'default') {
            const useSpeakerBoost = elevenLabsUseSpeakerBoost === 'true';
            options.elevenLabsUseSpeakerBoost = useSpeakerBoost;
            voiceSettings.useSpeakerBoost = useSpeakerBoost;
          }

          const parsedSpeed = Number.parseFloat(elevenLabsSpeed);
          if (!Number.isNaN(parsedSpeed)) {
            options.elevenLabsSpeed = parsedSpeed;
            voiceSettings.speed = parsedSpeed;
          }
        }

        if (Object.keys(voiceSettings).length > 0) {
          options.elevenLabsVoiceSettings = voiceSettings;
        }

        const parsedSeed = Number.parseInt(elevenLabsSeed, 10);
        if (!Number.isNaN(parsedSeed)) {
          options.elevenLabsSeed = parsedSeed;
        }

        if (elevenLabsPreviousText.trim()) {
          options.elevenLabsPreviousText = elevenLabsPreviousText.trim();
        }

        if (elevenLabsNextText.trim()) {
          options.elevenLabsNextText = elevenLabsNextText.trim();
        }

        if (elevenLabsApplyTextNormalization !== 'default') {
          options.elevenLabsApplyTextNormalization =
            elevenLabsApplyTextNormalization as ElevenLabsApplyTextNormalization;
        }

        if (elevenLabsApplyLanguageTextNormalization !== 'default') {
          options.elevenLabsApplyLanguageTextNormalization =
            elevenLabsApplyLanguageTextNormalization === 'true';
        }

        if (elevenLabsEnableLogging !== 'default') {
          options.elevenLabsEnableLogging = elevenLabsEnableLogging === 'true';
        }
      } else if (engine === 'inworld') {
        options.inworldModel = inworldModel;
        options.inworldAudioEncoding = inworldAudioEncoding;

        const parsedSampleRateHertz = Number.parseInt(
          inworldSampleRateHertz,
          10,
        );
        if (!Number.isNaN(parsedSampleRateHertz)) {
          options.inworldSampleRateHertz = parsedSampleRateHertz;
        }

        const parsedBitRate = Number.parseInt(inworldBitRate, 10);
        if (!Number.isNaN(parsedBitRate)) {
          options.inworldBitRate = parsedBitRate;
        }

        const parsedSpeakingRate = Number.parseFloat(inworldSpeakingRate);
        if (!Number.isNaN(parsedSpeakingRate)) {
          options.inworldSpeakingRate = parsedSpeakingRate;
        }

        if (inworldLanguage.trim()) {
          options.inworldLanguage = inworldLanguage.trim();
        }

        if (
          inworldModel === 'inworld-tts-2' &&
          inworldDeliveryMode !== 'default'
        ) {
          options.inworldDeliveryMode =
            inworldDeliveryMode as InworldDeliveryMode;
        }

        const parsedTemperature = Number.parseFloat(inworldTemperature);
        if (!Number.isNaN(parsedTemperature)) {
          options.inworldTemperature = parsedTemperature;
        }
      } else if (engine === 'aniwaffle') {
        options.aniwaffleModel = aniwaffleModel;
      } else if (engine === 'gradium') {
        options.gradiumModel = gradiumModel;
        options.gradiumOutputFormat = gradiumOutputFormat;

        const parsedTemperature = Number.parseFloat(gradiumTemperature);
        if (!Number.isNaN(parsedTemperature)) {
          options.gradiumTemperature = parsedTemperature;
        }

        const parsedVoiceSimilarity = Number.parseFloat(gradiumVoiceSimilarity);
        if (!Number.isNaN(parsedVoiceSimilarity)) {
          options.gradiumVoiceSimilarity = parsedVoiceSimilarity;
        }

        const parsedPaddingBonus = Number.parseFloat(gradiumPaddingBonus);
        if (!Number.isNaN(parsedPaddingBonus)) {
          options.gradiumPaddingBonus = parsedPaddingBonus;
        }

        if (gradiumRewriteRules.trim()) {
          options.gradiumRewriteRules = gradiumRewriteRules.trim();
        }
      } else if (engine === 'geminiTts') {
        options.geminiTtsModel = geminiTtsModel as GeminiTtsModel;
        options.geminiTtsLanguageCode = geminiTtsLanguageCode;

        if (geminiTtsPrompt.trim()) {
          options.geminiTtsPrompt = geminiTtsPrompt.trim();
        }
      } else if (engine === 'openaiCompatible') {
        options.openAiCompatibleApiUrl =
          resolveOpenAICompatibleSpeechEndpoint(apiUrl).speechUrl;
        if (openaiCompatibleInstructions.trim()) {
          options.openAiCompatibleInstructions =
            openaiCompatibleInstructions.trim();
        }
        if (openaiCompatibleModel.trim()) {
          options.openAiCompatibleModel = openaiCompatibleModel.trim();
        }

        const parsedSpeed = Number.parseFloat(openaiSpeed);
        if (!Number.isNaN(parsedSpeed)) {
          options.openAiCompatibleSpeed = parsedSpeed;
        }
      } else if (engine === 'voicepeak') {
        if (voicepeakEmotionMode === 'weighted') {
          const weights: VoicepeakEmotionWeights = {};

          for (const key of VOICEPEAK_WEIGHT_KEYS) {
            const parsedWeight = Number.parseInt(
              voicepeakEmotionWeights[key],
              10,
            );
            if (Number.isInteger(parsedWeight) && parsedWeight > 0) {
              weights[key] = parsedWeight;
            }
          }

          options.voicepeakEmotion = weights as VoicepeakEmotionInput;
        } else {
          options.voicepeakEmotion = voicepeakEmotion;
        }

        const parsedSpeed = Number.parseInt(voicepeakSpeed, 10);
        if (!Number.isNaN(parsedSpeed)) {
          options.voicepeakSpeed = parsedSpeed;
        }

        const parsedPitch = Number.parseInt(voicepeakPitch, 10);
        if (!Number.isNaN(parsedPitch)) {
          options.voicepeakPitch = parsedPitch;
        }
      } else if (engine === 'aivisSpeech') {
        const queryOverrides: AivisSpeechQueryParameterOverrides = {};

        const parsedSpeedScale = Number.parseFloat(aivisSpeedScale);
        if (!Number.isNaN(parsedSpeedScale)) {
          options.aivisSpeechSpeedScale = parsedSpeedScale;
          queryOverrides.speedScale = parsedSpeedScale;
        }

        const parsedPitchScale = Number.parseFloat(aivisPitchScale);
        if (!Number.isNaN(parsedPitchScale)) {
          options.aivisSpeechPitchScale = parsedPitchScale;
          queryOverrides.pitchScale = parsedPitchScale;
        }

        const parsedIntonationScale = Number.parseFloat(aivisIntonationScale);
        if (!Number.isNaN(parsedIntonationScale)) {
          options.aivisSpeechIntonationScale = parsedIntonationScale;
          queryOverrides.intonationScale = parsedIntonationScale;
        }

        const parsedTempoDynamicsScale = Number.parseFloat(
          aivisTempoDynamicsScale,
        );
        if (!Number.isNaN(parsedTempoDynamicsScale)) {
          options.aivisSpeechTempoDynamicsScale = parsedTempoDynamicsScale;
          queryOverrides.tempoDynamicsScale = parsedTempoDynamicsScale;
        }

        const parsedVolumeScale = Number.parseFloat(aivisVolumeScale);
        if (!Number.isNaN(parsedVolumeScale)) {
          options.aivisSpeechVolumeScale = parsedVolumeScale;
          queryOverrides.volumeScale = parsedVolumeScale;
        }

        const parsedPrePhonemeLength = Number.parseFloat(aivisPrePhonemeLength);
        if (!Number.isNaN(parsedPrePhonemeLength)) {
          options.aivisSpeechPrePhonemeLength = parsedPrePhonemeLength;
          queryOverrides.prePhonemeLength = parsedPrePhonemeLength;
        }

        const parsedPostPhonemeLength = Number.parseFloat(
          aivisPostPhonemeLength,
        );
        if (!Number.isNaN(parsedPostPhonemeLength)) {
          options.aivisSpeechPostPhonemeLength = parsedPostPhonemeLength;
          queryOverrides.postPhonemeLength = parsedPostPhonemeLength;
        }

        const parsedPauseLength = Number.parseFloat(aivisPauseLength);
        if (!Number.isNaN(parsedPauseLength)) {
          options.aivisSpeechPauseLength = parsedPauseLength;
          queryOverrides.pauseLength = parsedPauseLength;
        }

        const parsedPauseLengthScale = Number.parseFloat(aivisPauseLengthScale);
        if (!Number.isNaN(parsedPauseLengthScale)) {
          options.aivisSpeechPauseLengthScale = parsedPauseLengthScale;
          queryOverrides.pauseLengthScale = parsedPauseLengthScale;
        }

        if (aivisOutputSamplingRate !== 'default') {
          const parsedOutputSamplingRate = Number.parseInt(
            aivisOutputSamplingRate,
            10,
          );
          if (!Number.isNaN(parsedOutputSamplingRate)) {
            options.aivisSpeechOutputSamplingRate = parsedOutputSamplingRate;
            queryOverrides.outputSamplingRate = parsedOutputSamplingRate;
          }
        }

        if (aivisOutputStereo !== 'default') {
          const stereo = aivisOutputStereo === 'stereo';
          options.aivisSpeechOutputStereo = stereo;
          queryOverrides.outputStereo = stereo;
        }

        if (Object.keys(queryOverrides).length > 0) {
          options.aivisSpeechQueryParameters = queryOverrides;
        }
      } else if (engine === 'voicevox') {
        const queryOverrides: VoiceVoxQueryParameterOverrides = {};

        const parsedSpeedScale = Number.parseFloat(voicevoxSpeedScale);
        if (!Number.isNaN(parsedSpeedScale)) {
          options.voicevoxSpeedScale = parsedSpeedScale;
          queryOverrides.speedScale = parsedSpeedScale;
        }

        const parsedPitchScale = Number.parseFloat(voicevoxPitchScale);
        if (!Number.isNaN(parsedPitchScale)) {
          options.voicevoxPitchScale = parsedPitchScale;
          queryOverrides.pitchScale = parsedPitchScale;
        }

        const parsedIntonationScale = Number.parseFloat(
          voicevoxIntonationScale,
        );
        if (!Number.isNaN(parsedIntonationScale)) {
          options.voicevoxIntonationScale = parsedIntonationScale;
          queryOverrides.intonationScale = parsedIntonationScale;
        }

        const parsedVolumeScale = Number.parseFloat(voicevoxVolumeScale);
        if (!Number.isNaN(parsedVolumeScale)) {
          options.voicevoxVolumeScale = parsedVolumeScale;
          queryOverrides.volumeScale = parsedVolumeScale;
        }

        const parsedPrePhonemeLength = Number.parseFloat(
          voicevoxPrePhonemeLength,
        );
        if (!Number.isNaN(parsedPrePhonemeLength)) {
          options.voicevoxPrePhonemeLength = parsedPrePhonemeLength;
          queryOverrides.prePhonemeLength = parsedPrePhonemeLength;
        }

        const parsedPostPhonemeLength = Number.parseFloat(
          voicevoxPostPhonemeLength,
        );
        if (!Number.isNaN(parsedPostPhonemeLength)) {
          options.voicevoxPostPhonemeLength = parsedPostPhonemeLength;
          queryOverrides.postPhonemeLength = parsedPostPhonemeLength;
        }

        const parsedPauseLength = Number.parseFloat(voicevoxPauseLength);
        if (!Number.isNaN(parsedPauseLength)) {
          options.voicevoxPauseLength = parsedPauseLength;
          queryOverrides.pauseLength = parsedPauseLength;
        }

        const parsedPauseLengthScale = Number.parseFloat(
          voicevoxPauseLengthScale,
        );
        if (!Number.isNaN(parsedPauseLengthScale)) {
          options.voicevoxPauseLengthScale = parsedPauseLengthScale;
          queryOverrides.pauseLengthScale = parsedPauseLengthScale;
        }

        if (voicevoxOutputSamplingRate !== 'default') {
          const parsedOutputSamplingRate = Number.parseInt(
            voicevoxOutputSamplingRate,
            10,
          );
          if (!Number.isNaN(parsedOutputSamplingRate)) {
            options.voicevoxOutputSamplingRate = parsedOutputSamplingRate;
            queryOverrides.outputSamplingRate = parsedOutputSamplingRate;
          }
        }

        if (voicevoxOutputStereo !== 'default') {
          const stereo = voicevoxOutputStereo === 'stereo';
          options.voicevoxOutputStereo = stereo;
          queryOverrides.outputStereo = stereo;
        }

        if (voicevoxEnableKatakanaEnglish !== 'default') {
          options.voicevoxEnableKatakanaEnglish =
            voicevoxEnableKatakanaEnglish === 'true';
        }

        if (voicevoxEnableInterrogativeUpspeak !== 'default') {
          options.voicevoxEnableInterrogativeUpspeak =
            voicevoxEnableInterrogativeUpspeak === 'true';
        }

        if (voicevoxCoreVersion.trim()) {
          options.voicevoxCoreVersion = voicevoxCoreVersion.trim();
        }

        if (Object.keys(queryOverrides).length > 0) {
          options.voicevoxQueryParameters = queryOverrides;
        }
      } else if (engine === 'piperPlus') {
        if (piperPlusAvailable) {
          options.piperPlusBasePath = `${import.meta.env.BASE_URL}piper/`;
          options.piperPlusModelConfigFile = 'tsukuyomi-config.json';
          options.piperPlusModelFile = 'tsukuyomi-wavlm-300epoch.onnx';
          options.piperPlusVoiceFile = 'mei_normal.htsvoice';
        }

        const parsedSpeed = Number.parseFloat(piperPlusSpeed);
        if (!Number.isNaN(parsedSpeed)) {
          options.piperPlusSpeed = parsedSpeed;
        }

        const parsedNoiseScale = Number.parseFloat(piperPlusNoiseScale);
        if (!Number.isNaN(parsedNoiseScale)) {
          options.piperPlusNoiseScale = parsedNoiseScale;
        }
      } else if (engine === 'tsubuTts') {
        if (tsubuTtsSpeed) options.tsubuTtsSpeed = Number(tsubuTtsSpeed);
        if (tsubuTtsPitch) options.tsubuTtsPitch = Number(tsubuTtsPitch);
      } else if (engine === 'komeTts') {
        options.komeTtsLoader = loadKomeTts;
        if (komeTtsSpeed) options.komeTtsSpeed = Number(komeTtsSpeed);
      } else if (engine === 'mameTts') {
        options.mameTtsLoader = loadMameTts;
        if (mameTtsSpeed) options.mameTtsSpeed = Number(mameTtsSpeed);
        if (mameTtsPitch) options.mameTtsPitch = Number(mameTtsPitch);
        if (mameTtsIntonation)
          options.mameTtsIntonation = Number(mameTtsIntonation);
      } else if (engine === 'chibiTts') {
        options.chibiTtsLoader = loadChibiTts;

        const parsedSpeed = Number.parseFloat(chibiTtsSpeed);
        if (!Number.isNaN(parsedSpeed)) {
          options.chibiTtsSpeed = parsedSpeed;
        }
      }

      if (apiUrl) {
        switch (engine) {
          case 'openRouter':
            options.openRouterApiUrl = apiUrl.trim();
            break;
          case 'voicevox':
            options.voicevoxApiUrl = apiUrl;
            break;
          case 'voicepeak':
            options.voicepeakApiUrl = apiUrl;
            break;
          case 'geminiTts':
            if (apiUrl !== ENGINE_DEFAULTS.geminiTts.apiUrl) {
              options.geminiTtsApiUrl = apiUrl;
            }
            break;
          case 'unrealSpeech':
            if (apiUrl !== ENGINE_DEFAULTS.unrealSpeech.apiUrl) {
              options.unrealSpeechApiUrl = apiUrl;
            }
            break;
          case 'elevenLabs':
            if (apiUrl !== ENGINE_DEFAULTS.elevenLabs.apiUrl) {
              options.elevenLabsApiUrl = apiUrl;
            }
            break;
          case 'fishAudio':
            options.fishAudioApiUrl = apiUrl;
            break;
          case 'deepgram':
            options.deepgramApiUrl = apiUrl;
            break;
          case 'cartesia':
            if (apiUrl !== ENGINE_DEFAULTS.cartesia.apiUrl) {
              options.cartesiaApiUrl = apiUrl;
            }
            break;
          case 'inworld':
            if (apiUrl !== ENGINE_DEFAULTS.inworld.apiUrl) {
              options.inworldApiUrl = apiUrl;
            }
            break;
          case 'gradium':
            if (apiUrl !== ENGINE_DEFAULTS.gradium.apiUrl) {
              options.gradiumApiUrl = apiUrl;
            }
            break;
          case 'aniwaffle':
            if (apiUrl !== ENGINE_DEFAULTS.aniwaffle.apiUrl) {
              options.aniwaffleApiUrl = apiUrl;
            }
            break;
          case 'aivisSpeech':
            options.aivisSpeechApiUrl = apiUrl;
            break;
        }
      }

      const service = new VoiceEngineAdapter(options as VoiceServiceOptions);
      setVoiceService(service);

      setStatus('Generating speech...');
      setStatusType('info');

      await service.speak({ text });
    } catch (error) {
      console.error('Speech error:', error);
      setStatus(
        `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      setStatusType('error');
      setIsPlaying(false);
    }
  };

  const stopSpeaking = () => {
    if (voiceService) {
      voiceService.stop();
      setIsPlaying(false);
      setStatus('Playback stopped');
      setStatusType('success');
    }
  };

  const defaults = ENGINE_DEFAULTS[engine];
  const apiKeyIsRequired =
    engine !== 'openaiCompatible' && defaults.needsApiKey;

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <div className="brand-title">AITuber OnAir Voice</div>
          <div className="brand-subtitle">
            サンプルUI - 各TTSエンジンの音声合成デモ
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="content-stack">
          <div className="card">
            <EngineSelector
              engine={engine}
              onEngineChange={changeEngine}
              speaker={speaker}
              onSpeakerChange={setSpeaker}
              speakerOptions={speakerOptions}
              isFetchingSpeakers={isFetchingSpeakers}
              speakerFetchError={speakerFetchError}
              onFetchSpeakers={fetchSpeakers}
              apiKey={apiKey}
              onApiKeyChange={changeApiKey}
              apiUrl={apiUrl}
              onApiUrlChange={setApiUrl}
              openaiModel={openaiModel}
              onOpenaiModelChange={changeOpenAIModel}
              openRouterModel={openRouterModel}
              onOpenRouterModelChange={changeOpenRouterModel}
              openRouterModelsApiUrl={openRouterModelsApiUrl}
              onOpenRouterModelsApiUrlChange={changeOpenRouterModelsApiUrl}
              minimaxGroupId={minimaxGroupId}
              onMinimaxGroupIdChange={setMinimaxGroupId}
              inworldVoiceLanguage={inworldVoiceLanguage}
              onInworldVoiceLanguageChange={changeInworldVoiceLanguage}
              webSpeechVoiceLanguage={webSpeechVoiceLanguage}
              onWebSpeechVoiceLanguageChange={changeWebSpeechVoiceLanguage}
              apiKeyIsRequired={apiKeyIsRequired}
              piperPlusAvailable={piperPlusAvailable}
              piperPlusLoading={piperPlusLoading}
            >
              <EngineParameters
                engine={engine}
                openai={{
                  speed: { value: openaiSpeed, onChange: setOpenaiSpeed },
                }}
                xai={{
                  language: { value: xaiLanguage, onChange: setXaiLanguage },
                  codec: { value: xaiCodec, onChange: setXaiCodec },
                  sampleRate: {
                    value: xaiSampleRate,
                    onChange: setXaiSampleRate,
                  },
                  bitRate: {
                    value: xaiBitRate,
                    onChange: setXaiBitRate,
                  },
                }}
                unrealSpeech={{
                  bitrate: {
                    value: unrealSpeechBitrate,
                    onChange: setUnrealSpeechBitrate,
                  },
                  speed: {
                    value: unrealSpeechSpeed,
                    onChange: setUnrealSpeechSpeed,
                  },
                  pitch: {
                    value: unrealSpeechPitch,
                    onChange: setUnrealSpeechPitch,
                  },
                  codec: {
                    value: unrealSpeechCodec,
                    onChange: setUnrealSpeechCodec,
                  },
                  temperature: {
                    value: unrealSpeechTemperature,
                    onChange: setUnrealSpeechTemperature,
                  },
                }}
                elevenLabs={{
                  model: {
                    value: elevenLabsModel,
                    onChange: setElevenLabsModel,
                  },
                  models: ELEVENLABS_MODELS,
                  outputFormat: {
                    value: elevenLabsOutputFormat,
                    onChange: setElevenLabsOutputFormat,
                  },
                  outputFormats: ELEVENLABS_OUTPUT_FORMATS,
                  languageCode: {
                    value: elevenLabsLanguageCode,
                    onChange: setElevenLabsLanguageCode,
                  },
                  stability: {
                    value: elevenLabsStability,
                    onChange: setElevenLabsStability,
                  },
                  similarityBoost: {
                    value: elevenLabsSimilarityBoost,
                    onChange: setElevenLabsSimilarityBoost,
                  },
                  style: {
                    value: elevenLabsStyle,
                    onChange: setElevenLabsStyle,
                  },
                  useSpeakerBoost: {
                    value: elevenLabsUseSpeakerBoost,
                    onChange: setElevenLabsUseSpeakerBoost,
                  },
                  speed: {
                    value: elevenLabsSpeed,
                    onChange: setElevenLabsSpeed,
                  },
                  seed: {
                    value: elevenLabsSeed,
                    onChange: setElevenLabsSeed,
                  },
                  previousText: {
                    value: elevenLabsPreviousText,
                    onChange: setElevenLabsPreviousText,
                  },
                  nextText: {
                    value: elevenLabsNextText,
                    onChange: setElevenLabsNextText,
                  },
                  applyTextNormalization: {
                    value: elevenLabsApplyTextNormalization,
                    onChange: setElevenLabsApplyTextNormalization,
                  },
                  applyLanguageTextNormalization: {
                    value: elevenLabsApplyLanguageTextNormalization,
                    onChange: setElevenLabsApplyLanguageTextNormalization,
                  },
                  enableLogging: {
                    value: elevenLabsEnableLogging,
                    onChange: setElevenLabsEnableLogging,
                  },
                }}
                fishAudio={{
                  model: {
                    value: fishAudioModel,
                    onChange: setFishAudioModel,
                  },
                  format: {
                    value: fishAudioFormat,
                    onChange: setFishAudioFormat,
                  },
                  latency: {
                    value: fishAudioLatency,
                    onChange: setFishAudioLatency,
                  },
                  sampleRate: {
                    value: fishAudioSampleRate,
                    onChange: setFishAudioSampleRate,
                  },
                  mp3Bitrate: {
                    value: fishAudioMp3Bitrate,
                    onChange: setFishAudioMp3Bitrate,
                  },
                  speed: {
                    value: fishAudioSpeed,
                    onChange: setFishAudioSpeed,
                  },
                }}
                deepgram={{
                  speed: { value: deepgramSpeed, onChange: setDeepgramSpeed },
                }}
                cartesia={{
                  model: {
                    value: cartesiaModel,
                    onChange: setCartesiaModel,
                  },
                  language: {
                    value: cartesiaLanguage,
                    onChange: setCartesiaLanguage,
                  },
                  outputContainer: {
                    value: cartesiaOutputContainer,
                    onChange: setCartesiaOutputContainer,
                  },
                  sampleRate: {
                    value: cartesiaSampleRate,
                    onChange: setCartesiaSampleRate,
                  },
                  mp3Bitrate: {
                    value: cartesiaMp3Bitrate,
                    onChange: setCartesiaMp3Bitrate,
                  },
                }}
                inworld={{
                  model: {
                    value: inworldModel,
                    onChange: setInworldModel,
                  },
                  models: INWORLD_MODELS,
                  audioEncoding: {
                    value: inworldAudioEncoding,
                    onChange: setInworldAudioEncoding,
                  },
                  audioEncodings: INWORLD_AUDIO_ENCODINGS,
                  sampleRateHertz: {
                    value: inworldSampleRateHertz,
                    onChange: setInworldSampleRateHertz,
                  },
                  bitRate: {
                    value: inworldBitRate,
                    onChange: setInworldBitRate,
                  },
                  speakingRate: {
                    value: inworldSpeakingRate,
                    onChange: setInworldSpeakingRate,
                  },
                  language: {
                    value: inworldLanguage,
                    onChange: setInworldLanguage,
                  },
                  deliveryMode: {
                    value: inworldDeliveryMode,
                    onChange: setInworldDeliveryMode,
                  },
                  deliveryModes: INWORLD_DELIVERY_MODES,
                  temperature: {
                    value: inworldTemperature,
                    onChange: setInworldTemperature,
                  },
                }}
                aniwaffle={{
                  model: {
                    value: aniwaffleModel,
                    onChange: setAniwaffleModel,
                  },
                  models: ANIWAFFLE_MODELS,
                }}
                gradium={{
                  model: {
                    value: gradiumModel,
                    onChange: setGradiumModel,
                  },
                  models: GRADIUM_MODELS,
                  outputFormat: {
                    value: gradiumOutputFormat,
                    onChange: setGradiumOutputFormat,
                  },
                  outputFormats: GRADIUM_OUTPUT_FORMATS,
                  temperature: {
                    value: gradiumTemperature,
                    onChange: setGradiumTemperature,
                  },
                  voiceSimilarity: {
                    value: gradiumVoiceSimilarity,
                    onChange: setGradiumVoiceSimilarity,
                  },
                  paddingBonus: {
                    value: gradiumPaddingBonus,
                    onChange: setGradiumPaddingBonus,
                  },
                  rewriteRules: {
                    value: gradiumRewriteRules,
                    onChange: setGradiumRewriteRules,
                  },
                }}
                geminiTts={{
                  model: {
                    value: geminiTtsModel,
                    onChange: setGeminiTtsModel,
                  },
                  languageCode: {
                    value: geminiTtsLanguageCode,
                    onChange: setGeminiTtsLanguageCode,
                  },
                  prompt: {
                    value: geminiTtsPrompt,
                    onChange: setGeminiTtsPrompt,
                  },
                  models: GEMINI_TTS_MODELS,
                }}
                openaiCompatible={{
                  endpoint: { value: apiUrl, onChange: setApiUrl },
                  voice: { value: speaker, onChange: setSpeaker },
                  instructions: {
                    value: openaiCompatibleInstructions,
                    onChange: setOpenaiCompatibleInstructions,
                  },
                  apiKey,
                  model: {
                    value: openaiCompatibleModel,
                    onChange: setOpenaiCompatibleModel,
                  },
                  speed: { value: openaiSpeed, onChange: setOpenaiSpeed },
                }}
                voicevox={{
                  speedScale: {
                    value: voicevoxSpeedScale,
                    onChange: setVoicevoxSpeedScale,
                  },
                  pitchScale: {
                    value: voicevoxPitchScale,
                    onChange: setVoicevoxPitchScale,
                  },
                  intonationScale: {
                    value: voicevoxIntonationScale,
                    onChange: setVoicevoxIntonationScale,
                  },
                  volumeScale: {
                    value: voicevoxVolumeScale,
                    onChange: setVoicevoxVolumeScale,
                  },
                  prePhonemeLength: {
                    value: voicevoxPrePhonemeLength,
                    onChange: setVoicevoxPrePhonemeLength,
                  },
                  postPhonemeLength: {
                    value: voicevoxPostPhonemeLength,
                    onChange: setVoicevoxPostPhonemeLength,
                  },
                  pauseLength: {
                    value: voicevoxPauseLength,
                    onChange: setVoicevoxPauseLength,
                  },
                  pauseLengthScale: {
                    value: voicevoxPauseLengthScale,
                    onChange: setVoicevoxPauseLengthScale,
                  },
                  outputSamplingRate: {
                    value: voicevoxOutputSamplingRate,
                    onChange: setVoicevoxOutputSamplingRate,
                  },
                  outputStereo: {
                    value: voicevoxOutputStereo,
                    onChange: setVoicevoxOutputStereo,
                  },
                  enableKatakanaEnglish: {
                    value: voicevoxEnableKatakanaEnglish,
                    onChange: setVoicevoxEnableKatakanaEnglish,
                  },
                  enableInterrogativeUpspeak: {
                    value: voicevoxEnableInterrogativeUpspeak,
                    onChange: setVoicevoxEnableInterrogativeUpspeak,
                  },
                  coreVersion: {
                    value: voicevoxCoreVersion,
                    onChange: setVoicevoxCoreVersion,
                  },
                }}
                voicepeak={{
                  mode: voicepeakEmotionMode,
                  setMode: setVoicepeakEmotionMode,
                  emotion: {
                    value: voicepeakEmotion,
                    onChange: setVoicepeakEmotion,
                  },
                  weights: voicepeakEmotionWeights,
                  setWeight: setVoicepeakEmotionWeight,
                  weightSum: voicepeakWeightSum,
                  speed: { value: voicepeakSpeed, onChange: setVoicepeakSpeed },
                  pitch: { value: voicepeakPitch, onChange: setVoicepeakPitch },
                }}
                aivisCloud={{
                  modelUuid: {
                    value: aivisCloudModelUuid,
                    onChange: setAivisCloudModelUuid,
                  },
                  speakerUuid: {
                    value: aivisCloudSpeakerUuid,
                    onChange: setAivisCloudSpeakerUuid,
                  },
                  styleId: {
                    value: aivisCloudStyleId,
                    onChange: setAivisCloudStyleId,
                  },
                  styleName: {
                    value: aivisCloudStyleName,
                    onChange: setAivisCloudStyleName,
                  },
                  useSsml: {
                    value: aivisCloudUseSsml,
                    onChange: setAivisCloudUseSsml,
                  },
                  language: {
                    value: aivisCloudLanguage,
                    onChange: setAivisCloudLanguage,
                  },
                  speakingRate: {
                    value: aivisCloudSpeakingRate,
                    onChange: setAivisCloudSpeakingRate,
                  },
                  emotionalIntensity: {
                    value: aivisCloudEmotionalIntensity,
                    onChange: setAivisCloudEmotionalIntensity,
                  },
                  tempoDynamics: {
                    value: aivisCloudTempoDynamics,
                    onChange: setAivisCloudTempoDynamics,
                  },
                  pitch: {
                    value: aivisCloudPitch,
                    onChange: setAivisCloudPitch,
                  },
                  volume: {
                    value: aivisCloudVolume,
                    onChange: setAivisCloudVolume,
                  },
                  leadingSilence: {
                    value: aivisCloudLeadingSilence,
                    onChange: setAivisCloudLeadingSilence,
                  },
                  trailingSilence: {
                    value: aivisCloudTrailingSilence,
                    onChange: setAivisCloudTrailingSilence,
                  },
                  lineBreakSilence: {
                    value: aivisCloudLineBreakSilence,
                    onChange: setAivisCloudLineBreakSilence,
                  },
                  outputFormat: {
                    value: aivisCloudOutputFormat,
                    onChange: setAivisCloudOutputFormat,
                  },
                  outputBitrate: {
                    value: aivisCloudOutputBitrate,
                    onChange: setAivisCloudOutputBitrate,
                  },
                  outputSamplingRate: {
                    value: aivisCloudOutputSamplingRate,
                    onChange: setAivisCloudOutputSamplingRate,
                  },
                  outputChannels: {
                    value: aivisCloudOutputChannels,
                    onChange: setAivisCloudOutputChannels,
                  },
                  userDictionaryUuid: {
                    value: aivisCloudUserDictionaryUuid,
                    onChange: setAivisCloudUserDictionaryUuid,
                  },
                  enableBillingLogs: {
                    value: aivisCloudEnableBillingLogs,
                    onChange: setAivisCloudEnableBillingLogs,
                  },
                }}
                aivisSpeech={{
                  speedScale: {
                    value: aivisSpeedScale,
                    onChange: setAivisSpeedScale,
                  },
                  pitchScale: {
                    value: aivisPitchScale,
                    onChange: setAivisPitchScale,
                  },
                  intonationScale: {
                    value: aivisIntonationScale,
                    onChange: setAivisIntonationScale,
                  },
                  tempoDynamicsScale: {
                    value: aivisTempoDynamicsScale,
                    onChange: setAivisTempoDynamicsScale,
                  },
                  volumeScale: {
                    value: aivisVolumeScale,
                    onChange: setAivisVolumeScale,
                  },
                  prePhonemeLength: {
                    value: aivisPrePhonemeLength,
                    onChange: setAivisPrePhonemeLength,
                  },
                  postPhonemeLength: {
                    value: aivisPostPhonemeLength,
                    onChange: setAivisPostPhonemeLength,
                  },
                  pauseLength: {
                    value: aivisPauseLength,
                    onChange: setAivisPauseLength,
                  },
                  pauseLengthScale: {
                    value: aivisPauseLengthScale,
                    onChange: setAivisPauseLengthScale,
                  },
                  outputSamplingRate: {
                    value: aivisOutputSamplingRate,
                    onChange: setAivisOutputSamplingRate,
                  },
                  outputStereo: {
                    value: aivisOutputStereo,
                    onChange: setAivisOutputStereo,
                  },
                }}
                minimax={{
                  model: { value: minimaxModel, onChange: setMinimaxModel },
                  languageBoost: {
                    value: minimaxLanguageBoost,
                    onChange: setMinimaxLanguageBoost,
                  },
                  speed: { value: minimaxSpeed, onChange: setMinimaxSpeed },
                  volume: { value: minimaxVolume, onChange: setMinimaxVolume },
                  pitch: { value: minimaxPitch, onChange: setMinimaxPitch },
                  sampleRate: {
                    value: minimaxSampleRate,
                    onChange: setMinimaxSampleRate,
                  },
                  bitrate: {
                    value: minimaxBitrate,
                    onChange: setMinimaxBitrate,
                  },
                  audioFormat: {
                    value: minimaxAudioFormat,
                    onChange: setMinimaxAudioFormat,
                  },
                  audioChannel: {
                    value: minimaxAudioChannel,
                    onChange: setMinimaxAudioChannel,
                  },
                }}
                piperPlus={{
                  speed: {
                    value: piperPlusSpeed,
                    onChange: setPiperPlusSpeed,
                  },
                  noiseScale: {
                    value: piperPlusNoiseScale,
                    onChange: setPiperPlusNoiseScale,
                  },
                }}
                tsubuTts={{
                  speed: { value: tsubuTtsSpeed, onChange: setTsubuTtsSpeed },
                  pitch: { value: tsubuTtsPitch, onChange: setTsubuTtsPitch },
                }}
                komeTts={{
                  speed: { value: komeTtsSpeed, onChange: setKomeTtsSpeed },
                }}
                mameTts={{
                  speed: { value: mameTtsSpeed, onChange: setMameTtsSpeed },
                  pitch: { value: mameTtsPitch, onChange: setMameTtsPitch },
                  intonation: {
                    value: mameTtsIntonation,
                    onChange: setMameTtsIntonation,
                  },
                }}
                chibiTts={{
                  speed: {
                    value: chibiTtsSpeed,
                    onChange: setChibiTtsSpeed,
                  },
                }}
              />
            </EngineSelector>

            <SpeakControls
              text={text}
              onTextChange={setText}
              isPlaying={isPlaying}
              isSpeakDisabled={
                isVoicepeakWeightedInvalid || isOpenRouterSelectionInvalid
              }
              onSpeak={speak}
              onStop={stopSpeaking}
              status={status}
              statusType={statusType}
              engine={engine}
            />
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>
          Powered by @aituber-onair/voice |{' '}
          <a
            href="https://github.com/shinshin86/aituber-onair/tree/main/packages/voice"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
