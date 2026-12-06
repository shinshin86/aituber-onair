import { afterEach, describe, expect, it, vi } from 'vitest';
import { ANIWAFFLE_TTS_API_URL } from '../src/constants/voiceEngine';
import { AniwaffleEngine } from '../src/engines/AniwaffleEngine';
import { VoiceEngineError } from '../src/engines/VoiceEngineError';
import {
  STANDARD_WAV_HEADER_SIZE,
  parseWavHeader,
} from '../src/utils/wavHeader';

function mockPcmResponse(pcm: Uint8Array, channels: '1' | '2' = '1') {
  const fetchMock = vi.fn().mockImplementation(
    async () =>
      new Response(pcm, {
        status: 200,
        headers: {
          'Content-Type': `audio/pcm;rate=48000;channels=${channels}`,
          'X-Audio-Channels': channels,
        },
      }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function sentBody(fetchMock: ReturnType<typeof vi.fn>) {
  return JSON.parse(fetchMock.mock.calls[0][1].body);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('AniwaffleEngine', () => {
  it('requests 48 kHz PCM and wraps it in a mono WAV', async () => {
    const pcm = new Uint8Array([1, 0, 2, 0, 3, 0, 4, 0]);
    const fetchMock = mockPcmResponse(pcm);

    const audio = await new AniwaffleEngine().fetchAudio(
      { message: ' こんにちは ', style: 'talk' },
      ' builtin_voice_051 ',
      ' awp_test ',
    );

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(ANIWAFFLE_TTS_API_URL);
    expect(init.headers).toEqual({
      Authorization: 'Bearer awp_test',
      'Content-Type': 'application/json',
    });
    expect(JSON.parse(init.body)).toEqual({
      text: 'こんにちは',
      voice_id: 'builtin_voice_051',
      output_format: 'pcm_48000',
    });
    expect(parseWavHeader(audio)).toEqual({
      channels: 1,
      sampleRate: 48000,
      bitsPerSample: 16,
      audioFormat: 1,
    });
    expect(new Uint8Array(audio, STANDARD_WAV_HEADER_SIZE)).toEqual(pcm);
  });

  it('sends the selected model and keeps both stereo channels', async () => {
    const fetchMock = mockPcmResponse(new Uint8Array(8), '2');
    const engine = new AniwaffleEngine();
    engine.setModel('waffle:0.1-stereo-preview');

    const audio = await engine.fetchAudio(
      { message: '<left:near>こっちだよ</left:near>', style: 'neutral' },
      'builtin_voice_051',
      'awp_test',
    );

    expect(sentBody(fetchMock).model).toBe('waffle:0.1-stereo-preview');
    expect(parseWavHeader(audio).channels).toBe(2);
  });

  it.each([
    ['happy', '<happy>やった！</happy>'],
    ['sad', '<sad>やった！</sad>'],
    ['angry', '<angry>やった！</angry>'],
    ['surprised', '<surprised>やった！</surprised>'],
    ['neutral', 'やった！'],
    ['talk', 'やった！'],
  ] as const)('maps the %s style to Waffle tags', async (style, text) => {
    const fetchMock = mockPcmResponse(new Uint8Array(2));

    await new AniwaffleEngine().fetchAudio(
      { message: 'やった！', style },
      'builtin_voice_051',
      'awp_test',
    );

    expect(sentBody(fetchMock).text).toBe(text);
  });

  it('leaves text that already has Waffle span tags unwrapped', async () => {
    const fetchMock = mockPcmResponse(new Uint8Array(2));
    const message = '<whispering>ひみつだよ</whispering>';

    await new AniwaffleEngine().fetchAudio(
      { message, style: 'happy' },
      'builtin_voice_051',
      'awp_test',
    );

    expect(sentBody(fetchMock).text).toBe(message);
  });

  it('uses a custom endpoint and falls back to the default when blank', async () => {
    const fetchMock = mockPcmResponse(new Uint8Array(2));
    const engine = new AniwaffleEngine();

    engine.setApiEndpoint('https://example.com/v1/tts');
    await engine.fetchAudio(
      { message: 'test', style: 'talk' },
      'voice',
      'awp_test',
    );
    engine.setApiEndpoint('  ');
    await engine.fetchAudio(
      { message: 'test', style: 'talk' },
      'voice',
      'awp_test',
    );

    expect(fetchMock.mock.calls[0][0]).toBe('https://example.com/v1/tts');
    expect(fetchMock.mock.calls[1][0]).toBe(ANIWAFFLE_TTS_API_URL);
  });

  it('validates the key, voice and text before calling the API', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const engine = new AniwaffleEngine();
    const talk = { message: 'test', style: 'talk' } as const;

    await expect(engine.fetchAudio(talk, 'voice')).rejects.toThrow(
      'Aniwaffle API key is required',
    );
    await expect(engine.fetchAudio(talk, ' ', 'awp_test')).rejects.toThrow(
      'Aniwaffle voice ID is required',
    );
    await expect(
      engine.fetchAudio({ message: ' ', style: 'talk' }, 'voice', 'awp_test'),
    ).rejects.toThrow('Input text is empty');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('surfaces API errors with the status code', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response('{"error":{"code":"invalid_request"}}', { status: 400 }),
        ),
    );

    const error = await new AniwaffleEngine()
      .fetchAudio({ message: 'test', style: 'talk' }, 'voice', 'awp_test')
      .catch((caught) => caught);

    expect(error).toBeInstanceOf(VoiceEngineError);
    expect(error.statusCode).toBe(400);
    expect(error.message).toContain('invalid_request');
  });
});
