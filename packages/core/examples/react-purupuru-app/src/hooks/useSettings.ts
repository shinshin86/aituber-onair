import {
  ANIWAFFLE_DEFAULT_MODEL,
  ANIWAFFLE_DEFAULT_SPEAKER,
  normalizeAniwaffleModel,
} from '../lib/aniwaffle';
import { migrateSavedLlmModel } from '../lib/llmModels';
import { getOpenAiSpeakers } from '../lib/ttsModels';
import {
  CHIBI_TTS_VOICES,
  AITuberOnAirCore,
  type OpenRouterTtsModel,
  type XaiReasoningEffort,
  getDefaultXaiReasoningEffort,
} from '@aituber-onair/core';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_SYSTEM_PROMPT } from '../constants/prompts';
import { normalizePuruPuruEffectAnchor } from '../lib/purupuruEffectAnchor';
import {
  DEFAULT_PURUPURU_EMOTION_EFFECT_MAP,
  type PuruPuruEmotionEffect,
  type PuruPuruReactionControlMode,
  type PuruPuruReactionEmotion,
  isPuruPuruReactionControlMode,
  normalizePuruPuruEmotionEffectMap,
} from '../lib/purupuruReactions';
import {
  type LocalVoiceInputSettings,
  normalizeLocalVoiceInputSettings,
  type VoiceInputMode,
  type VoiceInputService,
  isVoiceInputMode,
  isVoiceInputService,
} from '../lib/voiceInput';
import { useOpenRouterCatalog } from '../openrouterCatalog';
import type {
  AppSettings,
  AvatarViewTransform,
  ChatProviderOption,
  PuruPuruEffectAnchor,
  StreamingPlatformOption,
  TTSEngineOption,
  VisualSettings,
} from '../types/settings';

type ApiKeyProvider = Exclude<ChatProviderOption, 'gemini-nano'>;

const STORAGE_KEY = 'react-purupuru-app-settings';
const DEFAULT_AIVIS_CLOUD_MODEL_UUID = '22e8ed77-94fe-4ef2-871f-a86f94e9a579';
const DEFAULT_GEMINI_TTS_MODEL = 'gemini-3.8-flash-tts';
const DEFAULT_GEMINI_TTS_LANGUAGE_CODE = 'ja-JP';
const DEFAULT_OPENAI_COMPATIBLE_MODEL = 'local-model';
const DEFAULT_OPENAI_COMPATIBLE_ENDPOINT =
  'http://localhost:11434/v1/chat/completions';
const DEFAULT_OPENAI_COMPATIBLE_TTS_ENDPOINT =
  'http://localhost:8880/v1/audio/speech';
const DEFAULT_UNREAL_SPEECH_TTS_ENDPOINT =
  'https://api.v8.unrealspeech.com/stream';
const DEFAULT_ELEVENLABS_TTS_ENDPOINT =
  'https://api.elevenlabs.io/v1/text-to-speech';
const DEFAULT_ELEVENLABS_MODEL = 'eleven_flash_v2_5';
const DEFAULT_ELEVENLABS_OUTPUT_FORMAT = 'mp3_44100_128';
const DEFAULT_FISH_AUDIO_TTS_ENDPOINT = '/api/fish-audio/v1/tts';
const DEFAULT_FISH_AUDIO_VOICE_LIST_ENDPOINT = '/api/fish-audio/model';
const DEFAULT_FISH_AUDIO_MODEL = 's2-pro';
const DEFAULT_CARTESIA_TTS_ENDPOINT = 'https://api.cartesia.ai/tts/bytes';
const DEFAULT_CARTESIA_VOICE_LIST_ENDPOINT = 'https://api.cartesia.ai/voices';
const DEFAULT_CARTESIA_MODEL = 'sonic-3.6';
const DEFAULT_INWORLD_TTS_ENDPOINT = 'https://api.inworld.ai/tts/v1/voice';
const DEFAULT_INWORLD_MODEL = 'inworld-tts-2';
const DEFAULT_INWORLD_AUDIO_ENCODING = 'MP3';
const DEFAULT_INWORLD_SAMPLE_RATE_HERTZ = '48000';
const DEFAULT_INWORLD_LANGUAGE = 'ja-JP';
const DEFAULT_GRADIUM_TTS_ENDPOINT =
  'https://api.gradium.ai/api/post/speech/tts';
const DEFAULT_GRADIUM_OUTPUT_FORMAT = 'wav';
const DEFAULT_OPENROUTER_TTS_ENDPOINT =
  'https://openrouter.ai/api/v1/audio/speech';
const DEFAULT_PIPER_PLUS_BASE_PATH = `${import.meta.env.BASE_URL}piper/`;
const DEFAULT_PIPER_PLUS_MODEL_CONFIG_FILE = 'tsukuyomi-config.json';
const DEFAULT_PIPER_PLUS_MODEL_FILE = 'tsukuyomi-wavlm-300epoch.onnx';
const DEFAULT_PIPER_PLUS_VOICE_FILE = 'mei_normal.htsvoice';
const DEFAULT_OPENROUTER_MAX_CANDIDATES = 1;
const DEFAULT_SCREEN_VISION_PROMPT =
  'OBS仮想カメラの画面を見て、配信者として短く自然にコメントしてください。';
const AVATAR_VIEW_MIN_SCALE = 0.2;
const AVATAR_VIEW_MAX_SCALE = 3;
const AVATAR_VIEW_MAX_OFFSET = 100_000;
const MAX_PURUPURU_EFFECT_ANCHOR_PROFILES = 32;

function getOrderedModels(provider: ChatProviderOption): string[] {
  const models = AITuberOnAirCore.getSupportedModels(provider);
  if (provider === 'claude') {
    return [...models].reverse();
  }
  return models;
}

function normalizePositiveInteger(
  value: number | undefined,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(1, Math.floor(value));
}

function normalizeFiniteNumber(
  value: number | undefined,
  fallback: number,
): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalizeAvatarViewTransform(
  value: Partial<AvatarViewTransform> | undefined,
): AvatarViewTransform {
  return {
    x: clampNumber(
      normalizeFiniteNumber(value?.x, 0),
      -AVATAR_VIEW_MAX_OFFSET,
      AVATAR_VIEW_MAX_OFFSET,
    ),
    y: clampNumber(
      normalizeFiniteNumber(value?.y, 0),
      -AVATAR_VIEW_MAX_OFFSET,
      AVATAR_VIEW_MAX_OFFSET,
    ),
    scale: clampNumber(
      normalizeFiniteNumber(value?.scale, 1),
      AVATAR_VIEW_MIN_SCALE,
      AVATAR_VIEW_MAX_SCALE,
    ),
  };
}

function normalizeVisualSettings(
  value: Partial<VisualSettings> | undefined,
  defaults: VisualSettings,
): VisualSettings {
  const merged = { ...defaults, ...value };
  const avatarView = normalizeAvatarViewTransform({
    x: merged.avatarViewX,
    y: merged.avatarViewY,
    scale: merged.avatarViewScale,
  });
  return {
    ...merged,
    avatarViewX: avatarView.x,
    avatarViewY: avatarView.y,
    avatarViewScale: avatarView.scale,
    purupuruEffectAnchors: normalizePuruPuruEffectAnchors(
      value?.purupuruEffectAnchors,
    ),
    purupuruReactionControlMode: isPuruPuruReactionControlMode(
      value?.purupuruReactionControlMode,
    )
      ? value.purupuruReactionControlMode
      : defaults.purupuruReactionControlMode,
    purupuruEmotionEffectMap: normalizePuruPuruEmotionEffectMap(
      value?.purupuruEmotionEffectMap,
    ),
  };
}

