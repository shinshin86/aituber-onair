import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import App from '../src/App';

// Keep the actual App, adapter, engine, catalog parser and option wiring.
// Only the network and audio device are faked; no provider request is allowed.
const audio = vi.hoisted(() => ({ played: vi.fn() }));
vi.mock('../../../src/services/audio/AudioPlayerFactory', () => ({
  AudioPlayerFactory: {
    createAudioPlayer: () => {
      let onComplete: (() => void) | undefined;
      return {
        setOnComplete: (callback: () => void) => {
          onComplete = callback;
        },
        play: async (buffer: ArrayBuffer) => {
          audio.played(buffer);
          onComplete?.();
        },
        stop: vi.fn(),
        dispose: vi.fn(),
      };
    },
  },
}));

const chibi = vi.hoisted(() => ({
  speak: vi.fn(() => ({
    audio: new Float32Array([0, 0.5]),
    sampleRate: 24000,
  })),
}));
const kome = vi.hoisted(() => ({
  say: vi.fn((text: string, { speed }: { speed: number }) => ({
    pcm: Float32Array.of(text.charCodeAt(0) / 65536, speed / 8),
  })),
}));
vi.mock('../src/lib/komeTts', () => ({
  loadKomeTts: async () => ({
    load: async () => ({
      say: kome.say,
      reading: (text: string) => text,
      sentences: (text: string) => [text],
    }),
  }),
}));
const mame = vi.hoisted(() => ({
  speak: vi.fn(() => ({ audio: new Float32Array([0.5]), sampleRate: 24000 })),
}));
vi.mock('mame-tts', () => ({
  load: async () => ({
    voices: ['yamato', 'mio', 'heart', 'michael'],
    speak: mame.speak,
  }),
}));
vi.mock('chibi-runtime/tts', () => ({
  load: async () => ({ voices: ['yamato', 'mio'], speak: chibi.speak }),
}));

type Route = (init: RequestInit) => Response | Promise<Response>;
let root: Root;
let container: HTMLDivElement;
let fetchMock: ReturnType<typeof vi.fn>;
const routes = new Map<string, Route>();
const unexpectedRequests: string[] = [];
const mp3Bytes = new Uint8Array([73, 68, 51, 1, 2, 3]).buffer;
const wavBytes = new Uint8Array([82, 73, 70, 70, 1, 2, 3]).buffer;

function jsonResponse(value: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: 'fixture response',
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => value,
    text: async () => JSON.stringify(value),
  } as Response;
}

function audioResponse(bytes = mp3Bytes, contentType = 'audio/mpeg'): Response {
  return {
    ok: true,
    status: 200,
    headers: new Headers({ 'content-type': contentType }),
    arrayBuffer: async () => bytes,
    blob: async () => ({ arrayBuffer: async () => bytes }),
  } as Response;
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  unexpectedRequests.length = 0;
  routes.clear();
  audio.played.mockClear();
  routes.set('HEAD /piper/dist/ort.min.js', () => jsonResponse({}, 404));
  fetchMock = vi.fn(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const key = `${init.method ?? 'GET'} ${String(input)}`;
      const route = routes.get(key);
      if (route) return route(init);
      unexpectedRequests.push(key);
      throw new Error('Unexpected request: provider traffic must be mocked');
    },
  );
  vi.stubGlobal('fetch', fetchMock);
  for (const transport of ['XMLHttpRequest', 'WebSocket', 'EventSource']) {
    vi.stubGlobal(
      transport,
      vi.fn(() => {
        unexpectedRequests.push(transport);
        throw new Error(`${transport} is blocked in offline DOM tests`);
      }),
    );
  }
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root.render(createElement(App)));
});

afterEach(async () => {
  try {
    await act(async () => root.unmount());
    container.remove();
    expect(unexpectedRequests).toEqual([]);
  } finally {
    vi.unstubAllGlobals();
  }
});

function field(id: string) {
  const element = container.querySelector<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >(`#${id}`);
  if (!element) throw new Error(`Missing field ${id}`);
  return element;
}

async function change(id: string, value: string) {
  await act(async () => {
    const element = field(id);
    const prototype =
      element instanceof HTMLSelectElement
        ? HTMLSelectElement.prototype
        : element instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(
      element,
      value,
    );
    element.dispatchEvent(
      new Event(element instanceof HTMLSelectElement ? 'change' : 'input', {
        bubbles: true,
      }),
    );
  });
}

function button(selector: string): HTMLButtonElement {
  const element = container.querySelector<HTMLButtonElement>(selector);
  if (!element) throw new Error(`Missing button ${selector}`);
  return element;
}

async function click(selector: string) {
  await act(async () => button(selector).click());
}

const speakButton = '.button-group button:first-child';
const listButton = (provider: string) =>
  provider === 'Deepgram'
    ? 'button[aria-label="Deepgram の公開カタログを確認"]'
    : `button[aria-label="${provider} の話者一覧を取得"]`;

async function configureElevenLabs() {
  await change('engine', 'elevenLabs');
  await change('apiKey', '<YOUR_API_KEY>');
  routes.set('GET https://api.elevenlabs.io/v2/voices', (init) => {
    expect(init.headers).toEqual({ 'xi-api-key': '<YOUR_API_KEY>' });
    return jsonResponse({
      voices: [{ voice_id: 'fixture-eleven-voice', name: 'Fixture voice' }],
    });
  });
  await click(listButton('ElevenLabs'));
}

describe('Provider maintenance flows with offline fixtures', () => {
  it('filters OpenAI voices by model, preserves valid voices, and resets incompatible ones', async () => {
    const options = () =>
      Array.from((field('speaker') as HTMLSelectElement).options).map(
        (option) => option.value,
      );
    expect(field('openaiModel').value).toBe('tts-1');
    expect(options()).toHaveLength(9);
    expect(options()).not.toContain('marin');
    expect(container.textContent).toContain('2027-01-06');
    await change('openaiModel', 'gpt-4o-mini-tts');
    expect(options()).toHaveLength(13);
    expect(options()).toEqual(
      expect.arrayContaining(['ballad', 'verse', 'marin', 'cedar']),
    );
    await change('speaker', 'marin');
    await change('apiKey', 'fake-key');
    routes.set('POST https://api.openai.com/v1/audio/speech', (init) => {
      expect(JSON.parse(init.body as string)).toMatchObject({
        model: 'gpt-4o-mini-tts',
        voice: 'marin',
      });
      return audioResponse();
    });
    await click(speakButton);
    await change('openaiModel', 'tts-1-hd');
    expect(field('speaker').value).toBe('alloy');
    expect(options()).toHaveLength(9);
    await change('speaker', 'sage');
    await change('openaiModel', 'tts-1');
    expect(field('speaker').value).toBe('sage');
    routes.set('POST https://api.openai.com/v1/audio/speech', (init) => {
      expect(JSON.parse(init.body as string)).toMatchObject({
        model: 'tts-1',
        voice: 'sage',
      });
      return audioResponse();
    });
    await click(speakButton);
  });

  it('uses the Gemini 3.8 default, retains preview-only language settings, and resets on engine changes', async () => {
    await change('engine', 'geminiTts');
    expect(field('geminiTtsModel').value).toBe('gemini-3.8-flash-tts');
    for (const model of [
      'gemini-3.1-flash-tts-preview',
      'gemini-2.5-flash-preview-tts',
      'gemini-2.5-pro-preview-tts',
    ]) {
      expect(
        container.querySelector(`#geminiTtsModel option[value="${model}"]`)
          ?.textContent,
      ).toContain('Deprecated, earliest shutdown 2026-12-18');
    }
    expect(field('geminiTtsLanguageCode').disabled).toBe(true);
    await change('apiKey', 'fake-gemini-key');
    await change('geminiTtsPrompt', 'cheerful');
    routes.set(
      'POST https://generativelanguage.googleapis.com/v1beta/interactions',
      (init) => {
        const body = JSON.parse(init.body as string);
        expect(body.model).toBe('gemini-3.8-flash-tts');
        expect(body.generation_config).toEqual({
          speech_config: [{ voice: 'Zephyr' }],
        });
        expect(body.input[0].content[0].annotations).toEqual([
          { type: 'speech_metadata', style: 'cheerful' },
        ]);
        return jsonResponse({
          steps: [
            {
              type: 'model_output',
              content: [{ type: 'audio', data: btoa('RIFFtest') }],
            },
          ],
        });
      },
    );
    await click(speakButton);
    await change('geminiTtsModel', 'gemini-2.5-pro-preview-tts');
    expect(field('geminiTtsLanguageCode').disabled).toBe(false);
    await change('geminiTtsLanguageCode', 'en-US');
    await change('geminiTtsModel', 'gemini-3.8-flash-tts');
    expect(field('geminiTtsLanguageCode').disabled).toBe(true);
    await change('geminiTtsModel', 'gemini-2.5-pro-preview-tts');
    expect(field('geminiTtsLanguageCode').value).toBe('en-US');
    await change('engine', 'openai');
    await change('engine', 'geminiTts');
    expect(field('geminiTtsModel').value).toBe('gemini-3.8-flash-tts');
    expect(field('geminiTtsLanguageCode').value).toBe('ja-JP');
    expect(field('geminiTtsLanguageCode').disabled).toBe(true);
  });

  it('selects stable Sonic 3.6 by default and retains the previous model option', async () => {
    await change('engine', 'cartesia');
    expect(field('cartesiaModel').value).toBe('sonic-3.6');
    await change('cartesiaModel', 'sonic-3.5');
    expect(field('cartesiaModel').value).toBe('sonic-3.5');
  });

  it.each(['elevenlabs/eleven-v4', 'elevenlabs/eleven-v4-turbo'])(
    'plays %s MP3 only after explicit catalog voice selection and clears stale voices',
    async (model) => {
      await change('engine', 'openRouter');
      await change('apiKey', 'fake-key');
      await change('openRouterModel', model);
      expect(field('speaker').value).toBe('');
      expect(button(speakButton).disabled).toBe(true);
      routes.set(
        'GET https://openrouter.ai/api/v1/models?output_modalities=speech',
        () =>
          jsonResponse({
            data: [
              { id: model, supported_voices: ['new-catalog-voice', 'sarah'] },
            ],
          }),
      );
      await click('button[aria-label="Fetch OpenRouter model voices"]');
      expect(field('speaker').value).toBe('');
      await change('speaker', 'new-catalog-voice');
      routes.set('POST https://openrouter.ai/api/v1/audio/speech', (init) => {
        expect(JSON.parse(init.body as string)).toEqual({
          model,
          voice: 'new-catalog-voice',
          input: field('text').value,
          response_format: 'mp3',
        });
        return audioResponse();
      });
      await click(speakButton);
      expect(audio.played).toHaveBeenCalledWith(mp3Bytes);
      await change('openRouterModel', 'microsoft/mai-voice-2.1');
      expect(field('speaker').value).toBe('');
      expect(button(speakButton).disabled).toBe(true);
    },
  );
});

