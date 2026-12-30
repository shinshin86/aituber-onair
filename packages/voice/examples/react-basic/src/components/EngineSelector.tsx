import type { ReactNode } from 'react';
import {
  TSUBU_TTS_VOICES,
  AWA_TTS_VOICES,
  KOME_TTS_VOICES,
  MAME_TTS_VOICES,
  CHIBI_TTS_VOICES,
  type OpenRouterTtsModel,
} from '@aituber-onair/voice';
import {
  ANIWAFFLE_VOICE_OPTIONS,
  DEEPGRAM_PRESET_VOICE_OPTIONS,
  ENGINE_DEFAULTS,
  GEMINI_TTS_VOICES,
  GRADIUM_VOICE_OPTIONS,
  INWORLD_VOICE_LANGUAGE_OPTIONS,
  MINIMAX_SYSTEM_VOICE_OPTIONS,
  OPENAI_MODELS,
  getOpenAIVoices,
  type OpenAIModel,
  WEB_SPEECH_VOICE_LANGUAGE_OPTIONS,
  XAI_VOICE_OPTIONS,
  type EngineType,
  type InworldVoiceLanguageOption,
  type SpeakerOption,
  type WebSpeechVoiceLanguageOption,
} from '../constants';

interface EngineSelectorProps {
  engine: EngineType;
  onEngineChange: (nextValue: EngineType) => void;
  speaker: string;
  onSpeakerChange: (nextValue: string) => void;
  speakerOptions: SpeakerOption[];
  isFetchingSpeakers: boolean;
  speakerFetchError: string | null;
  onFetchSpeakers: () => void;
  apiKey: string;
  onApiKeyChange: (nextValue: string) => void;
  apiUrl: string;
  onApiUrlChange: (nextValue: string) => void;
  openaiModel: OpenAIModel;
  onOpenaiModelChange: (nextValue: OpenAIModel) => void;
  openRouterModel: OpenRouterTtsModel | '';
  onOpenRouterModelChange: (nextValue: OpenRouterTtsModel | '') => void;
  openRouterModelsApiUrl: string;
  onOpenRouterModelsApiUrlChange: (nextValue: string) => void;
  minimaxGroupId: string;
  onMinimaxGroupIdChange: (nextValue: string) => void;
  inworldVoiceLanguage: InworldVoiceLanguageOption;
  onInworldVoiceLanguageChange: (nextValue: InworldVoiceLanguageOption) => void;
  webSpeechVoiceLanguage: WebSpeechVoiceLanguageOption;
  onWebSpeechVoiceLanguageChange: (
    nextValue: WebSpeechVoiceLanguageOption,
  ) => void;
  apiKeyIsRequired: boolean;
  piperPlusAvailable: boolean;
  piperPlusLoading: boolean;
  children?: ReactNode;
}