function normalizePuruPuruEffectAnchors(
  value: unknown,
): Record<string, PuruPuruEffectAnchor> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  const anchors: Record<string, PuruPuruEffectAnchor> = {};
  const unsafeKeys = new Set(['__proto__', 'constructor', 'prototype']);
  for (const [profileId, anchor] of Object.entries(value).slice(
    -MAX_PURUPURU_EFFECT_ANCHOR_PROFILES,
  )) {
    if (!profileId || unsafeKeys.has(profileId)) continue;
    anchors[profileId] = normalizePuruPuruEffectAnchor(
      anchor && typeof anchor === 'object'
        ? (anchor as Partial<PuruPuruEffectAnchor>)
        : undefined,
    );
  }
  return anchors;
}

function normalizeModelIds(modelIds: string[]): string[] {
  const normalized: string[] = [];
  const seen = new Set<string>();

  for (const modelId of modelIds) {
    const trimmed = modelId.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    normalized.push(trimmed);
  }

  return normalized;
}

function normalizeOpenRouterDynamicFreeModels(
  value: AppSettings['llm']['openRouterDynamicFreeModels'] | undefined,
): NonNullable<AppSettings['llm']['openRouterDynamicFreeModels']> {
  return {
    // Legacy probe results are IDs only, never current availability or pricing.
    models: normalizeModelIds(
      Array.isArray(value?.models)
        ? value.models.filter((id): id is string => typeof id === 'string')
        : [],
    ),
    fetchedAt:
      typeof value?.fetchedAt === 'number' && Number.isFinite(value.fetchedAt)
        ? value.fetchedAt
        : 0,
    maxCandidates: normalizePositiveInteger(
      value?.maxCandidates,
      DEFAULT_OPENROUTER_MAX_CANDIDATES,
    ),
  };
}

function getDefaultSettings(): AppSettings {
  return {
    llm: {
      provider: 'openai',
      model: 'gpt-5.6-luna',
      systemPrompt: DEFAULT_SYSTEM_PROMPT,
      endpoint: DEFAULT_OPENAI_COMPATIBLE_ENDPOINT,
      openAICompatibleReasoningEffort: undefined,
      xaiReasoningEffort: 'none',
      apiKeys: {
        openai: '',
        'openai-compatible': '',
        openrouter: '',
        gemini: '',
        claude: '',
        zai: '',
        kimi: '',
        xai: '',
        deepseek: '',
        mistral: '',
        sakana: '',
        sarashina: '',
        plamo: '',
      },
      openRouterDynamicFreeModels: {
        models: [],
        fetchedAt: 0,
        maxCandidates: DEFAULT_OPENROUTER_MAX_CANDIDATES,
      },
    },
    tts: {
      engine: 'openai' as TTSEngineOption,
      speaker: 'alloy',
      openAiModel: 'tts-1',
      openAiCompatibleApiKey: '',
      openAiCompatibleApiUrl: DEFAULT_OPENAI_COMPATIBLE_TTS_ENDPOINT,
      openAiCompatibleModel: DEFAULT_OPENAI_COMPATIBLE_MODEL,
      openAiCompatibleSpeed: '',
      openAiCompatibleInstructions: '',
      geminiTtsModel: DEFAULT_GEMINI_TTS_MODEL,
      geminiTtsLanguageCode: DEFAULT_GEMINI_TTS_LANGUAGE_CODE,
      geminiTtsPrompt: '',
      aivisCloudApiKey: '',
      aivisCloudModelUuid: DEFAULT_AIVIS_CLOUD_MODEL_UUID,
      aivisCloudSpeakerUuid: '',
      aivisCloudStyleId: '',
      minimaxApiKey: '',
      minimaxGroupId: '',
      xaiLanguage: 'auto',
      xaiCodec: 'mp3',
      xaiSampleRate: 24000,
      xaiBitRate: 128000,
      unrealSpeechApiKey: '',
      unrealSpeechApiUrl: DEFAULT_UNREAL_SPEECH_TTS_ENDPOINT,
      unrealSpeechBitrate: '192k',
      unrealSpeechSpeed: '',
      unrealSpeechPitch: '',
      unrealSpeechCodec: 'libmp3lame',
      unrealSpeechTemperature: '',
      elevenLabsApiKey: '',
      elevenLabsApiUrl: DEFAULT_ELEVENLABS_TTS_ENDPOINT,
      elevenLabsModel: DEFAULT_ELEVENLABS_MODEL,
      elevenLabsOutputFormat: DEFAULT_ELEVENLABS_OUTPUT_FORMAT,
      elevenLabsLanguageCode: '',
      elevenLabsStability: '',
      elevenLabsSimilarityBoost: '',
      elevenLabsStyle: '',
      elevenLabsUseSpeakerBoost: 'default',
      elevenLabsSpeed: '',
      elevenLabsSeed: '',
      elevenLabsApplyTextNormalization: 'default',
      fishAudioApiKey: '',
      fishAudioApiUrl: DEFAULT_FISH_AUDIO_TTS_ENDPOINT,
      fishAudioVoiceListApiUrl: DEFAULT_FISH_AUDIO_VOICE_LIST_ENDPOINT,
      fishAudioModel: DEFAULT_FISH_AUDIO_MODEL,
      fishAudioFormat: 'mp3',
      fishAudioSampleRate: '44100',
      fishAudioMp3Bitrate: '128',
      fishAudioLatency: 'normal',
      fishAudioSpeed: '',
      cartesiaApiKey: '',
      cartesiaApiUrl: DEFAULT_CARTESIA_TTS_ENDPOINT,
      cartesiaVoiceListApiUrl: DEFAULT_CARTESIA_VOICE_LIST_ENDPOINT,
      cartesiaModel: DEFAULT_CARTESIA_MODEL,
      cartesiaLanguage: 'ja',
      cartesiaOutputContainer: 'wav',
      cartesiaSampleRate: '44100',
      cartesiaMp3Bitrate: '128000',
      inworldApiKey: '',
      inworldApiUrl: DEFAULT_INWORLD_TTS_ENDPOINT,
      inworldModel: DEFAULT_INWORLD_MODEL,
      inworldAudioEncoding: DEFAULT_INWORLD_AUDIO_ENCODING,
      inworldSampleRateHertz: DEFAULT_INWORLD_SAMPLE_RATE_HERTZ,
      inworldBitRate: '',
      inworldSpeakingRate: '',
      inworldLanguage: DEFAULT_INWORLD_LANGUAGE,
      inworldDeliveryMode: 'default',
      inworldTemperature: '',
      deepgramApiKey: '',
      deepgramApiUrl: '/api/deepgram/v2/speak',
      deepgramVoiceListApiUrl: '/api/deepgram/v2/models',
      deepgramSpeed: '',
      aniwaffleApiKey: '',
      aniwaffleApiUrl: '',
      aniwaffleModel: ANIWAFFLE_DEFAULT_MODEL,
      gradiumModel: 'default',
      gradiumApiKey: '',
      gradiumApiUrl: DEFAULT_GRADIUM_TTS_ENDPOINT,
      gradiumOutputFormat: DEFAULT_GRADIUM_OUTPUT_FORMAT,
      gradiumTemperature: '',
      gradiumVoiceSimilarity: '',
      gradiumPaddingBonus: '',
      gradiumRewriteRules: '',
      openRouterModel: '',
      openRouterApiUrl: DEFAULT_OPENROUTER_TTS_ENDPOINT,
      chibiTtsSpeed: '',
      piperPlusBasePath: DEFAULT_PIPER_PLUS_BASE_PATH,
      piperPlusModelConfigFile: DEFAULT_PIPER_PLUS_MODEL_CONFIG_FILE,
      piperPlusModelFile: DEFAULT_PIPER_PLUS_MODEL_FILE,
      piperPlusVoiceFile: DEFAULT_PIPER_PLUS_VOICE_FILE,
      piperPlusSpeed: '',
      piperPlusNoiseScale: '',
      webSpeechRate: '1',
      webSpeechPitch: '1',
      webSpeechVolume: '1',
      webSpeechLanguage: 'ja-JP',
    },
    visual: {
      backgroundMode: 'default',
      layoutMode: 'chat',
      showInputInBroadcast: false,
      idleMotionEnabled: true,
      avatarViewX: 0,
      avatarViewY: 0,
      avatarViewScale: 1,
      purupuruEffectAnchors: {},
      purupuruReactionControlMode: 'none',
      purupuruEmotionEffectMap: { ...DEFAULT_PURUPURU_EMOTION_EFFECT_MAP },
    },
    screenVision: {
      deviceId: '',
      prompt: DEFAULT_SCREEN_VISION_PROMPT,
      autoIntervalMs: 0,
      enabled: false,
    },
    stream: {
      platform: 'none',
      youtubeApiKey: '',
      youtubeLiveId: '',
      youtubeEnabled: false,
      youtubeCommentIntervalMs: 20_000,
      twitchClientId: '',
      twitchAccessToken: '',
      twitchChannel: '',
      twitchEnabled: false,
      twitchCommentIntervalMs: 20_000,
    },
    commentIntelligence: {
      enabled: true,
      mode: 'rules',
      useSameLLMSettings: true,
      streamTopic: '',
      streamTitle: '',
      topicFilter: 'prefer',
      maxCommentsPerBatch: 50,
      analysisIntervalMs: 1000,
      minCommentsForLLMAnalysis: 8,
      blockHighRiskViewers: true,
      viewerBlockDurationMs: 10 * 60 * 1000,
      analysisEngine: 'llm',
      jevTransport: 'openrouter',
      typesafeApiKey: '',
    },
    manneri: {
      enabled: true,
      similarityThreshold: 0.75,
      lookbackWindow: 10,
      interventionCooldownMs: 5 * 60 * 1000,
      minMessageLength: 10,
    },
    kizuna: {
      enabled: false,
    },
    voiceInput: {
      local: normalizeLocalVoiceInputSettings(undefined),
      mode: 'once',
      service: 'browser',
    },
  };
}

