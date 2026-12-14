# Gemini Nano Character Support Bot Example

A browser-only character-support example built with React, Vite, TypeScript,
Chrome's built-in Prompt API, PiperPlus, the Web Speech API, a PuruPuru avatar,
and `@aituber-onair/core`.

The page runs chat, speech, avatar reactions, and lip sync in the browser. It
has no application server, API route, provider credential, admin dashboard, or
speech-recognition input.

For a server-backed alternative with cloud providers, private settings, and
speech recognition, see
[`../character-support-bot`](../character-support-bot/).

## Architecture

```text
Static React page
  ├─ EN / JA language selection
  ├─ Gemini Nano availability and download UI
  ├─ public Core knowledge bundled with the page
  └─ @aituber-onair/core
       ├─ gemini-nano chat provider
       │    └─ Chrome LanguageModel API
       ├─ JA: piperPlus voice engine
       │    ├─ Tsukuyomi-chan ONNX model + OpenJTalk
       │    └─ Web Audio playback + RMS lip sync
       ├─ EN: webSpeech voice engine
       │    └─ browser speechSynthesis + synthetic lip sync
       └─ Core events
            ├─ SPEECH_START / SPEECH_END → voice state
            └─ screenplay emotion → PuruPuru reaction
```

## Requirements

- Chrome 148 or later on a supported desktop device
- Windows 10/11, macOS 13+, Linux, or a supported Chromebook Plus
- Hardware and free-storage requirements described in the
  [Chrome Prompt API documentation](https://developer.chrome.com/docs/ai/prompt-api)
- Web Speech API support and an installed English system voice for English
  replies
- PiperPlus assets prepared with `npm run setup:piper` for Japanese replies

No Chrome flags are required for normal web pages. Chrome may need to download
the built-in model after the user presses the preparation button. Preparation
creates a temporary session with the complete support prompt, so a context-size
failure is reported before chat input is enabled.

## Run

Build the local packages from the repository root first:

```bash
npm ci
npm -w @aituber-onair/chat run build
npm -w @aituber-onair/voice run build
npm -w @aituber-onair/core run build
```

Then install the example and download the PiperPlus voice assets:

```bash
cd packages/core/examples/gemini-nano-character-support-bot
npm install
npm run setup:piper
npm run dev
```

`npm run setup:piper` downloads
[`piper-assets-v2`](https://github.com/shinshin86/chrome-on-aituber/releases/tag/piper-assets-v2)
from the `chrome-on-aituber` GitHub Release and extracts it as
`public/piper/`. The archive includes the PiperPlus browser runtime, OpenJTalk,
the Tsukuyomi-chan model, and license notices. These large assets are excluded
by the example-local `.gitignore` and are not stored in this repository.

The script skips an existing complete asset directory. Use
`npm run setup:piper -- --force` to replace it with a fresh download.

To verify the static production build and unit tests:

```bash
npm run build
npm run test
npm run preview
```

## Language selection

The EN / JA switch controls the visible copy, Prompt API input and output
languages, required answer language, and voice engine. Japanese uses PiperPlus
with the Japanese-only Tsukuyomi-chan model and OpenJTalk phonemization. English
continues to use Web Speech with `en-US`, because the bundled Tsukuyomi-chan
model is not intended for English phonemization. Changing the language resets
the current conversation and re-checks model availability.

## Character behavior

- Gemini Nano is asked to begin every one-sentence reply with an emotion tag.
- Core removes the tag from visible and spoken text and exposes the emotion in
  the screenplay passed to `SPEECH_START`.
- Missing or unsupported emotion tags fall back to `neutral`.
- Japanese PiperPlus returns a WAV `ArrayBuffer`. Web Audio plays it while an
  `AnalyserNode` drives the avatar mouth from the real RMS amplitude.
- English Web Speech plays audio directly and exposes no `ArrayBuffer`, so the
  avatar uses a bounded periodic mouth animation only while speech is active.
- The first Japanese reply initializes the PiperPlus runtime, OpenJTalk, and
  the ONNX model. The widget displays an initialization loader until audio is
  ready.
- If required assets are missing, the widget disables input and asks the user
  to run `npm run setup:piper`.
- Enter sends the message, Shift+Enter inserts a newline, and IME confirmation
  does not submit.

## Knowledge and privacy

`src/core-package-knowledge.md` is a compact summary of the public Core package
documentation. It is bundled with the frontend and becomes part of the Gemini
Nano system prompt.

Because this example is frontend-only, every knowledge entry and system
instruction is visible to the browser user. Use only public information.
Private support policies, account data, CRM operations, and secret-backed tools
require a server-side or hybrid architecture.

After the initial model and voice-asset downloads, inference and speech run on
the device. The current Gemini Nano provider returns one complete text response
and does not support image input.

## PiperPlus voice assets and credit

The downloaded `public/piper/licenses/` directory contains the license notices
for PiperPlus, ONNX Runtime Web, OpenJTalk, its dictionary, and the voice model
asset set. Keep those notices with any redistributed copy of the downloaded
assets.

This software uses voice data made freely available by the free material
character "Tsukuyomi-chan" (c) Rei Yumesaki for speech synthesis.

- [Tsukuyomi-chan Corpus (CV. Rei Yumesaki)](https://tyc.rei-yumesaki.net/material/corpus/)
- Download source:
  [`chrome-on-aituber` piper-assets-v2](https://github.com/shinshin86/chrome-on-aituber/releases/tag/piper-assets-v2)

## Avatar asset

The bundled Miko PuruPuru avatar is included under its own asset terms. Read
[`MIKO_ASSET_TERMS.md`](./MIKO_ASSET_TERMS.md) before redistributing or adapting
the example.

### Chat 0.73.0 and Voice 0.31.0

Core 0.26.34 uses published Chat 0.73.0 and Voice 0.31.0.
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
| `nex-agi/nex-n2.6` | high, medium (`medium`); thinking cannot be disabled |
| `inclusionai/ling-3.2-flash:free` | No effort selector; provider default |

These routes expose no reasoning token-budget control. Ling uses its exact
`:free` ID and retains `includeReasoning` display control. Audio, video, and
file inputs are not added. See the [Chat documentation](../../../chat/README.md).

This browser-only sample continues to use Gemini Nano; the cloud-model
exports above do not change its provider or credential-free setup.
