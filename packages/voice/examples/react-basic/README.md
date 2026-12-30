# AITuber Voice - React Basic Example

This is a React + Vite example demonstrating how to use the `@aituber-onair/voice` package in a modern web application.

## 🎯 Why React Example?

This example solves the local development problems with the HTML-based examples:

- ✅ **No local file/module CORS issues** - Vite dev server handles local assets and imports
- ✅ **No .js extension problems** - Bundler resolves imports automatically  
- ✅ **Hot reload** - Fast development experience
- ✅ **TypeScript support** - Full type safety
- ✅ **Production ready** - Can be built and deployed
- ✅ **Familiar workflow** - Standard React + Vite development

Provider APIs can still enforce their own browser CORS policies. Fish Audio's
official `POST /v1/tts` endpoint does not currently complete a browser
preflight request, so this example relays both Fish Audio TTS and voice-list
requests through the Vite development/preview proxy. Production deployments
must provide equivalent backend routes and must not expose the Fish Audio API
key in browser-delivered code.

## 🚀 Quick Start

### Prerequisites

Make sure you're in the voice package root and have built the package:

```bash
# From the voice package root
cd ../../  # Go to packages/voice
npm install
npm run build
```

### Run the Example

```bash
# Navigate to the React example
cd examples/react-basic

# Install dependencies
npm install

# Start development server
# This also rebuilds @aituber-onair/voice automatically
npm run dev
```

The app will open at `http://localhost:3000` with hot reload enabled.

## 🎤 Features

### Supported Voice Engines

- **OpenAI TTS** - High-quality voices with API key
- **OpenRouter TTS** - Explicit opt-in models from Microsoft, ElevenLabs, Qwen, and Mistral, with model-scoped voice lists; no model is selected by default
- **OpenAI-Compatible TTS** - Self-hosted OpenAI-style endpoints such as Kokoro FastAPI
- **Inworld TTS** - Non-streaming Inworld REST API with Basic authentication
- **Gradium TTS** - One-shot Gradium REST API with flagship voice presets
- **Aniwaffle** - Waffle Mono or Waffle Stereo with built-in voice presets and voice-list lookup
- **Fish Audio** - S2 Pro one-shot TTS with model/reference selection and explicit Drama 3 released/preview choices
- **Cartesia** - Sonic 3.6 alias/snapshot options with voice-list selection; Sonic 3.5 remains the default
- **ElevenLabs** - Explicit Eleven v4 option with model-aware voice settings; Flash v2.5 remains the default
- **Deepgram Flux** - English and Japanese one-shot MP3 output with fixed Haley (English) and Ayumi/Hayato/Nozomi/Sayaka (Japanese) presets and optional public catalog lookup
- **VOICEVOX** - Free Japanese voices (requires local server)
- **AIVIS Speech** - Emotion-aware synthesis
- **VoicePeak** - Professional voice synthesis with single-tag and weighted emotion UI (`vpeakserver v0.2.0+` required for weighted mode)
- **MiniMax** - Advanced Chinese/Japanese TTS
- **kome-tts** - Japanese speech with speed control and a single voice
- **mame-tts** - In-browser Japanese and English speech with speed, pitch and intonation controls
- **tsubu-tts** - In-browser Japanese whisper effects with speed and pitch controls
- **awa-tts** - Small Japanese WASM models for hiragana text
- **chibi-tts** - Japanese speech generated in the browser with no server or API key; about 10 MB of model files are downloaded on first use
- **Web Speech API** - Browser-native speechSynthesis playback with no API key and sample-side language filtering

### Dynamic Configuration

- **Auto URL setting** - Default URLs are set automatically when switching engines
- **Smart API key handling** - Required/optional based on engine
- **Real-time feedback** - Status updates during speech generation
- **Error handling** - Clear error messages for troubleshooting

## 🛠️ Development

### Project Structure

```
src/
├── App.tsx          # Main application component
├── App.css          # Component-specific styles  
├── main.tsx         # React application entry point
└── index.css        # Global styles
```

### Key Implementation Details

```typescript
import { VoiceEngineAdapter, type VoiceServiceOptions } from '@aituber-onair/voice'

// Create voice service
const options: VoiceServiceOptions = {
  engineType: 'openai',
  apiKey: 'your-api-key',
  speaker: 'alloy'
}

const service = new VoiceEngineAdapter(options)

// Synthesize speech
await service.speak({ text: 'Hello, world!' })
```

