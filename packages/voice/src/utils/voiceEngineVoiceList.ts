import {
  AIVIS_CLOUD_AIVM_MODELS_SEARCH_API_URL,
  ANIWAFFLE_VOICES_API_URL,
  AIVIS_SPEECH_API_URL,
  CARTESIA_VOICES_API_URL,
  DEEPGRAM_VOICES_API_URL,
  ELEVENLABS_VOICES_API_URL,
  FISH_AUDIO_MODELS_API_URL,
  GRADIUM_VOICES_API_URL,
  INWORLD_VOICES_API_URL,
  OPENROUTER_MODELS_API_URL,
  VOICE_VOX_API_URL,
  XAI_VOICES_API_URL,
} from '../constants/voiceEngine.js';
import type {
  VoiceEngineVoice,
  VoiceEngineVoiceListOptions,
} from '../types/capabilities.js';
import type { VoiceEngineType } from '../types/voiceEngine.js';
import { getDeepgramFluxVoiceLanguage } from '../engines/internal/deepgram.js';
import { fetchWithTimeout } from '../engines/internal/utils.js';
import {
  isOpenRouterVoice,
  requireOpenRouterModel,
  resolveOpenRouterUrl,
} from '../engines/internal/openRouter.js';
import { getWebSpeechVoiceList } from '../engines/WebSpeechEngine.js';

interface LocalSpeakerStyleResponse {
  id: number | string;
  name: string;
}

interface LocalSpeakerResponse {
  name: string;
  styles?: LocalSpeakerStyleResponse[];
}

interface XaiVoiceResponse {
  voice_id: string;
  name: string;
}

interface XaiVoiceListResponse {
  voices?: XaiVoiceResponse[];
}

interface AniwaffleVoiceListResponse {
  voices?: { id: string; name: string }[];
}

interface ElevenLabsVoiceResponse {
  voice_id: string;
  name: string;
  category?: string;
}

interface ElevenLabsVoiceListResponse {
  voices?: ElevenLabsVoiceResponse[];
}

interface FishAudioVoiceResponse {
  _id: string;
  title: string;
  languages?: string[];
  author?: { nickname?: string };
}

interface FishAudioVoiceListResponse {
  total?: number;
  items?: FishAudioVoiceResponse[];
  has_more?: boolean;
}

function createVoiceListUrl(endpoint: string): URL {
  const browserBaseUrl =
    typeof globalThis.location?.href === 'string'
      ? globalThis.location.href
      : undefined;
  return new URL(endpoint, browserBaseUrl);
}

interface CartesiaVoiceResponse {
  id: string;
  name: string;
  tagline?: string;
  gender?: string;
  language?: string;
  country?: string;
}

interface CartesiaVoiceListResponse {
  data?: CartesiaVoiceResponse[];
  has_more?: boolean;
  next_page?: string | null;
}

interface InworldVoiceResponse {
  voiceId: string;
  displayName?: string;
  langCode?: string;
  promptLanguages?: string[];
  gender?: string;
}

interface DeepgramVoiceResponse {
  canonical_name: string;
  name: string;
  languages?: string[];
  metadata?: {
    accent?: string;
    display_name?: string;
    sample?: string;
    tags?: string[];
  };
}

interface DeepgramModelListResponse {
  tts?: DeepgramVoiceResponse[];
}

interface InworldVoiceListResponse {
  voices?: InworldVoiceResponse[];
  nextPageToken?: string;
}

interface GradiumVoiceResponse {
  uid: string;
  name: string;
  is_catalog?: boolean;
  is_pro_clone?: boolean;
  language?: string | null;
}

interface AivisCloudStyleResponse {
  local_id: number;
  name: string;
}

interface AivisCloudSpeakerResponse {
  aivm_speaker_uuid: string;
  name: string;
  supported_languages?: string[];
  styles?: AivisCloudStyleResponse[];
}

interface AivisCloudModelResponse {
  aivm_model_uuid: string;
  name: string;
  category?: string;
  voice_timbre?: string;
  speakers?: AivisCloudSpeakerResponse[];
}

interface AivisCloudModelSearchResponse {
  aivm_models?: AivisCloudModelResponse[];
}

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function requireApiKey(engineName: string, apiKey?: string): string {
  const trimmed = apiKey?.trim();

  if (!trimmed) {
    throw new Error(`${engineName} API key is required`);
  }

  return trimmed;
}

