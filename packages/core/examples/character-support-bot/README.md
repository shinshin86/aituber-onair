# Character Support Bot

An `@aituber-onair/core` example that combines a product landing page with a
floating, speaking character support widget.

Open the widget to meet Miko, a bundled `.purupuru` avatar. The browser-side
core streams chat through a same-origin OpenAI-compatible route, sends the
completed screenplay to a same-origin speech route, plays the returned audio
bytes, and uses Web Audio amplitude analysis for lip sync. Emotion tags from
`SPEECH_START` also drive PuruPuru reactions, while the renderer keeps its idle
motion and blink behavior. The widget frames the full-height source art as a
chest-up portrait. Browsers that expose the Web Speech API also get key-free
microphone dictation with live interim text.

## Security warning

> **Do not expose `/admin` or this demo server to the public internet.**

The admin page is intentionally unauthenticated for local example use. It can
write provider credentials to `server/data/settings.json`. Before adapting this
example for a real deployment, add authentication, authorization, CSRF
protection, rate limits, network restrictions, and a deployment-appropriate
secret store.

The example enforces one useful boundary even in local development:

- LLM and TTS keys are saved only in the gitignored server settings file.
- Admin GET responses contain masked key values only.
- The browser bundle creates `AITuberOnAirCore` with an empty key.
- Browser chat and speech requests never include provider credentials.
- The Node server adds credentials only to its upstream provider requests.
- The selected EN/JA display language is the only preference stored in browser
  `localStorage`.

## Architecture

```text
Browser
  SpeechRecognition / webkitSpeechRecognition
    microphone -> interim and final text -> composer (no automatic send)
  AITuberOnAirCore
    chatProvider: openai-compatible
      -> POST /api/support/chat/completions?language=en|ja (no key)
    voice engine: openaiCompatible
      -> POST /api/support/tts (no key)
      <- audio bytes -> Web Audio playback + lip sync

Node server
  /api/support/chat/completions
    -> @aituber-onair/chat -> configured LLM provider
    <- OpenAI-compatible SSE
  /api/support/tts
    -> @aituber-onair/voice -> configured server-capable voice engine
    <- audio bytes
```

The server replaces browser-supplied system messages with a server-owned
persona, support rules, emotion-tag contract, and curated Core package
knowledge.

## Language switching

The EN/JA controls on the landing page, support widget, and admin page share
one display-language preference. The initial value follows `navigator.language`
when no preference has been saved, and later selections are stored in browser
`localStorage`.

The selected language controls three parts of the example together:

- All landing page, widget, status, voice-input, and admin UI copy.
- Web Speech API recognition locale (`en-US` or `ja-JP`). Active recognition
  restarts with the new locale when the language changes.
- Miko's response language. The browser passes the selected language to the
  same-origin chat proxy, and the server adds the matching language instruction
  to its protected system prompt.
- The built-in admin persona. English and Japanese defaults follow the selected
  display language; a saved persona that the user edited is left unchanged.

Provider keys, persona text, and other server settings are not stored in
browser storage.

By default, the server prompt asks Miko to answer in one to three natural
spoken sentences. She gives more detail when the user explicitly asks for it.

## Voice input

The microphone button uses the browser's `SpeechRecognition` or
`webkitSpeechRecognition` implementation. It does not call a server-side STT
service and does not require an API key.

- Interim recognition results appear live in the message composer.
- Final text remains in the composer until the user presses Send or Enter.
- The short placeholder stays on one line and truncates with an ellipsis when
  the composer is narrow.
- Recognition pauses between Core's `SPEECH_START` and `SPEECH_END` events so
  Miko does not transcribe her own TTS output. It resumes afterward when the
  microphone toggle is still active.
- The recognition language follows the EN/JA display-language selection.
- Permission denials and recognition errors leave normal text input available
  and show a small status message instead of repeatedly logging errors.

The microphone control is shown only when the Web Speech API is available. It
is generally available in Chromium-based browsers such as Chrome and Edge, but
not in Firefox. Browser implementations may use an online recognition service,
so review browser privacy behavior before production use.

## Run locally

From this example directory:

```bash
npm install
npm run dev
```

Then open:

- Landing page and widget: `http://localhost:5173`
- Server settings: `http://localhost:5173/admin`

`npm run dev` launches both Vite and the zero-dependency Node HTTP server. The
Node server listens on `127.0.0.1:8788` by default. Override it with
`CHARACTER_SUPPORT_BOT_PORT`; update `vite.config.ts` when changing the local
proxy port.

## Configure providers

Open `/admin` and configure both sections.

### LLM

The server uses `ChatServiceFactory` from `@aituber-onair/chat`, so the admin
page discovers the package's registered server-capable providers and models.
OpenAI-compatible servers accept a full Chat Completions URL and an arbitrary
model ID.

### TTS