describe('AssemblyAI TTS 1.1 model and voice selection', () => {
  it('requires an explicit voice from its OpenRouter catalog before playing MP3', async () => {
    const model = 'assemblyai/assemblyai-tts-1-1';
    await change('engine', 'openRouter');
    await change('apiKey', 'fake-key');
    await change('openRouterModel', model);
    expect(button(speakButton).disabled).toBe(true);
    expect(container.textContent).toContain('Language overrides');
    routes.set(modelsRoute, () =>
      jsonResponse({
        data: [
          { id: 'elevenlabs/eleven-v4', supported_voices: ['george'] },
          { id: model, supported_voices: ['aai-antonioluis', 'aai-kanon'] },
        ],
      }),
    );
    await click(openRouterListButton);
    const speaker = field('speaker') as HTMLSelectElement;
    expect(Array.from(speaker.options).map((option) => option.value)).toEqual([
      '',
      'aai-antonioluis',
      'aai-kanon',
    ]);
    expect(speaker.value).toBe('');
    expect(button(speakButton).disabled).toBe(true);
    await change('speaker', 'aai-antonioluis');
    routes.set('POST https://openrouter.ai/api/v1/audio/speech', (init) => {
      expect(JSON.parse(init.body as string)).toEqual({
        model,
        voice: 'aai-antonioluis',
        input: field('text').value,
        response_format: 'mp3',
      });
      return audioResponse();
    });
    await click(speakButton);
    expect(audio.played).toHaveBeenCalledWith(mp3Bytes);
    await change('openRouterModel', 'microsoft/mai-voice-2.1');
    expect(speaker.value).toBe('');
    expect(button(speakButton).disabled).toBe(true);
  });
});

describe('New OpenRouter MP3 model selections', () => {
  it.each([
    ['mistralai/voxtral-mini-tts-3-1', 'voice_3133', 'こんにちは', 'Haruto'],
    ['inworld/inworld-tts-2', 'Aanya', 'Hello', 'No separate Inworld API key'],
    [
      'inworld/inworld-tts-2-flash',
      'Aanya',
      'Hello',
      'No separate Inworld API key',
    ],
    ['resembleai/chatterbox-turbo', 'default', 'Hello', 'English only'],
    [
      'resembleai/chatterbox-multilingual',
      'default',
      'こんにちは',
      '23 languages including Japanese',
    ],
  ])(
    'fetches %s voices and plays MP3 only after explicit selection',
    async (model, voice, message, helper) => {
      await change('engine', 'openRouter');
      await change('apiKey', 'fake-key');
      await change('openRouterModel', model);
      expect(container.textContent).toContain(helper);
      expect(field('speaker').value).toBe('');
      expect(button(speakButton).disabled).toBe(true);
      routes.set(modelsRoute, () =>
        jsonResponse({
          data: [
            { id: 'elevenlabs/eleven-v4', supported_voices: ['george'] },
            { id: model, supported_voices: [voice] },
          ],
        }),
      );
      await click(openRouterListButton);
      const speaker = field('speaker') as HTMLSelectElement;
      expect(Array.from(speaker.options).map((option) => option.value)).toEqual(
        ['', voice],
      );
      expect(speaker.value).toBe('');
      expect(button(speakButton).disabled).toBe(true);
      if (model === 'mistralai/voxtral-mini-tts-3-1') {
        expect(speaker.options[1].label).toBe('Haruto (Japanese, voice_3133)');
      }
      await change('speaker', voice);
      await change('text', message);
      routes.set('POST https://openrouter.ai/api/v1/audio/speech', (init) => {
        expect(JSON.parse(init.body as string)).toEqual({
          model,
          voice,
          input: message,
          response_format: 'mp3',
        });
        return audioResponse();
      });
      await click(speakButton);
      expect(audio.played).toHaveBeenCalledWith(mp3Bytes);
      await change('openRouterModel', 'microsoft/mai-voice-2.1');
      expect(speaker.value).toBe('');
      expect(button(speakButton).disabled).toBe(true);
    },
  );
});

describe('Voxtral voice selection', () => {
  it('offers Haruto by name only when the selected catalog includes his voice ID', async () => {
    const model = 'mistralai/voxtral-mini-tts-3-0';
    await change('engine', 'openRouter');
    await change('openRouterModel', model);
    await change('apiKey', 'fake-key');
    routes.set(modelsRoute, () =>
      jsonResponse({
        data: [
          { id: model, supported_voices: ['en_paul_neutral', 'voice_3133'] },
        ],
      }),
    );
    await click(openRouterListButton);
    const speaker = field('speaker') as HTMLSelectElement;
    expect(speaker.value).toBe('');
    expect(
      Array.from(speaker.options).find(
        (option) => option.value === 'voice_3133',
      )?.label,
    ).toBe('Haruto (Japanese, voice_3133)');
    await change('speaker', 'voice_3133');
    expect(speaker.value).toBe('voice_3133');
    expect(button(speakButton).disabled).toBe(false);
    routes.set(modelsRoute, () =>
      jsonResponse({
        data: [{ id: model, supported_voices: ['en_paul_neutral'] }],
      }),
    );
    await click(openRouterListButton);
    expect(speaker.value).toBe('');
    expect(speaker.textContent).not.toContain('Haruto');
  });
});

describe('Qwen3 preset selection with offline audio', () => {
  it('requires explicit model and voice selection and reaches the MP3 player', async () => {
    const model = 'qwen/qwen3-tts-1.7b';
    await change('engine', 'openRouter');
    await change('apiKey', 'fake-key');
    await change('openRouterModel', model);
    expect(field('speaker').value).toBe('');
    expect(button(speakButton).disabled).toBe(true);
    expect(container.textContent).toContain('ono_anna for Japanese');
    expect(container.textContent).not.toContain(
      'not recommended for production',
    );
    routes.set(modelsRoute, () =>
      jsonResponse({
        data: [
          { id: model, supported_voices: ['ono_anna', 'vivian', 'george'] },
        ],
      }),
    );
    await click(openRouterListButton);
    expect(
      Array.from((field('speaker') as HTMLSelectElement).options).map(
        (option) => option.value,
      ),
    ).toEqual(['', 'ono_anna', 'vivian']);
    await change('speaker', 'ono_anna');
    await change('text', 'こんにちは');
    routes.set('POST https://openrouter.ai/api/v1/audio/speech', (init) => {
      expect(JSON.parse(init.body as string)).toEqual({
        model,
        voice: 'ono_anna',
        input: 'こんにちは',
        response_format: 'mp3',
      });
      return audioResponse();
    });
    await click(speakButton);
    expect(audio.played).toHaveBeenCalledWith(mp3Bytes);
    await change('openRouterModel', 'elevenlabs/eleven-v4');
    expect(field('speaker').value).toBe('');
    expect(button(speakButton).disabled).toBe(true);
  });
});