function requireApiUrl(defaultApiUrl: string, apiUrl?: string): string {
  const normalizedApiUrl = trimTrailingSlash(apiUrl?.trim() || defaultApiUrl);

  if (!normalizedApiUrl) {
    throw new Error('API URL is required');
  }

  return normalizedApiUrl;
}

async function fetchJson<T>(
  url: string,
  init: RequestInit,
  errorLabel: string,
): Promise<T> {
  const response = await fetchWithTimeout(url, init);

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(
      errorText
        ? `Failed to fetch ${errorLabel}: ${response.status} - ${errorText}`
        : `Failed to fetch ${errorLabel}: ${response.status} ${response.statusText}`,
    );
  }

  return (await response.json()) as T;
}

function isNonEmptyString(value?: string): value is string {
  return Boolean(value);
}

function formatInworldLanguage(voice: InworldVoiceResponse): string {
  const languages = [voice.langCode, ...(voice.promptLanguages ?? [])].filter(
    isNonEmptyString,
  );
  const uniqueLanguages = Array.from(
    new Set(
      languages.map((language) =>
        language.includes('_') ? language.replace('_', '-') : language,
      ),
    ),
  );

  return uniqueLanguages.join(', ') || 'unknown';
}

function isJapaneseInworldVoice(voice: InworldVoiceResponse): boolean {
  const languages = [voice.langCode, ...(voice.promptLanguages ?? [])]
    .filter(isNonEmptyString)
    .map((language) => language.toLowerCase().replace('_', '-'));

  return languages.some((language) => language.startsWith('ja'));
}

async function getLocalSpeakerList(
  engineType: 'voicevox' | 'aivisSpeech',
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const defaultApiUrl =
    engineType === 'voicevox' ? VOICE_VOX_API_URL : AIVIS_SPEECH_API_URL;
  const apiUrl = requireApiUrl(defaultApiUrl, options.apiUrl);
  const speakers = await fetchJson<LocalSpeakerResponse[]>(
    `${apiUrl}/speakers`,
    { method: 'GET' },
    'speakers',
  );

  return speakers.flatMap((voice) =>
    (voice.styles ?? []).map((style) => ({
      id: String(style.id),
      label: `${voice.name} - ${style.name}`,
    })),
  );
}

async function getOpenRouterVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const model = requireOpenRouterModel(options.openRouterModel);
  const url = resolveOpenRouterUrl(
    options.openRouterModelsApiUrl?.trim() ||
      options.voiceListApiUrl?.trim() ||
      OPENROUTER_MODELS_API_URL,
  );
  url.searchParams.set('output_modalities', 'speech');
  const apiKey = options.apiKey?.trim();
  const result = await fetchJson<{ data?: unknown }>(
    url.toString(),
    {
      method: 'GET',
      headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
    },
    'OpenRouter voices',
  );
  if (!Array.isArray(result?.data)) {
    throw new Error(
      'Invalid OpenRouter models response: data must be an array',
    );
  }
  const selected = result.data.find(
    (entry) => entry && typeof entry === 'object' && entry.id === model,
  );
  if (!selected || !Array.isArray(selected.supported_voices)) {
    throw new Error(`OpenRouter voice list is unavailable for model: ${model}`);
  }
  const voices = Array.from(
    new Set<string>(
      selected.supported_voices.filter((voice: unknown) =>
        isOpenRouterVoice(voice, model),
      ),
    ),
  );
  return voices.map((id) => ({
    id,
    label: id,
    metadata: {
      model,
      ...(model.startsWith('microsoft/')
        ? { language: id.split(':')[0].split('-').slice(0, 2).join('-') }
        : {}),
    },
  }));
}

async function getXaiVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const apiKey = requireApiKey('xAI', options.apiKey);
  const url = options.voiceListApiUrl?.trim() || XAI_VOICES_API_URL;
  const result = await fetchJson<XaiVoiceListResponse>(
    url,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    },
    'speakers',
  );

  return (result.voices ?? []).map((voice) => ({
    id: voice.voice_id,
    label: voice.name,
  }));
}

async function getAniwaffleVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const apiKey = requireApiKey('Aniwaffle', options.apiKey);
  const url = options.voiceListApiUrl?.trim() || ANIWAFFLE_VOICES_API_URL;
  const result = await fetchJson<AniwaffleVoiceListResponse>(
    url,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    },
    'speakers',
  );

  return (result.voices ?? []).map((voice) => ({
    id: voice.id,
    label: voice.name,
  }));
}