The server discovers engines from `@aituber-onair/voice` capabilities and uses
the package's adapters for synthesis. The general rule is that an engine must
run in a Node/server runtime and return audio bytes to the same-origin speech
route. Its provider-specific admin settings must also be implemented.

The current server-capable engines are VOICEVOX, VOICEPEAK, OpenAI, xAI,
Unreal Speech, ElevenLabs, Fish Audio, Cartesia, Inworld, Gradium, Aniwaffle, Gemini TTS, OpenAI-compatible,
AivisSpeech, Aivis Cloud API, and MiniMax. The built-in mock remains available
for local playback and lip-sync checks.

Aniwaffle uses a server-side workspace key. Select Waffle Mono (the default),
Mono Flash, or Stereo and choose a built-in voice or reload the workspace
voice list from the speech settings.

Fish Audio includes `s3-pro`, `drama-3`, and `drama-3-preview` for one-shot,
single-speaker speech. The preview may change; `s2-pro` remains the default.

This example excludes chibi-tts and mame-tts because it does not install
their optional runtimes. It excludes kome-tts because it has no loader for
the standalone module, and awa-tts and tsubu-tts because the admin has no
settings for their WASM assets. Browser-only PiperPlus and Web Speech are
also excluded.
The `none` engine is also excluded because it intentionally returns no audio.
OpenRouter's model-scoped voice selection and Deepgram Flux's provider settings
are not implemented in this admin example, so those engines are excluded here
as well; the Voice package supports them in other integrations.
`/api/admin/providers` includes these exclusion reasons alongside the
selectable providers.

VOICEVOX and AivisSpeech use configurable local endpoints without API keys.
For providers with a voice-list API, `/admin` automatically loads choices on
page load and provider changes. The field hides the raw saved ID while loading,
then becomes a select box that shows voice and style names while saving the
corresponding ID. A saved ID that is missing from the latest list remains
available as an unknown saved option. If the API is unreachable or returns no
voices, the field falls back to editable voice or speaker ID input with a retry
button. Aniwaffle keeps its built-in voice selector when lookup fails. Providers without a voice-list API use the text input immediately. Endpoint
edits do not trigger another request; use the reload button when needed.
Providers with speed control use a slider with the supported range and current
multiplier shown. Provider credentials are used only by the Node server.

The browser always uses Core's `openaiCompatible` voice engine against the
local proxy, regardless of which upstream TTS provider the server uses.

## Local mock flow

The repository includes a mock OpenAI-compatible chat server. From the
repository root, run:

```bash
node packages/chat/examples/mock-openai-server/server.js --port=18080
```

In `/admin`, choose:

- LLM provider: `OpenAI-Compatible`
- Model: `mock-chat-model`
- Endpoint: `http://127.0.0.1:18080/v1/chat/completions`
- API key: `test-key`
- TTS provider: `Built-in mock (development)`

This exercises the full browser Core flow without calling a paid API:
streaming chat, assistant events, generated audio bytes, playback, blink/idle
animation, and audio-driven lip sync.

## Build and verify

```bash
npm run fmt
npm run lint
npm run test
npm run build
```

After building, `npm run server` serves `dist` and the API together at
`http://127.0.0.1:8788`.

## Main files

- `src/hooks/useCharacterSupportCore.ts`: browser-side Core configuration and
  event mapping.
- `src/i18n.ts`: EN/JA UI resources and the browser-only language preference.
- `src/personaLanguage.ts`: chat endpoint and speech-recognition locale mapping.
- `src/hooks/useAudioLipsync.ts`: audio playback, AudioContext unlock, and RMS
  analysis.
- `src/hooks/useSpeechRecognition.ts`: browser microphone recognition,
  interim results, permission fallback, and TTS echo prevention.
- `src/components/AvatarCanvas.tsx`: bundled avatar loading and PuruPuru
  renderer integration.
- `server/index.js`: static server, masked admin settings, LLM SSE adapter, and
  TTS proxy.
- `server/tts-providers.js`: capability-driven server engine catalog, settings
  validation, voice-list loading, and `@aituber-onair/voice` adapter mapping.
- `server/core-package-knowledge.md`: curated support knowledge supplied by the
  server.

## Miko avatar terms

The bundled Miko asset is part of the example software. See
[MIKO_ASSET_TERMS.md](./MIKO_ASSET_TERMS.md) for its terms.

### Speech model maintenance

