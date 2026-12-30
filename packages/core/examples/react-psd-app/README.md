# PSD Tachie Chat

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


Providers whose APIs must not be called directly from this browser example are
shown disabled: currently Sakana AI and Sarashina. Sarashina API keys must stay
on a protected backend; use a Node/backend integration.

Core 0.26.40 uses published Chat 0.78.0 and Voice 0.34.0. Select
`deepseek-flash` for DeepSeek-V4.1-Flash-1214; this rolling API ID follows
provider updates. Fish Audio's Model selector includes `drama-3` and
`drama-3-preview` for one-shot, single-speaker speech. The preview may change;
`s2-pro` remains the default. Voice 0.27.0's empty-audio and Piper Plus model
input fixes are included; Piper Plus language selection is not exposed here.

Web Speech API TTS is available with browser voice selection and rate, pitch,
volume, and language controls. Because the browser plays it directly without
exposing audio bytes, lip sync is not supported when this engine is selected.

Fish Audio and Cartesia are available with API-key-backed voice selectors.
Fish Audio uses the Vite development/preview proxy because its official API
does not support direct browser CORS; production apps should keep the API key
server-side and route requests through their own backend.

![react-psd-app image](./images/react-psd-app.webp)

A PSD-based tachie chat app built with `@aituber-onair/core`.
It keeps the same LLM, TTS, stream-comment, screen-vision, lip-sync, blink,
green-screen, and broadcast UI flow as `react-pngtuber-app`, but renders the
avatar from one runtime-loaded PSD file on a canvas.

The bundled `public/avatar/miko-anime25drig-cheer.psd` features Miko, the
official AITuber OnAir character, so the app animates with zero setup. The Miko
asset is governed by [separate usage terms](./MIKO_ASSET_TERMS.md).

## Chat and Voice model updates

This example uses Chat 0.65.0 and Voice 0.28.0 through Core. Select a
supported model such as `gpt-6-sol`, `gpt-6-luna`, `claude-opus-5-5`,
`claude-sonnet-5-5`,
`grok-4.7`, or `deepseek-flash` in
the model selector; the new OpenRouter models are also listed. OpenAI reasoning
models use the Casual preset, with Astra routed through Responses and its
reasoning effort normalized to `low`.

Gemini 3.8 Flash TTS and Flash-Lite TTS are selectable; the preview TTS
model remains the default. Gemini 3.8 uses the style prompt and ignores
language code.

The Inworld model selector includes `inworld-tts-2-flash`. Models that do not
support Delivery Mode, currently Flash, disable that control and omit it from
speech options, including when a previous value is stored. The default remains
`inworld-tts-2`, and voice-list selection is unchanged. Native DeepSeek tool
calling requires non-thinking mode.

## What this app can do

- Chat with the LLM providers exposed by `@aituber-onair/core`
- Use the same TTS engines and audio-driven lip-sync as the PNGTuber example
- Load a PSD avatar at runtime with `@webtoon/psd`
- Composite visible PSD pixel layers to a canvas only when avatar state changes
- Auto-load `public/avatar/miko-anime25drig-cheer.psd` on first run
- Toggle PSD layers in Settings with PSDTool-style forced/radio behavior
- Bind PSD layers to `mouthOpen`, `mouthClosed`, `eyesOpen`, and `eyesClosed`
- Auto-detect mouth and eye role bindings from Japanese/English layer names
- Auto-detect Anime2.5DRig-compatible PSD layer names for motion mode
- Animate supported PSDs with idle motion, blink fallback, hair physics, and
  audio-driven mouth movement
- Tune motion-mode pose, eyes, brows, mouth, hair, and physics in real time
- Auto-save motion profiles by PSD SHA-256 and transfer them as JSON sidecars
- Overlay model-independent emotion effects in both static and motion modes
- Drag, wheel-zoom, and reset the avatar view from the canvas / Settings
- Persist visibility overrides and role bindings in `localStorage`, keyed by
  `${fileName}:${fileSize}`