async function getElevenLabsVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const apiKey = requireApiKey('ElevenLabs', options.apiKey);
  const url = options.voiceListApiUrl?.trim() || ELEVENLABS_VOICES_API_URL;
  const result = await fetchJson<ElevenLabsVoiceListResponse>(
    url,
    {
      method: 'GET',
      headers: {
        'xi-api-key': apiKey,
      },
    },
    'speakers',
  );

  return (result.voices ?? []).map((voice) => ({
    id: voice.voice_id,
    label: voice.category ? `${voice.name} (${voice.category})` : voice.name,
    metadata: voice.category ? { category: voice.category } : undefined,
  }));
}

async function getFishAudioVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const apiKey = requireApiKey('Fish Audio', options.apiKey);
  const requestedLimit = options.limit ?? 100;
  const maxResults = Number.isFinite(requestedLimit)
    ? Math.max(1, Math.floor(requestedLimit))
    : 100;
  const requestedPageSize = options.pageSize ?? Math.min(100, maxResults);
  const pageSize = Number.isFinite(requestedPageSize)
    ? Math.min(100, Math.max(1, Math.floor(requestedPageSize)))
    : Math.min(100, maxResults);
  const maxPages = Math.ceil(maxResults / pageSize);
  const voices: FishAudioVoiceResponse[] = [];
  const seenVoiceIds = new Set<string>();

  for (let pageNumber = 1; pageNumber <= maxPages; pageNumber += 1) {
    const url = createVoiceListUrl(
      options.voiceListApiUrl?.trim() || FISH_AUDIO_MODELS_API_URL,
    );
    url.searchParams.set('page_size', String(pageSize));
    url.searchParams.set('page_number', String(pageNumber));
    if (options.language && options.language !== 'all') {
      url.searchParams.set('language', options.language);
    }

    const result = await fetchJson<FishAudioVoiceListResponse>(
      url.toString(),
      {
        method: 'GET',
        headers: { Authorization: `Bearer ${apiKey}` },
      },
      'speakers',
    );

    const items = result.items ?? [];
    let addedVoiceCount = 0;
    for (const voice of items) {
      if (seenVoiceIds.has(voice._id)) {
        continue;
      }

      seenVoiceIds.add(voice._id);
      voices.push(voice);
      addedVoiceCount += 1;
    }

    const reachedReportedTotal =
      typeof result.total === 'number' && voices.length >= result.total;
    if (
      !result.has_more ||
      items.length === 0 ||
      addedVoiceCount === 0 ||
      reachedReportedTotal ||
      voices.length >= maxResults
    ) {
      break;
    }
  }

  return voices.slice(0, maxResults).map((voice) => {
    const languages = voice.languages?.join(', ');
    const details = [languages, voice.author?.nickname]
      .filter(Boolean)
      .join(' / ');
    return {
      id: voice._id,
      label: details ? `${voice.title} (${details})` : voice.title,
      metadata: {
        ...(languages ? { languages } : {}),
        ...(voice.author?.nickname ? { author: voice.author.nickname } : {}),
      },
    };
  });
}

async function getCartesiaVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const apiKey = requireApiKey('Cartesia', options.apiKey);
  const pageSize = Math.min(100, Math.max(1, options.pageSize ?? 100));
  const voices: CartesiaVoiceResponse[] = [];
  let startingAfter = '';

  do {
    const url = createVoiceListUrl(
      options.voiceListApiUrl?.trim() || CARTESIA_VOICES_API_URL,
    );
    url.searchParams.set('limit', String(pageSize));
    if (options.language && options.language !== 'all') {
      url.searchParams.set('language', options.language);
    }
    if (startingAfter) {
      url.searchParams.set('starting_after', startingAfter);
    }

    const result = await fetchJson<CartesiaVoiceListResponse>(
      url.toString(),
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Cartesia-Version': '2026-03-01',
        },
      },
      'speakers',
    );

    voices.push(...(result.data ?? []));
    startingAfter = result.has_more ? (result.next_page ?? '') : '';
  } while (startingAfter);

  return voices
    .sort((a, b) => {
      const japanesePriority =
        Number(b.language === 'ja') - Number(a.language === 'ja');
      return japanesePriority || a.name.localeCompare(b.name);
    })
    .map((voice) => {
      const details = [voice.tagline, voice.language, voice.country]
        .filter(Boolean)
        .join(' / ');
      return {
        id: voice.id,
        label: details ? `${voice.name} (${details})` : voice.name,
        metadata: {
          ...(voice.language ? { language: voice.language } : {}),
          ...(voice.gender ? { gender: voice.gender } : {}),
          ...(voice.country ? { country: voice.country } : {}),
        },
      };
    });
}

