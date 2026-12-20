import {
  ChibiTtsEngine,
  PiperPlusEngine,
  type VoiceEngine,
  WebSpeechEngine,
} from '@aituber-onair/core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { pickJapaneseVoice } from '../lib/webSpeechVoice';
import type { VoiceKind } from './useSettings';

export type PiperStatus = 'idle' | 'loading' | 'ready' | 'error' | 'missing';
export type ChibiStatus = 'idle' | 'loading' | 'ready' | 'error';

/** Files inside public/piper/, as packaged by scripts/fetch-piper-assets.sh */
const PIPER_ASSETS = {
  basePath: `${import.meta.env.BASE_URL}piper/`,
  modelConfigFile: 'sample-voice-v2.onnx.json',
  modelFile: 'sample-voice-v2.onnx',
  voiceFile: 'mei_normal.htsvoice',
};

// Listening test on macOS Chrome: raising the pitch made Google's voice worse,
// so the browser voice is left as the vendor tuned it.
const PIPER_NOISE_SCALE = 0.667;

/** The large files behind the Miko voice, fetched first so a progress bar can show them. */
const PIPER_PREFETCH_FILES = [
  'dist/ort-wasm-simd.wasm',
  'assets/dict/sys.dic',
  'assets/dict/matrix.bin',
  'assets/dict/char.bin',
  `models/${PIPER_ASSETS.modelFile}`,
];
const WEB_SPEECH_RATE = 1.0;
const WEB_SPEECH_PITCH = 1.0;

export interface SpeakOptions {
  voice: VoiceKind;
  /** Web Speech voice name; empty picks automatically */
  webSpeechVoice?: string;
  /** Speed multiplier for the piper-plus voice (1 = as trained) */
  piperSpeed?: number;
  /** Speed multiplier for the chibi-tts voice */
  chibiSpeed?: number;
}

export interface UseTtsOptions {
  /** Plays a WAV buffer and resolves when playback ends (drives lip sync) */
  play: (buffer: ArrayBuffer) => Promise<void>;
  stopPlayback: () => void;
  /** Fake mouth movement while Web Speech plays audio we cannot analyse */
  envelope: { start: () => void; stop: () => void };
}

/** Emoji and leftover emotion tags are for the bubble, not for the voice. */
function toSpokenText(text: string): string {
  return text
    .replace(/\[[a-z]+\]/gi, '')
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/\u200d|\ufe0f/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const PIPER_CACHE_NAME = 'mesh-avatar-chat-piper-v2';
/** chibi-runtime keeps its model files in this cache on its own. */
const CHIBI_CACHE_NAME = 'chibi-runtime';
const CHIBI_VOICE = 'mio';

/** Resolves once the page is controlled by the service worker, or gives up quickly. */
async function waitForServiceWorker(): Promise<boolean> {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return false;
  if (navigator.serviceWorker.controller) return true;
  const ready = navigator.serviceWorker.ready.then(() => true);
  const timeout = new Promise<boolean>((resolve) =>
    window.setTimeout(() => resolve(false), 3000),
  );
  const ok = await Promise.race([ready, timeout]);
  return ok && Boolean(navigator.serviceWorker.controller);
}

/**
 * Downloads the voice files into Cache Storage, reporting bytes received over
 * the total. The service worker then answers the engine's requests from that
 * cache, so nothing is downloaded twice and later visits start offline.
 * Files already in the cache count as complete.
 */
async function prefetchWithProgress(
  urls: string[],
  onProgress: (ratio: number) => void,
): Promise<void> {
  const cache = await caches.open(PIPER_CACHE_NAME);
  const pending: string[] = [];
  for (const url of urls) {
    if (!(await cache.match(url))) pending.push(url);
  }
  if (pending.length === 0) {
    onProgress(1);
    return;
  }
  const sizes = await Promise.all(
    pending.map(async (url) => {
      try {
        const head = await fetch(url, { method: 'HEAD' });
        return Number(head.headers.get('content-length')) || 0;
      } catch {
        return 0;
      }
    }),
  );
  const total = sizes.reduce((sum, size) => sum + size, 0);
  const received = new Array<number>(pending.length).fill(0);
  const report = () => {
    if (total > 0) {
      const done = received.reduce((sum, bytes) => sum + bytes, 0);
      onProgress(Math.min(1, done / total));
    }
  };
  onProgress(0);
  await Promise.all(
    pending.map(async (url, index) => {
      const response = await fetch(url);
      if (!response.ok || !response.body) {
        throw new Error(`Failed to download ${url}: ${response.status}`);
      }
      // One branch goes into the cache, the other is read only to count bytes.
      const stored = cache.put(url, response.clone());
      const reader = response.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        received[index] += value.byteLength;
        report();
      }
      await stored;
    }),
  );
  onProgress(1);
}