### Customization

You can easily customize this example:

1. **Add new engines** - Extend the `ENGINE_DEFAULTS` configuration
2. **Custom UI** - Modify the React components and styles
3. **Advanced features** - Add emotion selection, voice cloning, etc.
4. **Integration** - Use as a starting point for your own projects

## 🏗️ Building for Production

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

The built files will be in the `dist/` directory and can be deployed to any static hosting service.

## 🔧 Configuration

### Engine-Specific Setup

#### VOICEVOX
```bash
# Download and run VOICEVOX locally
# Default URL: http://localhost:50021
```

#### MiniMax
```bash
# Enter the API key. Group ID is optional and only needed by legacy accounts.
# Speech 2.8 Turbo is the default; Speech 2.8 HD is also available.
# MiniMax uses documented system voice IDs. This example shows representative
# presets from https://platform.minimax.io/docs/faq/system-voice-id instead of
# fetching a dynamic voice list, because the linked Get Voice API is currently
# unavailable.
```

#### Fish Audio
```bash
# Local example endpoint: /api/fish-audio/v1/tts
# Vite proxies it to https://api.fish.audio/v1/tts.
# Enter an API key, fetch the model/voice list, and select a reference ID.
# S2 Pro is the sample default. The promotional free model is opt-in.
# Select S3 Pro or Drama 3 for single-speaker speech.
# Drama 3 Preview is opt-in; behavior and availability may change.
# These choices use the existing HTTP route; the default stays S2 Pro.
# Production hosting must implement equivalent /api/fish-audio routes.
```