async function getDeepgramVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  // Flux voices are listed by the public v2 model catalog, which does not require a key. Keep credentials out of this request.
  const url = options.voiceListApiUrl?.trim() || DEEPGRAM_VOICES_API_URL;
  const result = await fetchJson<DeepgramModelListResponse>(
    url,
    { method: 'GET' },
    'Deepgram voices',
  );
  const requestedLanguage = options.language?.toLowerCase();

  return (result.tts ?? [])
    .filter((voice) => {
      // The ID suffix decides support; English and Japanese share /v2/speak.
      const idLanguage = getDeepgramFluxVoiceLanguage(voice.canonical_name);
      if (!idLanguage) {
        return false;
      }
      return (
        !requestedLanguage ||
        requestedLanguage === 'all' ||
        requestedLanguage === idLanguage ||
        (voice.languages ?? []).some(
          (language) => language.toLowerCase() === requestedLanguage,
        )
      );
    })
    .map((voice) => {
      const name = voice.metadata?.display_name || voice.name;
      const idLanguage = getDeepgramFluxVoiceLanguage(voice.canonical_name);
      return {
        id: voice.canonical_name,
        label: voice.metadata?.accent
          ? `${name} (${voice.metadata.accent})`
          : name,
        metadata: {
          languages: voice.languages?.join(', ') || idLanguage || 'en',
          ...(voice.metadata?.accent ? { accent: voice.metadata.accent } : {}),
          ...(voice.metadata?.sample ? { sample: voice.metadata.sample } : {}),
          ...(voice.metadata?.tags?.length
            ? { tags: voice.metadata.tags.join(', ') }
            : {}),
        },
      };
    });
}

async function getInworldVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const apiKey = requireApiKey('Inworld', options.apiKey);
  const voices: InworldVoiceResponse[] = [];
  let pageToken = '';

  do {
    const url = createVoiceListUrl(
      options.voiceListApiUrl?.trim() || INWORLD_VOICES_API_URL,
    );
    url.searchParams.set('orderBy', 'display_name asc');
    url.searchParams.set('pageSize', String(options.pageSize ?? 2000));

    if (options.language && options.language !== 'all') {
      url.searchParams.set('filter', `lang_code = "${options.language}"`);
    }

    if (pageToken) {
      url.searchParams.set('pageToken', pageToken);
    }

    const result = await fetchJson<InworldVoiceListResponse>(
      url.toString(),
      {
        method: 'GET',
        headers: {
          Authorization: `Basic ${apiKey}`,
        },
      },
      'speakers',
    );

    voices.push(...(result.voices ?? []));
    pageToken = result.nextPageToken ?? '';
  } while (pageToken);

  return voices
    .sort((a, b) => {
      const languagePriority =
        Number(isJapaneseInworldVoice(b)) - Number(isJapaneseInworldVoice(a));

      if (languagePriority !== 0) {
        return languagePriority;
      }

      return (a.displayName ?? a.voiceId).localeCompare(
        b.displayName ?? b.voiceId,
      );
    })
    .map((voice) => {
      const language = formatInworldLanguage(voice);
      const metadata = [language, voice.gender].filter(Boolean).join(' / ');

      return {
        id: voice.voiceId,
        label: metadata
          ? `${voice.displayName ?? voice.voiceId} (${metadata})`
          : (voice.displayName ?? voice.voiceId),
        metadata: {
          language,
          ...(voice.gender ? { gender: voice.gender } : {}),
        },
      };
    });
}