/** Parts such as 「？」 from 「えっ！？」 have nothing to read and make piper-plus fail. */
function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[。！？!?\n])/)
    .map((part) => part.trim())
    .filter((part) => /[\p{L}\p{N}]/u.test(part));
}

/**
 * Three voices behind one `speak()`: the Web Speech API (instant, no download),
 * piper-plus with the Miko voice model (about 150 MB) and chibi-tts (about 10 MB).
 */
export function useTts({ play, stopPlayback, envelope }: UseTtsOptions) {
  const webRef = useRef<WebSpeechEngine | null>(null);
  const piperRef = useRef<PiperPlusEngine | null>(null);
  const chibiRef = useRef<ChibiTtsEngine | null>(null);
  const chibiLoadingRef = useRef<Promise<boolean> | null>(null);
  const [chibiStatus, setChibiStatus] = useState<ChibiStatus>('idle');
  const [piperStatus, setPiperStatus] = useState<PiperStatus>('idle');
  /** 0..1 while the voice files download, null otherwise */
  const [piperProgress, setPiperProgress] = useState<number | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const speakSeqRef = useRef(0);
  const envelopeRef = useRef(envelope);
  const playRef = useRef(play);
  const stopPlaybackRef = useRef(stopPlayback);

  useEffect(() => {
    envelopeRef.current = envelope;
    playRef.current = play;
    stopPlaybackRef.current = stopPlayback;
  }, [envelope, play, stopPlayback]);

  const getWeb = useCallback(() => {
    if (!webRef.current) webRef.current = new WebSpeechEngine();
    return webRef.current;
  }, []);

  const webSpeechAvailable = useMemo(
    () =>
      typeof speechSynthesis !== 'undefined' &&
      typeof SpeechSynthesisUtterance !== 'undefined',
    [],
  );

  /** Downloads and initialises piper-plus; safe to call more than once. */
  const preparePiper = useCallback(async () => {
    if (piperRef.current) return;
    if (!PiperPlusEngine.isAvailable()) {
      setPiperStatus('error');
      return;
    }
    setPiperStatus('loading');
    try {
      const probe = await fetch(
        `${PIPER_ASSETS.basePath}models/${PIPER_ASSETS.modelConfigFile}`,
        { method: 'HEAD' },
      );
      if (!probe.ok) {
        setPiperStatus('missing');
        return;
      }
      // Without a service worker the engine downloads on its own; the bar
      // then stays indeterminate instead of counting the same bytes twice.
      if (await waitForServiceWorker()) {
        await prefetchWithProgress(
          PIPER_PREFETCH_FILES.map(
            (file) =>
              new URL(`${PIPER_ASSETS.basePath}${file}`, location.href).href,
          ),
          setPiperProgress,
        );
      }
      setPiperProgress(null);
      const engine = new PiperPlusEngine();
      engine.setAssets(PIPER_ASSETS);
      // The model was evaluated with noise_scale 0.667 (its config value).
      engine.setNoiseScale(PIPER_NOISE_SCALE);
      await engine.initialize();
      piperRef.current = engine;
      setPiperStatus('ready');
    } catch (error) {
      console.error('Failed to prepare piper-plus:', error);
      setPiperProgress(null);
      setPiperStatus('error');
    }
  }, []);

  /** Downloads and warms up chibi-tts; resolves to whether it can speak. */
  const prepareChibi = useCallback((): Promise<boolean> => {
    chibiLoadingRef.current ??= (async () => {
      setChibiStatus('loading');
      try {
        const engine = new ChibiTtsEngine();
        engine.setLoader(() => import('chibi-runtime/tts'));
        // The first request loads the model, so make one before it is needed.
        await engine.fetchAudio({ style: 'talk', message: 'あ' }, CHIBI_VOICE);
        chibiRef.current = engine;
        setChibiStatus('ready');
        return true;
      } catch (error) {
        console.error('Failed to prepare chibi-tts:', error);
        chibiLoadingRef.current = null;
        setChibiStatus('error');
        return false;
      }
    })();
    return chibiLoadingRef.current;
  }, []);

  const stop = useCallback(() => {
    speakSeqRef.current += 1;
    try {
      webRef.current?.stopSpeaking();
    } catch {
      // not supported here
    }
    stopPlaybackRef.current();
    envelopeRef.current.stop();
  }, []);

  const speak = useCallback(
    async (text: string, options: SpeakOptions): Promise<void> => {
      const message = toSpokenText(text);
      if (!message) return;
      stop();
      const seq = speakSeqRef.current;
      let engine: VoiceEngine | null = null;
      let speaker = '';

      if (options.voice === 'piperPlus' && piperRef.current) {
        piperRef.current.setSpeed(options.piperSpeed);
        engine = piperRef.current;
      } else if (options.voice === 'chibiTts' && chibiRef.current) {
        chibiRef.current.setSpeed(options.chibiSpeed);
        engine = chibiRef.current;
        speaker = CHIBI_VOICE;
      }

      if (engine) {
        const chunks = splitSentences(message);
        if (chunks.length === 0) return;
        let next = engine.fetchAudio(
          { style: 'talk', message: chunks[0] },
          speaker,
        );
        for (let i = 0; i < chunks.length; i++) {
          const buffer = await next;
          if (seq !== speakSeqRef.current) return;
          if (i + 1 < chunks.length) {
            next = engine.fetchAudio(
              { style: 'talk', message: chunks[i + 1] },
              speaker,
            );
          }
          await playRef.current(buffer);
          if (seq !== speakSeqRef.current) return;
        }
        return;
      }

      if (!webSpeechAvailable) return;
      const voice = pickJapaneseVoice(voices, options.webSpeechVoice);
      envelopeRef.current.start();
      // Browsers without a usable voice may never fire `end`; stop the mouth
      // after the time the text could plausibly take.
      const limitMs = 4000 + message.length * 350;
      let timer = 0;
      const timeout = new Promise<void>((resolve) => {
        timer = window.setTimeout(() => {
          try {
            getWeb().stopSpeaking();
          } catch {
            // ignore
          }
          resolve();
        }, limitMs);
      });
      try {
        await Promise.race([
          getWeb().speakDirectly(
            { style: 'talk', message },
            voice?.name ?? '',
            { lang: 'ja-JP', rate: WEB_SPEECH_RATE, pitch: WEB_SPEECH_PITCH },
          ),
          timeout,
        ]);
      } catch (error) {
        console.warn('Web Speech failed:', error);
      } finally {
        window.clearTimeout(timer);
        if (seq === speakSeqRef.current) envelopeRef.current.stop();
      }
    },
    [getWeb, stop, voices, webSpeechAvailable],
  );

  /** Deletes the downloaded voice files from Cache Storage (the loaded voice keeps working). */
  const clearVoiceCache = useCallback(async (): Promise<boolean> => {
    if (!('caches' in window)) return false;
    try {
      const removed = await Promise.all(
        [PIPER_CACHE_NAME, CHIBI_CACHE_NAME].map((name) => caches.delete(name)),
      );
      return removed.includes(true);
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    return () => {
      stop();
      void piperRef.current?.dispose();
    };
  }, [stop]);

  return {
    speak,
    stop,
    preparePiper,
    prepareChibi,
    clearVoiceCache,
    chibiStatus,
    piperStatus,
    piperProgress,
    piperReady: piperStatus === 'ready',
    webSpeechAvailable,
    voices,
    setVoices,
  };
}