describe('Voice sample DOM flow with fake network and audio', () => {
  it('routes Eleven v4 through HTTP and restores retained settings when switching back', async () => {
    await configureElevenLabs();
    await change('text', 'A custom sample');
    await change('apiUrl', 'https://tts.example.test/eleven');
    await change('elevenLabsStability', '0.4');
    await change('elevenLabsSimilarityBoost', '0.8');
    await change('elevenLabsStyle', '0.2');
    await change('elevenLabsSpeed', '1.1');
    await change('elevenLabsUseSpeakerBoost', 'true');
    await change('elevenLabsModel', 'eleven_v4');
    expect(container.querySelector('#elevenLabsStyle')).toBeNull();
    expect(container.querySelector('#elevenLabsSpeed')).toBeNull();
    expect(container.querySelector('#elevenLabsUseSpeakerBoost')).toBeNull();
    expect(field('apiUrl').value).toBe('https://tts.example.test/eleven');
    expect(field('text').value).toBe('A custom sample');
    expect(
      container.querySelector('option[value="eleven_v4_turbo"]'),
    ).toBeNull();

    const bodies: Record<string, unknown>[] = [];
    routes.set(
      'POST https://tts.example.test/eleven/fixture-eleven-voice?output_format=mp3_44100_128',
      (init) => {
        expect(init.headers).toEqual({
          'Content-Type': 'application/json',
          'xi-api-key': '<YOUR_API_KEY>',
        });
        bodies.push(JSON.parse(init.body as string));
        return audioResponse();
      },
    );
    await click(speakButton);
    expect(bodies[0]).toEqual({
      text: 'A custom sample',
      model_id: 'eleven_v4',
      voice_settings: { stability: 0.4, similarity_boost: 0.8 },
    });
    expect(audio.played).toHaveBeenLastCalledWith(mp3Bytes);
    expect(container.querySelector('.status')?.textContent).toBe(
      'Playback completed',
    );
    expect(button(speakButton).disabled).toBe(false);

    await change('elevenLabsModel', 'eleven_flash_v2_5');
    expect(field('elevenLabsStyle').value).toBe('0.2');
    expect(field('elevenLabsSpeed').value).toBe('1.1');
    expect(field('elevenLabsUseSpeakerBoost').value).toBe('true');
    await click(speakButton);
    expect(bodies[1]).toEqual({
      text: 'A custom sample',
      model_id: 'eleven_flash_v2_5',
      voice_settings: {
        stability: 0.4,
        similarity_boost: 0.8,
        style: 0.2,
        speed: 1.1,
        use_speaker_boost: true,
      },
    });
    expect(audio.played).toHaveBeenCalledTimes(2);
  });

  it('plays the selected kome-tts text and speed without credentials', async () => {
    await change('engine', 'komeTts');
    expect(field('speaker').value).toBe('voice-16kb');
    expect(container.querySelector('#apiKey, #komeTtsPitch')).toBeNull();
    expect(container.textContent).toContain('third-party JavaScript');
    await change('komeTtsSpeed', '1.25');
    await change('text', '米');
    await click(speakButton);
    expect(kome.say).toHaveBeenCalledWith('米', { speed: 1.25 });
    expect([...new Int16Array(audio.played.mock.calls[0][0], 44)]).toEqual([
      15929, 5120,
    ]);
  });

  it('passes all mame-tts controls to the lazy runtime', async () => {
    await change('engine', 'mameTts');
    expect(field('speaker').value).toBe('yamato');
    expect(container.querySelector('#apiKey')).toBeNull();
    await change('speaker', 'heart');
    await change('mameTtsSpeed', '1.1');
    await change('mameTtsPitch', '-2');
    await change('mameTtsIntonation', '0');
    await change('text', 'Hello');
    await click(speakButton);
    expect(mame.speak).toHaveBeenCalledWith('Hello', {
      voice: 'heart',
      speed: 1.1,
      pitch: -2,
      intonation: 0,
    });
    expect(audio.played).toHaveBeenCalledTimes(1);
  });

  it('offers speed and pitch for the whisper without credentials', async () => {
    await change('engine', 'tsubuTts');
    expect(field('speaker').value).toBe('sasayaki');
    expect(container.querySelector('#apiKey')).toBeNull();
    await change('tsubuTtsSpeed', '1.2');
    await change('tsubuTtsPitch', '-2');
    expect(field('tsubuTtsSpeed').value).toBe('1.2');
    expect(field('tsubuTtsPitch').value).toBe('-2');
  });

  it('selects awa-tts models without speed or credentials', async () => {
    await change('engine', 'awaTts');
    expect(field('speaker').value).toBe('2kb');
    await change('speaker', '754b');
    expect(field('speaker').value).toBe('754b');
    expect(
      container.querySelector('#apiKey, #mameTtsSpeed, #awaTtsSpeed'),
    ).toBeNull();
  });

  it('speaks with the selected chibi-tts voice and speed without a request', async () => {
    await change('engine', 'chibiTts');
    expect(field('speaker').value).toBe('yamato');
    expect(container.querySelector('#apiKey')).toBeNull();

    await change('speaker', 'mio');
    await change('chibiTtsSpeed', '1.2');
    await change('text', 'こんにちは');
    await click(speakButton);

    expect(chibi.speak).toHaveBeenCalledWith('こんにちは', {
      voice: 'mio',
      speed: 1.2,
    });
    expect(audio.played).toHaveBeenCalledTimes(1);
  });

  it('speaks with a built-in Aniwaffle voice, then a listed voice on the stereo model', async () => {
    await change('engine', 'aniwaffle');
    expect(field('speaker').value).toBe('builtin_voice_051');
    await change('apiKey', 'awp_fixture');
    await change('text', 'こんにちは');
    const bodies: Record<string, unknown>[] = [];
    routes.set('POST https://aniwaffle.com/v1/tts', (init) => {
      expect(init.headers).toEqual({
        Authorization: 'Bearer awp_fixture',
        'Content-Type': 'application/json',
      });
      bodies.push(JSON.parse(init.body as string));
      return audioResponse(new Uint8Array([1, 0, 2, 0]).buffer, 'audio/pcm');
    });

    await click(speakButton);
    expect(bodies[0]).toEqual({
      text: 'こんにちは',
      voice_id: 'builtin_voice_051',
      output_format: 'pcm_48000',
      model: 'waffle:0.1-preview',
    });
    const played = audio.played.mock.lastCall?.[0] as ArrayBuffer;
    expect(new TextDecoder().decode(played.slice(0, 4))).toBe('RIFF');

    routes.set('GET https://aniwaffle.com/v1/voices', (init) => {
      expect(init.headers).toEqual({ Authorization: 'Bearer awp_fixture' });
      return jsonResponse({
        voices: [{ id: 'variant_fixture', name: 'Fixture voice' }],
      });
    });
    await click(listButton('Aniwaffle'));
    expect(field('speaker').value).toBe('variant_fixture');
    await change('aniwaffleModel', 'waffle:0.1-stereo-preview');
    await click(speakButton);
    expect(bodies[1]).toMatchObject({
      voice_id: 'variant_fixture',
      model: 'waffle:0.1-stereo-preview',
    });
  });

  it('sends both Cartesia 3.6 selectors with their chosen voice, format and pinned API version', async () => {
    await change('engine', 'cartesia');
    await change('apiKey', 'fake-cartesia-key');
    routes.set(
      'GET https://api.cartesia.ai/voices?limit=100&language=ja',
      (init) => {
        expect(init.headers).toEqual({
          Authorization: 'Bearer fake-cartesia-key',
          'Cartesia-Version': '2026-03-01',
        });
        return jsonResponse({
          data: [
            {
              id: 'fixture-cartesia-voice',
              name: 'Fixture voice',
              language: 'ja',
            },
          ],
          has_more: false,
        });
      },
    );
    await click(listButton('Cartesia'));
    await change('text', 'こんにちは');
    await change('apiUrl', 'https://tts.example.test/cartesia');
    const bodies: Record<string, unknown>[] = [];
    routes.set('POST https://tts.example.test/cartesia', (init) => {
      expect(init.headers).toEqual({
        Authorization: 'Bearer fake-cartesia-key',
        'Content-Type': 'application/json',
        'Cartesia-Version': '2026-03-01',
      });
      bodies.push(JSON.parse(init.body as string));
      return audioResponse(wavBytes, 'audio/wav');
    });
    for (const model of ['sonic-3.6', 'sonic-3.6-2026-08-27']) {
      await change('cartesiaModel', model);
      await click(speakButton);
      expect(bodies[bodies.length - 1]).toEqual({
        model_id: model,
        transcript: 'こんにちは',
        voice: { id: 'fixture-cartesia-voice' },
        output_format: {
          container: 'wav',
          sample_rate: 44100,
          encoding: 'pcm_s16le',
        },
        language: 'ja',
      });
      expect(field('apiUrl').value).toBe('https://tts.example.test/cartesia');
      expect(audio.played).toHaveBeenLastCalledWith(wavBytes);
    }
    await change('cartesiaModel', 'sonic-3.5');
    await change('cartesiaModel', 'sonic-3.6');
    expect(field('speaker').value).toBe('fixture-cartesia-voice');
    expect(field('text').value).toBe('こんにちは');
  });

  it.each(['s3-pro', 'drama-3', 'drama-3-preview'])(
    'selects Fish %s explicitly through the real adapter and same-origin route',
    async (model) => {
      await change('engine', 'fishAudio');
      expect(field('fishAudioModel').value).toBe('s2-pro');
      expect(field('apiUrl').value).toBe('/api/fish-audio/v1/tts');
      const modelOptions = Array.from(
        (field('fishAudioModel') as HTMLSelectElement).options,
      );
      expect(modelOptions.map((option) => option.value)).toEqual([
        's3-pro',
        's2.1-pro',
        's2.1-pro-free',
        's2-pro',
        's1',
        'drama-3-preview',
        'drama-3',
      ]);
      expect(
        modelOptions.find((option) => option.value === 'drama-3')?.textContent,
      ).toContain('Drama 3');
      expect(
        modelOptions.find((option) => option.value === 'drama-3')?.textContent,
      ).not.toContain('Preview');
      expect(
        modelOptions.find((option) => option.value === 'drama-3-preview')
          ?.textContent,
      ).toContain('behavior and availability may change');
      await change('apiKey', '<YOUR_API_KEY>');
      routes.set(
        'GET http://localhost:3000/api/fish-audio/model?page_size=100&page_number=1',
        (init) => {
          expect(init.headers).toEqual({
            Authorization: 'Bearer <YOUR_API_KEY>',
          });
          return jsonResponse({
            items: [
              {
                _id: 'fixture-fish-voice',
                title: 'Fixture voice',
                languages: ['ja'],
              },
            ],
            total: 1,
            has_more: false,
          });
        },
      );
      await click(listButton('Fish Audio'));
      await change('speaker', 'fixture-fish-voice');
      await change('fishAudioFormat', 'wav');
      await change('fishAudioSpeed', '1.1');
      const taggedText =
        model === 's3-pro'
          ? '[excited] こんにちは！'
          : '[calm] Hello <whisper>日本語 + & ?</whisper> [pause]';
      await change('text', taggedText);
      const models: string[] = [];
      let expectedModel = 's2-pro';
      let unavailable = false;
      routes.set('POST /api/fish-audio/v1/tts', (init) => {
        const headers = init.headers as Record<string, string>;
        models.push(headers.model);
        expect(headers).toEqual({
          Authorization: 'Bearer <YOUR_API_KEY>',
          'Content-Type': 'application/json',
          model: expectedModel,
        });
        expect(JSON.parse(init.body as string)).toEqual({
          text: taggedText,
          reference_id: 'fixture-fish-voice',
          format: 'wav',
          sample_rate: 44100,
          latency: 'normal',
          prosody: { speed: 1.1 },
        });
        return unavailable
          ? jsonResponse({ message: 'Mock model unavailable' }, 503)
          : audioResponse(wavBytes, 'audio/wav');
      });

      // Exercise the retained default and repeated explicit changes through
      // real adapter requests, not only option values in the rendered select.
      await click(speakButton);
      for (const selection of [model, 's2-pro', model]) {
        expectedModel = selection;
        await change('fishAudioModel', selection);
        expect(field('fishAudioModel').value).toBe(selection);
        expect(field('speaker').value).toBe('fixture-fish-voice');
        expect(field('apiKey').value).toBe('<YOUR_API_KEY>');
        expect(field('apiUrl').value).toBe('/api/fish-audio/v1/tts');
        expect(field('fishAudioFormat').value).toBe('wav');
        expect(field('fishAudioSpeed').value).toBe('1.1');
        expect(field('text').value).toBe(taggedText);
        await click(speakButton);
        expect(audio.played).toHaveBeenLastCalledWith(wavBytes);
        expect(container.querySelector('.status')?.textContent).toBe(
          'Playback completed',
        );
      }
      expect(models).toEqual(['s2-pro', model, 's2-pro', model]);
      expect(audio.played).toHaveBeenCalledTimes(4);

      unavailable = true;
      await click(speakButton);
      expect(container.querySelector('.status')?.textContent).toContain('503');
      expect(container.querySelector('.status')?.textContent).toContain(
        'Mock model unavailable',
      );
      expect(field('fishAudioModel').value).toBe(model);
      expect(field('speaker').value).toBe('fixture-fish-voice');
      expect(field('text').value).toBe(taggedText);
      expect(button(speakButton).disabled).toBe(false);
      expect(audio.played).toHaveBeenCalledTimes(4);

      unavailable = false;
      await click(speakButton);
      expect(models).toEqual(['s2-pro', model, 's2-pro', model, model, model]);
      expect(audio.played).toHaveBeenCalledTimes(5);
      expect(audio.played).toHaveBeenLastCalledWith(wavBytes);
      expect(container.querySelector('.status')?.textContent).toBe(
        'Playback completed',
      );
    },
  );

  it('uses the Deepgram catalog without a key and sends selected Flux voice and speed through the proxy', async () => {
    await change('engine', 'deepgram');
    expect(field('text').value).toBe(
      'Hello! Welcome to the AITuber OnAir Voice React demo.',
    );
    expect(field('speaker').value).toBe('flux-haley-en');
    expect(field('apiUrl').value).toBe('/api/deepgram/v2/speak');
    expect(button(listButton('Deepgram')).disabled).toBe(false);
    routes.set('GET /api/deepgram/v2/models', (init) => {
      expect(init.headers).toBeUndefined();
      return jsonResponse({
        tts: [
          { canonical_name: 'flux-haley-en', name: 'Haley' },
          { canonical_name: 'flux-kit-en', name: 'Kit' },
          { canonical_name: 'aura-2-thalia-en', name: 'Aura' },
          { canonical_name: 'flux-ayumi-ja', name: 'Ayumi' },
          { canonical_name: 'flux-anouk-nl', name: 'Other language' },
        ],
      });
    });
    await click(listButton('Deepgram'));
    expect(
      Array.from((field('speaker') as HTMLSelectElement).options).map(
        (option) => option.value,
      ),
    ).toEqual([
      'flux-haley-en',
      'flux-ayumi-ja',
      'flux-hayato-ja',
      'flux-nozomi-ja',
      'flux-sayaka-ja',
      'flux-kit-en',
    ]);
    await change('speaker', 'flux-kit-en');
    await change('apiKey', 'fake-deepgram-key');
    await change('deepgramSpeed', '0.8');
    await change('text', 'Custom English sample');
    routes.set(
      'POST http://localhost:3000/api/deepgram/v2/speak?model=flux-kit-en&encoding=mp3&speed=0.8',
      (init) => {
        expect(init.headers).toEqual({
          Authorization: 'Token fake-deepgram-key',
          'Content-Type': 'application/json',
        });
        expect(JSON.parse(init.body as string)).toEqual({
          text: 'Custom English sample',
        });
        return audioResponse();
      },
    );
    await click(speakButton);
    expect(audio.played).toHaveBeenLastCalledWith(mp3Bytes);
    expect(container.querySelector('.status')?.textContent).toBe(
      'Playback completed',
    );

    await change('engine', 'openai');
    await change('engine', 'deepgram');
    expect(field('text').value).toBe('Custom English sample');
    expect(field('speaker').value).toBe('flux-haley-en');
    expect(field('deepgramSpeed').value).toBe('');
    expect(field('apiKey').value).toBe('');
  });

  it('keeps the Deepgram preset across catalog errors and empty catalogs, then adds voices on retry', async () => {
    await change('engine', 'deepgram');
    routes.set('GET /api/deepgram/v2/models', () =>
      jsonResponse({ message: 'unavailable' }, 503),
    );
    await click(listButton('Deepgram'));
    expect(
      container.querySelector('.speaker-fetch-message--error')?.textContent,
    ).toContain('503');
    expect(field('speaker').value).toBe('flux-haley-en');
    expect(button(listButton('Deepgram')).disabled).toBe(false);

    routes.set('GET /api/deepgram/v2/models', () => jsonResponse({ tts: [] }));
    await click(listButton('Deepgram'));
    expect(field('speaker').value).toBe('flux-haley-en');
    expect(container.querySelector('.speaker-fetch-message--error')).toBeNull();
    expect(container.querySelector('.status')?.textContent).toContain(
      'Haley preset',
    );
    expect(container.querySelector('.status')?.className).toContain('info');

    routes.set('GET /api/deepgram/v2/models', () =>
      jsonResponse({ tts: [{ canonical_name: 'flux-kit-en', name: 'Kit' }] }),
    );
    await click(listButton('Deepgram'));
    expect(field('speaker').value).toBe('flux-haley-en');
    expect(container.querySelector('.status')?.textContent).toContain(
      'Loaded 1 Flux voices',
    );
    await change('speaker', 'flux-kit-en');
    expect(field('speaker').value).toBe('flux-kit-en');
    expect(button(listButton('Deepgram')).disabled).toBe(false);
  });

  it('preserves a selected Deepgram voice and inputs across empty, failed, and changed catalog refreshes', async () => {
    await change('engine', 'deepgram');
    routes.set('GET /api/deepgram/v2/models', () =>
      jsonResponse({
        tts: [
          { canonical_name: 'flux-kit-en', name: 'Kit' },
          { canonical_name: 'flux-fixture-en', name: 'Additional fixture' },
        ],
      }),
    );
    await click(listButton('Deepgram'));
    await change('speaker', 'flux-kit-en');
    await change('apiKey', 'fake-deepgram-key');
    await change('deepgramSpeed', '0.8');
    await change('text', 'Keep this English sample');
    await change('apiUrl', 'https://tts.example.test/flux');

    for (const response of [
      jsonResponse({ tts: [] }),
      jsonResponse({
        tts: [{ canonical_name: 'aura-2-thalia-en', name: 'Aura' }],
      }),
      jsonResponse({ message: 'unavailable' }, 503),
    ]) {
      routes.set('GET /api/deepgram/v2/models', () => response);
      await click(listButton('Deepgram'));
      expect(field('speaker').value).toBe('flux-kit-en');
      expect(field('apiKey').value).toBe('fake-deepgram-key');
      expect(field('deepgramSpeed').value).toBe('0.8');
      expect(field('text').value).toBe('Keep this English sample');
      expect(field('apiUrl').value).toBe('https://tts.example.test/flux');
      expect(button(listButton('Deepgram')).disabled).toBe(false);
      expect(
        Array.from((field('speaker') as HTMLSelectElement).options).map(
          (option) => option.value,
        ),
      ).toEqual([
        'flux-haley-en',
        'flux-ayumi-ja',
        'flux-hayato-ja',
        'flux-nozomi-ja',
        'flux-sayaka-ja',
        'flux-kit-en',
        'flux-fixture-en',
      ]);
      if (response.status === 503) {
        expect(
          container.querySelector('.speaker-fetch-message--error')?.textContent,
        ).toContain('503');
        expect(container.querySelector('.status')?.className).toContain(
          'error',
        );
      } else {
        expect(
          container.querySelector('.speaker-fetch-message--error'),
        ).toBeNull();
      }
    }

    routes.set('GET /api/deepgram/v2/models', () =>
      jsonResponse({
        tts: [{ canonical_name: 'flux-haley-en', name: 'Haley' }],
      }),
    );
    await click(listButton('Deepgram'));
    expect(field('speaker').value).toBe('flux-kit-en');
    expect(
      Array.from((field('speaker') as HTMLSelectElement).options).map(
        (option) => option.value,
      ),
    ).toEqual([
      'flux-haley-en',
      'flux-ayumi-ja',
      'flux-hayato-ja',
      'flux-nozomi-ja',
      'flux-sayaka-ja',
      'flux-kit-en',
    ]);
    expect(container.querySelector('.speaker-fetch-message--error')).toBeNull();
    expect(container.querySelector('.status')?.textContent).toContain(
      'Loaded 1 Flux voices',
    );
    expect(audio.played).not.toHaveBeenCalled();
  });

  it('speaks Japanese text with a Deepgram Japanese preset without a catalog lookup', async () => {
    await change('engine', 'deepgram');
    await change('speaker', 'flux-sayaka-ja');
    await change('apiKey', 'fake-deepgram-key');
    await change('text', 'こんにちは、配信へようこそ。');
    routes.set(
      'POST http://localhost:3000/api/deepgram/v2/speak?model=flux-sayaka-ja&encoding=mp3',
      (init) => {
        expect(JSON.parse(init.body as string)).toEqual({
          text: 'こんにちは、配信へようこそ。',
        });
        return audioResponse();
      },
    );
    await click(speakButton);
    expect(audio.played).toHaveBeenLastCalledWith(mp3Bytes);
    expect(container.querySelector('.status')?.textContent).toBe(
      'Playback completed',
    );
  });

  it('requires a Deepgram key and recovers from a generation error without losing custom input', async () => {
    await change('engine', 'deepgram');
    await change('text', 'Keep this custom text');
    await click(speakButton);
    expect(container.querySelector('.status')?.textContent).toContain(
      'API key is required',
    );
    expect(audio.played).not.toHaveBeenCalled();
    await change('apiKey', 'fake-deepgram-key');
    await change('apiUrl', 'https://tts.example.test/flux');
    const route =
      'POST https://tts.example.test/flux?model=flux-haley-en&encoding=mp3';
    routes.set(route, () =>
      jsonResponse({ message: 'fixture rejection' }, 401),
    );
    await click(speakButton);
    expect(container.querySelector('.status')?.textContent).toContain('401');
    expect(button(speakButton).disabled).toBe(false);
    expect(field('text').value).toBe('Keep this custom text');
    expect(field('apiUrl').value).toBe('https://tts.example.test/flux');
    expect(audio.played).not.toHaveBeenCalled();

    routes.set(route, () => audioResponse());
    await click(speakButton);
    expect(audio.played).toHaveBeenCalledTimes(1);
    expect(container.querySelector('.status')?.textContent).toBe(
      'Playback completed',
    );
  });

  it('ignores a late voice catalog after switching providers', async () => {
    await change('engine', 'elevenLabs');
    await change('apiKey', '<YOUR_API_KEY>');
    let complete: (value: Response) => void = () => {};
    routes.set(
      'GET https://api.elevenlabs.io/v2/voices',
      () =>
        new Promise((resolve) => {
          complete = resolve;
        }),
    );
    await click(listButton('ElevenLabs'));
    expect(button(listButton('ElevenLabs')).disabled).toBe(true);
    await change('engine', 'deepgram');
    await act(async () =>
      complete(
        jsonResponse({
          voices: [{ voice_id: 'old-eleven-voice', name: 'Stale voice' }],
        }),
      ),
    );
    expect(field('speaker').value).toBe('flux-haley-en');
    expect(container.textContent).not.toContain('Stale voice');
    expect(button(listButton('Deepgram')).disabled).toBe(false);
  });

  it('keeps a newer catalog request busy when an older provider request fails', async () => {
    await change('engine', 'elevenLabs');
    await change('apiKey', '<YOUR_API_KEY>');
    let failOld: (error: Error) => void = () => {};
    routes.set(
      'GET https://api.elevenlabs.io/v2/voices',
      () =>
        new Promise((_resolve, reject) => {
          failOld = reject;
        }),
    );
    await click(listButton('ElevenLabs'));
    await change('engine', 'deepgram');
    let completeNew: (value: Response) => void = () => {};
    routes.set(
      'GET /api/deepgram/v2/models',
      () =>
        new Promise((resolve) => {
          completeNew = resolve;
        }),
    );
    await click(listButton('Deepgram'));
    await act(async () => failOld(new Error('Old provider unavailable')));
    expect(button(listButton('Deepgram')).disabled).toBe(true);
    expect(container.querySelector('.speaker-fetch-message--error')).toBeNull();
    await act(async () =>
      completeNew(
        jsonResponse({ tts: [{ canonical_name: 'flux-kit-en', name: 'Kit' }] }),
      ),
    );
    expect(field('speaker').value).toBe('flux-haley-en');
    expect(
      container.querySelector('option[value="flux-kit-en"]'),
    ).not.toBeNull();
    expect(button(listButton('Deepgram')).disabled).toBe(false);
  });

  it('does not reuse an old catalog after switching away and back to the same provider', async () => {
    await change('engine', 'elevenLabs');
    await change('apiKey', '<YOUR_API_KEY>');
    let complete: (value: Response) => void = () => {};
    routes.set(
      'GET https://api.elevenlabs.io/v2/voices',
      () =>
        new Promise((resolve) => {
          complete = resolve;
        }),
    );
    await click(listButton('ElevenLabs'));
    await change('engine', 'deepgram');
    await change('engine', 'elevenLabs');
    await act(async () =>
      complete(
        jsonResponse({
          voices: [{ voice_id: 'old-eleven-voice', name: 'Stale voice' }],
        }),
      ),
    );
    expect(field('speaker').value).toBe('');
    expect(field('speaker').disabled).toBe(true);
    expect(field('apiKey').value).toBe('');
    expect(container.textContent).not.toContain('Stale voice');
  });

  it('blocks repeated Speak clicks during generation and completes the audio callback once', async () => {
    await change('engine', 'deepgram');
    await change('apiKey', 'fake-deepgram-key');
    await change('text', 'One request only');
    await change('apiUrl', 'https://tts.example.test/flux');
    let complete: (value: Response) => void = () => {};
    const request = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          complete = resolve;
        }),
    );
    routes.set(
      'POST https://tts.example.test/flux?model=flux-haley-en&encoding=mp3',
      request,
    );
    await click(speakButton);
    expect(button(speakButton).disabled).toBe(true);
    await click(speakButton);
    expect(request).toHaveBeenCalledTimes(1);
    expect(audio.played).not.toHaveBeenCalled();
    await act(async () => complete(audioResponse()));
    expect(audio.played).toHaveBeenCalledTimes(1);
    expect(button(speakButton).disabled).toBe(false);
    expect(container.querySelector('.status')?.textContent).toBe(
      'Playback completed',
    );
  });
});

