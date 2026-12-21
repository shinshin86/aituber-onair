import { resolveOpenAICompatibleTranscriptionEndpoint } from '@aituber-onair/transcription';
import { useEffect, useId, useRef, useState } from 'react';
import {
  type CloudVoiceInputService,
  type LocalVoiceInputSettings,
  type VoiceInputMode,
  type VoiceInputPhase,
  type VoiceInputService,
  isCloudVoiceInputService,
  isOnDevice,
  isWhisperModel,
  voiceInputServiceLabel,
} from '../lib/voiceInput';

interface VoiceInputControlProps {
  phase: VoiceInputPhase;
  /** Continuous mode is on and waiting for the reply to finish. */
  standby: boolean;
  micDisabled: boolean;
  onMicClick: () => void;
  mode: VoiceInputMode;
  onModeChange: (mode: VoiceInputMode) => void;
  service: VoiceInputService;
  onServiceChange: (service: VoiceInputService) => void;
  apiKeys: Record<CloudVoiceInputService, string>;
  onApiKeyChange: (service: CloudVoiceInputService, key: string) => void;
  local: LocalVoiceInputSettings;
  onLocalChange: (settings: LocalVoiceInputSettings) => void;
}

const MODE_OPTIONS: {
  value: VoiceInputMode;
  label: string;
  description: string;
}[] = [
  {
    value: 'once',
    label: '一回だけ',
    description: '一度話すと送信して終わります',
  },
  {
    value: 'continuous',
    label: '継続して会話',
    description: '返答が終わると、また聞きます',
  },
];

const SERVICE_OPTIONS: {
  value: VoiceInputService;
  description: string;
}[] = [
  { value: 'browser', description: 'Web Speech API を使います' },
  { value: 'haas', description: 'ブラウザ内で認識 · 日本語専用' },
  { value: 'chibi-asr', description: 'ブラウザ内で認識 · 日本語専用' },
  {
    value: 'local-whisper',
    description: 'ブラウザ内で認識 · 多言語 · WebGPU 必須',
  },
  { value: 'openai', description: 'OpenAI の API キーを使います' },
  { value: 'gemini', description: 'Gemini の API キーを使います' },
  { value: 'local', description: '設定したサーバーへ発話ごとに送ります' },
];

const SPEECH_CPP_URL = 'http://127.0.0.1:8080';

function LocalVoiceInputFields({
  settings,
  onChange,
}: {
  settings: LocalVoiceInputSettings;
  onChange: (settings: LocalVoiceInputSettings) => void;
}) {
  const id = useId();
  let endpoint = 'サーバー URL を入力してください';
  if (settings.baseUrl.trim()) {
    try {
      endpoint = resolveOpenAICompatibleTranscriptionEndpoint(settings.baseUrl);
    } catch {
      endpoint = '無効な URL です（http:// または https:// を指定）';
    }
  }
  return (
    <div className="voice-menu-key voice-menu-local">
      <label htmlFor={`${id}-preset`}>プリセット</label>
      <select
        id={`${id}-preset`}
        value={settings.baseUrl === SPEECH_CPP_URL ? SPEECH_CPP_URL : ''}
        onChange={(event) =>
          onChange({ ...settings, baseUrl: event.target.value })
        }
      >
        <option value="">手動入力</option>
        <option value={SPEECH_CPP_URL}>speech.cpp</option>
      </select>
      <p className="voice-menu-note">
        動作確認済みのサーバーだけを載せています。プリセットの追加はプルリクエストでお送りください。
      </p>
      <label htmlFor={`${id}-url`}>サーバー URL</label>
      <input
        id={`${id}-url`}
        type="url"
        placeholder={SPEECH_CPP_URL}
        value={settings.baseUrl}
        onChange={(event) =>
          onChange({ ...settings, baseUrl: event.target.value })
        }
      />
      <p className="voice-menu-note">
        Origin、/v1、完全な URL に対応。送信先: {endpoint}
      </p>
      <label htmlFor={`${id}-model`}>モデル（任意）</label>
      <input
        id={`${id}-model`}
        placeholder="空欄でサーバーの既定値"
        value={settings.model}
        onChange={(event) =>
          onChange({ ...settings, model: event.target.value })
        }
      />
      <label htmlFor={`${id}-key`}>API キー（任意）</label>
      <input
        id={`${id}-key`}
        type="password"
        autoComplete="off"
        spellCheck={false}
        value={settings.apiKey}
        onChange={(event) =>
          onChange({ ...settings, apiKey: event.target.value })
        }
      />
      <p className="voice-menu-note">
        CORS で許可する Origin: {window.location.origin}
      </p>
      <p className="voice-menu-note">
        設定とキーはこのブラウザに保存されます。音声とキーを送るため、信頼できるサーバーを指定してください。途中結果は表示せず、確定後に送信します。
      </p>
    </div>
  );
}