export function EngineSelector({
  engine,
  onEngineChange,
  speaker,
  onSpeakerChange,
  speakerOptions,
  isFetchingSpeakers,
  speakerFetchError,
  onFetchSpeakers,
  apiKey,
  onApiKeyChange,
  apiUrl,
  onApiUrlChange,
  openaiModel,
  onOpenaiModelChange,
  openRouterModel,
  onOpenRouterModelChange,
  openRouterModelsApiUrl,
  onOpenRouterModelsApiUrlChange,
  minimaxGroupId,
  onMinimaxGroupIdChange,
  inworldVoiceLanguage,
  onInworldVoiceLanguageChange,
  webSpeechVoiceLanguage,
  onWebSpeechVoiceLanguageChange,
  apiKeyIsRequired,
  piperPlusAvailable,
  piperPlusLoading,
  children,
}: EngineSelectorProps) {
  const defaults = ENGINE_DEFAULTS[engine];
  const hasSpeakerOptions = speakerOptions.length > 0;
  const showApiKey =
    engine === 'openai' ||
    engine === 'openRouter' ||
    engine === 'xai' ||
    engine === 'unrealSpeech' ||
    engine === 'elevenLabs' ||
    engine === 'fishAudio' ||
    engine === 'cartesia' ||
    engine === 'deepgram' ||
    engine === 'inworld' ||
    engine === 'gradium' ||
    engine === 'aniwaffle' ||
    engine === 'geminiTts' ||
    engine === 'openaiCompatible' ||
    engine === 'aivisCloud' ||
    engine === 'minimax';
  const showApiUrl =
    engine === 'geminiTts' ||
    engine === 'openRouter' ||
    engine === 'unrealSpeech' ||
    engine === 'elevenLabs' ||
    engine === 'fishAudio' ||
    engine === 'cartesia' ||
    engine === 'deepgram' ||
    engine === 'gradium' ||
    engine === 'aniwaffle' ||
    engine === 'voicevox' ||
    engine === 'aivisSpeech' ||
    engine === 'voicepeak';

  const renderSpeakerField = () => {
    if (engine === 'piperPlus' || engine === 'openaiCompatible') {
      return null;
    }

    if (engine === 'openRouter') {
      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker (selected model only):</label>
          <select
            id="speaker"
            value={hasSpeakerOptions ? speaker : ''}
            onChange={(e) => onSpeakerChange(e.target.value)}
            disabled={!hasSpeakerOptions || isFetchingSpeakers}
          >
            <option value="">
              -- Select a voice from this model's catalog --
            </option>
            {speakerOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {(openRouterModel === 'mistralai/voxtral-mini-tts-3-0' ||
                  openRouterModel === 'mistralai/voxtral-mini-tts-3-1') &&
                option.id === 'voice_3133'
                  ? 'Haruto (Japanese, voice_3133)'
                  : option.label}
              </option>
            ))}
          </select>
          <div className="speaker-fetch-row">
            <button
              type="button"
              className="secondary-action-button"
              onClick={onFetchSpeakers}
              disabled={
                isFetchingSpeakers || !apiKey.trim() || !openRouterModel
              }
              aria-label="Fetch OpenRouter model voices"
            >
              {isFetchingSpeakers ? 'Loading voices...' : 'Fetch model voices'}
            </button>
          </div>
          {speakerFetchError && (
            <div className="speaker-fetch-message speaker-fetch-message--error">
              {speakerFetchError}
            </div>
          )}
          <p className="helper-text">
            Choose a model and enter an OpenRouter API key, then fetch its
            supported voices. Changing the model, key, or models URL clears the
            voice selection. Match your text to the voice locale.
            {openRouterModel.startsWith('microsoft/') &&
              ' Japanese is not currently listed in the MAI voice catalog.'}
          </p>
        </div>
      );
    }

    if (
      engine === 'chibiTts' ||
      engine === 'komeTts' ||
      engine === 'mameTts' ||
      engine === 'awaTts' ||
      engine === 'tsubuTts'
    ) {
      const voices = {
        chibiTts: CHIBI_TTS_VOICES,
        komeTts: KOME_TTS_VOICES,
        mameTts: MAME_TTS_VOICES,
        tsubuTts: TSUBU_TTS_VOICES,
        awaTts: AWA_TTS_VOICES,
      }[engine];
      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <select
            id="speaker"
            value={speaker}
            onChange={(e) => onSpeakerChange(e.target.value)}
          >
            {voices.map((voice) => (
              <option key={voice} value={voice}>
                {voice}
              </option>
            ))}
          </select>
          <p className="helper-text">
            {engine === 'komeTts'
              ? 'Japanese speech. Speak runs third-party JavaScript from jsDelivr in this page. Requires WebAssembly SIMD.'
              : engine === 'mameTts'
                ? 'Japanese: yamato, mio. English: heart, michael. Models load from this app.'
                : engine === 'tsubuTts'
                  ? 'Japanese whisper effect. Try hiragana and check the pronunciation. The reader loads from jsDelivr.'
                  : engine === 'awaTts'
                    ? 'Japanese only. Use hiragana to avoid frequent kanji misreadings. WASM and models load from jsDelivr.'
                    : 'Japanese speech generated in this browser, with no server or API key. The first use downloads about 10 MB of model files from Hugging Face and keeps them in the browser cache.'}
          </p>
        </div>
      );
    }

    if (engine === 'deepgram') {
      const voices = [
        ...DEEPGRAM_PRESET_VOICE_OPTIONS,
        ...speakerOptions.filter(
          (voice) =>
            !DEEPGRAM_PRESET_VOICE_OPTIONS.some(
              (preset) => preset.id === voice.id,
            ),
        ),
      ];
      if (speaker && !voices.some((voice) => voice.id === speaker)) {
        voices.push({ id: speaker, label: `${speaker} (current selection)` });
      }
      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker (English / Japanese):</label>
          <select
            id="speaker"
            value={speaker}
            onChange={(e) => onSpeakerChange(e.target.value)}
          >
            {voices.map((voice) => (
              <option key={voice.id} value={voice.id}>
                {voice.label}
              </option>
            ))}
          </select>
          <div className="speaker-fetch-row">
            <button
              type="button"
              className="secondary-action-button"
              onClick={onFetchSpeakers}
              disabled={isFetchingSpeakers}
              aria-label="Deepgram の公開カタログを確認"
            >
              {isFetchingSpeakers ? '確認中...' : '公開カタログを確認（任意）'}
            </button>
          </div>
          {speakerFetchError && (
            <div className="speaker-fetch-message speaker-fetch-message--error">
              {speakerFetchError}
            </div>
          )}
          <div className="speaker-fetch-message">
            Haley（英語）と Ayumi・Hayato・Nozomi・Sayaka（日本語）は
            カタログに依存しない固定プリセットです。
            公開カタログを確認すると、ほかの英語・日本語の Flux voice
            を選択肢に追加します。 確認は任意で API key
            不要です。更新時も現在の選択を維持し、
            空の結果や取得エラーでは既存の一覧も保持します。音声生成には API key
            と、voice の言語に合わせたテキスト（英語または日本語）が必要です。
            日本語 voice での MP3 出力と話速指定は実 API で未検証です。 この例は
            Vite proxy を使用します。本番では backend route を用意し、 API key
            をサーバーで管理してください。
          </div>
        </div>
      );
    }

    if (engine === 'webSpeech') {
      const webSpeechSpeakerOptions =
        webSpeechVoiceLanguage === 'all'
          ? speakerOptions
          : speakerOptions.filter((option) =>
              option.language?.toLowerCase().startsWith(webSpeechVoiceLanguage),
            );
      const hasWebSpeechSpeakerOptions = webSpeechSpeakerOptions.length > 0;

      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <select
            id="speaker"
            value={hasWebSpeechSpeakerOptions ? speaker : ''}
            onChange={(e) => onSpeakerChange(e.target.value)}
            disabled={!hasWebSpeechSpeakerOptions}
          >
            {hasWebSpeechSpeakerOptions ? (
              webSpeechSpeakerOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))
            ) : (
              <option value="">
                {isFetchingSpeakers
                  ? '-- Loading browser voices --'
                  : hasSpeakerOptions
                    ? '-- No voices for selected language --'
                    : '-- Browser default voice --'}
              </option>
            )}
          </select>
          <div className="web-speech-filter-row">
            <div className="web-speech-language-field">
              <label htmlFor="webSpeechVoiceLanguage">Language:</label>
              <select
                id="webSpeechVoiceLanguage"
                value={webSpeechVoiceLanguage}
                onChange={(e) =>
                  onWebSpeechVoiceLanguageChange(
                    e.target.value as WebSpeechVoiceLanguageOption,
                  )
                }
                disabled={isFetchingSpeakers || !hasSpeakerOptions}
              >
                {Object.entries(WEB_SPEECH_VOICE_LANGUAGE_OPTIONS).map(
                  ([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ),
                )}
              </select>
            </div>
            <button
              type="button"
              className="secondary-action-button"
              onClick={onFetchSpeakers}
              disabled={isFetchingSpeakers}
            >
              {isFetchingSpeakers ? '取得中...' : '再読み込み'}
            </button>
          </div>
          {speakerFetchError && (
            <div className="speaker-fetch-message speaker-fetch-message--error">
              {speakerFetchError}
            </div>
          )}
        </div>
      );
    }

    if (engine === 'openai') {
      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <select
            id="speaker"
            value={speaker}
            onChange={(e) => onSpeakerChange(e.target.value)}
          >
            {Object.entries(getOpenAIVoices(openaiModel)).map(
              ([voiceId, label]) => (
                <option key={voiceId} value={voiceId}>
                  {label}
                </option>
              ),
            )}
          </select>
        </div>
      );
    }

    if (engine === 'xai' || engine === 'aniwaffle') {
      const hasFetchedSpeakerOptions = speakerOptions.length > 0;
      const listedSpeakerOptions = hasFetchedSpeakerOptions
        ? speakerOptions
        : engine === 'aniwaffle'
          ? ANIWAFFLE_VOICE_OPTIONS
          : XAI_VOICE_OPTIONS;

      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <select
            id="speaker"
            value={speaker}
            onChange={(e) => onSpeakerChange(e.target.value)}
          >
            {listedSpeakerOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="speaker-fetch-row">
            <button
              type="button"
              className="secondary-action-button"
              onClick={onFetchSpeakers}
              disabled={isFetchingSpeakers || !apiKey.trim()}
              title={!apiKey.trim() ? 'API Keyを入力してください' : undefined}
              aria-label={`${engine === 'aniwaffle' ? 'Aniwaffle' : 'xAI'} の話者一覧を取得`}
            >
              {isFetchingSpeakers
                ? '取得中...'
                : hasFetchedSpeakerOptions
                  ? '再取得'
                  : '話者一覧を取得'}
            </button>
          </div>
          {speakerFetchError && (
            <div className="speaker-fetch-message speaker-fetch-message--error">
              {speakerFetchError}
            </div>
          )}
        </div>
      );
    }

    if (engine === 'geminiTts') {
      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <select
            id="speaker"
            value={speaker}
            onChange={(e) => onSpeakerChange(e.target.value)}
          >
            {Object.entries(GEMINI_TTS_VOICES).map(([voiceId, label]) => (
              <option key={voiceId} value={voiceId}>
                {label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (engine === 'minimax') {
      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <select
            id="speaker"
            value={speaker}
            onChange={(e) => onSpeakerChange(e.target.value)}
          >
            {MINIMAX_SYSTEM_VOICE_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="speaker-fetch-message">
            MiniMax の動的な voice list API は現在確認できないため、公式 System
            Voice ID List の代表的なプリセットを表示しています。
          </div>
        </div>
      );
    }

    if (engine === 'gradium') {
      const gradiumSpeakerOptions = hasSpeakerOptions
        ? speakerOptions
        : GRADIUM_VOICE_OPTIONS;

      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <select
            id="speaker"
            value={speaker}
            onChange={(e) => onSpeakerChange(e.target.value)}
          >
            {gradiumSpeakerOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="speaker-fetch-row">
            <button
              type="button"
              className="secondary-action-button"
              onClick={onFetchSpeakers}
              disabled={isFetchingSpeakers || !apiKey.trim()}
              title={!apiKey.trim() ? 'API Keyを入力してください' : undefined}
            >
              {isFetchingSpeakers
                ? '取得中...'
                : hasSpeakerOptions
                  ? '再取得'
                  : '話者一覧を取得'}
            </button>
          </div>
          {speakerFetchError && (
            <div className="speaker-fetch-message speaker-fetch-message--error">
              {speakerFetchError}
            </div>
          )}
          <div className="speaker-fetch-message">
            API Key を入力すると Gradium の話者一覧取得を試せます。ブラウザ CORS
            で失敗する場合は backend proxy を使用してください。未取得時は 公式
            flagship voice をプリセット表示しています。
          </div>
        </div>
      );
    }

    if (
      engine === 'elevenLabs' ||
      engine === 'fishAudio' ||
      engine === 'cartesia' ||
      engine === 'inworld'
    ) {
      const providerLabel =
        engine === 'inworld'
          ? 'Inworld'
          : engine === 'fishAudio'
            ? 'Fish Audio'
            : engine === 'cartesia'
              ? 'Cartesia'
              : 'ElevenLabs';

      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <select
            id="speaker"
            value={hasSpeakerOptions ? speaker : ''}
            onChange={(e) => onSpeakerChange(e.target.value)}
            disabled={!hasSpeakerOptions}
          >
            {hasSpeakerOptions ? (
              speakerOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))
            ) : (
              <option value="">-- 話者一覧を取得してください --</option>
            )}
          </select>
          {engine === 'inworld' && (
            <div className="speaker-fetch-row">
              <label htmlFor="inworldVoiceLanguage">Language:</label>
              <select
                id="inworldVoiceLanguage"
                value={inworldVoiceLanguage}
                onChange={(e) =>
                  onInworldVoiceLanguageChange(
                    e.target.value as InworldVoiceLanguageOption,
                  )
                }
              >
                {Object.entries(INWORLD_VOICE_LANGUAGE_OPTIONS).map(
                  ([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ),
                )}
              </select>
            </div>
          )}
          <div className="speaker-fetch-row">
            <button
              type="button"
              className="secondary-action-button"
              onClick={onFetchSpeakers}
              disabled={isFetchingSpeakers || !apiKey.trim()}
              title={!apiKey.trim() ? 'API Keyを入力してください' : undefined}
              aria-label={`${providerLabel} の話者一覧を取得`}
            >
              {isFetchingSpeakers
                ? '取得中...'
                : hasSpeakerOptions
                  ? '再取得'
                  : '話者一覧を取得'}
            </button>
          </div>
          {speakerFetchError && (
            <div className="speaker-fetch-message speaker-fetch-message--error">
              {speakerFetchError}
            </div>
          )}
          {engine === 'fishAudio' && (
            <div className="speaker-fetch-message">
              このローカル例では音声生成と話者一覧を Vite proxy
              経由で呼び出します。本番環境では同等の backend route
              を用意し、Fish Audio API key をブラウザへ埋め込まないでください。
            </div>
          )}
        </div>
      );
    }

    if (engine === 'voicevox' || engine === 'aivisSpeech') {
      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <select
            id="speaker"
            value={hasSpeakerOptions ? speaker : ''}
            onChange={(e) => onSpeakerChange(e.target.value)}
            disabled={!hasSpeakerOptions}
          >
            {hasSpeakerOptions ? (
              speakerOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))
            ) : (
              <option value="">-- 話者一覧を取得してください --</option>
            )}
          </select>
          <div className="speaker-fetch-row">
            <button
              type="button"
              className="secondary-action-button"
              onClick={onFetchSpeakers}
              disabled={isFetchingSpeakers}
            >
              {isFetchingSpeakers
                ? '取得中...'
                : hasSpeakerOptions
                  ? '再取得'
                  : '話者一覧を取得'}
            </button>
          </div>
          {speakerFetchError && (
            <div className="speaker-fetch-message speaker-fetch-message--error">
              {speakerFetchError}
            </div>
          )}
        </div>
      );
    }

    if (engine === 'aivisCloud') {
      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <input
            id="speaker"
            type="text"
            value={speaker}
            onChange={(e) => onSpeakerChange(e.target.value)}
            placeholder="例: a59cb814-0083-4369-8542-f51a29e72af7"
          />
        </div>
      );
    }

    if (engine === 'voicepeak') {
      return (
        <div className="form-group">
          <label htmlFor="speaker">Speaker:</label>
          <input
            id="speaker"
            type="text"
            value={speaker}
            onChange={(e) => onSpeakerChange(e.target.value)}
            placeholder="例: f1, f2, m1"
          />
        </div>
      );
    }

    return (
      <div className="form-group">
        <label htmlFor="speaker">Speaker:</label>
        <input
          id="speaker"
          type="text"
          value={speaker}
          onChange={(e) => onSpeakerChange(e.target.value)}
          placeholder="例: voice-id"
        />
      </div>
    );
  };

  const renderPiperPlusGuidance = () => {
    if (engine !== 'piperPlus') {
      return null;
    }

    return (
      <div className="piper-plus-panel">
        {piperPlusLoading ? (
          <div className="piper-plus-notice">
            Checking `public/piper/` for Piper Plus assets...
          </div>
        ) : piperPlusAvailable ? (
          <div className="piper-plus-notice piper-plus-notice--ready">
            <span className="piper-plus-ready-indicator" aria-hidden="true" />
            Assets detected — ready to use
          </div>
        ) : (
          <div className="piper-plus-notice piper-plus-notice--setup">
            <div className="piper-plus-notice__title">Piper Plus Setup</div>
            <p>
              Piper Plus requires TTS assets in `public/piper/`. See README for
              setup instructions.
            </p>
            <div className="piper-plus-notice__subtitle">
              Required asset structure:
            </div>
            <pre className="piper-plus-asset-tree">
              {`public/piper/
├── piper-global-loader.js
├── dist/ (ort.min.js, ort-wasm-simd.wasm, openjtalk.js, openjtalk.wasm)
├── src/ (piper-plus JS modules)
├── assets/dict/ (OpenJTalk dictionary)
├── assets/voice/ (HTS voice file)
└── models/ (ONNX model + config JSON)`}
            </pre>
          </div>
        )}

        <div className="piper-plus-license">
          <div className="piper-plus-license__title">
            Third-party licenses and attribution
          </div>
          <ul>
            <li>
              piper-plus (MIT License) {'— '}
              <a
                href="https://github.com/ayutaz/piper-plus"
                target="_blank"
                rel="noreferrer"
              >
                https://github.com/ayutaz/piper-plus
              </a>
            </li>
            <li>
              ONNX Runtime Web (MIT License) {'— '}
              <a
                href="https://onnxruntime.ai/"
                target="_blank"
                rel="noreferrer"
              >
                https://onnxruntime.ai/
              </a>
            </li>
            <li>
              Open JTalk (BSD 3-Clause) {'— '}
              <a
                href="https://open-jtalk.sourceforge.net/"
                target="_blank"
                rel="noreferrer"
              >
                https://open-jtalk.sourceforge.net/
              </a>
            </li>
            <li>
              Tsukuyomi-chan Corpus {'— '}
              <a
                href="https://tyc.rei-yumesaki.net/"
                target="_blank"
                rel="noreferrer"
              >
                https://tyc.rei-yumesaki.net/
              </a>{' '}
              (© Rei Yumesaki)
            </li>
          </ul>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="form-group">
        <label htmlFor="engine">Voice Engine:</label>
        <select
          id="engine"
          value={engine}
          onChange={(e) => onEngineChange(e.target.value as EngineType)}
        >
          <option value="openai">OpenAI TTS</option>
          <option value="openRouter">OpenRouter</option>
          <option value="xai">xAI TTS</option>
          <option value="geminiTts">Gemini TTS</option>
          <option value="voicevox">VOICEVOX</option>
          <option value="aivisSpeech">AivisSpeech (Local)</option>
          <option value="aivisCloud">Aivis Cloud API</option>
          <option value="voicepeak">VOICEPEAK</option>
          <option value="minimax">MiniMax</option>
          <option value="unrealSpeech">Unreal Speech</option>
          <option value="elevenLabs">ElevenLabs</option>
          <option value="fishAudio">Fish Audio</option>
          <option value="cartesia">Cartesia</option>
          <option value="deepgram">Deepgram Flux (English / Japanese)</option>
          <option value="inworld">Inworld</option>
          <option value="gradium">Gradium</option>
          <option value="aniwaffle">Aniwaffle</option>
          <option value="openaiCompatible">OpenAI-Compatible TTS</option>
          <option value="piperPlus">Piper Plus (Browser WASM)</option>
          <option value="komeTts">kome-tts (Browser)</option>
          <option value="mameTts">mame-tts (Browser)</option>
          <option value="tsubuTts">tsubu-tts (Japanese whisper)</option>
          <option value="awaTts">awa-tts (Browser WASM)</option>
          <option value="chibiTts">chibi-tts (Browser WASM)</option>
          <option value="webSpeech">Web Speech API (Browser)</option>
        </select>
      </div>

      {engine === 'openRouter' && (
        <div className="form-group">
          <label htmlFor="openRouterModel">
            OpenRouter Model (explicit opt-in):
          </label>
          <select
            id="openRouterModel"
            value={openRouterModel}
            onChange={(e) =>
              onOpenRouterModelChange(e.target.value as OpenRouterTtsModel | '')
            }
          >
            <option value="">-- Choose a model --</option>
            <option value="microsoft/mai-voice-2.1">
              MAI-Voice-2.1 (Public preview, opt-in)
            </option>
            <option value="microsoft/mai-voice-2.1-flash">
              MAI-Voice-2.1-Flash (Public preview, opt-in)
            </option>
            <option value="elevenlabs/eleven-v4">ElevenLabs v4</option>
            <option value="elevenlabs/eleven-v4-turbo">
              ElevenLabs v4 Turbo
            </option>
            <option value="qwen/qwen3-tts-1.7b">Qwen3 TTS 1.7B</option>
            <option value="mistralai/voxtral-mini-tts-3-0">
              Voxtral TTS 3
            </option>
            <option value="mistralai/voxtral-mini-tts-3-1">
              Voxtral Mini TTS 3.1 (Public preview)
            </option>
            <option value="inworld/inworld-tts-2">Inworld TTS-2</option>
            <option value="inworld/inworld-tts-2-flash">
              Inworld TTS-2 Flash
            </option>
            <option value="resembleai/chatterbox-turbo">
              Chatterbox Turbo (English)
            </option>
            <option value="resembleai/chatterbox-multilingual">
              Chatterbox Multilingual
            </option>
            <option value="assemblyai/assemblyai-tts-1-1">
              AssemblyAI TTS 1.1
            </option>
          </select>
          {openRouterModel === 'mistralai/voxtral-mini-tts-3-0' ? (
            <p className="helper-text">
              Fetch model voices and choose Haruto for Japanese speech. Audio is
              returned as MP3.
            </p>
          ) : openRouterModel === 'mistralai/voxtral-mini-tts-3-1' ? (
            <p className="helper-text">
              Public preview: fetch this model's voices and select Haruto if
              available for Japanese speech. One-shot MP3; no speed,
              instructions, or voice cloning controls.
            </p>
          ) : openRouterModel.startsWith('inworld/') ? (
            <p className="helper-text">
              One-shot MP3 using this model's catalog voices. Speed,
              instructions, voice cloning, and realtime playback are not
              exposed. No separate Inworld API key is needed.
            </p>
          ) : openRouterModel === 'resembleai/chatterbox-turbo' ? (
            <p className="helper-text">
              English only. Fetch model voices and select the published default
              voice explicitly for one-shot MP3. Reference audio is not exposed.
            </p>
          ) : openRouterModel === 'resembleai/chatterbox-multilingual' ? (
            <p className="helper-text">
              OpenRouter lists 23 languages including Japanese. Fetch model
              voices and explicitly select default for one-shot MP3. Language
              overrides and reference audio are not exposed.
            </p>
          ) : openRouterModel === 'qwen/qwen3-tts-1.7b' ? (
            <p className="helper-text">
              One-shot MP3 speech using preset voices, including ono_anna for
              Japanese. Speed, instructions, and reference audio are not
              exposed.
            </p>
          ) : openRouterModel === 'assemblyai/assemblyai-tts-1-1' ? (
            <p className="helper-text">
              One-shot MP3 speech; any catalog voice can speak the 25 supported
              languages. Language overrides and word timestamps are not exposed.
            </p>
          ) : openRouterModel.startsWith('elevenlabs/') ? (
            <p className="helper-text">
              One-shot MP3 speech using this model's catalog voices. Speed,
              style, emotion, and voice cloning controls are not exposed.
            </p>
          ) : (
            <p className="helper-text">
              Public preview: no service-level agreement (SLA), and not
              recommended for production workloads. This integration supports
              plain-text speech as 24 kHz mono PCM, wrapped as WAV for playback;
              speed, style, emotion, SSML, and voice cloning controls are not
              exposed.
            </p>
          )}
        </div>
      )}

      {engine === 'openai' && (
        <div className="form-group">
          <label htmlFor="openaiModel">OpenAI Model:</label>
          <select
            id="openaiModel"
            value={openaiModel}
            onChange={(e) => onOpenaiModelChange(e.target.value as OpenAIModel)}
          >
            {OPENAI_MODELS.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
          <p className="helper-text">
            These Speech API models are deprecated and shut down on 2027-01-06.
            The successor gpt-realtime-2.1-mini requires the Realtime API and is
            not supported by this engine.
          </p>
        </div>
      )}

      {renderSpeakerField()}

      {showApiKey && (
        <div className="form-group">
          <label htmlFor="apiKey">
            {engine === 'minimax'
              ? 'MiniMax API Key (required):'
              : engine === 'geminiTts'
                ? 'API Key (required):'
                : `API Key ${apiKeyIsRequired ? '(required)' : '(optional)'}:`}
          </label>
          <input
            id="apiKey"
            type="password"
            value={apiKey}
            onChange={(e) => onApiKeyChange(e.target.value)}
            placeholder={defaults.placeholder}
          />
        </div>
      )}

      {showApiUrl && (
        <div className="form-group">
          <label htmlFor="apiUrl">
            {engine === 'openRouter'
              ? 'Speech API URL (customizable):'
              : 'API URL (customizable):'}
          </label>
          <input
            id="apiUrl"
            type="text"
            value={apiUrl}
            onChange={(e) => onApiUrlChange(e.target.value)}
            placeholder={defaults.apiUrl}
          />
        </div>
      )}

      {engine === 'openRouter' && (
        <div className="form-group">
          <label htmlFor="openRouterModelsApiUrl">
            Models API URL (customizable):
          </label>
          <input
            id="openRouterModelsApiUrl"
            type="text"
            value={openRouterModelsApiUrl}
            onChange={(e) => onOpenRouterModelsApiUrlChange(e.target.value)}
            placeholder={ENGINE_DEFAULTS.openRouter.modelsApiUrl}
          />
          <p className="helper-text">
            Speech and catalog endpoints are configured separately. Use trusted
            endpoints: your key is sent to both. Keep production credentials on
            your backend rather than in browser-delivered code.
          </p>
        </div>
      )}

      {engine === 'minimax' && (
        <div className="form-group">
          <label htmlFor="minimaxGroupId">
            MiniMax Group ID (legacy / optional):
          </label>
          <input
            id="minimaxGroupId"
            type="password"
            value={minimaxGroupId}
            onChange={(e) => onMinimaxGroupIdChange(e.target.value)}
            placeholder={ENGINE_DEFAULTS.minimax.groupIdPlaceholder}
          />
        </div>
      )}

      {renderPiperPlusGuidance()}

      {children}
    </>
  );
}