function normalizeTtsSettings(tts: AppSettings['tts']): AppSettings['tts'] {
  const openAiModel = tts.openAiModel?.trim() || 'tts-1';
  return {
    ...tts,
    openAiModel,
    geminiTtsModel: tts.geminiTtsModel?.trim() || DEFAULT_GEMINI_TTS_MODEL,
    aniwaffleModel: normalizeAniwaffleModel(tts.aniwaffleModel),
    cartesiaModel: tts.cartesiaModel?.trim() || DEFAULT_CARTESIA_MODEL,
    speaker:
      tts.engine === 'openai' &&
      !getOpenAiSpeakers(openAiModel).includes(tts.speaker)
        ? 'alloy'
        : tts.engine === 'aniwaffle'
          ? tts.speaker?.trim() || ANIWAFFLE_DEFAULT_SPEAKER
          : tts.engine === 'chibiTts'
            ? (CHIBI_TTS_VOICES.find((voice) => voice === tts.speaker) ??
              CHIBI_TTS_VOICES[0])
            : tts.speaker,
  };
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<AppSettings>;
      const defaults = getDefaultSettings();
      return {
        llm: {
          ...defaults.llm,
          ...saved.llm,
          openAICompatibleReasoningEffort: (
            ['low', 'medium', 'high', 'xhigh'] as const
          ).find(
            (effort) => effort === saved.llm?.openAICompatibleReasoningEffort,
          ),
          model: migrateSavedLlmModel(
            saved.llm?.provider ?? defaults.llm.provider,
            saved.llm?.model ?? defaults.llm.model,
          ),
          apiKeys: { ...defaults.llm.apiKeys, ...saved.llm?.apiKeys },
          openRouterDynamicFreeModels: normalizeOpenRouterDynamicFreeModels(
            saved.llm?.openRouterDynamicFreeModels,
          ),
        },
        tts: normalizeTtsSettings({
          ...defaults.tts,
          ...(saved.tts?.engine === 'aniwaffle' && {
            speaker: ANIWAFFLE_DEFAULT_SPEAKER,
          }),
          ...saved.tts,
        }),
        visual: normalizeVisualSettings(saved.visual, defaults.visual),
        screenVision: { ...defaults.screenVision, ...saved.screenVision },
        stream: { ...defaults.stream, ...saved.stream },
        commentIntelligence: {
          ...defaults.commentIntelligence,
          ...saved.commentIntelligence,
        },
        manneri: { ...defaults.manneri, ...saved.manneri },
        kizuna: { ...defaults.kizuna, ...saved.kizuna },
        voiceInput: {
          local: normalizeLocalVoiceInputSettings(saved.voiceInput?.local),
          mode: isVoiceInputMode(saved.voiceInput?.mode)
            ? saved.voiceInput.mode
            : defaults.voiceInput.mode,
          service: isVoiceInputService(saved.voiceInput?.service)
            ? saved.voiceInput.service
            : defaults.voiceInput.service,
        },
      };
    }
  } catch {
    // ignore parse errors
  }
  return getDefaultSettings();
}