The Fish Audio sample sends one reference ID and does not map `Talk.style` to
model-specific direction or configure multi-speaker dialogue. The static build
does not include a proxy server; keep API keys server-side in production.
S3 Pro uses the paid native `s3-pro` model from the [Fish Audio announcement](https://fish.audio/blog/fish-audio-s3-pro/).
The released `drama-3` ID is documented in the native
[TTS API](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech)
and the [October 13, 2026 announcement](https://fish.audio/blog/fish-audio-drama-3/).

#### ElevenLabs
Select `eleven_v4` for quality-focused speech. Only Stability and Similarity
controls are shown for v4; Style, Speed, and Speaker Boost are omitted from
requests. SSML is unsupported. Flash v2.5 remains the low-latency default.
Models outside the package's verified integration scope are not offered by
this example. Eleven v4 Turbo is documented for the
[Text to Dialogue WebSocket](https://elevenlabs.io/docs/eleven-api/guides/how-to/websockets/realtime-tdd),
which this example does not implement; Turbo has not been verified through
the package's HTTP speech path.

#### Deepgram Flux
The example uses `/api/deepgram/v2/speak` and `/api/deepgram/v2/models`, proxied
to Deepgram by Vite during development and preview. Enter your API key for
speech, select a Flux voice (Haley is the default), and enter text in the
voice's language (English for `-en`, Japanese for `-ja`).
The documented Haley preset and the Japanese Ayumi, Hayato, Nozomi, and Sayaka
presets are always selectable independently of the public v2 model catalog.
Catalog lookup is optional, needs no API key, and adds the other English and
Japanese Flux voices to the selector. Japanese voices are docs-verified only;
MP3 output and speed with them have not been live-verified. Refresh keeps the current selection; empty results or errors
also keep the existing voice list. Optional speed is
0.5–1.5 in 0.05 increments. Output is MP3; Aura, WebSockets, and beta
expressivity are outside this integration.

Production hosting must supply equivalent backend routes and keep Deepgram
credentials on the server. Direct browser CORS has not been live-verified.
Do not embed production API keys in browser-delivered code.

#### Cartesia
```bash
# Default endpoint: https://api.cartesia.ai/tts/bytes
# Enter an API key, select a language, and fetch the matching voice list.
# Sonic 3.5 with Japanese and WAV output is the sample default.
# Select sonic-3.6 or sonic-3.6-2026-08-27 explicitly for the newer model.
```

#### OpenAI TTS
```bash
# Standard OpenAI API key: "sk-..."
```

#### OpenRouter (explicit opt-in)

All models and voices require explicit selection. `elevenlabs/eleven-v4` and
`elevenlabs/eleven-v4-turbo` use MP3 output and catalog voice slugs such as
`george`. The player receives the binary MP3 without a WAV header. The model
selector filters catalog voices and clears the prior voice when switching.
Speed, style, and cloning controls are not exposed.

Select `qwen/qwen3-tts-1.7b` and fetch its voices to use Qwen3 TTS 1.7B.
Choose `ono_anna` for Japanese speech. It uses one-shot MP3 playback with
preset voices only; there are no speed, instruction, or reference audio controls.

For Japanese speech with Voxtral TTS 3, choose **Voxtral TTS 3**
(`mistralai/voxtral-mini-tts-3-0`), enter your OpenRouter API key, click
**Fetch model voices**, and select **Haruto (Japanese, voice_3133)**. Enter
Japanese text and click **Speak** for MP3 playback.

The explicit **Voxtral Mini TTS 3.1** (public preview), **Inworld TTS-2**,
**Inworld TTS-2 Flash**, **Chatterbox Turbo (English)**, and
**Chatterbox Multilingual** options also use
one-shot MP3 playback. Fetch voices for the exact model, then select a voice:
Haruto (`voice_3133`) for Voxtral 3.1 Japanese speech if present, a suitable
Inworld voice (for example `Aanya`), or the explicit `default` voice for
either Chatterbox model. OpenRouter lists 23 languages including Japanese for
Chatterbox Multilingual; language detection and Japanese speech quality have
not been live-tested and language overrides are not exposed. No separate
provider key, speed, instructions,
cloning, reference audio, or realtime controls are required or exposed.

For **AssemblyAI TTS 1.1** (`assemblyai/assemblyai-tts-1-1`), enter your
OpenRouter API key, click **Fetch model voices**, and choose a voice from the
selected model’s catalog. Any catalog voice can speak the model’s 25 supported
languages. Click **Speak**
for one-shot MP3 playback. Language overrides and word timestamps are not exposed.

Preview models require an explicit choice and are unsuitable as production
defaults. This example offers `microsoft/mai-voice-2.1` and
`microsoft/mai-voice-2.1-flash` through the dedicated `openRouter` engine.
Microsoft describes both as public preview, without a service-level agreement
(SLA), and not recommended for production workloads. OpenAI remains the
example's default engine; switching to OpenRouter leaves the model unselected.

1. Choose **OpenRouter**.
2. Select a model explicitly and enter your OpenRouter API key.
3. Click **Fetch model voices** and select a voice from that model's catalog.
4. Enter text matching the selected voice's locale, then click **Speak**.
   The built-in demo switches to English; custom text is preserved. Japanese
   is not currently listed in the MAI voice catalog.

The voice selector uses `supported_voices` for the exact selected model from
`GET https://openrouter.ai/api/v1/models?output_modalities=speech`. MAI voice IDs
include their model suffix, such as `en-US-Harper:MAI-Voice-2.1` or
`en-US-Harper:MAI-Voice-2.1-Flash`. Changing models clears the old voice and
requires a new catalog lookup. Changing the key or models endpoint also clears
the catalog, and late replies cannot overwrite the new settings.
Fresh catalogs leave the voice unselected until you choose one explicitly;
refreshing preserves an existing selection only if that voice is still listed.

For MAI models, speech uses `POST https://openrouter.ai/api/v1/audio/speech` with the selected
`model`, plain-text `input`, `voice`, and `response_format: 'pcm'`. The provider
returns raw 16-bit little-endian PCM at 24 kHz mono (`audio/pcm`). The engine
wraps those unchanged PCM bytes in a WAV header for the existing playback path.
This integration does not expose speed, style, emotion, SSML,
or voice-cloning controls. Changes to model, voice, key, and speech URL apply
to the next Speak request.

**Speech API URL** and **Models API URL** are independently customizable for
trusted backend relays; the catalog URL is never inferred from the speech URL.
Both requests send the key to the configured destination. Keep production
credentials on your backend, not in browser-delivered code. If your browser or
deployment blocks direct cross-origin requests, supply equivalent backend
routes and configure both URLs. Offline tests do not establish authenticated
provider access, synthesis quality, latency, or real audio playback.

Official references: [OpenRouter TTS guide](https://openrouter.ai/docs/guides/overview/multimodal/tts),
[speech API](https://openrouter.ai/docs/api/api-reference/tts/create-speech),
and [Microsoft's preview and language documentation](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/mai-voices).

#### OpenAI-Compatible TTS

For local or self-hosted `/v1/audio/speech` servers, select **OpenAI-Compatible
TTS**. The **サーバーへの接続** section appears right away. Enter the server origin, `/v1`
base URL, or full speech URL in **Endpoint URL**; **Requests go to:** shows the
resolved URL used by both the preview and the main **Speak** button.

Use **Detect server** to load the available models and voices. If the server
does not provide a list, enter the model or voice manually. **Test speech**
generates and plays a short sample and displays the result or error. API keys
are optional. Empty Voice and Instructions fields are omitted from requests.
An empty Speed field leaves the server default for **Test speech** and the
Voice engine default of `1` for **Speak**. Set only the fields your server
accepts.

Engine-specific hints appear when the server reports its engine name. For
example, `aqtpserver` uses model `aquestalkplayer` and AquesTalkPlayer preset
names such as `れいむ` for Voice. Leave Instructions and Speed empty; the preset
controls speed and pitch. Irodori-TTS variants show their own voice and
instructions guidance. See the [local TTS setup guide](../../../../docs/local-tts.md)
for server setup and troubleshooting.

#### Inworld TTS
Select `inworld-tts-2` (default) for quality or `inworld-tts-2-flash` for lower
latency and cost. Delivery Mode is available only for TTS-2. Both models use
the same non-streaming REST endpoint and selectable voice list.

```bash
# Default endpoint: https://api.inworld.ai/tts/v1/voice
# Use the Basic Base64 authorization value from Inworld as the API key.
# Do not expose Basic credentials in production browser apps; use a backend proxy or JWT.
```

#### Gradium TTS
```bash
# Default endpoint: https://api.gradium.ai/api/post/speech/tts
# Enter a Gradium API key, then try fetching voices or select a built-in
# flagship voice preset.
# If the voice-list request fails CORS in the browser, use a backend proxy for
# dynamic voice selection in production.
```

Open **Gradium TTS パラメータ** to choose **Gradium Model**. Production
(`default`) remains selected initially. `gradium-tts-beta` currently aliases
the default model and will track future betas, as documented in the
[September 30 release notes](https://docs.gradium.ai/guides/release-notes).
Choose the beta alias explicitly only to follow future beta updates.
The selection is passed as `gradiumModel` on the next **Speak** request; select
`default` to return to production. Changing engines resets this choice to
production. Beta behavior may change.
See Gradium's [model selection guide](https://docs.gradium.ai/guides/text-to-speech#model-selection)
and [REST request documentation](https://docs.gradium.ai/guides/text-to-speech-rest).

#### Aniwaffle
```bash
# Default endpoint: https://aniwaffle.com/v1/tts
# Enter an Aniwaffle API key (awp_...), then pick a built-in voice or fetch
# the voice list, which also includes the workspace's cloned voices.
# Speech and voice-list requests go directly from the browser.
```

Open **Aniwaffle パラメータ** to choose **Aniwaffle Model**. Waffle Mono is
selected initially. Waffle Stereo returns two-channel audio; wrap text in a
position tag such as `<left:near>…</left:near>` to place the voice. If you
change the endpoint, the voice list is fetched from `voices` next to it.
See [models](https://aniwaffle.com/docs/models) and
[emotion and sound tags](https://aniwaffle.com/docs/emotion-tags).

#### Aivis Cloud
```bash
# Default endpoint: https://api.aivis-project.com/v1/tts/synthesize
# The synthesis endpoint can be used from the browser, but Aivis Cloud
# model/list APIs such as /v1/aivm-models/search may fail browser CORS checks.
# This example keeps fixed model UUID input. For dynamic model selection, call
# getVoiceEngineVoiceList('aivisCloud') from a Node.js backend or proxy in
# production.
```

#### Web Speech API
```bash
# No API key or server is required. The browser plays audio directly through
# window.speechSynthesis, so audio ArrayBuffer callbacks are not available.
# Use the "Browser voice list" button to select a local browser voice.
```

#### mame-tts, kome-tts, awa-tts and tsubu-tts

These engines run in the browser without an API key. Select a voice, enter text and click **Speak**.

- **kome-tts** needs WebAssembly SIMD. Clicking **Speak** runs third-party JavaScript from a pinned jsDelivr URL in the page. For production, [serve the standalone files yourself](../../README.md#kome-tts) and change the URL in `src/lib/komeTts.ts`.
- **mame-tts** loads the pinned package installed with this example. Try `yamato` or `mio` for Japanese and `heart` or `michael` for English. Expand the parameter card to adjust speed, pitch and intonation. Vite skips pre-bundling to preserve relative model URLs. Keep the upstream LICENSE, NOTICE and LICENSES directory when redistributing the files.
- **tsubu-tts** includes the `sasayaki` whisper voice and downloads the same kanji reader as awa-tts. Try short hiragana phrases. Expand the parameter card to adjust speed and pitch.
- **awa-tts** fetches WASM and model files from jsDelivr. Select `2kb`, `754b` or `500b`. It misreads many kanji. Hiragana helps, but pronunciation can still be unclear. There is no speed setting.

#### chibi-tts
```bash
# No API key, server, or asset setup is required. chibi-runtime is installed
# with this example, and the model files are fetched from Hugging Face on the
# first playback. Open the app over https or localhost.
```

`vite.config.ts` excludes `chibi-runtime` from dependency pre-bundling so that
the dev server can find its `.wasm` files.

## Piper Plus Setup

`piperPlus` is a browser-side WASM TTS engine using ONNX Runtime Web and OpenJTalk. Its runtime assets are **not bundled** with this example due to their size and third-party license requirements. You need to place them under `public/piper/` before use.

### Quick setup (recommended)

A setup script is provided that downloads all required assets from the [chrome-on-aituber](https://github.com/shinshin86/chrome-on-aituber) GitHub Release:

```bash
./scripts/setup-piper-assets.sh
```

This downloads and extracts the full asset set (~85 MB) into `public/piper/`. After running the script, start the dev server and select the "Piper Plus" engine.

### Manual setup

If you prefer to collect assets yourself, you need files from these 3 sources:

1. **[piper-plus](https://github.com/ayutaz/piper-plus)** (`dev` branch) — `piper-global-loader.js`, `src/` JS modules, OpenJTalk WASM/dictionary, and HTS voice files
2. **[onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web)** (npm) — `ort.min.js`, `ort-wasm-simd.wasm`, `ort-wasm.wasm`
3. **[piper-plus-tsukuyomi-chan](https://huggingface.co/ayousanz/piper-plus-tsukuyomi-chan)** (Hugging Face) — ONNX model and config JSON

Place them under `public/piper/` following this layout:

```text
public/piper/
├── piper-global-loader.js
├── dist/
│   ├── ort.min.js
│   ├── ort-wasm-simd.wasm
│   ├── openjtalk.js
│   └── openjtalk.wasm
├── src/          (piper-plus JS modules)
├── assets/
│   ├── dict/     (OpenJTalk dictionary files)
│   └── voice/    (HTS voice file, e.g. mei_normal.htsvoice)
└── models/
    ├── tsukuyomi-wavlm-300epoch.onnx
    └── tsukuyomi-config.json
```

For detailed step-by-step instructions, refer to the [chrome-on-aituber README](https://github.com/shinshin86/chrome-on-aituber).

### Third-party licenses

The Piper Plus engine uses the following third-party components. By downloading and using these assets you agree to their respective license terms.

| Component | License | Source |
|-----------|---------|--------|
| piper-plus | MIT License (c) 2022 Michael Hansen, (c) 2025 ayutaz | [GitHub](https://github.com/ayutaz/piper-plus) |
| Piper TTS | MIT License (c) 2022 Michael Hansen | [GitHub](https://github.com/rhasspy/piper) |
| ONNX Runtime Web | MIT License (c) Microsoft Corporation | [npm](https://www.npmjs.com/package/onnxruntime-web) |
| Open JTalk | BSD 3-Clause License | [SourceForge](https://open-jtalk.sourceforge.net/) |
| Tsukuyomi-chan Corpus | Tsukuyomi-chan Corpus terms (c) Rei Yumesaki | [Official site](https://tyc.rei-yumesaki.net/) |
| piper-plus-tsukuyomi-chan model | Compliant with Tsukuyomi-chan Corpus | [Hugging Face](https://huggingface.co/ayousanz/piper-plus-tsukuyomi-chan) |

**Important:** The Tsukuyomi-chan voice model is not governed solely by common OSS licenses. If you redistribute or create derivative works, review the [terms of use](https://tyc.rei-yumesaki.net/about/terms/) and [credit guide](https://tyc.rei-yumesaki.net/about/terms/credit/) on the official Tsukuyomi-chan website.

## 🚨 Troubleshooting

### Offline integration checks

After installing the repository and this example's dependencies, run these
command from `packages/voice/examples/react-basic` (Node.js 20 or later):

```bash
npm test

# Or run each suite separately:
npm run test:dom
npm run test:proxy
```

The DOM suite mounts the actual React app and exercises Eleven v4, Cartesia
3.6, Deepgram, and both OpenRouter MAI preview models through the real option wiring and engines, with fake network
responses and an audio callback. It covers model/provider changes, retained
custom text, voice-list fallback, stale catalog replies, errors, retries, and
repeated clicks. The proxy suite loads the actual Vite configuration and tests
both dev and preview routes against loopback-only mock upstreams, including
headers, query strings, JSON bodies, binary audio, and error forwarding.

OpenRouter coverage also checks explicit model selection, independent custom
speech/catalog URLs, model-scoped voices, clearing invalid selections, runtime
model/voice changes, and stale catalog successes/failures after rapid model,
key, endpoint, and provider changes. The tests verify the WAV header fields and
unchanged PCM payload passed to the mocked audio player. To run just those
offline DOM checks:

```bash
npm run test:dom -- -t 'OpenRouter public-preview'
```

These checks need no API keys and make no provider requests. They do not verify
live provider access, browser CORS, decoded audio playback, or static-hosting
backend routes. A production static build still needs its own backend proxy.

### Common Issues

1. **Import errors** - `npm run dev` and `npm run build` rebuild `@aituber-onair/voice` automatically. If you still see stale behavior, restart the dev server once.
2. **API errors** - Check your API keys and ensure services are running
3. **CORS errors** - For browser use, the target server or provider API must return proper CORS headers. If it does not, use your own backend relay/proxy in production. This can affect supported cloud voice-list endpoints even when synthesis itself works.

### Audio Playback

The example handles audio playback automatically using the browser's built-in audio capabilities. No additional setup required.

## 🎮 Extending the Example

Want to add more features? Consider:

- **Emotion selection UI** - Add buttons for different emotions
- **Voice preset management** - Save/load favorite configurations  
- **Batch processing** - Process multiple texts at once
- **Audio export** - Download generated audio files
- **Real-time streaming** - Stream audio as it's generated

## 📝 Notes

This example demonstrates the **recommended way** to use the `@aituber-onair/voice` package in web applications. The bundler approach eliminates the ES module complexity that occurs with direct HTML imports.

For production applications, consider:
- Environment variable management for API keys
- Error boundaries for robust error handling
- Loading states and user feedback
- Audio caching and optimization

### Provider lifecycle and defaults

- Gemini TTS defaults to `gemini-3.8-flash-tts` through the Interactions API.
  Language Code is disabled for 3.8 because language is detected automatically;
  Style Prompt is sent as speech metadata. The three legacy 3.1/2.5 preview
  models remain selectable for compatibility. Their earliest possible shutdown
  date is 2026-12-18. Google recommends `gemini-3.8-flash-tts` or
  `gemini-3.8-flash-lite-tts`. [Gemini deprecations](https://aistudio.google.com/docs/deprecations).
- OpenAI's `tts-1`, `tts-1-hd`, and `gpt-4o-mini-tts` Speech API models shut
  down on 2027-01-06. The Realtime-only successor is outside this example.
  Select an OpenAI model before its voice; only compatible voices appear and
  invalid selections reset to alloy when changing models.
- Cartesia defaults to stable `sonic-3.6`; `sonic-3.5` remains selectable.
- Fish Audio retires `s1` on 2026-12-31 and then serves `s1` requests with
  `s3-pro`. See the [migration guide](https://docs.fish.audio/developer-guide/models-pricing/migrate-from-s1).
  Convert parenthesis emotion tags to bracket tags when migrating; the engine
  does not do this automatically. `s2.1-pro-free` is free through 2026-11-30.
