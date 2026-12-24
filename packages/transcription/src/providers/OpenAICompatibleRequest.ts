import { TranscriptionSessionError } from '../errors';
import type { OpenAICompatibleTranscriberOptions } from '../types';
import {
  encodeTranscriptionWav,
  resolveOpenAICompatibleTranscriptionEndpoint,
  withLeadingSilence,
} from './openaiCompatibleTranscription';
import {
  isLikelyWhisperHallucination,
  normalizeWhisperLanguage,
} from './whisperText';

export class OpenAICompatibleRequest {
  private readonly provider = 'openai-compatible';
  private activeRequest: AbortController | null = null;
  private readonly endpoint: string;
  private readonly model: string | undefined;
  private readonly prompt: string | undefined;
  private readonly timeoutMs: number;
  private readonly auth: OpenAICompatibleTranscriberOptions['auth'];
  private readonly language: string | undefined;

  constructor(
    options: OpenAICompatibleTranscriberOptions,
    private readonly send: typeof fetch,
    private readonly runtime: 'browser' | 'node' | 'session'
  ) {
    if (
      options.timeoutMs !== undefined &&
      (!Number.isFinite(options.timeoutMs) ||
        options.timeoutMs <= 0 ||
        options.timeoutMs > 2147483647)
    ) {
      throw new TranscriptionSessionError(
        'invalid-configuration',
        'openai-compatible',
        'timeoutMs must be positive and no greater than 2147483647.'
      );
    }
    if (options.auth?.type === 'api-key' && runtime === 'node') {
      if (typeof options.auth.getApiKey !== 'function')
        throw new TranscriptionSessionError(
          'invalid-configuration',
          this.provider,
          'API keys require getApiKey.'
        );
    } else if (
      options.auth &&
      (options.auth.type !== 'browser-api-key' ||
        options.auth.acknowledgeBrowserKeyRisk !== true ||
        typeof options.auth.getApiKey !== 'function')
    ) {
      throw new TranscriptionSessionError(
        'invalid-configuration',
        'openai-compatible',
        options.auth.type === 'api-key' && runtime === 'browser'
          ? 'Use browser-api-key with acknowledgeBrowserKeyRisk: true in a browser.'
          : 'Browser API keys require getApiKey and acknowledgeBrowserKeyRisk: true.'
      );
    }
    this.endpoint = resolveOpenAICompatibleTranscriptionEndpoint(
      options.baseUrl
    );
    this.model = options.model?.trim() || undefined;
    this.prompt = options.prompt?.trim() || undefined;
    this.timeoutMs = options.timeoutMs ?? 30000;
    this.auth = options.auth ? { ...options.auth } : undefined;
    this.language = normalizeWhisperLanguage(options.language);
  }

  abort(): void {
    this.activeRequest?.abort();
  }

  private corsHint(): string {
    if (this.runtime === 'node') return '';
    const origin =
      typeof window === 'undefined'
        ? 'the page origin'
        : window.location.origin;
    return ` Check the server URL, network, mixed-content restrictions, and CORS for ${origin}. For speech.cpp, allow this page with --cors-origin ${origin}.`;
  }

  async transcribe(audio: Float32Array): Promise<string> {
    const controller = new AbortController();
    this.activeRequest = controller;
    const timer = setTimeout(
      () =>
        controller.abort(
          new TranscriptionSessionError(
            'connection-failed',
            this.provider,
            `Audio transcription timed out after ${this.timeoutMs} ms.${this.corsHint()}`
          )
        ),
      this.timeoutMs
    );
    let onAbort = () => {};
    const aborted = new Promise<never>((_, reject) => {
      onAbort = () => reject(controller.signal.reason);
      controller.signal.addEventListener('abort', onAbort, { once: true });
    });
    try {
      return await Promise.race([
        this.sendAudio(withLeadingSilence(audio), controller.signal),
        aborted,
      ]);
    } finally {
      clearTimeout(timer);
      controller.signal.removeEventListener('abort', onAbort);
      if (this.activeRequest === controller) this.activeRequest = null;
    }
  }

  private async sendAudio(
    audio: Float32Array,
    signal: AbortSignal
  ): Promise<string> {
    const headers: Record<string, string> = {};
    if (this.auth) {
      let key: string;
      try {
        key = (await this.auth.getApiKey()).trim();
        if (!key) throw new Error('Empty API key');
      } catch (cause) {
        throw new TranscriptionSessionError(
          'authentication-failed',
          this.provider,
          'Could not obtain an API key for the transcription server.',
          { cause }
        );
      }
      headers.Authorization = `Bearer ${key}`;
    }
    signal.throwIfAborted();
    const form = new FormData();
    form.append(
      'file',
      new Blob([encodeTranscriptionWav(audio)], { type: 'audio/wav' }),
      'utterance.wav'
    );
    form.append('response_format', 'json');
    if (this.model) form.append('model', this.model);
    if (this.language) form.append('language', this.language);
    if (this.prompt) form.append('prompt', this.prompt);
    let response: Response;
    try {
      response = await this.send(this.endpoint, {
        method: 'POST',
        headers,
        body: form,
        signal,
        credentials: 'omit',
        redirect: 'error',
      });
    } catch (cause) {
      throw new TranscriptionSessionError(
        'connection-failed',
        this.provider,
        `Could not reach the transcription server.${this.corsHint()}`,
        { cause }
      );
    }
    if (!response.ok) {
      const body: unknown = await response.json().catch(() => null);
      const detail = errorDetail(body);
      const authFailed = response.status === 401 || response.status === 403;
      const hint = detail.includes('origin_not_allowed') ? this.corsHint() : '';
      throw new TranscriptionSessionError(
        authFailed ? 'authentication-failed' : 'provider-error',
        this.provider,
        `Audio transcription failed (HTTP ${response.status})${detail ? `: ${detail}` : '.'}${hint}`
      );
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch (cause) {
      const networkFailure = cause instanceof TypeError;
      throw new TranscriptionSessionError(
        networkFailure ? 'connection-failed' : 'provider-error',
        this.provider,
        networkFailure
          ? `Could not read the transcription response.${this.corsHint()}`
          : 'The transcription server returned invalid JSON.',
        { cause }
      );
    }
    if (
      !body ||
      typeof body !== 'object' ||
      !('text' in body) ||
      typeof body.text !== 'string'
    ) {
      throw new TranscriptionSessionError(
        'provider-error',
        this.provider,
        'The transcription response must contain a string text field.'
      );
    }
    const text = body.text.trim();
    return isLikelyWhisperHallucination(text) ? '' : text;
  }
}

function errorDetail(body: unknown): string {
  if (!body || typeof body !== 'object' || !('error' in body)) return '';
  if (typeof body.error === 'string') return body.error;
  if (!body.error || typeof body.error !== 'object') return '';
  const error = body.error;
  return [
    'code' in error && typeof error.code === 'string' ? error.code : '',
    'message' in error && typeof error.message === 'string'
      ? error.message
      : '',
  ]
    .filter(Boolean)
    .join(': ');
}