const openRouterListButton =
  'button[aria-label="Fetch OpenRouter model voices"]';
const maiModel = 'microsoft/mai-voice-2.1';
const flashModel = 'microsoft/mai-voice-2.1-flash';
const maiVoice = 'en-US-Harper:MAI-Voice-2.1';
const maiCzechVoice = 'cs-CZ-Grant:MAI-Voice-2.1';
const maiSecondVoice = 'en-US-Ava:MAI-Voice-2.1';
const flashVoice = 'en-US-Harper:MAI-Voice-2.1-Flash';
const modelsRoute =
  'GET https://openrouter.ai/api/v1/models?output_modalities=speech';

const openRouterPcmBytes = new Uint8Array([0, 0, 255, 127, 0, 128, 1, 0])
  .buffer;

function expectOpenRouterWav(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const chunkName = (offset: number) =>
    String.fromCharCode(...bytes.subarray(offset, offset + 4));
  expect(buffer.byteLength).toBe(44 + openRouterPcmBytes.byteLength);
  expect(chunkName(0)).toBe('RIFF');
  expect(view.getUint32(4, true)).toBe(36 + openRouterPcmBytes.byteLength);
  expect(chunkName(8)).toBe('WAVE');
  expect(chunkName(12)).toBe('fmt ');
  expect(view.getUint32(16, true)).toBe(16);
  expect(view.getUint16(20, true)).toBe(1); // PCM
  expect(view.getUint16(22, true)).toBe(1); // Mono
  expect(view.getUint32(24, true)).toBe(24000);
  expect(view.getUint32(28, true)).toBe(48000);
  expect(view.getUint16(32, true)).toBe(2);
  expect(view.getUint16(34, true)).toBe(16);
  expect(chunkName(36)).toBe('data');
  expect(view.getUint32(40, true)).toBe(openRouterPcmBytes.byteLength);
  expect(bytes.subarray(44)).toEqual(new Uint8Array(openRouterPcmBytes));
}

