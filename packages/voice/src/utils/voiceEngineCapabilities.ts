import type {
  VoiceEngineCapabilities,
  VoiceRuntime,
} from '../types/capabilities.js';
import type { VoiceEngineType } from '../types/voiceEngine.js';

const CLOUD_ENGINES = new Set<VoiceEngineType>([
  'openai',
  'xai',
  'openRouter',
  'unrealSpeech',
  'elevenLabs',
  'fishAudio',
  'cartesia',
  'deepgram',
  'inworld',
  'gradium',
  'aniwaffle',
  'geminiTts',
  'aivisCloud',
  'minimax',
]);

const CUSTOM_ENDPOINT_ENGINES = new Set<VoiceEngineType>([
  'voicevox',
  'voicepeak',
  'aivisSpeech',
  'openaiCompatible',
  'openRouter',
  'unrealSpeech',
  'elevenLabs',
  'fishAudio',
  'cartesia',
  'deepgram',
  'inworld',
  'gradium',
  'aniwaffle',
  'geminiTts',
]);

const VOICE_LIST_ENGINES = new Set<VoiceEngineType>([
  'voicevox',
  'xai',
  'openRouter',
  'elevenLabs',
  'fishAudio',
  'cartesia',
  'deepgram',
  'inworld',
  'gradium',
  'aniwaffle',
  'aivisSpeech',
  'aivisCloud',
  'webSpeech',
]);

const EMOTION_ENGINES = new Set<VoiceEngineType>([
  'voicevox',
  'voicepeak',
  'aivisSpeech',
  'aivisCloud',
  'minimax',
  'aniwaffle',
  'none',
]);

const RUNTIME_BY_ENGINE: Record<VoiceEngineType, VoiceRuntime[]> = {
  voicevox: ['browser', 'node', 'server'],
  voicepeak: ['browser', 'node', 'server'],
  openai: ['browser', 'node', 'server'],
  openRouter: ['browser', 'node', 'server'],
  xai: ['browser', 'node', 'server'],
  unrealSpeech: ['browser', 'node', 'server'],
  elevenLabs: ['browser', 'node', 'server'],
  fishAudio: ['browser', 'node', 'server'],
  cartesia: ['browser', 'node', 'server'],
  // Browser consumers use a same-origin proxy; hosted Flux CORS is not assumed.
  deepgram: ['browser', 'node', 'server'],
  inworld: ['browser', 'node', 'server'],
  gradium: ['browser', 'node', 'server'],
  aniwaffle: ['browser', 'node', 'server'],
  geminiTts: ['browser', 'node', 'server'],
  openaiCompatible: ['browser', 'node', 'server'],
  aivisSpeech: ['browser', 'node', 'server'],
  aivisCloud: ['browser', 'node', 'server'],
  minimax: ['browser', 'node', 'server'],
  piperPlus: ['browser'],
  komeTts: ['browser', 'node', 'server'],
  mameTts: ['browser', 'node', 'server'],
  awaTts: ['browser', 'node', 'server'],
  tsubuTts: ['browser', 'node', 'server'],
  chibiTts: ['browser', 'node', 'server'],
  webSpeech: ['browser'],
  none: ['browser', 'node', 'server'],
};

export function getVoiceEngineCapabilities(
  engineType: VoiceEngineType,
): VoiceEngineCapabilities {
  return {
    engineType,
    requiresApiKey: CLOUD_ENGINES.has(engineType),
    supportsEmotion: EMOTION_ENGINES.has(engineType),
    supportsVoiceList: VOICE_LIST_ENGINES.has(engineType),
    supportsCustomEndpoint: CUSTOM_ENDPOINT_ENGINES.has(engineType),
    runtimes: [...RUNTIME_BY_ENGINE[engineType]],
  };
}

export function getAllVoiceEngineCapabilities(): VoiceEngineCapabilities[] {
  return (Object.keys(RUNTIME_BY_ENGINE) as VoiceEngineType[]).map(
    getVoiceEngineCapabilities,
  );
}