- Keep uploaded PSD pixel data in memory only; re-select the same file after
  reload to restore the saved setup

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
cd packages/core/examples/react-psd-app
npm install
npm run dev
```

After launch, open **Settings** and set API keys / provider options there.
General app settings are saved in `localStorage` under
`react-psd-app-settings`.
The LLM section also lets you edit the system prompt. It is applied when the
field loses focus and is saved with the other settings.

## PSD avatar

Open **Settings → Visual** and use **PSD avatar** to select a local `.psd`
file. The file itself is not stored. Visibility and role settings are stored
only as layer IDs for that exact file name and size.

For supported PSD formats, motion/static mode selection, Anime2.5DRig layer
names, PSDTool notation, limitations, and troubleshooting, see
**[PSD-FORMATS.md](./PSD-FORMATS.md)**.

An additional procedural motion fixture can be generated locally with:

```bash
uv run --with pillow python scripts/draw_doodle_parts.py local-assets/doodle-parts
npm run build:doodle-sample
```

The Python script draws 10 transparent part PNGs with supersampled
antialiasing. `build:doodle-sample` assembles those parts into the untracked
`local-assets/sample.psd` with `ag-psd`. It does not replace the bundled Miko
avatar.

## PSD modes

The app first tries motion auto-rig detection with the vendored
Anime2.5DRig-compatible rigger. A flat PSD with a detected `face` part uses
motion mode. Missing optional eye, mouth, or hair parts remain diagnostic
warnings and only disable the corresponding motion capability. PSDs without a
`face` motion part fall back to static PSDTool mode.

Static mode supports PSDTool-style `!` forced visibility, `*` radio items, and
role auto-detection for mouth and eye layers. Runtime static PSD parsing uses
`@webtoon/psd`.

Motion settings are in **Settings -> Visual**:

| Control | Behavior |
|---|---|
| `PSD motion` | Enables or disables idle motion, blink, and physics for motion-mode PSDs. |
| `Motion intensity` | Scales idle sway, breathing, and hair motion from `0.0` to `2.0`; the default is `0.6`. |
| `Avatar view reset` | Restores avatar position and scale to `{ x: 0, y: 0, scale: 1 }`. |

Wheel zoom scales around the avatar's own center. Dragging is the only operation
that changes avatar position, and offsets are clamped so the avatar cannot be
lost completely off-screen.

### PSD motion tuning and transfer

When a motion-mode PSD is loaded, expand **PSD motion tuning** under
**Settings -> Visual**. The sliders update the existing renderer in real time;
they do not rebuild the rig or WebGL textures. The `PSD motion` control remains
the master switch, and `Motion intensity` remains an additional multiplier for
automatic motion and physics. The mouth baseline is combined with audio lip
sync by using whichever value is larger.

Changes are saved automatically for the PSD content SHA-256 in
`react-psd-app-psd-motion-profiles-v1`. Selecting identical PSD content under a
different file name restores the same profile. **Reset to defaults** removes
that PSD's saved entry and restores the original motion-mode behavior.

Use **Export motion settings** to download a formatted
`<PSD-name>.motion.json` sidecar, then use **Import motion settings** in another
browser or on another PC. The sidecar contains only the versioned motion
profile and PSD identity; it does not contain PSD pixels, API keys, paths,
chat/voice settings, camera/microphone state, or XMP metadata, and it is never
embedded into the PSD itself.

Imports with the same SHA-256 apply immediately. A different SHA-256 with the
same canvas and layer signature requires explicit confirmation. A mismatched
layer signature is rejected. Motion profile controls are not available in
static PSDTool mode. See [PSD-FORMATS.md](./PSD-FORMATS.md) for the parameter,
identity, and sidecar details.

## Emotion expression effects

Open **Settings -> Emotion expression effects** and choose one of these modes:

| Mode | Behavior |
|---|---|
| `None` | Preserves the original display: no controls and no effects. |
| `Manual buttons + anchor settings` | Shows preview buttons and an anchor editor over the avatar. |
| `Link to speech emotions only` | Maps screenplay emotion tags such as `happy` and `sad` to effects during speech. |

The effects are procedural canvas overlays rather than PSD layers, so the same
sparkles, surprise lines, tears, anger mark, bubbles, and thinking mark work for
both static PSDTool avatars and Anime2.5DRig motion avatars. The mapping from
emotion tags to effects can be changed in Settings.

In manual mode, use **Anchor settings** to place the face center and both eyes,
and to adjust effect size. Anchor values are saved per PSD profile
(`${fileName}:${fileSize}`) in `react-psd-app-settings`. The PSD pixels and PSD
file itself are never copied into this setting.

## Credits

- Anime2.5DRig-compatible auto-rigging is based on
  [Anime2.5DRig](https://github.com/852wa/Anime2.5DRig) by 852wa (hakoniwa),
  MIT License. The vendored files live in `src/vendor/anime25drig/`.
- The bundled Miko PSD is © Yuki Shindo (AITuber OnAir) and is not covered by
  the repository's MIT License. See
  [Miko Asset Terms](./MIKO_ASSET_TERMS.md).

## Stream comments and Screen Vision

This app inherits the PNGTuber example's YouTube Live / Twitch comment intake
and OBS Virtual Camera screen-vision flow. Configure both from **Settings**.

## Lip-sync tuning

You can tune constants in `src/hooks/useAudioLipsync.ts`:

| Constant | Default | Description |
|---|---|---|
| `SMOOTH_FACTOR` | `0.5` | Smoothing factor (higher = smoother, 0.0-1.0) |
| `RMS_CEILING` | `0.12` | RMS normalization ceiling (lower = more sensitive mouth movement) |
| `MOUTH_LEVELS` | `5` | Number of mouth levels; this PSD example currently maps it to binary open/closed state |

## Notes for Web Speech API

- Works on **Chrome / Edge** (Chrome recommended)
- Firefox and Safari are not supported
- Mic button is disabled on unsupported browsers
- Requires HTTPS or localhost

## Updated Chat and Voice options

This example uses published Chat 0.65.0 and Voice 0.28.0 through Core.
New Chat models are available in the model selector, including GPT-6.1 Sol,
GLM-5.3 FlashX, Mistral GLM-5.3, and the new OpenRouter options. Models use
Chat's capability checks and model-specific reasoning defaults. The avatar
examples keep their existing reasoning UI; OpenAI's casual preset selects
`low` for GPT-6.1 Sol. Mistral GLM-5.3 and OpenRouter Nemotron are text-only;
the new OpenRouter Qwen models support images. Mistral GLM-5.3 requires an
eligible subscription tier, and native Z.ai browser calls may fail on CORS.

Select **Deepgram Flux** for English/Japanese one-shot MP3 speech. Enter a
Deepgram API key and select a named voice from the public v2 catalog.
Haley is always available; refreshes preserve the selected voice and keep
the previous list on empty or failed responses. Optional Speed is 0.5–1.5
in 0.05 steps. Vite development and preview proxy `/api/deepgram/v2/speak`
and `/api/deepgram/v2/models` to Deepgram. Production needs equivalent
authenticated backend routes with API keys kept server-side.

ElevenLabs `eleven_v4` retains Stability and Similarity but disables Style,
Speed, and Speaker Boost. Cartesia offers `sonic-3.6` and
`sonic-3.6-2026-08-27` with `sonic-3.6` as the default and `sonic-3.5` still selectable. Gradium's
model selector defaults to production; `gradium-tts-beta` currently aliases
production and tracks future betas. Switching back to Gradium resets the model
to production.
Chat 0.64.0 adds the OpenRouter public preview Mistral Large 4
(`mistralai/mistral-large-4-0`) after Pareto, with text and image input. Its
reasoning defaults to `none` for responsive chat. The model selected when
switching to OpenRouter is unchanged.

For Aniwaffle, select **Aniwaffle**, enter your workspace API key, and choose
a built-in voice (Maki by default). Use **話者一覧を取得** to load the
voices available to your workspace. Waffle Mono 0.1 Preview is the default
model. Mono Flash and Stereo previews are also selectable. See the
[Aniwaffle model guide](https://aniwaffle.com/docs/models).

Chat 0.63.0 adds Claude Haiku 5.5 at the end of the Claude model list; the
model selected when switching to Claude is unchanged. Claude requests now use
`low` effort for faster replies.

Chat 0.62.0 adds the OpenRouter options Ling 3.1 Flash, Solar Pro 4, Solar
Mini4, MiMo V2.6 Flash, Apodex 1.1 Mini Free, and Pareto 26.10 Preview. MiMo
and Pareto accept images; the others are text-only. Core now lists Ling 3.1
Flash first, so switching the provider to OpenRouter selects it.

Select **OpenRouter** as the TTS engine for the public-preview
`microsoft/mai-voice-2.1` and `microsoft/mai-voice-2.1-flash` models. No model
is preselected. After you choose one, its voices load and an English voice is
selected; you can pick another. A voice from the previous model is never reused.
The TTS API key field shares the OpenRouter key from the LLM settings, so a key
entered there appears here as well. Both models are previews without an SLA and are not recommended for
production; catalogs checked on October 1, 2026 had no Japanese voices. The
sample calls OpenRouter directly from the browser, so the API key is visible to
the page; deploy shared apps behind your own backend.

See the [Core model update notes](../../README.md#chat-and-voice-model-updates)
for endpoint details and limitations.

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

### Model and voice updates

New OpenAI chat settings use `gpt-5.6-luna`. New or blank Gemini TTS settings
use `gemini-3.8-flash-tts`; explicit saved legacy models still load. Legacy
3.1/2.5 TTS models have earliest shutdown on [2026-12-18](https://aistudio.google.com/docs/deprecations). Cartesia defaults to
`sonic-3.6`, with `sonic-3.5` still selectable.

OpenAI speech settings filter nine or thirteen voices by model and reset an
incompatible voice to alloy on model changes. The Speech API models shut down
on 2027-01-06; their Realtime-only successor is not supported here.
OpenRouter TTS offers ElevenLabs v4/v4 Turbo with model-scoped catalog voices
and MP3 playback, alongside MAI preview PCM wrapped as WAV. No static voice
allowlist is used for ElevenLabs. Fish Audio S1 retires on 2026-12-31;
S2.1 Pro Free is free through 2026-11-30. Gradium's beta alias currently
matches default and tracks future betas; Voice Similarity is deprecated and ignored.

### Chat and voice updates

Chat 0.67.0 adds PLaMo 3.1 Prime and Mistral Large 4 (public preview). New Kimi configurations use K3.1 Pro with low reasoning. Saved deprecated K2 and Mistral Large 3 selections remain unchanged and are marked as deprecated.

Deepgram offers Haley (English) and Ayumi, Hayato, Nozomi, and Sayaka (Japanese) as fixed presets, including before a catalog lookup. English and Japanese catalog voices are selectable without resetting the saved voice. Japanese MP3 output and speed are documented but have not been live-verified.

### Sarashina and reasoning defaults

This example uses Core 0.26.35 with Chat 0.74.0 and Voice 0.32.0. Sarashina is
shown but disabled for new browser selections, like Sakana AI. Saved provider,
model and key values remain intact. The backend provider offers text-only
`sarashina3-nano` (default), `sarashina3-mini`, and `sarashina3.2-mini-thinking`;
Guard is moderation-only and is not a chat choice. Sarashina is a free beta
subject to [eligibility and data-use terms](https://sarashina.ai/terms).

Claude Opus 5.5 now inherits `low` effort, and OpenRouter's 24 newly profiled
routes inherit their minimum supported effort from Chat. Explicit higher
settings remain available. The Basic example labels Opus 5.5/Haiku 5.5 API
defaults as `medium`; avatar examples leave Claude/OpenRouter effort unspecified
and inherit package defaults. Direct Gemini 2.5 behavior is unchanged because
the generateContent path uses thinking budgets rather than 2.5 thinking levels.
No live inference or browser-layout verification was performed.