function openRouterCatalog() {
  return jsonResponse({
    data: [
      {
        id: maiModel,
        supported_voices: [maiCzechVoice, maiVoice, maiSecondVoice],
      },
      { id: flashModel, supported_voices: [flashVoice] },
      { id: 'other/model', supported_voices: ['unrelated-voice'] },
    ],
  });
}

async function configureOpenRouter() {
  await change('engine', 'openRouter');
  await change('apiKey', 'fake-openrouter-key');
  await change('openRouterModel', maiModel);
  routes.set(modelsRoute, (init) => {
    expect(init.headers).toEqual({
      Authorization: 'Bearer fake-openrouter-key',
    });
    return openRouterCatalog();
  });
  await click(openRouterListButton);
  await change('speaker', maiVoice);
}

describe('OpenRouter public-preview model flow with offline fixtures', () => {
  it('keeps OpenAI as default and requires explicit preview model and catalog voice selection', async () => {
    expect(field('engine').value).toBe('openai');
    expect(
      container.querySelector('#engine option[value="openRouter"]')
        ?.textContent,
    ).toBe('OpenRouter');
    await change('engine', 'openRouter');
    expect(field('engine').value).toBe('openRouter');
    expect(field('openRouterModel').value).toBe('');
    expect(field('speaker').value).toBe('');
    expect(field('speaker').disabled).toBe(true);
    expect(button(speakButton).disabled).toBe(true);
    expect(button(openRouterListButton).disabled).toBe(true);
    expect(field('text').value).toBe(
      'Hello! Welcome to the AITuber OnAir Voice React demo.',
    );
    expect(field('apiUrl').value).toBe(
      'https://openrouter.ai/api/v1/audio/speech',
    );
    expect(field('openRouterModelsApiUrl').value).toBe(
      'https://openrouter.ai/api/v1/models',
    );
    expect(container.textContent).toContain('no service-level agreement (SLA)');
    expect(container.textContent).toContain('not recommended for production');
    expect(
      container.querySelector(
        'input[id*="Speed"], select[id*="Emotion"], input[id*="Style"]',
      ),
    ).toBeNull();
    expect(
      Array.from((field('openRouterModel') as HTMLSelectElement).options).map(
        (option) => option.value,
      ),
    ).toEqual([
      '',
      maiModel,
      flashModel,
      'elevenlabs/eleven-v4',
      'elevenlabs/eleven-v4-turbo',
      'qwen/qwen3-tts-1.7b',
      'mistralai/voxtral-mini-tts-3-0',
      'mistralai/voxtral-mini-tts-3-1',
      'inworld/inworld-tts-2',
      'inworld/inworld-tts-2-flash',
      'resembleai/chatterbox-turbo',
      'resembleai/chatterbox-multilingual',
      'assemblyai/assemblyai-tts-1-1',
    ]);

    await change('apiKey', 'fake-openrouter-key');
    expect(button(openRouterListButton).disabled).toBe(true);
    await change('openRouterModel', maiModel);
    expect(button(openRouterListButton).disabled).toBe(false);
    expect(button(speakButton).disabled).toBe(true);
    routes.set(modelsRoute, () => openRouterCatalog());
    await click(openRouterListButton);
    expect(
      Array.from((field('speaker') as HTMLSelectElement).options).map(
        (option) => option.value,
      ),
    ).toEqual(['', maiCzechVoice, maiVoice, maiSecondVoice]);
    expect(field('speaker').value).toBe('');
    expect(button(speakButton).disabled).toBe(true);
    await change('speaker', maiVoice);
    expect(button(speakButton).disabled).toBe(false);
    await change('speaker', '');
    expect(button(speakButton).disabled).toBe(true);
    expect(audio.played).not.toHaveBeenCalled();
  });

  it('preserves an explicitly selected catalog voice on refresh only while it remains available', async () => {
    await configureOpenRouter();
    await change('speaker', maiSecondVoice);
    await click(openRouterListButton);
    expect(field('speaker').value).toBe(maiSecondVoice);
    expect(button(speakButton).disabled).toBe(false);
    routes.set(modelsRoute, () =>
      jsonResponse({
        data: [{ id: maiModel, supported_voices: [maiCzechVoice, maiVoice] }],
      }),
    );
    await click(openRouterListButton);
    expect(field('speaker').value).toBe('');
    expect(button(speakButton).disabled).toBe(true);
    await change('speaker', maiVoice);
    expect(button(speakButton).disabled).toBe(false);
  });

  it('clears an existing OpenRouter voice when a successful catalog refresh returns no voices', async () => {
    await configureOpenRouter();
    expect(field('speaker').value).toBe(maiVoice);
    expect(button(speakButton).disabled).toBe(false);
    routes.set(modelsRoute, () =>
      jsonResponse({
        data: [{ id: maiModel, supported_voices: [] }],
      }),
    );
    await click(openRouterListButton);
    expect(field('speaker').value).toBe('');
    expect(field('speaker').disabled).toBe(true);
    expect(button(speakButton).disabled).toBe(true);
    expect(container.querySelector(`option[value="${maiVoice}"]`)).toBeNull();
    expect(
      container.querySelector('.speaker-fetch-message--error')?.textContent,
    ).toContain('No speakers found');
  });

  it.each([
    ['missing model', () => jsonResponse({ data: [] })],
    [
      'null supported voices',
      () => jsonResponse({ data: [{ id: maiModel, supported_voices: null }] }),
    ],
    ['invalid response shape', () => jsonResponse({ data: 'invalid' })],
    [
      'HTTP failure',
      () => jsonResponse({ error: { message: 'unavailable' } }, 503),
    ],
    [
      'transport failure',
      () => {
        throw new TypeError('Failed to fetch');
      },
    ],
  ] as const)(
    'clears a selected OpenRouter voice after %s and requires explicit reselection on retry',
    async (_name, response) => {
      await configureOpenRouter();
      expect(field('speaker').value).toBe(maiVoice);
      expect(button(speakButton).disabled).toBe(false);
      routes.set(modelsRoute, response);
      await click(openRouterListButton);
      expect(field('speaker').value).toBe('');
      expect(field('speaker').disabled).toBe(true);
      expect(button(speakButton).disabled).toBe(true);
      expect(
        Array.from((field('speaker') as HTMLSelectElement).options).map(
          (option) => option.value,
        ),
      ).toEqual(['']);
      expect(
        container.querySelector('.speaker-fetch-message--error'),
      ).not.toBeNull();

      routes.set(modelsRoute, () => openRouterCatalog());
      await click(openRouterListButton);
      expect(
        container.querySelector('.speaker-fetch-message--error'),
      ).toBeNull();
      expect(field('speaker').disabled).toBe(false);
      expect(field('speaker').value).toBe('');
      expect(button(speakButton).disabled).toBe(true);
      await change('speaker', maiVoice);
      expect(button(speakButton).disabled).toBe(false);
      expect(audio.played).not.toHaveBeenCalled();
    },
  );

  it('sends selected model and voice to the speech URL, with independent catalog URL and runtime changes', async () => {
    await change('engine', 'openRouter');
    await change('apiKey', 'fake-openrouter-key');
    await change('openRouterModel', maiModel);
    await change('apiUrl', 'https://tts.example.test/speech');
    await change(
      'openRouterModelsApiUrl',
      'https://catalog.example.test/models?scope=demo',
    );
    await change('text', 'A custom English sample');
    routes.set(
      'GET https://catalog.example.test/models?scope=demo&output_modalities=speech',
      (init) => {
        expect(init.headers).toEqual({
          Authorization: 'Bearer fake-openrouter-key',
        });
        return openRouterCatalog();
      },
    );
    await click(openRouterListButton);
    await change('speaker', maiVoice);
    const bodies: Record<string, unknown>[] = [];
    routes.set('POST https://tts.example.test/speech', (init) => {
      expect(init.headers).toEqual({
        Authorization: 'Bearer fake-openrouter-key',
        'Content-Type': 'application/json',
      });
      bodies.push(JSON.parse(init.body as string));
      return audioResponse(openRouterPcmBytes, 'audio/pcm');
    });
    await click(speakButton);
    await change('speaker', maiSecondVoice);
    await click(speakButton);
    await change('openRouterModel', flashModel);
    expect(field('speaker').value).toBe('');
    expect(button(speakButton).disabled).toBe(true);
    expect(container.querySelector(`option[value="${maiVoice}"]`)).toBeNull();
    await click(openRouterListButton);
    expect(field('speaker').value).toBe('');
    expect(button(speakButton).disabled).toBe(true);
    await change('speaker', flashVoice);
    expect(field('speaker').value).toBe(flashVoice);
    await click(speakButton);
    expect(bodies).toEqual([
      {
        model: maiModel,
        input: 'A custom English sample',
        voice: maiVoice,
        response_format: 'pcm',
      },
      {
        model: maiModel,
        input: 'A custom English sample',
        voice: maiSecondVoice,
        response_format: 'pcm',
      },
      {
        model: flashModel,
        input: 'A custom English sample',
        voice: flashVoice,
        response_format: 'pcm',
      },
    ]);
    expect(audio.played).toHaveBeenCalledTimes(3);
    for (const [buffer] of audio.played.mock.calls) {
      expectOpenRouterWav(buffer);
    }
    expect(field('apiUrl').value).toBe('https://tts.example.test/speech');
    expect(field('openRouterModelsApiUrl').value).toBe(
      'https://catalog.example.test/models?scope=demo',
    );
    expect(field('apiKey').value).toBe('fake-openrouter-key');
    expect(field('text').value).toBe('A custom English sample');
  });

  it('ignores old successes and failures after rapid A-to-B-to-A model changes without clearing the newest loading state', async () => {
    await change('engine', 'openRouter');
    await change('apiKey', 'fake-openrouter-key');
    await change('openRouterModel', maiModel);
    const pending: {
      resolve: (value: Response) => void;
      reject: (error: Error) => void;
    }[] = [];
    routes.set(
      modelsRoute,
      () =>
        new Promise<Response>((resolve, reject) =>
          pending.push({ resolve, reject }),
        ),
    );
    await click(openRouterListButton);
    await change('openRouterModel', flashModel);
    expect(button(openRouterListButton).disabled).toBe(false);
    await click(openRouterListButton);
    await change('openRouterModel', maiModel);
    await click(openRouterListButton);
    expect(pending).toHaveLength(3);
    await act(async () => pending[0].resolve(openRouterCatalog()));
    expect(field('speaker').value).toBe('');
    expect(button(openRouterListButton).disabled).toBe(true);
    await act(async () =>
      pending[1].reject(new Error('Stale model request failed')),
    );
    expect(container.querySelector('.speaker-fetch-message--error')).toBeNull();
    expect(button(openRouterListButton).disabled).toBe(true);
    await act(async () => pending[2].resolve(openRouterCatalog()));
    expect(field('speaker').value).toBe('');
    expect(button(openRouterListButton).disabled).toBe(false);
    expect(button(speakButton).disabled).toBe(true);
    await change('speaker', maiVoice);
    expect(button(speakButton).disabled).toBe(false);
  });

  it.each(['apiKey', 'openRouterModelsApiUrl'])(
    'invalidates catalog selection and in-flight replies when %s changes',
    async (setting) => {
      await configureOpenRouter();
      let completeOld: (value: Response) => void = () => {};
      routes.set(
        modelsRoute,
        () =>
          new Promise<Response>((resolve) => {
            completeOld = resolve;
          }),
      );
      await click(openRouterListButton);
      await change(
        setting,
        setting === 'apiKey'
          ? 'replacement-fake-key'
          : 'https://catalog.example.test/replacement',
      );
      expect(field('speaker').value).toBe('');
      expect(button(speakButton).disabled).toBe(true);
      await act(async () => completeOld(openRouterCatalog()));
      expect(field('speaker').value).toBe('');
      expect(field('speaker').disabled).toBe(true);
      expect(button(openRouterListButton).disabled).toBe(false);
      expect(
        container.querySelector('.speaker-fetch-message--error'),
      ).toBeNull();
    },
  );

  it('resets preview opt-in after switching engines and ignores the old provider catalog', async () => {
    await configureOpenRouter();
    await change('text', 'Keep my custom text');
    let completeOld: (value: Response) => void = () => {};
    routes.set(
      modelsRoute,
      () =>
        new Promise<Response>((resolve) => {
          completeOld = resolve;
        }),
    );
    await click(openRouterListButton);
    await change('engine', 'openai');
    await change('engine', 'openRouter');
    await act(async () => completeOld(openRouterCatalog()));
    expect(field('openRouterModel').value).toBe('');
    expect(field('apiKey').value).toBe('');
    expect(field('speaker').value).toBe('');
    expect(field('text').value).toBe('Keep my custom text');
    expect(button(speakButton).disabled).toBe(true);
  });

  it('recovers from empty catalogs, catalog errors, and speech errors without a hidden fallback voice', async () => {
    await change('engine', 'openRouter');
    await change('apiKey', 'fake-openrouter-key');
    await change('openRouterModel', maiModel);
    for (const response of [
      jsonResponse({ data: [] }),
      jsonResponse({ error: { message: 'fixture rejection' } }, 503),
    ]) {
      routes.set(modelsRoute, () => response);
      await click(openRouterListButton);
      expect(field('speaker').value).toBe('');
      expect(button(speakButton).disabled).toBe(true);
      expect(button(openRouterListButton).disabled).toBe(false);
      expect(
        container.querySelector('.speaker-fetch-message--error'),
      ).not.toBeNull();
    }
    routes.set(modelsRoute, () => openRouterCatalog());
    await click(openRouterListButton);
    await change('speaker', maiVoice);
    await change('text', 'Keep the retry input');
    const speechRoute = 'POST https://openrouter.ai/api/v1/audio/speech';
    routes.set(speechRoute, () =>
      jsonResponse({ error: { message: 'fixture rejection' } }, 401),
    );
    await click(speakButton);
    expect(container.querySelector('.status')?.textContent).toContain('401');
    expect(field('speaker').value).toBe(maiVoice);
    expect(field('text').value).toBe('Keep the retry input');
    expect(button(speakButton).disabled).toBe(false);
    routes.set(speechRoute, () =>
      audioResponse(openRouterPcmBytes, 'audio/pcm'),
    );
    await click(speakButton);
    expect(audio.played).toHaveBeenCalledTimes(1);
    expectOpenRouterWav(audio.played.mock.calls[0][0]);
    expect(container.querySelector('.status')?.textContent).toBe(
      'Playback completed',
    );
  });
});