export function VoiceLevelBars() {
  return (
    <span className="voice-level-bars" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export function VoiceSpinner() {
  return <span className="voice-spinner" aria-hidden="true" />;
}

function MicGlyph({
  phase,
  standby,
}: {
  phase: VoiceInputPhase;
  standby: boolean;
}) {
  if (phase === 'listening') return <VoiceLevelBars />;
  if (phase === 'connecting') {
    return (
      <span className="voice-mic-connecting">
        <span className="voice-mic-emoji">🎤</span>
        <VoiceSpinner />
      </span>
    );
  }
  return <span className="voice-mic-emoji">{standby ? '⏸' : '🎤'}</span>;
}

function MenuRadio({
  checked,
  label,
  description,
  onSelect,
}: {
  checked: boolean;
  label: string;
  description: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      className={`voice-menu-item${checked ? ' is-selected' : ''}`}
      onClick={onSelect}
    >
      <span className="voice-menu-item-text">
        <span className="voice-menu-item-label">{label}</span>
        <span className="voice-menu-item-description">{description}</span>
      </span>
      <span className="voice-menu-item-check" aria-hidden="true">
        {checked ? '✓' : ''}
      </span>
    </button>
  );
}

/**
 * Split button: the left side toggles the microphone and the chevron opens
 * the listening options above the chat form.
 */
export function VoiceInputControl({
  phase,
  standby,
  micDisabled,
  onMicClick,
  mode,
  onModeChange,
  service,
  onServiceChange,
  apiKeys,
  onApiKeyChange,
  local,
  onLocalChange,
}: VoiceInputControlProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const keyInputId = useId();
  const active = phase !== 'idle' || standby;

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const micLabel = active ? '音声入力を停止' : '音声入力';
  const optionsLabel = `音声入力の設定（${voiceInputServiceLabel(service)}）`;

  return (
    <div className="voice-input-control" ref={rootRef}>
      <div className="voice-split-button" data-phase={phase}>
        <button
          type="button"
          className="voice-split-mic"
          onClick={onMicClick}
          disabled={micDisabled}
          aria-label={micLabel}
          title={micLabel}
        >
          <MicGlyph phase={phase} standby={standby} />
        </button>
        <span className="voice-split-divider" aria-hidden="true" />
        <button
          type="button"
          className={`voice-split-options${menuOpen ? ' is-open' : ''}`}
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="音声入力の設定"
          title={optionsLabel}
        >
          <span className="voice-split-chevron" aria-hidden="true" />
        </button>
      </div>

      {menuOpen && (
        <div className="voice-menu" role="menu" aria-label="音声入力の設定">
          <div className="voice-menu-section-label">聞き取り方</div>
          {MODE_OPTIONS.map((option) => (
            <MenuRadio
              key={option.value}
              checked={mode === option.value}
              label={option.label}
              description={option.description}
              onSelect={() => onModeChange(option.value)}
            />
          ))}

          <div className="voice-menu-divider" aria-hidden="true" />

          <div className="voice-menu-section-label">使うサービス</div>
          {SERVICE_OPTIONS.map((option) => (
            <div key={option.value}>
              <MenuRadio
                checked={service === option.value}
                label={voiceInputServiceLabel(option.value)}
                description={option.description}
                onSelect={() => onServiceChange(option.value)}
              />
              {service === option.value && service === 'chibi-asr' && (
                <div className="voice-menu-key voice-menu-local">
                  <label htmlFor={keyInputId}>モデルの精度</label>
                  <select
                    id={keyInputId}
                    value={local.chibiPrecision ?? 'int8'}
                    onChange={(event) =>
                      onLocalChange({
                        ...local,
                        chibiPrecision:
                          event.target.value === 'int4' ? 'int4' : 'int8',
                      })
                    }
                  >
                    <option value="int8">int8（約30 MB）</option>
                    <option value="int4">int4（約18 MB）</option>
                  </select>
                  <p className="voice-menu-note">
                    初回に選んだモデルをダウンロードします。
                  </p>
                </div>
              )}
              {service === option.value && service === 'haas' && (
                <div className="voice-menu-key voice-menu-local">
                  <label htmlFor={keyInputId}>文字起こしモード</label>
                  <select
                    id={keyInputId}
                    value={local.haasMode ?? 'verbatim'}
                    onChange={(event) =>
                      onLocalChange({
                        ...local,
                        haasMode:
                          event.target.value === 'intended'
                            ? 'intended'
                            : 'verbatim',
                      })
                    }
                  >
                    <option value="verbatim">
                      逐語（verbatim）・言いよどみも残す
                    </option>
                    <option value="intended">
                      整文（intended）・言い直しを整理する
                    </option>
                  </select>
                  <label htmlFor={keyInputId + '-device'}>
                    推論に使うデバイス
                  </label>
                  <select
                    id={keyInputId + '-device'}
                    value={local.haasDevice ?? 'auto'}
                    onChange={(event) =>
                      onLocalChange({
                        ...local,
                        haasDevice:
                          event.target.value === 'wasm' ? 'wasm' : 'auto',
                      })
                    }
                  >
                    <option value="auto">自動（WebGPU 優先）</option>
                    <option value="wasm">CPU（WASM）</option>
                  </select>
                  <p className="voice-menu-note">
                    初回に Haas-ja v1.5 モデル（約168 MiB）と WASM（約23
                    MiB）を取得します。
                  </p>
                </div>
              )}
              {service === option.value && service === 'local-whisper' && (
                <div className="voice-menu-key voice-menu-local">
                  <label htmlFor={keyInputId}>Whisper モデル</label>
                  <select
                    id={keyInputId}
                    value={local.whisperModel ?? 'tiny'}
                    onChange={(event) => {
                      const model = event.target.value;
                      if (isWhisperModel(model))
                        onLocalChange({ ...local, whisperModel: model });
                    }}
                  >
                    <option value="tiny">Tiny（約122 MB）</option>
                    <option value="base">Base（約209 MB）</option>
                    <option value="small">Small（約589 MB）</option>
                  </select>
                  <label htmlFor={keyInputId + '-language'}>認識する言語</label>
                  <select
                    id={keyInputId + '-language'}
                    value={local.whisperLanguage ?? 'ja'}
                    onChange={(event) =>
                      onLocalChange({
                        ...local,
                        whisperLanguage:
                          event.target.value === 'auto' ? 'auto' : 'ja',
                      })
                    }
                  >
                    <option value="ja">日本語</option>
                    <option value="auto">自動判定（多言語）</option>
                  </select>
                </div>
              )}
              {service === option.value &&
                isCloudVoiceInputService(option.value) && (
                  <div className="voice-menu-key">
                    <div className="voice-menu-key-header">
                      <label htmlFor={keyInputId}>
                        {voiceInputServiceLabel(option.value)} の API キー
                      </label>
                      {apiKeys[option.value].trim() && (
                        <span className="voice-menu-key-saved">✓ 入力済み</span>
                      )}
                    </div>
                    <input
                      id={keyInputId}
                      type="password"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="ここに入力"
                      value={apiKeys[option.value]}
                      onChange={(event) =>
                        onApiKeyChange(
                          option.value as CloudVoiceInputService,
                          event.target.value,
                        )
                      }
                    />
                  </div>
                )}
            </div>
          ))}
          {service === 'local' && (
            <LocalVoiceInputFields settings={local} onChange={onLocalChange} />
          )}
          {isOnDevice(service) ? (
            <p className="voice-menu-note">
              音声は端末内で処理し、確定した文字をチャットに送信します。音声認識用の
              API キーは不要です。
            </p>
          ) : (
            <p className="voice-menu-note">
              OpenAI と Gemini
              は聞き取り中に料金がかかります。キーはこのブラウザに保存され、LLM
              設定のキーと共通です。
            </p>
          )}
        </div>
      )}
    </div>
  );
}
