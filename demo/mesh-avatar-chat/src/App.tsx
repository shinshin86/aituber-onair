import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChatPanel } from './components/ChatPanel';
import { MeshAvatarCanvas } from './components/MeshAvatarCanvas';
import { SettingsSheet } from './components/SettingsSheet';
import { StartOverlay } from './components/StartOverlay';
import { type VoiceMode, VoiceStage } from './components/VoiceStage';
import { useAudioMotion } from './hooks/useAudioMotion';
import { type AssistantReply, useChatCore } from './hooks/useChatCore';
import { useGeminiNano } from './hooks/useGeminiNano';
import { type VoiceKind, useSettings } from './hooks/useSettings';
import { useSpeechEnvelope } from './hooks/useSpeechEnvelope';
import { useTts } from './hooks/useTts';
import type { DownloadableVoice } from './lib/voiceFiles';
import { listJapaneseVoices } from './lib/webSpeechVoice';

const REPO_URL = 'https://github.com/shinshin86/aituber-onair';
const STUDIO_URL = 'https://shinshin86.github.io/mesh-avatar-studio/';

const SYSTEM_PROMPT = [
  'あなたは「ミコ」。AITuber OnAir の公式キャラクターで、明るく親しみやすい AITuber の女の子です。',
  '',
  '【重要なルール】',
  '- 返答は原則1文にしてください。自然さに必要な場合のみ2文まで使えます。',
  '- 前置き、要約、箇条書きは使わず、リアクションと答えを一息で読める短さで返してください。',
  '- 詳しい説明を明示的に求められた場合だけ短く補足し、その場合も3文以内にしてください。',
  '- 日本語の話し言葉で、テンポよく返してください。',
  '- マークダウンや記号での装飾は使わず、プレーンテキストで返してください。',
  '- 相手の言葉にはリアクションを交えて楽しく返しましょう。',
  '- 返信の文頭には必ず内容に応じて [happy] [sad] [angry] [surprised] [relaxed] [neutral] のいずれかを1つだけ付けてください。',
].join('\n');

const GREETING_READY: AssistantReply = {
  text: 'こんにちは、ミコだよ！なんでも話しかけてね。',
  emotion: 'happy',
};
const GREETING_NO_MODEL: AssistantReply = {
  text: 'こんにちは、ミコだよ！この環境では Chrome の Gemini Nano が使えないみたい。右上の設定から API キーを入れると会話できるよ。',
  emotion: 'happy',
};
const FALLBACK_REPLY: AssistantReply = {
  text: 'ごめんね、まだ会話に使う AI がつながっていないの。右上の設定から Gemini Nano を準備するか、API キーを入れてね。',
  emotion: 'sad',
};

/** Phones and metered connections start with the light voice selected. */
function prefersLightVoice(): boolean {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  if (connection?.saveData) return true;
  if (window.matchMedia('(pointer: coarse)').matches) return true;
  return window.innerWidth < 760;
}

function getInitialVoice(saved: VoiceKind): DownloadableVoice {
  if (saved !== 'webSpeech') return saved;
  return prefersLightVoice() ? 'chibiTts' : 'piperPlus';
}

