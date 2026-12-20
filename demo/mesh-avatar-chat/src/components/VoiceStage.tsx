import type { ChibiStatus, PiperStatus } from '../hooks/useTts';
import { CHIBI_DOWNLOAD, PIPER_DOWNLOAD } from '../lib/voiceFiles';

export type VoiceMode = 'waiting' | 'web' | 'piper' | 'chibi';

interface VoiceStageProps {
  mode: VoiceMode;
  piperStatus: PiperStatus;
  /** 0..1 while the voice files download */
  piperProgress: number | null;
  chibiStatus: ChibiStatus;
  /** True for a few seconds after the Miko voice took over */
  justSwitched: boolean;
  onPrepare: () => void;
  onUseWebSpeech: () => void;
  onUsePiper: () => void;
  onUseChibi: () => void;
}

/**
 * Under the avatar: what the page is doing about the voice. Visitors are
 * developers, so it names the parts at work.
 */
export function VoiceStage({
  mode,
  piperStatus,
  piperProgress,
  chibiStatus,
  justSwitched,
  onPrepare,
  onUseWebSpeech,
  onUsePiper,
  onUseChibi,
}: VoiceStageProps) {
  if (mode === 'piper') {
    return (
      <div className="voice-stage">
        <div
          className={`voice-pill voice-pill-miko${justSwitched ? ' voice-pill-pop' : ''}`}
        >
          <span className="voice-icon" aria-hidden="true">
            ✦
          </span>
          <span>
            いまの声: <strong>ミコ</strong>
            <small>piper-plus のモデルをブラウザ内で合成</small>
          </span>
        </div>
        {justSwitched && (
          <p className="voice-toast" role="status">
            準備できたので、ミコの声に切り替わりました
          </p>
        )}
      </div>
    );
  }

  if (mode === 'chibi') {
    return (
      <div className="voice-stage">
        <div className="voice-pill voice-pill-miko">
          <span className="voice-icon" aria-hidden="true">
            ✦
          </span>
          <span>
            いまの声: <strong>軽い声（mio）</strong>
            <small>chibi-tts のモデルをブラウザ内で合成</small>
          </span>
        </div>
        {piperStatus === 'ready' && (
          <button
            type="button"
            className="link voice-link"
            onClick={onUsePiper}
          >
            ミコの声に切り替える
          </button>
        )}
      </div>
    );
  }

  if (chibiStatus === 'loading') {
    return (
      <div className="voice-stage">
        <div className="voice-progress" role="status">
          <span className="voice-progress-text">
            軽い声（mio）を読み込んでいます…
            <small>
              初回だけ、chibi-tts のモデル（{CHIBI_DOWNLOAD}
              ）をブラウザに置きます
            </small>
          </span>
          <span
            className="voice-progress-bar voice-progress-bar-busy"
            aria-hidden="true"
          />
        </div>
        {mode === 'waiting' && (
          <button
            type="button"
            className="link voice-link"
            onClick={onUseWebSpeech}
          >
            待たずにブラウザ標準の声で話す（口の動きは合いません）
          </button>
        )}
      </div>
    );
  }

  const lightVoiceLink = (
    <button type="button" className="link voice-link" onClick={onUseChibi}>
      軽い声（mio、{CHIBI_DOWNLOAD}）で話す
    </button>
  );
  const lightVoiceError = chibiStatus === 'error' && (
    <p className="voice-progress-text" role="alert">
      軽い声の準備に失敗しました。
    </p>
  );

  if (piperStatus === 'loading') {
    const percent =
      piperProgress === null ? null : Math.round(piperProgress * 100);
    return (
      <div className="voice-stage">
        <div className="voice-progress" role="status">
          <span className="voice-progress-text">
            {percent === null || percent >= 100
              ? 'ミコの声を読み込んでいます… あと少しです'
              : `ミコの声をダウンロード中… ${percent}%`}
            <small>{PIPER_DOWNLOAD}をブラウザに置きます</small>
          </span>
          <span
            className={`voice-progress-bar${percent === null || percent >= 100 ? ' voice-progress-bar-busy' : ''}`}
            aria-hidden="true"
          >
            <span
              className="voice-progress-fill"
              style={{ width: `${percent ?? 0}%` }}
            />
          </span>
        </div>
        {lightVoiceError}
        {lightVoiceLink}
        {mode === 'waiting' ? (
          <button
            type="button"
            className="link voice-link"
            onClick={onUseWebSpeech}
          >
            待たずにブラウザ標準の声で話す（口の動きは合いません）
          </button>
        ) : (
          <div className="voice-pill">
            <span className="voice-icon" aria-hidden="true">
              ♪
            </span>
            <span>
              いまの声: <strong>ブラウザ標準</strong>
              <small>
                Web Speech API。準備ができたらミコの声に切り替わります
              </small>
            </span>
          </div>
        )}
      </div>
    );
  }

  if (piperStatus === 'ready') {
    return (
      <div className="voice-stage">
        <div className="voice-pill">
          <span className="voice-icon" aria-hidden="true">
            ♪
          </span>
          <span>
            いまの声: <strong>ブラウザ標準</strong>
            <small>Web Speech API</small>
          </span>
        </div>
        <button type="button" className="link voice-link" onClick={onUsePiper}>
          ミコの声に切り替える
        </button>
      </div>
    );
  }

  // idle (not started automatically), missing or error
  return (
    <div className="voice-stage">
      {piperStatus === 'idle' && (
        <button type="button" className="prepare" onClick={onPrepare}>
          ミコの声を準備する（{PIPER_DOWNLOAD}）
        </button>
      )}
      {piperStatus === 'error' && (
        <p className="voice-progress-text">ミコの声の準備に失敗しました。</p>
      )}
      {lightVoiceError}
      {lightVoiceLink}
      {mode === 'web' ? (
        <div className="voice-pill">
          <span className="voice-icon" aria-hidden="true">
            ♪
          </span>
          <span>
            いまの声: <strong>ブラウザ標準</strong>
            <small>Web Speech API</small>
          </span>
        </div>
      ) : (
        <button
          type="button"
          className="link voice-link"
          onClick={onUseWebSpeech}
        >
          ブラウザ標準の声で話す（口の動きは合いません）
        </button>
      )}
    </div>
  );
}
