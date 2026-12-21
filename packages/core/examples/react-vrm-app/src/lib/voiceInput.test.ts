import { describe, expect, it } from 'vitest';
import {
  VOICE_INPUT_RETRY_LIMIT,
  isCloudVoiceInputService,
  normalizeLocalVoiceInputSettings,
  normalizeVoiceInputService,
  voiceInputNoticeText,
  isVoiceInputMode,
  isVoiceInputService,
  shouldRetryVoiceInput,
  voiceInputNoticeForError,
} from './voiceInput';

describe('voice input settings', () => {
  it('migrates the saved Haas id only when loading settings', () => {
    expect(isVoiceInputService('local-haas')).toBe(false);
    expect(normalizeVoiceInputService('local-haas', 'browser')).toBe('haas');
    expect(normalizeVoiceInputService('unknown', 'browser')).toBe('browser');
  });

  it('normalizes chibi-asr precision and explains browser failures', () => {
    expect(isVoiceInputService('chibi-asr')).toBe(true);
    for (const chibiPrecision of ['int8', 'int4']) {
      expect(
        normalizeLocalVoiceInputSettings({ chibiPrecision }).chibiPrecision,
      ).toBe(chibiPrecision);
    }
    expect(
      normalizeLocalVoiceInputSettings({ chibiPrecision: 'float' })
        .chibiPrecision,
    ).toBeUndefined();
    const message = voiceInputNoticeText(
      voiceInputNoticeForError('unsupported-provider', 'chibi-asr'),
    );
    expect(message).toContain('通信環境とブラウザ');
    expect(message).not.toContain('WebGPU');
  });

  it('accepts only known modes and services', () => {
    expect(isVoiceInputMode('once')).toBe(true);
    expect(isVoiceInputMode('continuous')).toBe(true);
    expect(isVoiceInputMode('always')).toBe(false);
    expect(isVoiceInputService('browser')).toBe(true);
    expect(isVoiceInputService('openai')).toBe(true);
    expect(isVoiceInputService('gemini')).toBe(true);
    expect(isVoiceInputService('local')).toBe(true);
    expect(isVoiceInputService('haas')).toBe(true);
    expect(isVoiceInputService('local-whisper')).toBe(true);
    expect(
      normalizeLocalVoiceInputSettings({
        haasDevice: 'wasm',
        haasMode: 'intended',
        whisperModel: 'small',
      }),
    ).toMatchObject({
      haasDevice: 'wasm',
      haasMode: 'intended',
      whisperModel: 'small',
    });
    expect(
      normalizeLocalVoiceInputSettings({
        haasDevice: 'other',
        haasMode: 'smart',
        whisperModel: 'other',
      }),
    ).toMatchObject({
      haasDevice: undefined,
      haasMode: undefined,
      whisperModel: undefined,
    });
    expect(isCloudVoiceInputService('local')).toBe(false);
    expect(isVoiceInputService('whisper')).toBe(false);
  });
});

describe('shouldRetryVoiceInput', () => {
  const waiting = {
    mode: 'continuous' as const,
    sessionActive: true,
    awaitingReply: false,
    retryCount: 0,
  };

  it('retries a dropped connection while continuous mode waits', () => {
    expect(
      shouldRetryVoiceInput({ ...waiting, code: 'connection-failed' }),
    ).toBe(true);
  });

  it('does not retry permission or key failures', () => {
    expect(
      shouldRetryVoiceInput({ ...waiting, code: 'permission-denied' }),
    ).toBe(false);
    expect(
      shouldRetryVoiceInput({ ...waiting, code: 'authentication-failed' }),
    ).toBe(false);
  });

  it('stops retrying after the limit or outside continuous mode', () => {
    expect(
      shouldRetryVoiceInput({
        ...waiting,
        code: 'connection-failed',
        retryCount: VOICE_INPUT_RETRY_LIMIT,
      }),
    ).toBe(false);
    expect(
      shouldRetryVoiceInput({
        ...waiting,
        code: 'connection-failed',
        mode: 'once',
      }),
    ).toBe(false);
  });
});

describe('voiceInputNoticeForError', () => {
  it('maps key failures to the selected cloud service', () => {
    expect(voiceInputNoticeForError('client-secret-failed', 'openai')).toEqual({
      type: 'auth',
      service: 'openai',
    });
    expect(
      voiceInputNoticeForError('ephemeral-token-failed', 'gemini'),
    ).toEqual({ type: 'auth', service: 'gemini' });
  });

  it('maps permission and support errors', () => {
    expect(voiceInputNoticeForError('permission-denied', 'browser')).toEqual({
      type: 'permission',
    });
    expect(voiceInputNoticeForError('unsupported-provider', 'browser')).toEqual(
      { type: 'unsupported' },
    );
    expect(voiceInputNoticeForError('connection-failed', 'openai')).toEqual({
      type: 'connection',
    });
  });
});

describe('local voice input settings and errors', () => {
  it('defaults missing and malformed saved fields without losing valid fields', () => {
    expect(normalizeLocalVoiceInputSettings(undefined)).toEqual({
      baseUrl: '',
      model: '',
      apiKey: '',
    });
    expect(normalizeLocalVoiceInputSettings(null)).toEqual({
      baseUrl: '',
      model: '',
      apiKey: '',
    });
    expect(
      normalizeLocalVoiceInputSettings({
        baseUrl: 'http://localhost:8080',
        model: 12,
        apiKey: null,
      }),
    ).toEqual({ baseUrl: 'http://localhost:8080', model: '', apiKey: '' });
  });
  it('distinguishes invalid URLs, authentication/CORS, and network errors', () => {
    expect(voiceInputNoticeForError('invalid-configuration', 'local')).toEqual({
      type: 'configuration',
    });
    expect(
      voiceInputNoticeText(
        voiceInputNoticeForError('invalid-configuration', 'local'),
      ),
    ).toContain('サーバー URL');
    expect(voiceInputNoticeForError('authentication-failed', 'local')).toEqual({
      type: 'auth',
      service: 'local',
    });
    for (const code of ['authentication-failed', 'connection-failed']) {
      expect(
        voiceInputNoticeText(voiceInputNoticeForError(code, 'local')),
      ).toContain('CORS');
    }
    expect(
      shouldRetryVoiceInput({
        code: 'invalid-configuration',
        mode: 'continuous',
        sessionActive: true,
        awaitingReply: false,
        retryCount: 0,
      }),
    ).toBe(false);
  });
});