New Gemini TTS settings use `gemini-3.8-flash-tts` and Cartesia uses
`sonic-3.6`; saved explicit Gemini preview models still load. Legacy Gemini
TTS models have earliest shutdown on [2026-12-18](https://aistudio.google.com/docs/deprecations). The admin OpenAI voice
selector filters thirteen voices to nine for tts-1/tts-1-hd and resets an
incompatible voice to alloy when switching models. The OpenAI Speech API
models shut down on 2027-01-06. Fish Audio S1 retires on 2026-12-31 and the
S2.1 Pro Free promotion ends on 2026-11-30. OpenRouter TTS and Deepgram remain
explicitly excluded by this admin example; see its provider exclusion reasons.

### Sarashina on the protected backend

Core 0.26.35 uses published Chat 0.74.0. This sample enumerates providers on
its protected server, so Sarashina is usable in the admin provider list like
Sakana AI; the browser sends requests only to the sample server. Direct-browser
examples disable those providers. Choose Sarashina3 Nano for the lightweight
chat default, Mini for standard chat, or Mini Thinking for explicit reasoning.
Keys remain on the server. The API is a free beta with
[eligibility and data-use terms](https://sarashina.ai/terms); input/output may
be used for training. No live Sarashina account or inference call was tested.

### Chat 0.74.0 and Voice 0.32.0

Core 0.26.35 uses Chat 0.74.0 and Voice 0.32.0. OpenRouter chat supports three
more models with streaming and tools. Solar Mini 4.5 (`upstage/solar-mini-4-5`)
accepts text. Step 5 (`stepfun/step-5`) and MiMo V2.6 Flash MOPD
(`xiaomi/mimo-v2.6-flash-mopd`) also accept images. PLaMo defaults to
`plamo-3.1-prime`. For saved OpenRouter IDs, see the [migration table](../../../chat/README.md#retired-openrouter-models).

### Gemini 4 Neon and earlier model updates

Gemini 4 Neon is an explicit, paid, image-capable option with streaming and
tools on two routes. Native Gemini (`gemini-4-neon`, `MODEL_GEMINI_4_NEON`)
exposes `low` (package default), `medium`, and `high`; OpenRouter
(`google/gemini-4-neon`, `MODEL_GOOGLE_GEMINI_4_NEON`) also exposes `xhigh`.
Native Gemini 4 routes omit `xhigh` when its REST enum is undocumented:
currently Hydrogen and Neon. Neon returns signed model
history. Core forwards it unchanged within one tool-call loop, but its chat log
keeps only the visible reply text, so later turns and saved logs carry no
signatures. To keep signed history across turns, call Chat directly and append
the returned `assistant_message`.
OpenRouter also adds five explicit image-capable routes with tools and
streaming: `tencent/hy4-flash` (no reasoning control), `qwen/qwen4-max`
(default `none`), `openai/gpt-6.2-sol` and `openai/gpt-6.2-astra` (default
`low`), and `thinkingmachines/inkling-2-mini` (default `none`). Provider
default models are unchanged.

Native OpenAI GPT-6.2 Sol (`gpt-6.2-sol`) and GPT-6.2 Astra (`gpt-6.2-astra`)
are explicit image-capable options. Reasoning starts at `low`; only `low` and
`medium` are exposed, and other saved levels are normalized to that range.
Responses is the default endpoint and is required for tools and MCP. Tool-free
Chat Completions remains available; custom endpoints with tools fail before
sending. Mistral-hosted DeepSeek V4.1 Flash 1017 (`deepseek-v4-1-flash-1017`)
is an explicit public-preview option with image input, streaming, and tools;
no reasoning control is sent because none is documented. Mistral tool calls
now continue correctly in follow-up requests. Provider defaults are unchanged.

Gemini 4 models (currently Carbon, Hydrogen, and Neon; Argon via OpenRouter) are explicit,
image-capable choices with mandatory thinking. Select `low` (package default),
`medium`, or `high`; provider default models are unchanged.
Hydrogen (`gemini-4-hydrogen`, OpenRouter `google/gemini-4-hydrogen`) is
available on the rate-limited direct Gemini API free tier; its OpenRouter route
is paid. Google defaults Hydrogen to `high`. Its additional `xhigh` level is
not exposed because the GenerateContent REST enum spelling is undocumented.
Argon and Carbon require the paid tier and default to `medium` upstream.
Carbon uses more thinking tokens than Argon, with higher latency and token use.

Thinking counts toward output limits. All Gemini 4 models keep an implicit
32,768-token floor, including on OpenRouter. For direct Gemini calls, explicit
limits are capped per model: Argon/Carbon at 32,768 non-streaming / 65,536
streaming; Hydrogen and Neon at 65,536 in both modes. Smaller explicit limits are
preserved. Request short replies in the prompt. Long decode and automatic
continuation are not implemented.

New OpenRouter text/image routes support tools and streaming without changing
the provider default:

| Model ID | Reasoning efforts (package default) |
| --- | --- |
| `meta/muse-ember` | max, xhigh, high, medium, low, minimal (`minimal`) |
| `thinkingmachines/inkling-2-small` | max, high, medium, low, minimal (`minimal`) |

These routes expose no reasoning token-budget control. Audio, video, and
file inputs are not added. See the [Chat documentation](../../../chat/README.md).
