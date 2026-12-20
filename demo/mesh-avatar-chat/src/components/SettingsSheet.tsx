import { useState } from 'react';
import type { GeminiNanoStatus } from '../hooks/useGeminiNano';
import {
  type DemoSettings,
  VOICE_SPEED_RANGE,
  type VoiceKind,
} from '../hooks/useSettings';
import type { ChibiStatus, PiperStatus } from '../hooks/useTts';
import {
  type KeyedProvider,
  PROVIDERS,
  type Provider,
  getProvider,
  isKeyedProvider,
} from '../lib/providers';
import { CHIBI_DOWNLOAD, PIPER_DOWNLOAD } from '../lib/voiceFiles';

interface SettingsSheetProps {
  settings: DemoSettings;
  nano: {
    status: GeminiNanoStatus;
    progress: number | null;
    prepare: () => void;
  };
  piperStatus: PiperStatus;
  chibiStatus: ChibiStatus;
  voices: SpeechSynthesisVoice[];
  onUpdateLlm: (patch: Partial<DemoSettings['llm']>) => void;
  onUpdateTts: (patch: Partial<DemoSettings['tts']>) => void;
  /** Switches the voice; the light voice is downloaded first if needed */
  onSelectVoice: (engine: VoiceKind) => void;
  onSetApiKey: (provider: KeyedProvider, key: string) => void;
  onSetOpenaiCompatible: (
    patch: Partial<DemoSettings['llm']['openaiCompatible']>,
  ) => void;
  onPreparePiper: () => void;
  onReset: () => void;
  /** Removes saved settings and API keys from this browser */
  onClearStored: () => void;
  /** Removes the downloaded voice files from this browser */
  onClearVoiceCache: () => Promise<boolean>;
  onClose: () => void;
}

function nanoLabel(status: GeminiNanoStatus, progress: number | null): string {
  switch (status) {
    case 'available':
      return '使えます';
    case 'downloadable':
      return 'モデルの準備が必要です';
    case 'downloading':
      return progress === null
        ? 'ダウンロード中…'
        : `ダウンロード中… ${progress}%`;
    case 'checking':
      return '確認中…';
    case 'error':
      return '状態を確認できませんでした';
    default:
      return 'このブラウザでは使えません（Chrome 138 以降で chrome://flags の Prompt API を有効にしてください）';
  }
}

