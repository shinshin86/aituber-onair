import type { TranscriptionProviderName } from './types';

export function isHaasProvider(provider: TranscriptionProviderName): boolean {
  return provider === 'haas' || provider === 'local-haas';
}

interface TranscriptionNavigator extends Navigator {
  gpu?: unknown;
}

interface BrowserGlobal {
  isSecureContext?: boolean;
  SpeechRecognition?: unknown;
  webkitSpeechRecognition?: unknown;
  navigator?: TranscriptionNavigator;
  RTCPeerConnection?: unknown;
  WebSocket?: unknown;
  AudioContext?: unknown;
  webkitAudioContext?: unknown;
  AudioWorkletNode?: unknown;
  Worker?: unknown;
  fetch?: unknown;
  FormData?: unknown;
}

function browserGlobal(): BrowserGlobal | undefined {
  if (typeof window === 'undefined') return undefined;
  return window as unknown as BrowserGlobal;
}

export function isTranscriptionProviderSupported(
  provider: TranscriptionProviderName
): boolean {
  const browser = browserGlobal();
  if (!browser) return false;

  if (provider === 'web-speech') {
    return Boolean(
      browser.SpeechRecognition ?? browser.webkitSpeechRecognition
    );
  }

  if (provider === 'openai-compatible') {
    return Boolean(
      browser.isSecureContext !== false &&
        browser.navigator?.mediaDevices?.getUserMedia &&
        (browser.AudioContext ?? browser.webkitAudioContext) &&
        browser.AudioWorkletNode &&
        browser.fetch &&
        browser.FormData
    );
  }

  if (
    provider === 'local-whisper' ||
    provider === 'chibi-asr' ||
    isHaasProvider(provider)
  ) {
    return Boolean(
      browser.isSecureContext !== false &&
        browser.navigator?.mediaDevices?.getUserMedia &&
        (browser.AudioContext ?? browser.webkitAudioContext) &&
        browser.AudioWorkletNode &&
        browser.Worker &&
        (provider !== 'local-whisper'
          ? typeof WebAssembly !== 'undefined' &&
            browser.fetch &&
            globalThis.crypto?.subtle
          : browser.navigator?.gpu)
    );
  }

  if (provider === 'gemini-live') {
    return Boolean(
      browser.isSecureContext !== false &&
        browser.WebSocket &&
        browser.navigator?.mediaDevices?.getUserMedia &&
        (browser.AudioContext ?? browser.webkitAudioContext) &&
        browser.AudioWorkletNode
    );
  }

  return Boolean(
    browser.isSecureContext !== false &&
      browser.RTCPeerConnection &&
      browser.navigator?.mediaDevices?.getUserMedia &&
      (browser.AudioContext ?? browser.webkitAudioContext)
  );
}