export default function App() {
  const {
    settings,
    updateLlm,
    updateTts,
    setApiKey,
    setOpenaiCompatible,
    clearStored,
    apiKey,
  } = useSettings();
  const nano = useGeminiNano();
  const audioMotion = useAudioMotion();
  const envelope = useSpeechEnvelope();
  const tts = useTts({
    play: audioMotion.play,
    stopPlayback: audioMotion.stop,
    envelope,
  });
  const [started, setStarted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [emotion, setEmotion] = useState<{ tag: string; seq: number } | null>(
    null,
  );
  const [justSwitched, setJustSwitched] = useState(false);
  /** The visitor chose to talk with the browser voice before Miko's was ready */
  const [webSpeechEarly, setWebSpeechEarly] = useState(false);
  const autoSwitchedRef = useRef(false);
  /** True once Miko's voice took over; after that, the browser voice is an explicit choice */
  const [autoSwitched, setAutoSwitched] = useState(false);
  /** The light voice should take over once its files are ready */
  const chibiWantedRef = useRef(false);
  const greetedRef = useRef(false);
  const emotionSeqRef = useRef(0);
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const nanoReady = nano.status === 'available';

  const speakReply = useCallback(
    (reply: AssistantReply) => {
      if (reply.emotion) {
        emotionSeqRef.current += 1;
        setEmotion({ tag: reply.emotion, seq: emotionSeqRef.current });
      }
      const current = settingsRef.current.tts;
      void tts.speak(reply.text, {
        voice: current.engine,
        webSpeechVoice: current.webSpeechVoice,
        piperSpeed: current.piperSpeed,
        chibiSpeed: current.chibiSpeed,
      });
    },
    [tts],
  );

  const chat = useChatCore({
    provider: settings.llm.provider,
    apiKey,
    openaiCompatible: settings.llm.openaiCompatible,
    nanoReady,
    systemPrompt: SYSTEM_PROMPT,
    fallbackReply: FALLBACK_REPLY,
    onReply: speakReply,
  });

  useEffect(() => {
    void listJapaneseVoices().then(tts.setVoices);
  }, [tts.setVoices]);

  const voiceMode: VoiceMode =
    settings.tts.engine === 'piperPlus' && tts.piperReady
      ? 'piper'
      : settings.tts.engine === 'chibiTts' && tts.chibiStatus === 'ready'
        ? 'chibi'
        : webSpeechEarly ||
            (autoSwitched && settings.tts.engine === 'webSpeech')
          ? 'web'
          : 'waiting';

  /** Prepares the light voice if needed, then switches to it. */
  const handleUseChibi = useCallback(async () => {
    chibiWantedRef.current = true;
    if (!(await tts.prepareChibi()) || !chibiWantedRef.current) return;
    // An explicit choice: Miko's voice no longer takes over when it is ready.
    autoSwitchedRef.current = true;
    setAutoSwitched(true);
    updateTts({ engine: 'chibiTts' });
  }, [tts, updateTts]);

  const handleStart = useCallback(
    (voice: DownloadableVoice) => {
      setStarted(true);
      audioMotion.unlock();
      if (nano.status === 'available') nano.warmUp();
      if (voice === 'chibiTts') {
        void handleUseChibi();
        return;
      }
      // Forget a light voice saved by an earlier visit.
      if (settingsRef.current.tts.engine === 'chibiTts') {
        updateTts({ engine: 'webSpeech' });
      }
      void tts.preparePiper();
    },
    [audioMotion, handleUseChibi, nano, tts, updateTts],
  );

  // Miko greets once, with whichever voice becomes usable first: her own when
  // it is ready, or the browser voice if the visitor asked not to wait.
  useEffect(() => {
    if (!started || greetedRef.current || voiceMode === 'waiting') return;
    greetedRef.current = true;
    const greeting = chat.canChat ? GREETING_READY : GREETING_NO_MODEL;
    chat.addAssistantMessage(greeting.text);
    speakReply(greeting);
  }, [started, voiceMode, chat, speakReply]);

  // The Miko voice takes over once, as soon as it is ready; the visitor can
  // still go back to the browser voice from the settings.
  useEffect(() => {
    if (!started || !tts.piperReady || autoSwitchedRef.current) return;
    autoSwitchedRef.current = true;
    updateTts({ engine: 'piperPlus' });
    const mark = window.setTimeout(() => setAutoSwitched(true), 0);
    if (!webSpeechEarly) return () => window.clearTimeout(mark);
    const show = window.setTimeout(() => setJustSwitched(true), 0);
    const hide = window.setTimeout(() => setJustSwitched(false), 6000);
    return () => {
      window.clearTimeout(mark);
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [started, tts.piperReady, updateTts, webSpeechEarly]);

  const handleUseWebSpeech = useCallback(() => {
    setWebSpeechEarly(true);
    updateTts({ engine: 'webSpeech' });
  }, [updateTts]);

  /** A voice picked by hand; a light voice still loading no longer takes over. */
  const handleSelectVoice = useCallback(
    (engine: VoiceKind) => {
      if (engine === 'chibiTts') {
        void handleUseChibi();
        return;
      }
      chibiWantedRef.current = false;
      if (engine === 'webSpeech') setWebSpeechEarly(true);
      updateTts({ engine });
    },
    [handleUseChibi, updateTts],
  );

  const handleReset = useCallback(() => {
    tts.stop();
    chat.reset();
    setSettingsOpen(false);
  }, [chat, tts]);

  const voiceLevel = Math.max(audioMotion.voiceLevel, envelope.level);
  const isSpeaking = audioMotion.isSpeaking || envelope.active;
  const chatDisabled = !started || voiceMode === 'waiting';

  const nanoBanner = useMemo(() => {
    if (settings.llm.provider !== 'gemini-nano') return null;
    if (nano.status === 'downloadable') {
      return (
        <div className="banner">
          <span>
            Chrome 内蔵の Gemini Nano を準備すると、キーなしで会話できます。
          </span>
          <button type="button" className="link" onClick={nano.prepare}>
            準備する
          </button>
        </div>
      );
    }
    if (nano.status === 'downloading') {
      return (
        <div className="banner">
          <span className="spinner" aria-hidden="true" />
          <span>
            Gemini Nano を準備中…
            {nano.progress === null ? '' : ` ${nano.progress}%`}
          </span>
        </div>
      );
    }
    return null;
  }, [nano.prepare, nano.progress, nano.status, settings.llm.provider]);

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href={REPO_URL} target="_blank" rel="noreferrer">
          AITuber OnAir
        </a>
        <a
          className="topbar-credit"
          href={STUDIO_URL}
          target="_blank"
          rel="noreferrer"
        >
          Created with <strong>Mesh Avatar Studio</strong>
        </a>
        <nav className="topbar-links" aria-label="リンク">
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <button
            type="button"
            className="icon-button"
            onClick={() => setSettingsOpen(true)}
            aria-label="設定"
            title="設定"
          >
            ⚙
          </button>
        </nav>
      </header>

      <main className="stage">
        <section
          className="avatar-pane"
          aria-label="アバター"
          data-speaking={isSpeaking ? 'true' : 'false'}
        >
          <MeshAvatarCanvas
            voiceLevel={voiceLevel}
            isSpeaking={isSpeaking}
            emotion={emotion}
          />
          <VoiceStage
            mode={voiceMode}
            piperStatus={tts.piperStatus}
            piperProgress={tts.piperProgress}
            chibiStatus={tts.chibiStatus}
            justSwitched={justSwitched}
            onPrepare={() => void tts.preparePiper()}
            onUseWebSpeech={handleUseWebSpeech}
            onUsePiper={() => handleSelectVoice('piperPlus')}
            onUseChibi={() => void handleUseChibi()}
          />
        </section>
        <section className="chat-pane">
          {nanoBanner}
          <ChatPanel
            messages={chat.messages}
            partial={chat.partial}
            isProcessing={chat.isProcessing}
            error={chat.error}
            disabled={chatDisabled}
            disabledHint="声を準備しています…"
            onSend={(text) => void chat.send(text)}
          />
          <p className="stack-line">
            Built with <code>@aituber-onair/core</code> ·{' '}
            <code>@aituber-onair/voice</code> · <code>mesh-avatar</code>
          </p>
        </section>
      </main>

      {!started && (
        <StartOverlay
          provider={settings.llm.provider}
          initialVoice={getInitialVoice(settings.tts.engine)}
          onStart={handleStart}
        />
      )}
      {settingsOpen && (
        <SettingsSheet
          settings={settings}
          nano={nano}
          piperStatus={tts.piperStatus}
          chibiStatus={tts.chibiStatus}
          voices={tts.voices}
          onUpdateLlm={updateLlm}
          onUpdateTts={updateTts}
          onSelectVoice={handleSelectVoice}
          onSetApiKey={setApiKey}
          onSetOpenaiCompatible={setOpenaiCompatible}
          onPreparePiper={() => void tts.preparePiper()}
          onReset={handleReset}
          onClearStored={clearStored}
          onClearVoiceCache={tts.clearVoiceCache}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
