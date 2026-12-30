# Media Avatar Chat

### Voice 0.37.0

The voice settings now offer mame-tts, kome-tts, awa-tts and tsubu-tts alongside
chibi-tts. All five synthesize speech in the browser without a speech API key.

The four new engines load third-party code from jsDelivr, pinned to a commit,
when you first speak with them. mame-tts and kome-tts load JavaScript, and
awa-tts and tsubu-tts load WebAssembly. For production, review and serve the
files yourself. See the
[Voice engine comparison and setup instructions](https://github.com/shinshin86/aituber-onair/blob/main/packages/voice/README.md#choosing-an-in-browser-speech-engine).

### Chat 0.83.0 and Voice 0.36.0

Core 0.26.46 uses Chat 0.83.0 and Voice 0.36.0.

OpenRouter chat adds the paid `tencent/hy4.1-flash`, with text and image
input, streaming, and tool calls. Reasoning is `none` by default; `high` is also
available.

The OpenRouter speech settings add five models. All return MP3 and use your
OpenRouter API key:

| Model | Model ID | Voices |
| --- | --- | --- |
| Voxtral Mini TTS 3.1 (public preview) | `mistralai/voxtral-mini-tts-3-1` | Catalog voices, including Haruto (`voice_3133`) for Japanese |
| Inworld TTS-2 | `inworld/inworld-tts-2` | Catalog voices |
| Inworld TTS-2 Flash | `inworld/inworld-tts-2-flash` | Catalog voices |
| Chatterbox Turbo (English only) | `resembleai/chatterbox-turbo` | `default` |
| Chatterbox Multilingual | `resembleai/chatterbox-multilingual` | `default` |

OpenRouter lists 23 languages, including Japanese, for Chatterbox Multilingual.
Its Japanese speech quality has not been tested here.

### Voice 0.35.0 and chibi-tts

Core 0.26.43 uses Chat 0.80.0 and Voice 0.35.0. Select
**chibi-tts (Browser WASM)** in the speech settings to generate Japanese speech
inside the browser, with no API key or speech server. Choose `yamato` or `mio`
and, if needed, a speed from 0.5 to 2.0. The first speech downloads about 10 MB
of model files from Hugging Face, and the browser keeps them for later visits.

chibi-tts reads Japanese only and has no emotional expression. Serve the page
over https or from localhost. `chibi-runtime` is installed with this example and
loaded only when the engine is used. `vite.config.ts` excludes it from
pre-bundling so that the dev server can find its `.wasm` files. See the
[chibi-tts setup guide](https://github.com/shinshin86/aituber-onair/blob/main/packages/voice/README.md#chibi-tts).

### Chat 0.78.0

Core 0.26.40 uses Chat 0.78.0 and Voice 0.34.0. OpenRouter chat supports
`deepseek/deepseek-v4.1-flash-1214` and the paid `inclusionai/ling-3.2-flash`,
both with text and image input, streaming, and tool calls. Flash 1214 reasoning
defaults to `none`; Ling has no effort setting. The direct `deepseek-flash` ID
now serves DeepSeek V4.1 Flash 1214.

Direct `gemini-4-argon` and OpenRouter `inclusionai/ling-3.0-flash-vl` are no
longer offered for new selection. From December 15, 2026,
[Google routes direct Argon requests to Carbon at Carbon rates](https://aistudio.google.com/docs/deprecations).
OpenRouter `google/gemini-4-argon` remains available.

### Chat 0.77.0 and Voice 0.34.0

Core 0.26.39 uses Chat 0.77.0 and Voice 0.34.0. OpenAI chat supports
`gpt-6.3-astra` with text and image input, streaming, and tool calls; it uses
the Responses API and `low` reasoning by default. OpenRouter chat supports
`meta/muse-ember-1.1:free`, a rate-limited free model with image input.

For OpenRouter speech, select AssemblyAI TTS 1.1
(`assemblyai/assemblyai-tts-1-1`) and choose a voice from its catalog. Any
voice can speak the model's 25 supported languages; audio is MP3. Fish Audio's
Model selector adds S3 Pro (`s3-pro`); `s2-pro` remains the default.

### Chat 0.74.0 and Voice 0.32.0

Core 0.26.35 uses Chat 0.74.0 and Voice 0.32.0. OpenRouter chat supports three
more models with streaming and tools. Solar Mini 4.5 (`upstage/solar-mini-4-5`)
accepts text. Step 5 (`stepfun/step-5`) and MiMo V2.6 Flash MOPD
(`xiaomi/mimo-v2.6-flash-mopd`) also accept images. PLaMo defaults to
`plamo-3.1-prime`. For saved OpenRouter IDs, see the [migration table](https://github.com/shinshin86/aituber-onair/blob/main/packages/chat/README.md#retired-openrouter-models).

For OpenRouter speech, select Voxtral TTS 3 (`mistralai/voxtral-mini-tts-3-0`)
and choose Haruto (`voice_3133`) from its voice catalog for Japanese MP3 audio.

The earliest shutdown for the Gemini 3.1 and 2.5 TTS previews is December 18, 2026. [Gemini deprecations](https://aistudio.google.com/docs/deprecations).

#### Aniwaffle TTS

For Aniwaffle, select **Aniwaffle**, enter your workspace API key, and choose
a built-in voice (Maki by default). Use **話者一覧を取得** to load the
voices available to your workspace. Waffle Mono 0.1 Preview is the default
model. Mono Flash and Stereo previews are also selectable. See the
[Aniwaffle model guide](https://aniwaffle.com/docs/models).

## Gemini 4 Neon and earlier model updates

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
OpenRouter TTS adds Qwen3 TTS 1.7B (`qwen/qwen3-tts-1.7b`) as an explicit
model: one-shot MP3 with its published preset voices only, such as `ono_anna`
for Japanese. Speed, instructions, and reference audio are not exposed. It is
listed in the OpenRouter TTS model selector; when no saved voice is in the
loaded list, `ono_anna` is preselected.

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

Claude Fable 5.2
(`claude-fable-5-2`, OpenRouter `anthropic/claude-fable-5.2`), Gemini 4 Argon
(OpenRouter `google/gemini-4-argon`), and Mistral-hosted
GLM-5.3 Flash (`zai-glm-5-3-flash`) are explicit image-capable options.
Fable and Argon support low/medium/high effort; Fable also supports xhigh/max.
Mistral GLM Flash supports low/high/max. All three start at low for responsive
chat. Fable keeps automatic tool selection and requires preserving signed
thinking with its preceding history unchanged. Gemini 4 output budgets follow the per-model limits above.

OpenRouter also adds the paid image-capable options `~openai/gpt-luna-latest`,
`~openai/gpt-terra-latest`, `~deepseek/deepseek-flash-latest`,
`~z-ai/glm-flash-latest`, `xiaomi/mimo-v2.6-pro`, `tencent/hy4`,
`cohere/command-a-plus`, `bytedance-seed/seed-2-1-turbo`,
`nvidia/nemotron-3.5-super-vl`, and `sakana/sakana-namazu`. The Nemotron free
route remains separate. Namazu omits output-token limits; responseLength is
not a hard cap for that route. Unsupported reasoning levels are not exposed.

New configurations use the current supported lists; DeepSeek now starts at
`deepseek-flash` for text and vision. Newly retired OpenAI GPT-4o/GPT-4.1,
Gemini 2.5 Pro/Flash, DeepSeek V4 Flash/Vision Exp, Mistral Medium 3.5, and
OpenRouter Mercury 2.5/3, Kimi K2.5, and GPT Latest are excluded from new
selection. Their exported constants and saved IDs remain compatible. The
OpenRouter picker hides deprecated catalog rows while retaining a saved
selection. Other provider defaults are unchanged.


![Media Avatar Chat](./images/react-media-avatar-app.png)

Providers whose APIs must not be called directly from this browser example are
shown disabled: currently Sakana AI and Sarashina. Sarashina API keys must stay
on a protected backend; use a Node/backend integration.

Core 0.26.35 uses Chat 0.74.0 and Voice 0.32.0.

A React chat example built with `@aituber-onair/core`. Display an image,
animated GIF, or looping muted video for each response emotion.

## Features

- PNG, JPG, JPEG, WebP, GIF, MP4 and WebM files, up to 100 MB each
- One file for each of neutral, happy, angry, sad, relaxed and surprised
- Bundled neutral, happy, angry and sad GIFs; relaxed and surprised use neutral
- GIFs and muted videos loop in place
- Uploaded files saved in IndexedDB and restored after reload
- The same LLM, TTS, streaming, voice-input, Kizuna and emotion-effect controls
  as the Single Image Avatar example

## Voice input

Press the microphone button on the left of the chat form to start voice input,
and press it again to stop. The `⌃` button next to it opens the listening mode
and service options. The choices are saved in the browser.

- Listening mode: **一回だけ** (once) sends one utterance and stops.
  **継続して会話** (continuous) listens again after the reply has been generated
  and spoken
- Service: **ブラウザ** (Web Speech API), **Haas**, **chibi-asr**, **Local Whisper**, **OpenAI**, **Gemini**, or
  **ローカルサーバー（OpenAI 互換）** (local server). The example
  uses `@aituber-onair/transcription` and sends each confirmed utterance as a
  chat message
- OpenAI and Gemini use the same API keys as the LLM settings, and the keys can
  also be entered from the menu. Keys are sent from the browser directly to each
  service, so avoid shared devices. Listening is billed by each service
- OpenAI and Gemini do not accept audio until the connection is ready. Right
  after pressing the microphone the form shows a connecting status, and the
  button changes once you can speak

### Transcribe in the browser

Open the `⌃` menu next to the microphone. All three options process audio on the
device without a transcription API key or server. The app sends the final
text to the configured chat provider. Chat and speech synthesis still use
their own settings.

- **Haas** recognizes Japanese using Haas-ja v1.5 Ternary. Choose
  **逐語（verbatim）** (default) to keep fillers or **整文（intended）** to
  reduce fillers and false starts. Auto prefers WebGPU and falls back to WASM;
  choose **CPU（WASM）** to reserve the GPU for the avatar. The first run
  downloads about 168 MiB of model data and 23 MiB of WASM.
- **chibi-asr** recognizes Japanese in the browser without WebGPU. The first
  run downloads the selected model, int8 (default, about 30 MB) or int4
  (about 18 MB).
- **Local Whisper** requires WebGPU. It defaults to Japanese. For other
  languages, select **自動判定（多言語）** to detect the language automatically.
  Choose Tiny (default, about 122 MB), Base (209 MB), or Small (589 MB).

Use HTTPS or localhost and grant microphone permission. On first use, wait for
the download and initialization to finish before speaking (「聞き取り中」).
Deploy the entire `dist/transcription/` directory with the app to include
the workers, WASM and license notices.

### Use a local server

For a server that accepts multipart `POST /v1/audio/transcriptions` and returns
JSON with a `text` string, select **ローカルサーバー（OpenAI 互換）** in the mic
menu. Enter **サーバー URL** as an origin, a `/v1` base, or a full endpoint, and
check the displayed request URL. The URL starts empty. **モデル（任意）** and
**API キー（任意）** can stay blank unless the server requires them. These
settings, including the local key, are saved separately from the LLM keys in
this browser. Audio and any key go to that URL; use a server you trust.

Presets list only verified servers; pull requests for additional presets are
welcome. The **speech.cpp** preset sets `http://127.0.0.1:8080`. For example, run
`speech serve reazonspeech-v2 --cors-origin <page-origin>`, replacing
`<page-origin>` with the Origin shown in the mic menu. Speak after the listening
indicator appears, then pause to send the final transcript as a chat message.
Local input sends final results only, with a `ja-JP` language hint. Both once
and continuous modes are supported. See the [local STT guide](../../../../docs/local-stt.md)
for server setup, CORS, HTTPS, and troubleshooting.

## Setup

For `openai-compatible`, choose a local-server preset or enter an origin, a
`/v1` base URL, or a full `/chat/completions` URL. Fetch the model list, select
a model, and run **Test connection** before chatting. See the
[Local LLM setup guide](https://github.com/shinshin86/aituber-onair/blob/main/docs/local-llm.md).

Use **Reasoning effort** if your server supports it. **Not set** omits
`reasoning_effort` from chat requests. Muse Inference selects `low`.
Editing the URL keeps your choice. Selecting another preset or **Custom**
resets it to **Not set**.

For `OpenAI-Compatible TTS`, enter an origin, a `/v1` base URL, or a full
`/audio/speech` URL. **Detect server** fills in the model and voice lists when
the server provides them, and **Test speech** plays a short sample. See the
[Local TTS setup guide](https://github.com/shinshin86/aituber-onair/blob/main/docs/local-tts.md).


```bash
cd packages/core/examples/react-media-avatar-app
npm install
npm run dev
```

Open **Settings → アバター** to choose a file for each emotion.
Videos autoplay, loop and stay muted; codec support depends on your browser.
Each row previews the resolved media and shows whether it is bundled or uploaded.
**クリア** removes that emotion's upload. **すべてデフォルトに戻す** removes all uploads.

Resolution order: the emotion's upload → uploaded neutral → bundled emotion →
bundled neutral. Without uploads, the bundled set is used as-is. Unknown emotions
use neutral, and the avatar returns to neutral when speech ends.
The display keeps the previous media while the next file loads; a decoding failure
shows an error and falls back to the bundled neutral GIF.

Uploads persist in this browser's IndexedDB (`react-media-avatar-app-media`).
Other settings use `localStorage` (`react-media-avatar-app-settings`). Clearing
browser site data removes both. Storage errors appear in the Avatar tab and retain
the previous selection. Files are not uploaded to a server by the avatar controls.

LLM, TTS and streaming settings are under **AI・音声・配信**.
Set emotion effects to manual to preview emotions with
the on-screen buttons; each preview returns to neutral after 2.6 seconds.
The effect overlay remains independently configurable.
Use the anchor editor to align face/eye effects with your media composition.

## Mouse controls

Over the avatar area, use the mouse wheel to zoom around the cursor (40–300%),
drag to move, and double-click to reset the size and position. Images, GIFs and
videos move together with their emotion effects. Size and position are saved in
`localStorage` (`react-media-avatar-app-view`) and restored after reload.
Chat controls and settings do not start gestures. Close the anchor editor before
zooming or moving the avatar.

## Speech playback

TTS uses the standard Core playback path. Speech events select the emotion media
and restore neutral when playback ends. Images stay in place, while GIFs and
muted videos play their own animation in a loop.

## Bundled media

The four GIFs in `public/avatar/media/` were generated with AI image generation
(ChatGPT) and are provided for use with this example.

## Provider configuration

Select **Deepgram Flux** for English/Japanese one-shot MP3 speech. Enter a
Deepgram API key and select a named voice from the public v2 catalog.
Refreshes preserve the selected voice and keep the previous list on empty or
failed responses. Optional Speed is 0.5–1.5 in 0.05 steps. Vite development and
preview proxy `/api/deepgram/v2/speak` and `/api/deepgram/v2/models` to Deepgram.
Production needs equivalent authenticated backend routes with API keys kept
server-side.

For **OpenRouter TTS**, choose a model, then select one of its catalog voices.
A voice from the previous model is never reused. The TTS API key field shares
the OpenRouter key from the LLM settings. Browser calls expose the key to the
page; deploy shared apps behind your own backend.

## OpenRouter model catalog

The sample reads `GET https://openrouter.ai/api/v1/models` without an API key or
generation probes. Search covers model IDs and names; filters distinguish zero
published price, paid, and unknown pricing. These labels do not guarantee
availability, account access, quotas, routing, or actual charges.

A fresh catalog replaces curated choices. Failed refreshes retain last-good
metadata with a warning; without metadata, curated and legacy IDs are clearly
unverified fallback choices. Refresh never changes the selected model or API
keys. Saved legacy probe results are treated only as IDs. Removed selections
block new generation invocations, and changed pricing requires explicit
acknowledgement. An invocation already inside an SDK retry or rate-limit wait
cannot be cancelled by a later catalog refresh.
Vision and advanced options require both catalog metadata and SDK support.
Unknown dynamic models keep advanced features off. SDK request defaults,
including the 5000-token limit and `reasoning.exclude=true`, still apply and can
exceed a model's limits; this sample does not modify the public SDK registry.
