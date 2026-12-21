import {
  createRealtimeTranscriptionSession,
  isTranscriptionProviderSupported,
  resolveOpenAICompatibleTranscriptionEndpoint,
  type GeminiTranscriptionMode,
  type LocalWhisperModelSize,
  type RealtimeTranscriptionSession,
  type TranscriptUpdate,
  type TranscriptionDelay,
  type TranscriptionError,
  type TranscriptionErrorCode,
  type TranscriptionProviderName,
  type TranscriptionProgress,
  type TranscriptionState,
} from '@aituber-onair/transcription';
import { chibiModel } from '../../../src/providers/localWorkerProtocol';
import chibiWorkerUrl from '../../../src/providers/chibi-asr.worker.ts?worker&url';
import localHaasWorkerUrl from '../../../src/providers/local-haas.worker.ts?worker&url';
import { LocalWorkerClient } from '../../../src/providers/LocalWorkerClient';
import localWhisperWorkerUrl from '../../../src/providers/local-whisper.worker.ts?worker&url';
import {
  detectDisplayLanguage,
  isDisplayLanguage,
  isTranslationKey,
  translate,
  translatedValues,
  type DisplayLanguage,
  type TranslationKey,
} from './i18n';
import './style.css';

function element<T extends HTMLElement>(selector: string): T {
  const result = document.querySelector<T>(selector);
  if (!result) throw new Error(`Missing example element: ${selector}`);
  return result;
}

const displayLanguageSelect = element<HTMLSelectElement>('#display-language');
const providerSelect = element<HTMLSelectElement>('#provider');
const supportBadge = element<HTMLSpanElement>('#support-badge');
const webSpeechFields = element<HTMLDivElement>('#web-speech-fields');
const webSpeechLanguage = element<HTMLInputElement>('#web-speech-language');
const openAIFields = element<HTMLDivElement>('#openai-fields');
const openAIApiKey = element<HTMLInputElement>('#openai-api-key');
const openAILanguages = element<HTMLInputElement>('#openai-languages');
const openAIKeywords = element<HTMLInputElement>('#openai-keywords');
const openAIPrompt = element<HTMLTextAreaElement>('#openai-prompt');
const openAIDelay = element<HTMLSelectElement>('#openai-delay');
const geminiFields = element<HTMLDivElement>('#gemini-fields');
const geminiApiKey = element<HTMLInputElement>('#gemini-api-key');
const geminiLanguages = element<HTMLInputElement>('#gemini-languages');
const geminiKeywords = element<HTMLInputElement>('#gemini-keywords');
const geminiMode = element<HTMLSelectElement>('#gemini-mode');
const chibiPrecision = element<HTMLSelectElement>('#chibi-precision');
const selectedPrecision = () =>
  chibiPrecision.value === 'int4' ? 'int4' : 'int8';
const haasFields = element<HTMLDivElement>('#local-haas-fields');
const haasMode = element<HTMLSelectElement>('#haas-mode');
const haasDevice = element<HTMLSelectElement>('#haas-device');
const haasSilence = element<HTMLInputElement>('#haas-silence');
const haasFile = element<HTMLInputElement>('#haas-file');
const haasRun = element<HTMLButtonElement>('#haas-run');
let fileWorker: LocalWorkerClient | null = null;
const localWhisperFields = element<HTMLDivElement>('#local-whisper-fields');
const localWhisperModel = element<HTMLSelectElement>('#local-whisper-model');
const localWhisperModelHint = element<HTMLElement>('#local-whisper-model-hint');
const localWhisperLanguage = element<HTMLInputElement>(
  '#local-whisper-language'
);
const localWhisperSilence = element<HTMLInputElement>('#local-whisper-silence');
const compatibleFields = element<HTMLDivElement>('#compatible-fields');
const compatibleUrl = element<HTMLInputElement>('#compatible-url');
const compatiblePreset = element<HTMLSelectElement>('#compatible-preset');
const compatibleModel = element<HTMLInputElement>('#compatible-model');
const compatibleKey = element<HTMLInputElement>('#compatible-key');
const compatibleLanguage = element<HTMLInputElement>('#compatible-language');
const compatibleSilence = element<HTMLInputElement>('#compatible-silence');
const compatiblePrompt = element<HTMLTextAreaElement>('#compatible-prompt');