describe('OpenAI-compatible local TTS setup', () => {
  const detectButton = '.local-tts-actions button:first-child';
  const previewButton = '.local-tts-actions button:last-child';
  const previewPlayed = vi.fn();

  beforeEach(async () => {
    previewPlayed.mockReset().mockResolvedValue(undefined);
    vi.stubGlobal(
      'Audio',
      class {
        play = previewPlayed;
        pause = vi.fn();
      },
    );
    vi.stubGlobal(
      'URL',
      class extends URL {
        static createObjectURL = vi.fn(() => 'blob:local-tts-preview');
        static revokeObjectURL = vi.fn();
      },
    );
    await change('engine', 'openaiCompatible');
  });

  it.each([
    'http://localhost:20203',
    'http://localhost:20203/v1',
    'http://localhost:20203/v1/audio/speech',
  ])('resolves %s for the main Speak flow', async (endpoint) => {
    expect(container.querySelector('#apiUrl')).toBeNull();
    expect(container.querySelector('#speaker')).toBeNull();
    await change('tts-openai-compatible-url', endpoint);
    await change('tts-openai-compatible-model', 'aquestalkplayer');
    const bodies: Record<string, unknown>[] = [];
    routes.set('POST http://localhost:20203/v1/audio/speech', (init) => {
      bodies.push(JSON.parse(init.body as string));
      return audioResponse(wavBytes, 'audio/wav');
    });
    expect(container.textContent).toContain(
      'Requests go to: http://localhost:20203/v1/audio/speech',
    );
    await click(speakButton);
    expect(bodies).toEqual([
      {
        model: 'aquestalkplayer',
        input: field('text').value,
        // No speed override: the existing engine uses its default of 1.
        speed: 1,
      },
    ]);
    expect(audio.played).toHaveBeenCalledWith(wavBytes);
  });

  it('detects aqtpserver without a voice list and plays preview and main speech', async () => {
    await change('tts-openai-compatible-url', 'http://localhost:20203');
    routes.set('GET http://localhost:20203/', () =>
      jsonResponse({ engine: 'aqtpserver', model: 'aquestalkplayer' }),
    );
    routes.set('GET http://localhost:20203/v1/models', () =>
      jsonResponse({ data: [{ id: 'aquestalkplayer' }] }),
    );
    for (const path of ['audio/voices', 'voices']) {
      routes.set(`GET http://localhost:20203/v1/${path}`, () =>
        jsonResponse({}, 404),
      );
    }
    await click(detectButton);
    expect(container.textContent).toContain('Detected engine: aqtpserver');
    expect(field('tts-openai-compatible-model').value).toBe('aquestalkplayer');
    expect(container.textContent).toContain('No voice list');
    expect(container.textContent).toContain('AquesTalkPlayer preset name');
    expect(container.textContent).toContain('does not accept instructions');
    await change('tts-openai-compatible-speaker', 'れいむ');
    const bodies: Record<string, unknown>[] = [];
    routes.set('POST http://localhost:20203/v1/audio/speech', (init) => {
      bodies.push(JSON.parse(init.body as string));
      return audioResponse(wavBytes, 'audio/wav');
    });
    await click(previewButton);
    expect(bodies[0]).toEqual({
      model: 'aquestalkplayer',
      input: 'こんにちは、音声合成のテストです。',
      voice: 'れいむ',
    });
    expect(previewPlayed).toHaveBeenCalledOnce();
    expect(container.textContent).toContain('Speech generated in');
    await click(speakButton);
    expect(bodies[1]).toEqual({
      model: 'aquestalkplayer',
      input: field('text').value,
      voice: 'れいむ',
      speed: 1,
    });
    expect(audio.played).toHaveBeenCalledWith(wavBytes);
  });

  it('supports discovered and manual choices and forwards optional fields to both speech paths', async () => {
    await change('tts-openai-compatible-url', 'https://tts.example.test/v1');
    routes.set('GET https://tts.example.test/', () => jsonResponse({}, 404));
    routes.set('GET https://tts.example.test/v1/models', () =>
      jsonResponse({ data: [{ id: 'fixture-model' }] }),
    );
    routes.set('GET https://tts.example.test/v1/audio/voices', () =>
      jsonResponse({
        voices: ['fixture-voice'],
        default_voice: 'fixture-voice',
      }),
    );
    await click(detectButton);
    expect(field('tts-openai-compatible-model').value).toBe('fixture-model');
    expect(field('tts-openai-compatible-speaker').value).toBe('fixture-voice');
    await change('tts-openai-compatible-model', '__manual__');
    await change('tts-openai-compatible-model-manual', 'custom-model');
    await change('tts-openai-compatible-speaker', '__manual__');
    await change('tts-openai-compatible-speaker-manual', 'custom-voice');
    await change('tts-openai-compatible-instructions', '  Calm voice  ');
    await change('openaiCompatibleSpeed', '1.2');
    await change('apiKey', '<YOUR_API_KEY>');
    const bodies: Record<string, unknown>[] = [];
    routes.set('POST https://tts.example.test/v1/audio/speech', (init) => {
      expect(new Headers(init.headers).get('Authorization')).toBe(
        'Bearer <YOUR_API_KEY>',
      );
      bodies.push(JSON.parse(init.body as string));
      return audioResponse(wavBytes, 'audio/wav');
    });
    await click(previewButton);
    await click(speakButton);
    expect(bodies).toHaveLength(2);
    for (const body of bodies) {
      expect(body).toMatchObject({
        model: 'custom-model',
        voice: 'custom-voice',
        instructions: 'Calm voice',
        speed: 1.2,
      });
    }
    await change('engine', 'openai');
    expect(container.querySelector('.local-tts-setup')).toBeNull();
    expect(field('speaker').value).toBe('alloy');
    await change('engine', 'openaiCompatible');
    expect(field('tts-openai-compatible-instructions').value).toBe('');
    expect(field('openaiCompatibleSpeed').value).toBe('');
  });

  it('shows invalid URL and unreachable server errors without retaining old status', async () => {
    await change('tts-openai-compatible-url', 'not a URL');
    expect(
      field('tts-openai-compatible-url').getAttribute('aria-invalid'),
    ).toBe('true');
    expect(button(detectButton).disabled).toBe(true);
    expect(button(previewButton).disabled).toBe(true);
    await change('tts-openai-compatible-model', 'fixture-model');
    await click(speakButton);
    expect(container.querySelector('.status.error')).not.toBeNull();
    await change(
      'tts-openai-compatible-url',
      'https://unreachable.example.test',
    );
    for (const path of ['/', '/v1/models', '/v1/audio/voices', '/v1/voices']) {
      routes.set(`GET https://unreachable.example.test${path}`, () => {
        throw new TypeError('Failed to fetch');
      });
    }
    await click(detectButton);
    expect(container.querySelector('.local-tts-error')?.textContent).toContain(
      'Could not reach the speech server',
    );
    expect(container.querySelector('.local-tts-error a')).not.toBeNull();
    await change('tts-openai-compatible-url', 'http://localhost:20203');
    expect(container.querySelector('.local-tts-error')).toBeNull();
  });
});
