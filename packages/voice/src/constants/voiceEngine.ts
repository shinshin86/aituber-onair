export const VOICE_VOX_API_URL = 'http://localhost:50021';
export const VOICEPEAK_API_URL = 'http://localhost:20202';
export const AIVIS_SPEECH_API_URL = 'http://localhost:10101';
export const OPENAI_TTS_API_URL = 'https://api.openai.com/v1/audio/speech';
export const OPENROUTER_TTS_API_URL =
  'https://openrouter.ai/api/v1/audio/speech';
export const OPENROUTER_MODELS_API_URL = 'https://openrouter.ai/api/v1/models';
export const XAI_TTS_API_URL = 'https://api.x.ai/v1/tts';
export const XAI_VOICES_API_URL = 'https://api.x.ai/v1/tts/voices';
export const UNREAL_SPEECH_TTS_API_URL =
  'https://api.v8.unrealspeech.com/stream';
export const ELEVENLABS_TTS_API_URL =
  'https://api.elevenlabs.io/v1/text-to-speech';
export const ELEVENLABS_VOICES_API_URL = 'https://api.elevenlabs.io/v2/voices';
export const FISH_AUDIO_TTS_API_URL = 'https://api.fish.audio/v1/tts';
export const FISH_AUDIO_MODELS_API_URL = 'https://api.fish.audio/model';
export const CARTESIA_TTS_API_URL = 'https://api.cartesia.ai/tts/bytes';
export const CARTESIA_VOICES_API_URL = 'https://api.cartesia.ai/voices';
export const DEEPGRAM_TTS_API_URL = 'https://api.deepgram.com/v2/speak';
export const DEEPGRAM_VOICES_API_URL = 'https://api.deepgram.com/v2/models';
/** Featured English voice used by Deepgram's Flux batch getting-started guide. */
export const DEEPGRAM_DEFAULT_VOICE = 'flux-haley-en';
export const INWORLD_TTS_API_URL = 'https://api.inworld.ai/tts/v1/voice';
export const INWORLD_VOICES_API_URL = 'https://api.inworld.ai/voices/v1/voices';
export const GRADIUM_TTS_API_URL = 'https://api.gradium.ai/api/post/speech/tts';
export const GRADIUM_VOICES_API_URL = 'https://api.gradium.ai/api/voices/';
export const ANIWAFFLE_TTS_API_URL = 'https://aniwaffle.com/v1/tts';
export const ANIWAFFLE_VOICES_API_URL = 'https://aniwaffle.com/v1/voices';
export const OPENAI_COMPATIBLE_TTS_API_URL =
  'http://localhost:8880/v1/audio/speech';

// MiniMax API endpoints
export const MINIMAX_GLOBAL_API_URL = 'https://api.minimax.io/v1/t2a_v2';
export const MINIMAX_CHINA_API_URL = 'https://api.minimaxi.com/v1/t2a_v2';

// Deprecated: MiniMax currently documents system voice IDs instead of exposing
// a confirmed dynamic voice-list API. These endpoints are kept for backward
// compatibility but should not be used for new integrations.
export const MINIMAX_GLOBAL_VOICE_LIST_URL =
  'https://api.minimax.io/v1/query/tts_speakers';
export const MINIMAX_CHINA_VOICE_LIST_URL =
  'https://api.minimaxi.com/v1/query/tts_speakers';

// Aivis Cloud API endpoint
export const AIVIS_CLOUD_API_URL =
  'https://api.aivis-project.com/v1/tts/synthesize';
export const AIVIS_CLOUD_AIVM_MODELS_SEARCH_API_URL =
  'https://api.aivis-project.com/v1/aivm-models/search';

// Gemini TTS API endpoint
export const GEMINI_TTS_API_URL =
  'https://generativelanguage.googleapis.com/v1beta';

/** Pinned jsDelivr directory for the awa-tts WASM files and models. */
export const AWA_TTS_BASE_URL =
  'https://cdn.jsdelivr.net/gh/sizumita/awa-tts@cb7086c5cc52079a0382aaed4d91ced353202828/web/';