export function SettingsSheet({
  settings,
  nano,
  piperStatus,
  chibiStatus,
  voices,
  onUpdateLlm,
  onUpdateTts,
  onSelectVoice,
  onSetApiKey,
  onSetOpenaiCompatible,
  onPreparePiper,
  onReset,
  onClearStored,
  onClearVoiceCache,
  onClose,
}: SettingsSheetProps) {
  const [notice, setNotice] = useState('');
  const provider = settings.llm.provider;
  const info = getProvider(provider);
  const tts = settings.tts;

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <h2 id="settings-title">設定</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="閉じる"
          >
            ×
          </button>
        </div>

        <fieldset className="group">
          <legend>会話に使う AI</legend>
          <select
            value={provider}
            onChange={(event) =>
              onUpdateLlm({ provider: event.target.value as Provider })
            }
          >
            {PROVIDERS.map((item) => (
              <option key={item.id} value={item.id} disabled={!item.browser}>
                {item.label}
                {item.browser ? '' : '（ブラウザから直接は呼べません）'}
              </option>
            ))}
          </select>
          {info.auth === 'none' && (
            <p className="hint">
              Gemini Nano: {nanoLabel(nano.status, nano.progress)}
              {nano.status === 'downloadable' && (
                <button type="button" className="link" onClick={nano.prepare}>
                  準備する
                </button>
              )}
            </p>
          )}
          {isKeyedProvider(provider) && (
            <>
              <input
                type="password"
                className="text"
                placeholder={`${info.label} の API キー`}
                value={settings.llm.apiKeys[provider] ?? ''}
                onChange={(event) => onSetApiKey(provider, event.target.value)}
                autoComplete="off"
              />
              <p className="hint">
                各社の既定モデルを使います。メッセージと API
                キーは、このブラウザから選んだ会社の API
                へ直接送られます。キーはこのブラウザのローカルストレージに保存されるので、共用の端末では使わないでください。
              </p>
            </>
          )}
          {info.auth === 'endpoint' && (
            <>
              <input
                type="url"
                className="text"
                placeholder="サーバー URL（例: http://localhost:11434）"
                value={settings.llm.openaiCompatible.endpoint}
                onChange={(event) =>
                  onSetOpenaiCompatible({ endpoint: event.target.value })
                }
                autoComplete="off"
              />
              <input
                type="text"
                className="text"
                placeholder="モデル名（例: gemma3）"
                value={settings.llm.openaiCompatible.model}
                onChange={(event) =>
                  onSetOpenaiCompatible({ model: event.target.value })
                }
                autoComplete="off"
              />
              <p className="hint">
                OpenAI 互換の Chat Completions API
                を持つサーバーに、このブラウザから直接つなぎ、メッセージをそのサーバーへ送ります。サーバー側で
                CORS の許可が必要です。
              </p>
            </>
          )}
        </fieldset>

        <fieldset className="group">
          <legend>声</legend>
          <label className="radio">
            <input
              type="radio"
              name="voice"
              checked={tts.engine === 'webSpeech'}
              onChange={() => onSelectVoice('webSpeech')}
            />
            ブラウザ標準（Web Speech API）
          </label>
          {tts.engine === 'webSpeech' && voices.length > 0 && (
            <select
              value={tts.webSpeechVoice}
              onChange={(event) =>
                onUpdateTts({ webSpeechVoice: event.target.value })
              }
            >
              <option value="">自動で選ぶ</option>
              {voices.map((item) => (
                <option key={item.voiceURI} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
          <label className="radio">
            <input
              type="radio"
              name="voice"
              checked={tts.engine === 'piperPlus'}
              disabled={piperStatus !== 'ready'}
              onChange={() => onSelectVoice('piperPlus')}
            />
            ミコの声（piper-plus、ブラウザ内で合成）
          </label>
          {piperStatus === 'ready' && (
            <label className="slider">
              <span>
                ミコの声の速さ <strong>{tts.piperSpeed.toFixed(2)}×</strong>
              </span>
              <input
                type="range"
                min={VOICE_SPEED_RANGE.min}
                max={VOICE_SPEED_RANGE.max}
                step={VOICE_SPEED_RANGE.step}
                value={tts.piperSpeed}
                onChange={(event) =>
                  onUpdateTts({ piperSpeed: Number(event.target.value) })
                }
              />
            </label>
          )}
          {piperStatus === 'idle' && (
            <button type="button" className="link" onClick={onPreparePiper}>
              準備する（{PIPER_DOWNLOAD}をダウンロード）
            </button>
          )}
          {piperStatus === 'loading' && <p className="hint">準備中…</p>}
          {piperStatus === 'missing' && (
            <p className="hint">
              このビルドには音声ファイルが含まれていません。
            </p>
          )}
          {piperStatus === 'error' && (
            <p className="hint">準備に失敗しました。</p>
          )}
          <label className="radio">
            <input
              type="radio"
              name="voice"
              checked={tts.engine === 'chibiTts'}
              disabled={chibiStatus === 'loading'}
              onChange={() => onSelectVoice('chibiTts')}
            />
            mioの声（chibi-tts、軽量、ブラウザ内で合成）
          </label>
          {tts.engine === 'chibiTts' && chibiStatus === 'ready' && (
            <label className="slider">
              <span>
                mioの声の速さ <strong>{tts.chibiSpeed.toFixed(2)}×</strong>
              </span>
              <input
                type="range"
                min={VOICE_SPEED_RANGE.min}
                max={VOICE_SPEED_RANGE.max}
                step={VOICE_SPEED_RANGE.step}
                value={tts.chibiSpeed}
                onChange={(event) =>
                  onUpdateTts({ chibiSpeed: Number(event.target.value) })
                }
              />
            </label>
          )}
          {chibiStatus === 'idle' && (
            <p className="hint">
              選ぶと、モデル（{CHIBI_DOWNLOAD}）をダウンロードします。
            </p>
          )}
          {chibiStatus === 'loading' && <p className="hint">準備中…</p>}
          {chibiStatus === 'error' && (
            <p className="hint">
              準備に失敗しました。もう一度選ぶと、やり直します。
            </p>
          )}
        </fieldset>

        <div className="sheet-actions">
          <button type="button" className="button-outline" onClick={onReset}>
            会話をリセット
          </button>
        </div>

        <fieldset className="group">
          <legend>このブラウザに残っているデータ</legend>
          <div className="data-actions">
            <button
              type="button"
              className="button-outline button-danger"
              onClick={() => {
                onClearStored();
                setNotice('保存していた設定と API キーを消しました。');
              }}
            >
              保存した設定と API キーを消す
            </button>
            <button
              type="button"
              className="button-outline button-danger"
              onClick={() => {
                void onClearVoiceCache().then((removed) =>
                  setNotice(
                    removed
                      ? 'ダウンロードした音声データを消しました。次回は再びダウンロードします。'
                      : '消せる音声データはありませんでした。',
                  ),
                );
              }}
            >
              ダウンロードした音声データを消す
            </button>
          </div>
          <p className="hint">
            設定と API キーはローカルストレージに、音声データは Cache Storage
            に置いています。どちらもこのブラウザの中にだけあり、ここから消せます。
          </p>
          {notice && (
            <p className="hint notice" role="status">
              {notice}
            </p>
          )}
        </fieldset>

        <p className="credits">
          ミコ © Yuki Shindo（AITuber OnAir）。ミコの声は
          <a
            href="https://github.com/ayutaz/piper-plus"
            target="_blank"
            rel="noreferrer"
          >
            piper-plus
          </a>
          で学習した合成音声モデルです。mioの声は
          <a
            href="https://github.com/simulacra-inc/chibi-tts"
            target="_blank"
            rel="noreferrer"
          >
            chibi-tts
          </a>
          （Apache-2.0）の音声で、ミコ専用の声ではありません。
        </p>
      </div>
    </div>
  );
}