function saveSettings(settings: AppSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const catalog = useOpenRouterCatalog(settings.llm.provider === 'openrouter');
  const availableModels = useMemo(() => {
    if (settings.llm.provider === 'openrouter') {
      return catalog.models.map((model) => model.id);
    }
    const models = getOrderedModels(settings.llm.provider);
    if (settings.llm.provider !== 'openai-compatible') {
      return settings.llm.model && !models.includes(settings.llm.model)
        ? [...models, settings.llm.model]
        : models;
    }
    return [settings.llm.model || DEFAULT_OPENAI_COMPATIBLE_MODEL];
  }, [settings.llm.provider, settings.llm.model, catalog.models]);

  // Persist settings on change
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const updateLLMProvider = useCallback((provider: ChatProviderOption) => {
    const models = getOrderedModels(provider);
    const nextModel =
      provider === 'openai-compatible'
        ? DEFAULT_OPENAI_COMPATIBLE_MODEL
        : provider === 'openai'
          ? 'gpt-5.6-luna'
          : provider === 'kimi'
            ? 'kimi-k3.1-pro'
            : models[0] || '';
    setSettings((prev) => ({
      ...prev,
      llm: {
        ...prev.llm,
        provider,
        model: nextModel,
        xaiReasoningEffort:
          provider === 'xai'
            ? getDefaultXaiReasoningEffort(nextModel) || 'none'
            : prev.llm.xaiReasoningEffort,
        endpoint:
          provider === 'openai-compatible'
            ? prev.llm.endpoint || DEFAULT_OPENAI_COMPATIBLE_ENDPOINT
            : prev.llm.endpoint,
      },
    }));
  }, []);

  const updateLLMModel = useCallback((model: string) => {
    setSettings((prev) => ({
      ...prev,
      llm: {
        ...prev.llm,
        model,
        xaiReasoningEffort:
          prev.llm.provider === 'xai'
            ? getDefaultXaiReasoningEffort(model) || 'none'
            : prev.llm.xaiReasoningEffort,
      },
    }));
  }, []);

  const updateLLMSystemPrompt = useCallback((systemPrompt: string) => {
    setSettings((prev) => ({
      ...prev,
      llm: { ...prev.llm, systemPrompt },
    }));
  }, []);

  const updateXaiReasoningEffort = useCallback(
    (xaiReasoningEffort: XaiReasoningEffort) => {
      setSettings((prev) => ({
        ...prev,
        llm: { ...prev.llm, xaiReasoningEffort },
      }));
    },
    [],
  );

  const updateLLMApiKey = useCallback(
    (provider: ChatProviderOption, key: string) => {
      if (provider === 'gemini-nano') {
        return;
      }
      setSettings((prev) => ({
        ...prev,
        llm: {
          ...prev.llm,
          apiKeys: {
            ...prev.llm.apiKeys,
            [provider as ApiKeyProvider]: key,
          },
        },
      }));
    },
    [],
  );

  const updateOpenAICompatibleReasoningEffort = useCallback(
    (
      openAICompatibleReasoningEffort: AppSettings['llm']['openAICompatibleReasoningEffort'],
    ) => {
      setSettings((prev) => ({
        ...prev,
        llm: { ...prev.llm, openAICompatibleReasoningEffort },
      }));
    },
    [],
  );

  const updateLLMEndpoint = useCallback((endpoint: string) => {
    setSettings((prev) => ({
      ...prev,
      llm: { ...prev.llm, endpoint },
    }));
  }, []);

  const updateTTSEngine = useCallback((engine: TTSEngineOption) => {
    const defaultSpeaker: Record<string, string> = {
      openai: 'alloy',
      geminiTts: 'Zephyr',
      openaiCompatible: '',
      voicepeak: 'f1',
      voicevox: '',
      aivisSpeech: '',
      aivisCloud: DEFAULT_AIVIS_CLOUD_MODEL_UUID,
      minimax: 'Japanese_IntellectualSenior',
      xai: 'eve',
      unrealSpeech: 'af_bella',
      elevenLabs: '',
      fishAudio: '',
      cartesia: '',
      inworld: '',
      deepgram: 'flux-haley-en',
      gradium: 'YTpq7expH9539ERJ',
      aniwaffle: ANIWAFFLE_DEFAULT_SPEAKER,
      // Preview voices are model-specific and must be chosen explicitly.
      openRouter: '',
      chibiTts: CHIBI_TTS_VOICES[0],
      piperPlus: 'default',
      webSpeech: '',
      none: '',
    };
    setSettings((prev) => ({
      ...prev,
      tts: {
        ...prev.tts,
        engine,
        speaker: defaultSpeaker[engine] ?? '',
        openAiCompatibleApiUrl:
          engine === 'openaiCompatible'
            ? prev.tts.openAiCompatibleApiUrl ||
              DEFAULT_OPENAI_COMPATIBLE_TTS_ENDPOINT
            : prev.tts.openAiCompatibleApiUrl,
        openAiCompatibleModel:
          engine === 'openaiCompatible'
            ? prev.tts.openAiCompatibleModel || DEFAULT_OPENAI_COMPATIBLE_MODEL
            : prev.tts.openAiCompatibleModel,
        openAiCompatibleSpeed:
          engine === 'openaiCompatible'
            ? prev.tts.openAiCompatibleSpeed || ''
            : prev.tts.openAiCompatibleSpeed,
        geminiTtsModel:
          engine === 'geminiTts'
            ? prev.tts.geminiTtsModel || DEFAULT_GEMINI_TTS_MODEL
            : prev.tts.geminiTtsModel,
        geminiTtsLanguageCode:
          engine === 'geminiTts'
            ? prev.tts.geminiTtsLanguageCode || DEFAULT_GEMINI_TTS_LANGUAGE_CODE
            : prev.tts.geminiTtsLanguageCode,
        geminiTtsPrompt:
          engine === 'geminiTts'
            ? prev.tts.geminiTtsPrompt || ''
            : prev.tts.geminiTtsPrompt,
        aivisCloudModelUuid:
          engine === 'aivisCloud'
            ? prev.tts.aivisCloudModelUuid || DEFAULT_AIVIS_CLOUD_MODEL_UUID
            : prev.tts.aivisCloudModelUuid,
        aivisCloudSpeakerUuid:
          engine === 'aivisCloud'
            ? prev.tts.aivisCloudSpeakerUuid || ''
            : prev.tts.aivisCloudSpeakerUuid,
        aivisCloudStyleId:
          engine === 'aivisCloud'
            ? prev.tts.aivisCloudStyleId || ''
            : prev.tts.aivisCloudStyleId,
        xaiLanguage:
          engine === 'xai'
            ? prev.tts.xaiLanguage || 'auto'
            : prev.tts.xaiLanguage,
        xaiCodec:
          engine === 'xai' ? prev.tts.xaiCodec || 'mp3' : prev.tts.xaiCodec,
        xaiSampleRate:
          engine === 'xai'
            ? prev.tts.xaiSampleRate || 24000
            : prev.tts.xaiSampleRate,
        xaiBitRate:
          engine === 'xai'
            ? prev.tts.xaiBitRate || 128000
            : prev.tts.xaiBitRate,
        unrealSpeechApiUrl:
          engine === 'unrealSpeech'
            ? prev.tts.unrealSpeechApiUrl || DEFAULT_UNREAL_SPEECH_TTS_ENDPOINT
            : prev.tts.unrealSpeechApiUrl,
        unrealSpeechBitrate:
          engine === 'unrealSpeech'
            ? prev.tts.unrealSpeechBitrate || '192k'
            : prev.tts.unrealSpeechBitrate,
        unrealSpeechCodec:
          engine === 'unrealSpeech'
            ? prev.tts.unrealSpeechCodec || 'libmp3lame'
            : prev.tts.unrealSpeechCodec,
        elevenLabsApiUrl:
          engine === 'elevenLabs'
            ? prev.tts.elevenLabsApiUrl || DEFAULT_ELEVENLABS_TTS_ENDPOINT
            : prev.tts.elevenLabsApiUrl,
        elevenLabsModel:
          engine === 'elevenLabs'
            ? prev.tts.elevenLabsModel || DEFAULT_ELEVENLABS_MODEL
            : prev.tts.elevenLabsModel,
        elevenLabsOutputFormat:
          engine === 'elevenLabs'
            ? prev.tts.elevenLabsOutputFormat ||
              DEFAULT_ELEVENLABS_OUTPUT_FORMAT
            : prev.tts.elevenLabsOutputFormat,
        elevenLabsUseSpeakerBoost:
          engine === 'elevenLabs'
            ? prev.tts.elevenLabsUseSpeakerBoost || 'default'
            : prev.tts.elevenLabsUseSpeakerBoost,
        elevenLabsApplyTextNormalization:
          engine === 'elevenLabs'
            ? prev.tts.elevenLabsApplyTextNormalization || 'default'
            : prev.tts.elevenLabsApplyTextNormalization,
        fishAudioApiUrl:
          engine === 'fishAudio'
            ? prev.tts.fishAudioApiUrl || DEFAULT_FISH_AUDIO_TTS_ENDPOINT
            : prev.tts.fishAudioApiUrl,
        fishAudioVoiceListApiUrl:
          engine === 'fishAudio'
            ? prev.tts.fishAudioVoiceListApiUrl ||
              DEFAULT_FISH_AUDIO_VOICE_LIST_ENDPOINT
            : prev.tts.fishAudioVoiceListApiUrl,
        fishAudioModel:
          engine === 'fishAudio'
            ? prev.tts.fishAudioModel || DEFAULT_FISH_AUDIO_MODEL
            : prev.tts.fishAudioModel,
        fishAudioFormat:
          engine === 'fishAudio'
            ? prev.tts.fishAudioFormat || 'mp3'
            : prev.tts.fishAudioFormat,
        fishAudioSampleRate:
          engine === 'fishAudio'
            ? prev.tts.fishAudioSampleRate || '44100'
            : prev.tts.fishAudioSampleRate,
        fishAudioMp3Bitrate:
          engine === 'fishAudio'
            ? prev.tts.fishAudioMp3Bitrate || '128'
            : prev.tts.fishAudioMp3Bitrate,
        fishAudioLatency:
          engine === 'fishAudio'
            ? prev.tts.fishAudioLatency || 'normal'
            : prev.tts.fishAudioLatency,
        cartesiaApiUrl:
          engine === 'cartesia'
            ? prev.tts.cartesiaApiUrl || DEFAULT_CARTESIA_TTS_ENDPOINT
            : prev.tts.cartesiaApiUrl,
        cartesiaVoiceListApiUrl:
          engine === 'cartesia'
            ? prev.tts.cartesiaVoiceListApiUrl ||
              DEFAULT_CARTESIA_VOICE_LIST_ENDPOINT
            : prev.tts.cartesiaVoiceListApiUrl,
        cartesiaModel:
          engine === 'cartesia'
            ? prev.tts.cartesiaModel || DEFAULT_CARTESIA_MODEL
            : prev.tts.cartesiaModel,
        cartesiaLanguage:
          engine === 'cartesia'
            ? prev.tts.cartesiaLanguage || 'ja'
            : prev.tts.cartesiaLanguage,
        cartesiaOutputContainer:
          engine === 'cartesia'
            ? prev.tts.cartesiaOutputContainer || 'wav'
            : prev.tts.cartesiaOutputContainer,
        cartesiaSampleRate:
          engine === 'cartesia'
            ? prev.tts.cartesiaSampleRate || '44100'
            : prev.tts.cartesiaSampleRate,
        cartesiaMp3Bitrate:
          engine === 'cartesia'
            ? prev.tts.cartesiaMp3Bitrate || '128000'
            : prev.tts.cartesiaMp3Bitrate,
        inworldApiUrl:
          engine === 'inworld'
            ? prev.tts.inworldApiUrl || DEFAULT_INWORLD_TTS_ENDPOINT
            : prev.tts.inworldApiUrl,
        inworldModel:
          engine === 'inworld'
            ? prev.tts.inworldModel || DEFAULT_INWORLD_MODEL
            : prev.tts.inworldModel,
        inworldAudioEncoding:
          engine === 'inworld'
            ? prev.tts.inworldAudioEncoding || DEFAULT_INWORLD_AUDIO_ENCODING
            : prev.tts.inworldAudioEncoding,
        inworldSampleRateHertz:
          engine === 'inworld'
            ? prev.tts.inworldSampleRateHertz ||
              DEFAULT_INWORLD_SAMPLE_RATE_HERTZ
            : prev.tts.inworldSampleRateHertz,
        inworldLanguage:
          engine === 'inworld'
            ? prev.tts.inworldLanguage || DEFAULT_INWORLD_LANGUAGE
            : prev.tts.inworldLanguage,
        inworldDeliveryMode:
          engine === 'inworld'
            ? prev.tts.inworldDeliveryMode || 'default'
            : prev.tts.inworldDeliveryMode,
        deepgramApiUrl: prev.tts.deepgramApiUrl || '/api/deepgram/v2/speak',
        deepgramVoiceListApiUrl:
          prev.tts.deepgramVoiceListApiUrl || '/api/deepgram/v2/models',
        deepgramSpeed: prev.tts.deepgramSpeed || '',
        gradiumModel: engine === 'gradium' ? 'default' : prev.tts.gradiumModel,
        gradiumApiUrl:
          engine === 'gradium'
            ? prev.tts.gradiumApiUrl || DEFAULT_GRADIUM_TTS_ENDPOINT
            : prev.tts.gradiumApiUrl,
        gradiumOutputFormat:
          engine === 'gradium'
            ? prev.tts.gradiumOutputFormat || DEFAULT_GRADIUM_OUTPUT_FORMAT
            : prev.tts.gradiumOutputFormat,
        gradiumTemperature:
          engine === 'gradium'
            ? prev.tts.gradiumTemperature || ''
            : prev.tts.gradiumTemperature,
        gradiumVoiceSimilarity:
          engine === 'gradium'
            ? prev.tts.gradiumVoiceSimilarity || ''
            : prev.tts.gradiumVoiceSimilarity,
        gradiumPaddingBonus:
          engine === 'gradium'
            ? prev.tts.gradiumPaddingBonus || ''
            : prev.tts.gradiumPaddingBonus,
        gradiumRewriteRules:
          engine === 'gradium'
            ? prev.tts.gradiumRewriteRules || ''
            : prev.tts.gradiumRewriteRules,
        openRouterApiUrl:
          engine === 'openRouter'
            ? prev.tts.openRouterApiUrl || DEFAULT_OPENROUTER_TTS_ENDPOINT
            : prev.tts.openRouterApiUrl,
        piperPlusBasePath:
          engine === 'piperPlus'
            ? prev.tts.piperPlusBasePath || DEFAULT_PIPER_PLUS_BASE_PATH
            : prev.tts.piperPlusBasePath,
        piperPlusModelConfigFile:
          engine === 'piperPlus'
            ? prev.tts.piperPlusModelConfigFile ||
              DEFAULT_PIPER_PLUS_MODEL_CONFIG_FILE
            : prev.tts.piperPlusModelConfigFile,
        piperPlusModelFile:
          engine === 'piperPlus'
            ? prev.tts.piperPlusModelFile || DEFAULT_PIPER_PLUS_MODEL_FILE
            : prev.tts.piperPlusModelFile,
        piperPlusVoiceFile:
          engine === 'piperPlus'
            ? prev.tts.piperPlusVoiceFile || DEFAULT_PIPER_PLUS_VOICE_FILE
            : prev.tts.piperPlusVoiceFile,
        piperPlusSpeed:
          engine === 'piperPlus'
            ? prev.tts.piperPlusSpeed || ''
            : prev.tts.piperPlusSpeed,
        piperPlusNoiseScale:
          engine === 'piperPlus'
            ? prev.tts.piperPlusNoiseScale || ''
            : prev.tts.piperPlusNoiseScale,
      },
    }));
  }, []);

  const updateTTSSpeaker = useCallback((speaker: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, speaker },
    }));
  }, []);

  const updateOpenAiCompatibleApiKey = useCallback((key: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, openAiCompatibleApiKey: key },
    }));
  }, []);

  const updateOpenAiCompatibleApiUrl = useCallback((url: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, openAiCompatibleApiUrl: url },
    }));
  }, []);

  const updateOpenAiCompatibleModel = useCallback((model: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, openAiCompatibleModel: model },
    }));
  }, []);

  const updateOpenAiCompatibleSpeed = useCallback((speed: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, openAiCompatibleSpeed: speed },
    }));
  }, []);

  const updateOpenAiCompatibleInstructions = useCallback(
    (instructions: string) => {
      setSettings((prev) => ({
        ...prev,
        tts: { ...prev.tts, openAiCompatibleInstructions: instructions },
      }));
    },
    [],
  );

  const updateGeminiTtsModel = useCallback((model: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, geminiTtsModel: model },
    }));
  }, []);

  const updateGeminiTtsLanguageCode = useCallback((languageCode: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, geminiTtsLanguageCode: languageCode },
    }));
  }, []);

  const updateGeminiTtsPrompt = useCallback((prompt: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, geminiTtsPrompt: prompt },
    }));
  }, []);

  const updateVoicevoxApiUrl = useCallback((url: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, voicevoxApiUrl: url },
    }));
  }, []);

  const updateVoicepeakApiUrl = useCallback((url: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, voicepeakApiUrl: url },
    }));
  }, []);

  const updateAivisSpeechApiUrl = useCallback((url: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, aivisSpeechApiUrl: url },
    }));
  }, []);

  const updateAivisCloudApiKey = useCallback((key: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, aivisCloudApiKey: key },
    }));
  }, []);

  const updateAivisCloudModelUuid = useCallback((modelUuid: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, aivisCloudModelUuid: modelUuid },
    }));
  }, []);

  const updateAivisCloudSpeakerUuid = useCallback((speakerUuid: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, aivisCloudSpeakerUuid: speakerUuid },
    }));
  }, []);

  const updateAivisCloudStyleId = useCallback((styleId: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, aivisCloudStyleId: styleId },
    }));
  }, []);

  const updateMinimaxApiKey = useCallback((key: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, minimaxApiKey: key },
    }));
  }, []);

  const updateMinimaxGroupId = useCallback((groupId: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, minimaxGroupId: groupId },
    }));
  }, []);

  const updateXaiLanguage = useCallback((language: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, xaiLanguage: language },
    }));
  }, []);

  const updateXaiCodec = useCallback((codec: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, xaiCodec: codec },
    }));
  }, []);

  const updateXaiSampleRate = useCallback((sampleRate: number) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, xaiSampleRate: sampleRate },
    }));
  }, []);

  const updateXaiBitRate = useCallback((bitRate: number) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, xaiBitRate: bitRate },
    }));
  }, []);

  // A voice belongs to one preview model, so a model change clears it.
  const updateOpenRouterTtsModel = useCallback(
    (model: '' | OpenRouterTtsModel) => {
      setSettings((prev) => ({
        ...prev,
        tts: { ...prev.tts, openRouterModel: model, speaker: '' },
      }));
    },
    [],
  );

  const updateTtsField = useCallback(
    <TKey extends keyof AppSettings['tts']>(
      key: TKey,
      value: AppSettings['tts'][TKey],
    ) => {
      setSettings((prev) => ({
        ...prev,
        tts: normalizeTtsSettings({ ...prev.tts, [key]: value }),
      }));
    },
    [],
  );

  const updatePiperPlusBasePath = useCallback((basePath: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, piperPlusBasePath: basePath },
    }));
  }, []);

  const updatePiperPlusModelConfigFile = useCallback(
    (modelConfigFile: string) => {
      setSettings((prev) => ({
        ...prev,
        tts: { ...prev.tts, piperPlusModelConfigFile: modelConfigFile },
      }));
    },
    [],
  );

  const updatePiperPlusModelFile = useCallback((modelFile: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, piperPlusModelFile: modelFile },
    }));
  }, []);

  const updatePiperPlusVoiceFile = useCallback((voiceFile: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, piperPlusVoiceFile: voiceFile },
    }));
  }, []);

  const updatePiperPlusSpeed = useCallback((speed: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, piperPlusSpeed: speed },
    }));
  }, []);

  const updatePiperPlusNoiseScale = useCallback((noiseScale: string) => {
    setSettings((prev) => ({
      ...prev,
      tts: { ...prev.tts, piperPlusNoiseScale: noiseScale },
    }));
  }, []);

  const updateVisualBackgroundMode = useCallback(
    (backgroundMode: AppSettings['visual']['backgroundMode']) => {
      setSettings((prev) => ({
        ...prev,
        visual: { ...prev.visual, backgroundMode },
      }));
    },
    [],
  );

  const updateVisualLayoutMode = useCallback(
    (layoutMode: AppSettings['visual']['layoutMode']) => {
      setSettings((prev) => ({
        ...prev,
        visual: { ...prev.visual, layoutMode },
      }));
    },
    [],
  );

  const updateVisualShowInputInBroadcast = useCallback(
    (showInputInBroadcast: boolean) => {
      setSettings((prev) => ({
        ...prev,
        visual: { ...prev.visual, showInputInBroadcast },
      }));
    },
    [],
  );

  const updateVisualIdleMotionEnabled = useCallback(
    (idleMotionEnabled: boolean) => {
      setSettings((prev) => ({
        ...prev,
        visual: { ...prev.visual, idleMotionEnabled },
      }));
    },
    [],
  );

  const updateVisualPuruPuruReactionControlMode = useCallback(
    (purupuruReactionControlMode: PuruPuruReactionControlMode) => {
      setSettings((prev) => ({
        ...prev,
        visual: { ...prev.visual, purupuruReactionControlMode },
      }));
    },
    [],
  );

  const updateVisualPuruPuruEmotionEffect = useCallback(
    (
      emotion: PuruPuruReactionEmotion,
      effect: PuruPuruEmotionEffect | null,
    ) => {
      setSettings((prev) => ({
        ...prev,
        visual: {
          ...prev.visual,
          purupuruEmotionEffectMap: {
            ...prev.visual.purupuruEmotionEffectMap,
            [emotion]: effect,
          },
        },
      }));
    },
    [],
  );

  const resetVisualPuruPuruEmotionEffectMap = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      visual: {
        ...prev.visual,
        purupuruEmotionEffectMap: { ...DEFAULT_PURUPURU_EMOTION_EFFECT_MAP },
      },
    }));
  }, []);

  const updateVisualAvatarView = useCallback(
    (avatarView: AvatarViewTransform) => {
      const normalized = normalizeAvatarViewTransform(avatarView);
      setSettings((prev) => ({
        ...prev,
        visual: {
          ...prev.visual,
          avatarViewX: normalized.x,
          avatarViewY: normalized.y,
          avatarViewScale: normalized.scale,
        },
      }));
    },
    [],
  );

  const resetVisualAvatarView = useCallback(() => {
    updateVisualAvatarView({ x: 0, y: 0, scale: 1 });
  }, [updateVisualAvatarView]);

  const updateVisualPuruPuruEffectAnchor = useCallback(
    (profileId: string, anchor: PuruPuruEffectAnchor) => {
      if (!profileId) return;
      const normalized = normalizePuruPuruEffectAnchor(anchor);
      setSettings((prev) => {
        const entries = Object.entries(
          prev.visual.purupuruEffectAnchors,
        ).filter(([key]) => key !== profileId);
        entries.push([profileId, normalized]);
        return {
          ...prev,
          visual: {
            ...prev.visual,
            purupuruEffectAnchors: Object.fromEntries(
              entries.slice(-MAX_PURUPURU_EFFECT_ANCHOR_PROFILES),
            ),
          },
        };
      });
    },
    [],
  );

  const resetVisualPuruPuruEffectAnchor = useCallback((profileId: string) => {
    if (!profileId) return;
    setSettings((prev) => {
      const remaining = { ...prev.visual.purupuruEffectAnchors };
      delete remaining[profileId];
      return {
        ...prev,
        visual: { ...prev.visual, purupuruEffectAnchors: remaining },
      };
    });
  }, []);

  const updateScreenVisionDeviceId = useCallback((deviceId: string) => {
    setSettings((prev) => ({
      ...prev,
      screenVision: { ...prev.screenVision, deviceId },
    }));
  }, []);

  const updateScreenVisionPrompt = useCallback((prompt: string) => {
    setSettings((prev) => ({
      ...prev,
      screenVision: { ...prev.screenVision, prompt },
    }));
  }, []);

  const updateScreenVisionAutoIntervalMs = useCallback(
    (autoIntervalMs: number) => {
      setSettings((prev) => ({
        ...prev,
        screenVision: { ...prev.screenVision, autoIntervalMs },
      }));
    },
    [],
  );

  const updateScreenVisionEnabled = useCallback((enabled: boolean) => {
    setSettings((prev) => ({
      ...prev,
      screenVision: { ...prev.screenVision, enabled },
    }));
  }, []);

  const updateStreamPlatform = useCallback(
    (platform: StreamingPlatformOption) => {
      setSettings((prev) => ({
        ...prev,
        stream: { ...prev.stream, platform },
      }));
    },
    [],
  );

  const updateYoutubeApiKey = useCallback((youtubeApiKey: string) => {
    setSettings((prev) => ({
      ...prev,
      stream: { ...prev.stream, youtubeApiKey },
    }));
  }, []);

  const updateYoutubeLiveId = useCallback((youtubeLiveId: string) => {
    setSettings((prev) => ({
      ...prev,
      stream: { ...prev.stream, youtubeLiveId },
    }));
  }, []);

  const updateYoutubeEnabled = useCallback((youtubeEnabled: boolean) => {
    setSettings((prev) => ({
      ...prev,
      stream: { ...prev.stream, youtubeEnabled },
    }));
  }, []);

  const updateYoutubeCommentIntervalMs = useCallback(
    (youtubeCommentIntervalMs: number) => {
      setSettings((prev) => ({
        ...prev,
        stream: { ...prev.stream, youtubeCommentIntervalMs },
      }));
    },
    [],
  );

  const updateTwitchClientId = useCallback((twitchClientId: string) => {
    setSettings((prev) => ({
      ...prev,
      stream: { ...prev.stream, twitchClientId },
    }));
  }, []);

  const updateTwitchAccessToken = useCallback((twitchAccessToken: string) => {
    setSettings((prev) => ({
      ...prev,
      stream: { ...prev.stream, twitchAccessToken },
    }));
  }, []);

  const updateTwitchChannel = useCallback((twitchChannel: string) => {
    setSettings((prev) => ({
      ...prev,
      stream: { ...prev.stream, twitchChannel },
    }));
  }, []);

  const updateTwitchEnabled = useCallback((twitchEnabled: boolean) => {
    setSettings((prev) => ({
      ...prev,
      stream: { ...prev.stream, twitchEnabled },
    }));
  }, []);

  const updateTwitchCommentIntervalMs = useCallback(
    (twitchCommentIntervalMs: number) => {
      setSettings((prev) => ({
        ...prev,
        stream: { ...prev.stream, twitchCommentIntervalMs },
      }));
    },
    [],
  );

  const updateCommentIntelligenceEnabled = useCallback((enabled: boolean) => {
    setSettings((prev) => ({
      ...prev,
      commentIntelligence: { ...prev.commentIntelligence, enabled },
    }));
  }, []);

  const updateCommentIntelligenceMode = useCallback(
    (mode: AppSettings['commentIntelligence']['mode']) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: { ...prev.commentIntelligence, mode },
      }));
    },
    [],
  );

  const updateCommentIntelligenceJev = useCallback(
    (
      patch: Partial<
        Pick<
          AppSettings['commentIntelligence'],
          'analysisEngine' | 'jevTransport' | 'typesafeApiKey'
        >
      >,
    ) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: { ...prev.commentIntelligence, ...patch },
      }));
    },
    [],
  );

  const updateCommentIntelligenceStreamTopic = useCallback(
    (streamTopic: string) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: { ...prev.commentIntelligence, streamTopic },
      }));
    },
    [],
  );

  const updateCommentIntelligenceStreamTitle = useCallback(
    (streamTitle: string) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: { ...prev.commentIntelligence, streamTitle },
      }));
    },
    [],
  );

  const updateCommentIntelligenceTopicFilter = useCallback(
    (topicFilter: AppSettings['commentIntelligence']['topicFilter']) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: { ...prev.commentIntelligence, topicFilter },
      }));
    },
    [],
  );

  const updateCommentIntelligenceAnalysisIntervalMs = useCallback(
    (analysisIntervalMs: number) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: {
          ...prev.commentIntelligence,
          analysisIntervalMs: normalizePositiveInteger(
            analysisIntervalMs,
            getDefaultSettings().commentIntelligence.analysisIntervalMs,
          ),
        },
      }));
    },
    [],
  );

  const updateCommentIntelligenceMaxCommentsPerBatch = useCallback(
    (maxCommentsPerBatch: number) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: {
          ...prev.commentIntelligence,
          maxCommentsPerBatch: normalizePositiveInteger(
            maxCommentsPerBatch,
            getDefaultSettings().commentIntelligence.maxCommentsPerBatch,
          ),
        },
      }));
    },
    [],
  );

  const updateCommentIntelligenceMinCommentsForLLMAnalysis = useCallback(
    (minCommentsForLLMAnalysis: number) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: {
          ...prev.commentIntelligence,
          minCommentsForLLMAnalysis: normalizePositiveInteger(
            minCommentsForLLMAnalysis,
            getDefaultSettings().commentIntelligence.minCommentsForLLMAnalysis,
          ),
        },
      }));
    },
    [],
  );

  const updateCommentIntelligenceBlockHighRiskViewers = useCallback(
    (blockHighRiskViewers: boolean) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: {
          ...prev.commentIntelligence,
          blockHighRiskViewers,
        },
      }));
    },
    [],
  );

  const updateCommentIntelligenceViewerBlockDurationMs = useCallback(
    (viewerBlockDurationMs: number) => {
      setSettings((prev) => ({
        ...prev,
        commentIntelligence: {
          ...prev.commentIntelligence,
          viewerBlockDurationMs: normalizePositiveInteger(
            viewerBlockDurationMs,
            getDefaultSettings().commentIntelligence.viewerBlockDurationMs,
          ),
        },
      }));
    },
    [],
  );

  const updateManneriEnabled = useCallback((enabled: boolean) => {
    setSettings((prev) => ({
      ...prev,
      manneri: { ...prev.manneri, enabled },
    }));
  }, []);

  const updateKizunaEnabled = useCallback((enabled: boolean) => {
    setSettings((prev) => ({
      ...prev,
      kizuna: { ...prev.kizuna, enabled },
    }));
  }, []);

  const updateManneriSimilarityThreshold = useCallback(
    (similarityThreshold: number) => {
      setSettings((prev) => ({
        ...prev,
        manneri: {
          ...prev.manneri,
          similarityThreshold: Math.min(1, Math.max(0.1, similarityThreshold)),
        },
      }));
    },
    [],
  );

  const updateManneriLookbackWindow = useCallback((lookbackWindow: number) => {
    setSettings((prev) => ({
      ...prev,
      manneri: {
        ...prev.manneri,
        lookbackWindow: normalizePositiveInteger(
          lookbackWindow,
          getDefaultSettings().manneri.lookbackWindow,
        ),
      },
    }));
  }, []);

  const updateManneriInterventionCooldownMs = useCallback(
    (interventionCooldownMs: number) => {
      setSettings((prev) => ({
        ...prev,
        manneri: {
          ...prev.manneri,
          interventionCooldownMs: normalizePositiveInteger(
            interventionCooldownMs,
            getDefaultSettings().manneri.interventionCooldownMs,
          ),
        },
      }));
    },
    [],
  );

  const updateManneriMinMessageLength = useCallback(
    (minMessageLength: number) => {
      setSettings((prev) => ({
        ...prev,
        manneri: {
          ...prev.manneri,
          minMessageLength: normalizePositiveInteger(
            minMessageLength,
            getDefaultSettings().manneri.minMessageLength,
          ),
        },
      }));
    },
    [],
  );

  const updateLocalVoiceInput = useCallback(
    (local: LocalVoiceInputSettings) => {
      setSettings((prev) => ({
        ...prev,
        voiceInput: { ...prev.voiceInput, local: { ...local } },
      }));
    },
    [],
  );

  const updateVoiceInputMode = useCallback((mode: VoiceInputMode) => {
    setSettings((prev) => ({
      ...prev,
      voiceInput: { ...prev.voiceInput, mode },
    }));
  }, []);

  const updateVoiceInputService = useCallback((service: VoiceInputService) => {
    setSettings((prev) => ({
      ...prev,
      voiceInput: { ...prev.voiceInput, service },
    }));
  }, []);

  const getApiKeyForProvider = useCallback(
    (provider: ChatProviderOption): string => {
      if (provider === 'gemini-nano') {
        return '';
      }
      return settings.llm.apiKeys[provider as ApiKeyProvider] || '';
    },
    [settings.llm.apiKeys],
  );

  return {
    settings,
    availableModels,
    catalog,
    updateLocalVoiceInput,
    updateVoiceInputMode,
    updateVoiceInputService,
    updateLLMProvider,
    updateLLMModel,
    updateLLMSystemPrompt,
    updateLLMApiKey,
    updateLLMEndpoint,
    updateOpenAICompatibleReasoningEffort,
    updateXaiReasoningEffort,
    updateTTSEngine,
    updateTTSSpeaker,
    updateOpenAiCompatibleApiKey,
    updateOpenAiCompatibleApiUrl,
    updateOpenAiCompatibleModel,
    updateOpenAiCompatibleSpeed,
    updateOpenAiCompatibleInstructions,
    updateGeminiTtsModel,
    updateGeminiTtsLanguageCode,
    updateGeminiTtsPrompt,
    updateVoicevoxApiUrl,
    updateVoicepeakApiUrl,
    updateAivisSpeechApiUrl,
    updateAivisCloudApiKey,
    updateAivisCloudModelUuid,
    updateAivisCloudSpeakerUuid,
    updateAivisCloudStyleId,
    updateMinimaxApiKey,
    updateMinimaxGroupId,
    updateXaiLanguage,
    updateXaiCodec,
    updateXaiSampleRate,
    updateXaiBitRate,
    updateTtsField,
    updateOpenRouterTtsModel,
    updatePiperPlusBasePath,
    updatePiperPlusModelConfigFile,
    updatePiperPlusModelFile,
    updatePiperPlusVoiceFile,
    updatePiperPlusSpeed,
    updatePiperPlusNoiseScale,
    updateVisualBackgroundMode,
    updateVisualLayoutMode,
    updateVisualShowInputInBroadcast,
    updateVisualIdleMotionEnabled,
    updateVisualPuruPuruReactionControlMode,
    updateVisualPuruPuruEmotionEffect,
    resetVisualPuruPuruEmotionEffectMap,
    updateVisualAvatarView,
    resetVisualAvatarView,
    updateVisualPuruPuruEffectAnchor,
    resetVisualPuruPuruEffectAnchor,
    updateScreenVisionDeviceId,
    updateScreenVisionPrompt,
    updateScreenVisionAutoIntervalMs,
    updateScreenVisionEnabled,
    updateStreamPlatform,
    updateYoutubeApiKey,
    updateYoutubeLiveId,
    updateYoutubeEnabled,
    updateYoutubeCommentIntervalMs,
    updateTwitchClientId,
    updateTwitchAccessToken,
    updateTwitchChannel,
    updateTwitchEnabled,
    updateTwitchCommentIntervalMs,
    updateCommentIntelligenceEnabled,
    updateCommentIntelligenceMode,
    updateCommentIntelligenceJev,
    updateCommentIntelligenceStreamTopic,
    updateCommentIntelligenceStreamTitle,
    updateCommentIntelligenceTopicFilter,
    updateCommentIntelligenceAnalysisIntervalMs,
    updateCommentIntelligenceMaxCommentsPerBatch,
    updateCommentIntelligenceMinCommentsForLLMAnalysis,
    updateCommentIntelligenceBlockHighRiskViewers,
    updateCommentIntelligenceViewerBlockDurationMs,
    updateManneriEnabled,
    updateManneriSimilarityThreshold,
    updateManneriLookbackWindow,
    updateManneriInterventionCooldownMs,
    updateManneriMinMessageLength,
    updateKizunaEnabled,
    getApiKeyForProvider,
  };
}