function renderCompatibleEndpoint(): void {
  const output = element<HTMLElement>('#compatible-endpoint');
  try {
    output.textContent = resolveOpenAICompatibleTranscriptionEndpoint(
      compatibleUrl.value
    );
  } catch {
    output.textContent = translate(displayLanguage, 'compatibleInvalidUrl');
  }
  element<HTMLElement>('#compatible-cors').textContent = window.location.origin;
}

const stateBadge = element<HTMLSpanElement>('#state-badge');
const progressMessage = element<HTMLParagraphElement>('#progress-message');
const startButton = element<HTMLButtonElement>('#start-button');
const stopButton = element<HTMLButtonElement>('#stop-button');
const clearButton = element<HTMLButtonElement>('#clear-button');
const errorMessage = element<HTMLParagraphElement>('#error-message');
const interimTranscript = element<HTMLParagraphElement>('#interim-transcript');
const finalTranscripts = element<HTMLOListElement>('#final-transcripts');

let session: RealtimeTranscriptionSession | null = null;
let displayLanguage: DisplayLanguage = 'en';
let activeError: TranscriptionError | Error | null = null;
const interimByUtterance = new Map<string, string>();
const downloadProgressByFile = new Map<
  string,
  Pick<TranscriptionProgress, 'loadedBytes' | 'totalBytes' | 'progress'>
>();
let activeProgress: TranscriptionProgress | null = null;

const stateTranslationKeys: Record<TranscriptionState, TranslationKey> = {
  idle: 'stateIdle',
  connecting: 'stateConnecting',
  listening: 'stateListening',
  stopping: 'stateStopping',
  error: 'stateError',
  disposed: 'stateDisposed',
};

const errorTranslationKeys: Record<TranscriptionErrorCode, TranslationKey> = {
  'unsupported-provider': 'errorUnsupportedProvider',
  'insecure-context': 'errorInsecureContext',
  'permission-denied': 'errorPermissionDenied',
  'no-speech': 'errorNoSpeech',
  'authentication-failed': 'errorAuthenticationFailed',
  'client-secret-failed': 'errorClientSecretFailed',
  'ephemeral-token-failed': 'errorEphemeralTokenFailed',
  'connection-failed': 'errorConnectionFailed',
  'provider-error': 'errorProvider',
  'invalid-configuration': 'errorInvalidConfiguration',
  'session-disposed': 'errorSessionDisposed',
};

const localWhisperModelHintKeys: Record<LocalWhisperModelSize, TranslationKey> =
  {
    tiny: 'localWhisperModelTinyHint',
    base: 'localWhisperModelBaseHint',
    small: 'localWhisperModelSmallHint',
  };