async function getGradiumVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const apiKey = requireApiKey('Gradium', options.apiKey);
  const url = createVoiceListUrl(
    options.voiceListApiUrl?.trim() || GRADIUM_VOICES_API_URL,
  );
  url.searchParams.set(
    'include_catalog',
    String(options.includeCatalog ?? true),
  );

  if (options.limit !== undefined) {
    url.searchParams.set('limit', String(options.limit));
  }

  if (options.skip !== undefined) {
    url.searchParams.set('skip', String(options.skip));
  }

  const voices = await fetchJson<GradiumVoiceResponse[]>(
    url.toString(),
    {
      method: 'GET',
      headers: {
        'x-api-key': apiKey,
      },
    },
    'speakers',
  );

  return voices.map((voice) => ({
    id: voice.uid,
    label: voice.name,
    metadata: {
      ...(voice.language ? { language: voice.language } : {}),
      ...(voice.is_catalog !== undefined
        ? { catalog: String(voice.is_catalog) }
        : {}),
      ...(voice.is_pro_clone !== undefined
        ? { proClone: String(voice.is_pro_clone) }
        : {}),
    },
  }));
}

async function getAivisCloudVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const url = createVoiceListUrl(
    options.voiceListApiUrl?.trim() || AIVIS_CLOUD_AIVM_MODELS_SEARCH_API_URL,
  );

  if (options.limit !== undefined) {
    url.searchParams.set('limit', String(options.limit));
  }

  const headers: Record<string, string> = {};
  const apiKey = options.apiKey?.trim();
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const result = await fetchJson<AivisCloudModelSearchResponse>(
    url.toString(),
    {
      method: 'GET',
      headers,
    },
    'speakers',
  );

  return (result.aivm_models ?? []).map((model) => {
    const speakers = model.speakers ?? [];
    const speakerNames = speakers.map((speaker) => speaker.name);
    const styleNames = speakers.flatMap((speaker) =>
      (speaker.styles ?? []).map((style) => style.name),
    );
    const languages = speakers.flatMap(
      (speaker) => speaker.supported_languages ?? [],
    );

    return {
      id: model.aivm_model_uuid,
      label: model.name,
      metadata: {
        ...(speakerNames.length > 0
          ? { speakers: Array.from(new Set(speakerNames)).join(', ') }
          : {}),
        ...(styleNames.length > 0
          ? { styles: Array.from(new Set(styleNames)).join(', ') }
          : {}),
        ...(languages.length > 0
          ? { languages: Array.from(new Set(languages)).join(', ') }
          : {}),
        ...(model.category ? { category: model.category } : {}),
        ...(model.voice_timbre ? { voiceTimbre: model.voice_timbre } : {}),
      },
    };
  });
}

async function getBrowserWebSpeechVoiceList(
  options: VoiceEngineVoiceListOptions,
): Promise<VoiceEngineVoice[]> {
  const voices = await getWebSpeechVoiceList({
    timeoutMs: options.timeoutMs,
  });

  return voices.map((voice) => ({
    id: voice.voiceURI || voice.name,
    label: `${voice.name}${voice.lang ? ` (${voice.lang})` : ''}`,
    metadata: {
      ...(voice.lang ? { language: voice.lang } : {}),
      ...(voice.localService !== undefined
        ? { localService: String(voice.localService) }
        : {}),
      ...(voice.default !== undefined
        ? { default: String(voice.default) }
        : {}),
    },
  }));
}

export async function getVoiceEngineVoiceList(
  engineType: VoiceEngineType,
  options: VoiceEngineVoiceListOptions = {},
): Promise<VoiceEngineVoice[]> {
  switch (engineType) {
    case 'voicevox':
    case 'aivisSpeech':
      return getLocalSpeakerList(engineType, options);
    case 'openRouter':
      return getOpenRouterVoiceList(options);
    case 'xai':
      return getXaiVoiceList(options);
    case 'elevenLabs':
      return getElevenLabsVoiceList(options);
    case 'fishAudio':
      return getFishAudioVoiceList(options);
    case 'cartesia':
      return getCartesiaVoiceList(options);
    case 'deepgram':
      return getDeepgramVoiceList(options);
    case 'inworld':
      return getInworldVoiceList(options);
    case 'gradium':
      return getGradiumVoiceList(options);
    case 'aniwaffle':
      return getAniwaffleVoiceList(options);
    case 'aivisCloud':
      return getAivisCloudVoiceList(options);
    case 'webSpeech':
      return getBrowserWebSpeechVoiceList(options);
    default:
      throw new Error(`Voice list is not supported for engine: ${engineType}`);
  }
}
