import { useState } from 'react';
import { type Provider, getProvider } from '../lib/providers';
import {
  CHIBI_DOWNLOAD,
  type DownloadableVoice,
  PIPER_DOWNLOAD,
} from '../lib/voiceFiles';

interface StartOverlayProps {
  /** Provider saved in this browser; decides where messages go */
  provider: Provider;
  /** Voice selected when the screen opens */
  initialVoice: DownloadableVoice;
  onStart: (voice: DownloadableVoice) => void;
}

const VOICES: { id: DownloadableVoice; label: string; detail: string }[] = [
  {
    id: 'piperPlus',
    label: 'ミコの声',
    detail: 'piper-plus・約150MB',
  },
  {
    id: 'chibiTts',
    label: '軽い声（mio）',
    detail: `chibi-tts・${CHIBI_DOWNLOAD}`,
  },
];

const STEPS = [
  {
    title: '選んだ声を準備します',
    detail: `ミコの声は、${PIPER_DOWNLOAD}をブラウザに読み込みます。軽い声（mio）は${CHIBI_DOWNLOAD}です。2回目からは、保存したものを使います。`,
  },
  {
    title: '準備できたら、ミコが挨拶します',
    detail: '会話も声も口の動きも、ぜんぶブラウザの中で動きます。',
  },
  {
    title: '待てないときは、ブラウザ標準の声で',
    detail:
      'Web Speech API ですぐ話せますが、口の動きは合いません。準備ができたら、選んだ声に切り替わります。',
  },
];

interface Tech {
  id: string;
  name: string;
  summary: string;
  code: string;
}

const TECH: Tech[] = [
  {
    id: 'core',
    name: '@aituber-onair/core',
    summary: 'LLM と会話し、返答の感情タグを取り出す',
    code: `const core = new AITuberOnAirCore({
  chatProvider: 'gemini-nano',
  chatOptions: { systemPrompt },
});
core.on(AITuberOnAirCoreEvent.ASSISTANT_RESPONSE, ({ screenplay }) => {
  speak(screenplay.text, screenplay.emotion); // 'happy' など
});
await core.processChat('自己紹介して');`,
  },
  {
    id: 'voice',
    name: '@aituber-onair/voice',
    summary: 'Web Speech、piper-plus、chibi-tts を同じ形で呼ぶ',
    code: `const piper = new PiperPlusEngine();
piper.setAssets({
  basePath: '/piper/',
  modelFile: 'sample-voice-v2.onnx',
  modelConfigFile: 'sample-voice-v2.onnx.json',
  voiceFile: 'mei_normal.htsvoice',
});
const wav = await piper.fetchAudio({ style: 'talk', message: 'こんにちは' }, '');

const chibi = new ChibiTtsEngine();
chibi.setLoader(() => import('chibi-runtime/tts'));
const light = await chibi.fetchAudio({ style: 'talk', message: 'こんにちは' }, 'mio');`,
  },
  {
    id: 'mesh',
    name: 'mesh-avatar',
    summary: '一枚のイラストをメッシュ変形で動かす',
    code: `const avatar = await loadMeshAvatar(canvas, '/avatar/miko-qipao.mavatar');
avatar.setSpeaking(true);
avatar.setVoiceLevel(0.6); // 音量に合わせて口が動く
avatar.setEmotion('happy'); // 表情とモーション`,
  },
  {
    id: 'nano',
    name: 'Gemini Nano',
    summary: 'Chrome 内蔵の LLM。キーもサーバーも不要',
    code: `const session = await LanguageModel.create({
  expectedInputs: [{ type: 'text', languages: ['ja'] }],
});
const reply = await session.prompt('自己紹介して');`,
  },
];

/** First screen. The tap that starts the demo also unlocks audio playback. */
export function StartOverlay({
  provider,
  initialVoice,
  onStart,
}: StartOverlayProps) {
  const [voice, setVoice] = useState(initialVoice);
  const info = getProvider(provider);
  const external = info.auth !== 'none';
  const [active, setActive] = useState<Tech | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="start-title"
    >
      <div className="overlay-card">
        <p className="overlay-eyebrow">AITuber OnAir</p>
        <h1 id="start-title">ミコと話してみよう</h1>
        <p className="overlay-text">
          ブラウザだけで動く AI キャラクターのデモです。
        </p>

        <fieldset className="voice-choice">
          <legend>声を選ぶ（初回だけダウンロードします）</legend>
          {VOICES.map((item) => (
            <label key={item.id} className="voice-option">
              <input
                type="radio"
                name="start-voice"
                checked={voice === item.id}
                onChange={() => setVoice(item.id)}
              />
              <span>
                <strong>{item.label}</strong>
                <small>{item.detail}</small>
              </span>
            </label>
          ))}
        </fieldset>

        <button type="button" className="start" onClick={() => onStart(voice)}>
          はじめる
        </button>

        <button
          type="button"
          className={`how-toggle${open ? ' how-toggle-open' : ''}`}
          aria-expanded={open}
          aria-controls="how-it-works"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="how-chevron" aria-hidden="true">
            ›
          </span>
          どうやって動いているの？
        </button>

        {open && (
          <div id="how-it-works" className="how-body">
            <p className="how-lead">
              Chrome 内蔵の Gemini Nano と、ブラウザで動く音声合成（piper-plus
              か
              chibi-tts）を組み合わせると、サーバーなしでブラウザだけで完結する
              AITuber・AI キャラクターのチャット体験を提供できます。
              <br />
              このページはその実例で、会話も声も口の動きも、ぜんぶブラウザの中で動いています。
              <br />
              設定で外部の API（OpenAI など）を選んだ場合は、会話の内容がその
              API に送られます。
            </p>

            <ol className="steps" aria-label="声の流れ">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="step"
                  style={{ animationDelay: `${0.1 + index * 0.15}s` }}
                >
                  <span className="step-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className="step-body">
                    <strong>{step.title}</strong>
                    <span>{step.detail}</span>
                  </span>
                </li>
              ))}
            </ol>

            <section className="tech" aria-label="使っている技術">
              <p className="tech-heading">
                使っている技術（触れるとコード例が出ます）
              </p>
              <ul className="tech-list" onMouseLeave={() => setActive(null)}>
                {TECH.map((tech, index) => (
                  <li key={tech.id}>
                    <button
                      type="button"
                      className={`tech-chip${active?.id === tech.id ? ' tech-chip-active' : ''}`}
                      style={{ animationDelay: `${0.5 + index * 0.1}s` }}
                      onMouseEnter={() => setActive(tech)}
                      onFocus={() => setActive(tech)}
                      onClick={() => setActive(tech)}
                      aria-pressed={active?.id === tech.id}
                    >
                      <code>{tech.name}</code>
                      <span>{tech.summary}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="tech-code" aria-live="polite">
                {active ? (
                  <pre key={active.id} className="code-pop">
                    <code>{active.code}</code>
                  </pre>
                ) : (
                  <p className="tech-hint">
                    どのパーツがどこを担当しているか、数行のコードで見られます。
                  </p>
                )}
              </div>
            </section>
          </div>
        )}

        <p className="overlay-note">
          音が出ます。
          {external
            ? `会話に使う AI に ${info.label} を選んでいるため、メッセージは ${info.label} の API に送られます。`
            : '会話はこのブラウザの中だけで処理されます。'}
        </p>
      </div>
    </div>
  );
}