function commaSeparated(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

type ExampleProvider = Exclude<TranscriptionProviderName, 'local-haas'>;

function selectedProvider(): ExampleProvider {
  return providerSelect.value as ExampleProvider;
}

function selectedHaasMode() {
  return haasMode.value === 'intended' ? 'intended' : 'verbatim';
}

function selectedHaasDevice() {
  return haasDevice.value === 'wasm' ? 'wasm' : 'auto';
}

function selectedLocalWhisperModel(): LocalWhisperModelSize {
  const model = localWhisperModel.value;
  if (model === 'base' || model === 'small') return model;
  return 'tiny';
}

function renderLocalWhisperModelHint(): void {
  localWhisperModelHint.textContent = translate(
    displayLanguage,
    localWhisperModelHintKeys[selectedLocalWhisperModel()]
  );
}

function translationKey(
  target: HTMLElement,
  attribute: string
): TranslationKey | null {
  const value = target.getAttribute(attribute);
  return value && isTranslationKey(value) ? value : null;
}

function localizeStaticContent(): void {
  document.documentElement.lang = displayLanguage;
  document.title = translate(displayLanguage, 'pageTitle');
  document
    .querySelector<HTMLMetaElement>('meta[name="description"]')
    ?.setAttribute('content', translate(displayLanguage, 'metaDescription'));

  for (const target of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const key = translationKey(target, 'data-i18n');
    if (key) target.textContent = translate(displayLanguage, key);
  }

  for (const target of document.querySelectorAll<HTMLInputElement>(
    '[data-i18n-placeholder]'
  )) {
    const key = translationKey(target, 'data-i18n-placeholder');
    if (key) target.placeholder = translate(displayLanguage, key);
  }

  for (const target of document.querySelectorAll<
    HTMLInputElement | HTMLTextAreaElement
  >('[data-i18n-value]')) {
    const key = translationKey(target, 'data-i18n-value');
    if (!key) continue;
    const knownValues = translatedValues(key);
    if (knownValues.includes(target.value.trim())) {
      target.value = translate(displayLanguage, key);
    }
  }
}

function translatedErrorMessage(error: TranscriptionError | Error): string {
  if (displayLanguage !== 'ja' || !('code' in error)) return error.message;
  const key = errorTranslationKeys[error.code as TranscriptionErrorCode];
  if (!key) return error.message;
  const summary = translate(displayLanguage, key);
  if (
    !['gemini-live', 'openai-compatible'].includes(error.provider as string) ||
    ![
      'authentication-failed',
      'connection-failed',
      'provider-error',
      'invalid-configuration',
    ].includes(error.code as TranscriptionErrorCode)
  ) {
    return summary;
  }
  return `${summary}\n${translate(displayLanguage, 'errorTechnicalDetails')}: ${error.message}`;
}

function setError(error: TranscriptionError | Error | null): void {
  activeError = error;
  if (!error) {
    errorMessage.hidden = true;
    errorMessage.textContent = '';
    return;
  }

  const code = 'code' in error ? `[${String(error.code)}] ` : '';
  errorMessage.textContent = `${code}${translatedErrorMessage(error)}`;
  errorMessage.hidden = false;
}

function aggregateDownloadPercentage(): number | null {
  let loadedBytes = 0;
  let totalBytes = 0;

  for (const fileProgress of downloadProgressByFile.values()) {
    const fileTotal = fileProgress.totalBytes;
    if (fileTotal === undefined || fileTotal <= 0) continue;
    const fileLoaded =
      fileProgress.loadedBytes ??
      (fileProgress.progress !== undefined
        ? fileProgress.progress * fileTotal
        : 0);
    loadedBytes += Math.min(fileTotal, Math.max(0, fileLoaded));
    totalBytes += fileTotal;
  }

  return totalBytes > 0 ? Math.round((loadedBytes / totalBytes) * 100) : null;
}

function renderProgress(): void {
  if (!activeProgress || activeProgress.phase === 'ready') {
    progressMessage.hidden = true;
    progressMessage.textContent = '';
    return;
  }

  if (activeProgress.phase === 'initialize') {
    progressMessage.textContent = translate(
      displayLanguage,
      'progressInitializeModel'
    );
    progressMessage.hidden = false;
    return;
  }

  const percentage = aggregateDownloadPercentage();
  const suffix = percentage === null ? '' : ` ${percentage}%`;
  progressMessage.textContent = `${translate(
    displayLanguage,
    'progressDownloadModel'
  )}${suffix}`;
  progressMessage.hidden = false;
}

function handleProgress(progress: TranscriptionProgress): void {
  activeProgress = progress;
  if (progress.phase === 'download' && progress.file) {
    const current = downloadProgressByFile.get(progress.file);
    downloadProgressByFile.set(progress.file, {
      loadedBytes: progress.loadedBytes ?? current?.loadedBytes,
      totalBytes: progress.totalBytes ?? current?.totalBytes,
      progress: progress.progress ?? current?.progress,
    });
  }
  renderProgress();
}

function resetProgress(): void {
  activeProgress = null;
  downloadProgressByFile.clear();
  renderProgress();
}

function renderState(state: TranscriptionState): void {
  stateBadge.textContent = translate(
    displayLanguage,
    stateTranslationKeys[state]
  );
  stateBadge.className = `badge state-${state}`;

  const active = state === 'connecting' || state === 'listening';
  const busy = active || state === 'stopping';
  startButton.disabled =
    busy || !isTranscriptionProviderSupported(selectedProvider());
  stopButton.disabled = !active;
  localWhisperModel.disabled = busy;
  haasFile.disabled = busy;
  chibiPrecision.disabled = busy;
  haasMode.disabled = busy;
  haasDevice.disabled = busy;
  haasSilence.disabled = busy;
  haasRun.disabled = busy || !haasFile.files?.length;
  if (fileWorker)
    stateBadge.textContent = translate(displayLanguage, 'haasRunning');
  for (const field of compatibleFields.querySelectorAll<
    HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
  >('input, textarea, select'))
    field.disabled = busy;
  if (state !== 'connecting') resetProgress();
}

function renderInterim(): void {
  const value = [...interimByUtterance.values()].join(' ').trim();
  interimTranscript.textContent =
    value || translate(displayLanguage, 'waitingForAudio');
  interimTranscript.classList.toggle('muted', !value);
}

function appendFinal(text: string): void {
  finalTranscripts.querySelector('.empty')?.remove();
  const item = document.createElement('li');
  item.textContent = text;
  finalTranscripts.append(item);
}

function handleTranscript(update: TranscriptUpdate): void {
  if (update.isFinal) {
    interimByUtterance.delete(update.utteranceId);
    appendFinal(update.text);
  } else {
    interimByUtterance.set(update.utteranceId, update.text);
  }
  renderInterim();
}

function createSession(): RealtimeTranscriptionSession {
  switch (selectedProvider()) {
    case 'web-speech':
      return createRealtimeTranscriptionSession({
        provider: 'web-speech',
        language: webSpeechLanguage.value.trim() || 'ja-JP',
        continuous: true,
      });
    case 'openai-realtime':
      return createRealtimeTranscriptionSession({
        provider: 'openai-realtime',
        auth: {
          type: 'browser-api-key',
          getApiKey: async () => openAIApiKey.value,
          acknowledgeBrowserKeyRisk: true,
        },
        languages: commaSeparated(openAILanguages.value),
        keywords: commaSeparated(openAIKeywords.value),
        prompt: openAIPrompt.value,
        delay: openAIDelay.value as TranscriptionDelay,
      });
    case 'gemini-live':
      return createRealtimeTranscriptionSession({
        provider: 'gemini-live',
        auth: {
          type: 'browser-api-key',
          getApiKey: async () => geminiApiKey.value,
          acknowledgeBrowserKeyRisk: true,
        },
        languages: commaSeparated(geminiLanguages.value),
        keywords: commaSeparated(geminiKeywords.value),
        mode: geminiMode.value as GeminiTranscriptionMode,
      });
    case 'openai-compatible': {
      const apiKey = compatibleKey.value.trim();
      return createRealtimeTranscriptionSession({
        provider: 'openai-compatible',
        baseUrl: compatibleUrl.value,
        model: compatibleModel.value,
        language: compatibleLanguage.value,
        prompt: compatiblePrompt.value,
        silenceDurationMs: Number(compatibleSilence.value),
        ...(apiKey
          ? {
              auth: {
                type: 'browser-api-key' as const,
                getApiKey: async () => apiKey,
                acknowledgeBrowserKeyRisk: true as const,
              },
            }
          : {}),
      });
    }
    case 'chibi-asr':
      return createRealtimeTranscriptionSession({
        provider: 'chibi-asr',
        precision: selectedPrecision(),
        workerUrl: chibiWorkerUrl,
        silenceDurationMs: Number(haasSilence.value),
      });
    case 'haas':
      return createRealtimeTranscriptionSession({
        provider: 'haas',
        workerUrl: localHaasWorkerUrl,
        device: selectedHaasDevice(),
        mode: selectedHaasMode(),
        silenceDurationMs: Number(haasSilence.value),
      });
    case 'local-whisper':
      return createRealtimeTranscriptionSession({
        provider: 'local-whisper',
        model: selectedLocalWhisperModel(),
        language: localWhisperLanguage.value.trim() || undefined,
        silenceDurationMs: Number(localWhisperSilence.value),
        workerUrl: localWhisperWorkerUrl,
      });
  }
}

async function disposeSession(): Promise<void> {
  fileWorker?.dispose();
  fileWorker = null;
  const current = session;
  session = null;
  if (current) await current.dispose();
  resetProgress();
}

async function startSession(): Promise<void> {
  setError(null);
  await disposeSession();

  let nextSession: RealtimeTranscriptionSession | null = null;
  try {
    nextSession = createSession();
    session = nextSession;
    nextSession.onTranscript(handleTranscript);
    nextSession.onProgress(handleProgress);
    nextSession.onStateChange(renderState);
    nextSession.onError(setError);
    await nextSession.start();
  } catch (cause) {
    if (nextSession && session !== nextSession) return;
    const error = cause instanceof Error ? cause : new Error(String(cause));
    setError(error);
    renderState('error');
  }
}

async function stopSession(): Promise<void> {
  try {
    if (fileWorker) {
      await disposeSession();
      renderState('idle');
      return;
    }
    await session?.stop();
  } catch (cause) {
    const error = cause instanceof Error ? cause : new Error(String(cause));
    setError(error);
    renderState('error');
  }
}

function clearTranscripts(): void {
  interimByUtterance.clear();
  renderInterim();
  finalTranscripts.replaceChildren();
  const empty = document.createElement('li');
  empty.className = 'empty';
  empty.textContent = translate(displayLanguage, 'noFinalTranscript');
  finalTranscripts.append(empty);
  setError(null);
}

function syncSettings(): void {
  const provider = selectedProvider();
  const webSpeechSelected = provider === 'web-speech';
  const openAISelected = provider === 'openai-realtime';
  const geminiSelected = provider === 'gemini-live';
  const localWhisperSelected = provider === 'local-whisper';

  webSpeechFields.hidden = !webSpeechSelected;
  openAIFields.hidden = !openAISelected;
  geminiFields.hidden = !geminiSelected;
  const chibi = provider === 'chibi-asr';
  const japanese = provider === 'haas' || chibi;
  element('#local-ja-fields').hidden = !japanese;
  haasFields.hidden = chibi;
  element('#haas-device-field').hidden = chibi;
  element('#chibi-field').hidden = !chibi;
  element('#chibi-notice').hidden = !chibi;
  element('#interim-block').hidden = japanese;
  localWhisperFields.hidden = !localWhisperSelected;
  compatibleFields.hidden = provider !== 'openai-compatible';
  renderCompatibleEndpoint();
  renderLocalWhisperModelHint();

  const supported = isTranscriptionProviderSupported(provider);
  supportBadge.textContent = translate(
    displayLanguage,
    supported ? 'browserSupported' : 'unsupported'
  );
  supportBadge.className = `badge ${supported ? 'supported' : 'unsupported'}`;
  renderState(fileWorker ? 'connecting' : (session?.state ?? 'idle'));
}

function applyDisplayLanguage(language: DisplayLanguage): void {
  displayLanguage = language;
  displayLanguageSelect.value = language;
  localizeStaticContent();
  renderInterim();
  const emptyTranscript = finalTranscripts.querySelector('.empty');
  if (emptyTranscript) {
    emptyTranscript.textContent = translate(language, 'noFinalTranscript');
  }
  syncSettings();
  renderProgress();
  if (activeError) setError(activeError);
}

async function resetSessionForSettings(): Promise<void> {
  await disposeSession();
  setError(null);
  syncSettings();
}

compatibleUrl.addEventListener('input', () => {
  if (compatiblePreset.value !== compatibleUrl.value.trim()) {
    compatiblePreset.value = '';
  }
  renderCompatibleEndpoint();
});
compatiblePreset.addEventListener('change', () => {
  if (compatiblePreset.value) compatibleUrl.value = compatiblePreset.value;
  renderCompatibleEndpoint();
});

providerSelect.addEventListener('change', () => void resetSessionForSettings());
localWhisperModel.addEventListener('change', renderLocalWhisperModelHint);
displayLanguageSelect.addEventListener('change', () => {
  if (isDisplayLanguage(displayLanguageSelect.value)) {
    applyDisplayLanguage(displayLanguageSelect.value);
  }
});
startButton.addEventListener('click', () => void startSession());
stopButton.addEventListener('click', () => void stopSession());
clearButton.addEventListener('click', clearTranscripts);
window.addEventListener('pagehide', () => void disposeSession());

async function transcribeFile() {
  const file = haasFile.files?.[0];
  if (!file) return;
  await disposeSession();
  setError(null);
  let worker: LocalWorkerClient | null = null;
  try {
    const chibi = selectedProvider() === 'chibi-asr';
    worker = new LocalWorkerClient(chibi ? chibiWorkerUrl : localHaasWorkerUrl);
    fileWorker = worker;
    renderState('connecting');
    const invalid = () => new Error(translate(displayLanguage, 'haasInvalid'));
    if (!file.size || file.size > 20 * 1024 * 1024) throw invalid();
    const context = new OfflineAudioContext(1, 1, 16000);
    const decoded = await context
      .decodeAudioData(await file.arrayBuffer())
      .catch(() => {
        throw invalid();
      });
    if (fileWorker !== worker) return;
    if (!decoded.length || decoded.duration > 30) throw invalid();
    const audio = new Float32Array(decoded.length);
    for (let c = 0; c < decoded.numberOfChannels; c++) {
      const channel = decoded.getChannelData(c);
      for (let i = 0; i < audio.length; i++)
        audio[i] += channel[i] / decoded.numberOfChannels;
    }
    worker.onProgress(handleProgress);
    const model = chibi ? chibiModel(selectedPrecision()) : 'haas-ja';
    await worker.load(model, chibi ? undefined : selectedHaasDevice());
    const text = await worker.transcribe({
      audio,
      model,
      ...(chibi ? {} : { mode: selectedHaasMode() }),
    });
    if (fileWorker !== worker) return;
    if (text) appendFinal(text);
    else setError(new Error(translate(displayLanguage, 'haasEmpty')));
  } catch (error) {
    if (fileWorker === worker)
      setError(error instanceof Error ? error : new Error(String(error)));
  } finally {
    if (fileWorker === worker) {
      worker?.dispose();
      fileWorker = null;
      renderState(activeError ? 'error' : 'idle');
    }
  }
}

haasFile.addEventListener('change', syncSettings);
haasRun.addEventListener('click', () => void transcribeFile());
const initialProvider = new URLSearchParams(location.search).get('provider');
if (initialProvider === 'local-haas' || initialProvider === 'haas')
  providerSelect.value = 'haas';
if (initialProvider === 'chibi-asr') providerSelect.value = 'chibi-asr';
applyDisplayLanguage(detectDisplayLanguage(navigator.languages));
