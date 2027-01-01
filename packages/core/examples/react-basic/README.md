# React Basic Example - AITuber OnAir Core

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

### Claude Opus 5.6 and Sonnet 5.6 in Chat 0.82.0

Core 0.26.45 exports these opt-in models. In React Basic, choose the provider
and select the corresponding model ID. Provider defaults are unchanged.

| Provider | Core constant | Model ID |
| --- | --- | --- |
| Claude | `MODEL_CLAUDE_5_6_OPUS` | `claude-opus-5-6` |
| Claude | `MODEL_CLAUDE_5_6_SONNET` | `claude-sonnet-5-6` |
| OpenRouter | `MODEL_ANTHROPIC_CLAUDE_OPUS_5_6` | `anthropic/claude-opus-5.6` |
| OpenRouter | `MODEL_ANTHROPIC_CLAUDE_SONNET_5_6` | `anthropic/claude-sonnet-5.6` |

Both models support image input, streaming, and tool calls. Reasoning effort
can be `low`, `medium`, `high`, `xhigh`, or `max`. Core sends `low` by default
for faster replies. The API default is `medium`. Opus 5.6 requires 30-day
data retention unless your organization qualifies for zero data retention.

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

### Chat 0.80.0

Core 0.26.42 uses Chat 0.80.0. Gemini Helium is available under Gemini
(`gemini-helium`) and OpenRouter (`google/gemini-helium`) with text and image
input, streaming, and tool calls. Under Gemini, reasoning starts at `minimal`;
`low`, `medium`, `high`, and `xhigh` are also available. Under OpenRouter, it
starts at `low`, with `medium` and `high`. OpenRouter also adds
`openai/gpt-6.3-astra` (image input, streaming, tool calls; reasoning starts at
`low`). Provider default models are unchanged.

### Chat 0.78.0

Core 0.26.40 uses Chat 0.78.0 and Voice 0.34.0. OpenRouter chat supports
`deepseek/deepseek-v4.1-flash-1214` with text and image input, streaming, and tool
calls. Flash 1214 reasoning defaults to `none`; the direct `deepseek-flash` ID
serves DeepSeek V4.1 Flash 1214.

OpenRouter [retires paid Ling 3.2 Flash on January 4, 2027](https://openrouter.ai/inclusionai/ling-3.2-flash).
Its ID (`inclusionai/ling-3.2-flash`) is hidden from new selection. If it is
already configured, select a different OpenRouter model before retirement.

Direct `gemini-4-argon` and OpenRouter `inclusionai/ling-3.0-flash-vl` are no
longer offered for new selection. From December 15, 2026,
[Google routes direct Argon requests to Carbon at Carbon rates](https://aistudio.google.com/docs/deprecations).
OpenRouter `google/gemini-4-argon` remains available.

### Chat 0.77.0 and Voice 0.34.0

In the chat settings, select `gpt-6.3-astra` under OpenAI. It accepts text and
images and supports streaming and tool calls. The endpoint starts on Responses
API and reasoning starts at `low`; `medium`, `high`, `xhigh`, and `max` are
also available. Under OpenRouter, `meta/muse-ember-1.1:free` is a rate-limited
free model with image input, streaming, and tool calls. Its reasoning starts at
`minimal`.

In the speech settings, select AssemblyAI TTS 1.1
(`assemblyai/assemblyai-tts-1-1`) under OpenRouter and choose a voice from its
catalog. Any voice can speak the model's 25 supported languages; audio is MP3.
Fish Audio's Model selector adds S3 Pro (`s3-pro`); `s2-pro` remains the
default.

### Qwen4 35B A3B and MiniMax M4 in Chat 0.76.0

In the chat settings, select `qwen/qwen4-35b-a3b` or `minimax/minimax-m4`
under OpenRouter. Both are paid routes that accept text and images and support
streaming and tool calls. Qwen4 35B A3B's reasoning selector starts at `none`;
MiniMax M4's starts at `low`. MiniMax M4 requires the OpenRouter account to
allow provisional providers.

### GLM-5.4 in Chat 0.75.0

In the chat settings, select `glm-5.4` under Z.ai or `z-ai/glm-5.4` under
OpenRouter. Use a Z.ai Model API key or an OpenRouter key for the paid route.
Both models accept text and images and support streaming and tool calls.
The reasoning selector starts at `low` and also offers `high` and `max`.

### Chat 0.74.0 and Voice 0.32.0

Core 0.26.35 uses Chat 0.74.0 and Voice 0.32.0. OpenRouter chat supports three
more models with streaming and tools. Solar Mini 4.5 (`upstage/solar-mini-4-5`)
accepts text. Step 5 (`stepfun/step-5`) and MiMo V2.6 Flash MOPD
(`xiaomi/mimo-v2.6-flash-mopd`) also accept images. PLaMo defaults to
`plamo-3.1-prime`. For saved OpenRouter IDs, see the [migration table](../../../chat/README.md#retired-openrouter-models).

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

![Demo](./images/demo.png)

A comprehensive React-based AI chat application demonstrating the full capabilities of [AITuber OnAir Core](https://www.npmjs.com/package/@aituber-onair/core). This example showcases multi-provider LLM integration, advanced voice synthesis, and real-time streaming features in a modern web interface.

## Chat and Voice model updates

Core exposes the models and capability helpers from Chat 0.65.0 and the
voice engines and option types from Voice 0.28.0. Existing provider defaults are unchanged.

- Native models: GPT-6 Astra, Sol, and Luna; Claude Fable 5.1/5.2, Opus 5.5, and
  Sonnet 5.5;
  DeepSeek V4.1 Flash; and Grok 4.7.
- OpenRouter: GPT-6 Astra / Astra Pro, Claude Fable 5.1/5.2, DeepSeek V4.1 Flash,
  Gemini 3.8 Flash, Ling 3.0 Flash VL (free), Nex N2.5 Mini / Pro
  (free), Qwen3.8 Max 0902, and Muse Spark 1.3.
- Models with required reasoning use their supported effort values. Native
  Astra uses the Responses API and starts at `low`; use
  `isOpenAIReasoningModel` and `getDefaultReasoningEffortForOpenAIModel`
  for the expanded OpenAI family. Existing GPT-5 helpers remain available.
- Native DeepSeek tool calling requires non-thinking mode
  (`reasoning_effort: 'none'`). OpenRouter reasoning and vision support follow
  the selected model's Chat capability metadata.
- Gemini TTS adds `gemini-3.8-flash-lite-tts` and
  `gemini-3.8-flash-tts` to every React example. Existing TTS defaults remain
  unchanged. On 3.8 models, the style prompt is sent as speech metadata and
  language code is unavailable.
- Inworld supports `inworld-tts-2-flash` in addition to the default
  `inworld-tts-2`. Models without delivery-mode support, currently Flash, omit
  that option and disable its control in all React examples. Voice-list
  selection, persisted settings, and other audio options remain available.

The React basic example lists the new models explicitly. Avatar examples
load the supported model list from Core and apply the Casual preset to
supported OpenAI reasoning models. Node examples pass the model and provider
options through to Core.

## 🎯 Overview

This example application serves as a practical implementation guide for integrating AITuber OnAir Core into React applications. It demonstrates how to build a fully-featured AI chat interface with support for multiple LLM providers, various TTS engines, and advanced configuration options including GPT-5 support.

### Key Features

- **🤖 Multi-Provider LLM Support**
  - OpenAI (GPT-4.1, GPT-4o, GPT-5 series including GPT-5.6 Sol/Terra/Luna, GPT-5.5, and GPT-5.4 variants)
  - Gemini Nano (Chrome Built-in AI, no API key)
  - OpenAI-Compatible (local/self-hosted Chat Completions endpoints)
  - Google Gemini (Gemini 3.8 Flash, Gemini 3.7 Flash, Gemini 3.6 Flash, Gemini 3.5 Flash / Flash-Lite, Gemini 3.1 Flash-Lite, Gemma 4, Pro, Flash, Thinking models)
  - Anthropic Claude (Fable 5, Opus 5, Sonnet 5, 4.8 Opus, 4.7 Opus, 4.6 Sonnet/Opus, and 4.5 Opus/Sonnet/Haiku)
  - DeepSeek, Mistral, Sakana AI and Sarashina (disabled in browser UI), and PLaMo first-class providers
  - Seamless provider switching

- **🎙️ Comprehensive Voice Synthesis**
  - 17 different TTS engines with unique capabilities
  - Real-time voice streaming
  - Speaker selection for each engine
  - Emotion-aware synthesis support

- **💬 Advanced Chat Features**
  - Text and image (vision) chat support
  - Real-time streaming responses
  - Adjustable response length (40-5000 tokens)
  - Chat history management

- **🎨 AI Avatar Generation**
  - Dynamic avatar generation using Gemini-2.5-Flash-Image API
  - Context-aware avatar updates based on conversation content
  - Base image modification to preserve character consistency
  - Automatic expression adjustment based on conversation mood

- **⚙️ GPT-5 Specific Features**
  - Quick presets (Casual, Balanced, Expert)
  - Custom configuration options
  - Verbosity and reasoning effort control
  - Endpoint preference selection

- **🔧 Developer Tools**
  - Tool integration framework
  - MCP (Model Context Protocol) support
  - DeepWiki integration example

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- API keys for your chosen LLM provider(s)
  (`openai-compatible` can work without an API key)
- (Optional) API keys for voice engines

### Installation

1. Clone the repository and navigate to the example:
```bash
git clone https://github.com/shinshin86/aituber-onair.git
cd aituber-onair/packages/core/examples/react-basic
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Available Scripts

```bash
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm run preview  # Preview production build locally
npm run lint     # Run ESLint
npm run fmt      # Format code with Biome
```

## 🛠️ Configuration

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


### LLM Provider Setup

Click the "設定" (Settings) button to configure your AI provider:

1. **Select Provider**: Choose from OpenAI, Gemini, Gemini Nano, Claude, Z.ai, Kimi, xAI, DeepSeek, Mistral, PLaMo, OpenRouter, or OpenAI-Compatible. Sakana AI and Sarashina are shown disabled for browser-only usage.
2. **Enter API Key**: Provide your provider's API key (`openai-compatible` and `gemini-nano` can work without one)
3. **Choose Model**: Select the specific model to use
4. **System Prompt**: Customize the AI's behavior and personality

#### Provider-Specific Models

**OpenAI:**
- GPT-6.2 Sol / Astra (low/medium reasoning, default low), GPT-6.1 Sol / Terra, GPT-6 Astra / Sol / Luna
- GPT-5.6 Luna (default), Sol, Terra, and GPT-5.4 / 5.5 / 5.6
- GPT-5.4 Mini / Pro and GPT-4.1 Mini / Standard
- Deprecated constants remain exported but are excluded from the selector
- GPT-4o, GPT-4o Mini

**OpenAI-Compatible:**
- Any server model ID (default example: `local-model`)
- Endpoint URL is required (full `/v1/chat/completions` URL)
- API key is optional (header is omitted when empty)
- This example disables tool calling automatically for better local-LLM compatibility
- Vision support is treated as `unknown`: image upload is allowed after
  configuration, but unsupported endpoint/model combinations fail at runtime

**Gemini:**
- Gemini 4 Argon / Carbon / Hydrogen / Neon (low/medium/high thinking, default low)
- Gemma 4 series (31B IT, 26B A4B IT)
- Gemini 3.8 Flash, Gemini 3.6 Flash, and Gemini 3.5 Flash-Lite
- Gemini 3 series (3.1 Flash-Lite, 3.1 Pro Preview, and 3 Flash Preview)
- Deprecated preview aliases remain compatibility exports, outside the selector
- Gemini 2.5 series (Flash Lite, Flash, Pro)
- Retired Gemini preview IDs are omitted from the selector
- Gemini 3 Flash-family models expose `reasoning_effort`; 3.8 Flash
  defaults to `low`, earlier Flash models default to `minimal`, and Pro
  defaults to `low`
- Gemini 3.8 Flash supports image input and tool calling through the native
  Gemini provider
- Gemini 2.5 keeps using `thinkingBudget` and does not expose this control

**Gemini Nano:**
- Built-in Chrome `gemini-nano` model
- No API key required
- Requires Chrome 138+ with `#optimization-guide-on-device-model` and `#prompt-api-for-gemini-nano` enabled

**Claude:**
- Claude Haiku 5.5
- Claude Fable 5, Claude Opus 5, and Claude Sonnet 5
- Claude Opus 4.8
- Claude Opus 4.7
- Claude 4.6 Opus
- Claude 4.6 Sonnet
- Claude 4.5 Opus / Haiku; deprecated Sonnet is omitted from the selector
- Retired Claude 4 Sonnet/Opus and Claude 3 Haiku IDs remain compatibility
  exports but are not offered by this selector
- Supported models expose `reasoning_effort`, mapped to Claude
  `output_config.effort`; the selector starts at `low` for responsive chat
  (the API default is `high`)

**Z.ai:**
- GLM-5.3 and GLM-5.3 Flash (vision)
- GLM-5.2
- GLM-5.1
- GLM-5V-Turbo (vision)
- GLM-5 and GLM-5-Turbo (text-only)
- GLM-4.7 series
- GLM-4.6 and GLM-4.6V series
- GLM-5.3 models always use thinking, expose `low`, `high`, and `max`, and
  default to `low` for responsive chat
- GLM-5.2 exposes model-aware `reasoning_effort`; its default remains `none`

**Kimi:**
- Kimi K3.1 Pro (default), K3.1 Pro Highspeed, and K3 support vision and configurable `reasoning_effort` (`low`, `high`, or `max`; package default `low`, API default `max`). Reasoning cannot be disabled.
- Deprecated K2 models are omitted from new selections. Explicit saved configurations remain usable while the provider allows access.

**xAI:**
- Grok 4.6, Grok 4.5, and Grok 4.3
- Grok 4.20 series
- Grok 4.6 supports `low`, `medium`, `high`, and `xhigh`
  `reasoning_effort` and defaults to `low`; Grok 4.3 defaults to `none` for
  lower latency
- Retired Grok 4.1 Fast IDs remain compatibility exports but are not offered
  by this selector

**DeepSeek:**
- DeepSeek V4 Flash and DeepSeek V4 Pro with model-aware reasoning controls
- DeepSeek V4 Flash Vision Exp with image input support
- Defaults to `none` for responsive chat; higher supported efforts remain selectable
- Thinking and tool calling cannot currently be combined in one request

**Mistral:**
- Ministral 3 (3B, 8B, and 14B; vision-capable)
- Mistral Small Latest
- Mistral Medium 3.5
- Mistral Large Latest, Large 4, Small 4, Medium 3.1
- DeepSeek V4.1 Flash 1017 (Mistral-hosted public preview; vision, no reasoning control)

**Sakana AI:**
- Fugu
- Fugu Ultra v1.1
- Sakana Namazu with Japanese-focused vision support and optional thinking
  disabled by default
- Older Fugu Ultra aliases remain compatibility exports
- Shown as disabled in this browser example because direct browser requests can fail with CORS

**PLaMo:**
- PLaMo 3.1 Prime (default) and PLaMo 3.0 Prime
- Retired PLaMo 2.2 Prime remains a compatibility export

**OpenRouter:**
- Gemini 4 Neon, Hy4 Flash, Qwen4 Max, GPT-6.2 Sol / Astra, and Inkling 2 Mini
  are explicit image-capable choices; reasoning options follow each model
- Solar Mini 4.5 accepts text. Step 5 and MiMo V2.6 Flash MOPD also accept
  images. See the [retired model migration table](../../../chat/README.md#retired-openrouter-models)
  when updating a saved ID.
- Curated multi-provider models, including Auto Router Beta, OpenAI GPT-5.6,
  Claude Fable 5 / Sonnet 5 / Opus 5 / Opus 4.8, Gemini 3.7/3.6/3.5,
  Z.ai GLM-5.3 / GLM-5.3 Flash, Grok 4.6, Kimi K3 / Kimi K2.6,
  Qwen3.8 Flash, DeepSeek V4 Pro 0813, DeepSeek V4 Flash,
  and DeepSeek V4 Flash Vision Exp
- DeepSeek V4 Flash offers the fixed current `deepseek/deepseek-v4-flash-0731`
  model and the separate `deepseek/deepseek-v4-flash` preview snapshot
- Reasoning effort controls require catalog-advertised and SDK-supported
  values; unavailable metadata disables these controls
- `responseLength`-derived token limits are omitted for Auto Router and Auto
  Router Beta; explicitly supplied `maxTokens` values remain effective
- Fusion bills the combined underlying model calls and any enabled web search/fetch usage
- GLM-5.2 defaults reasoning effort to `none` and omits automatic `max_tokens`
- Kimi K3 can return 429 when upstream capacity is constrained; Grok 4.5 has
  region-specific availability limits
- Automatic anonymous catalog discovery, with search and published-price filters
- Refresh updates metadata without inference or API-key transmission
- A separate versioned `localStorage` catalog cache retains the last-good snapshot;
  legacy IDs are unverified fallback choices

### GPT-5 Configuration

When using GPT-5 models, additional configuration options become available:

#### Response Length
- Base presets: Very Short (40), Short (100), Medium (200, default),
  Long (300), Very Long (1000), Deep (5000)
- For OpenAI GPT-5 family models, these are treated as preset levels rather
  than strict output limits
- The actual output token limit may be raised automatically based on the model
  and reasoning effort to reduce premature truncation

#### Presets
- **Casual**: Fast, conversational responses
- **Balanced**: General purpose with good reasoning
- **Expert**: Deep analysis and complex problem solving
- **Custom**: Manual configuration

#### Custom Settings
- **Verbosity**: Low, Medium, High
- **Reasoning Effort**: `none`/`minimal`/`low`/`medium`/`high`/`xhigh`/`max` (options change by provider and model capability)
- **Endpoint**: Chat Completions API or Responses API (`gpt-5.4-pro` is fixed to Responses API)

`gpt-5.5-pro` is not listed because OpenAI documents it as non-streaming,
while this example uses the standard streaming chat flow.

## 🎤 Voice Engine Configuration

### Supported TTS Engines

The application supports 17 different Text-to-Speech engines:

#### 1. **OpenAI TTS**
- Requires OpenAI API key
- Voices: alloy, echo, fable, onyx, nova, shimmer
- High-quality neural voices

#### 2. **Gemini TTS**
- Requires Google API key
- Default model: `gemini-3.8-flash-tts`; selectable Gemini 3.8 Flash TTS and Flash-Lite TTS
- Voices: 30 prebuilt options including Zephyr, Aoede, Kore, Leda, Puck, Charon, Fenrir, and Orus
- Supports model selection, language code, and style/audio-tag prompt

#### 3. **OpenAI-Compatible TTS**
- Optional API key
- Custom `/v1/audio/speech` endpoints
- Configurable endpoint, model, voice, instructions, and speed
- Server detection for model and voice lists, plus a speech test

#### 4. **VOICEVOX**
- Free, open-source Japanese TTS
- No API key required
- Requires local VOICEVOX server running
- Dynamic speaker fetching

#### 5. **Aivis Speech**
- Local TTS engine
- No API key required
- Requires Aivis Speech server
- Multiple character voices

#### 6. **Aivis Cloud API**
- Cloud-based TTS service
- Requires API key
- Advanced voice parameters
- Emotion control support

#### 7. **VoicePeak**
- Local TTS engine
- No API key required
- 6 built-in speakers
- Natural Japanese voices
- Supports single-tag and weighted emotion overrides (`vpeakserver >= v0.2.0`)

#### 8. **MiniMax**
- Chinese TTS service
- Requires an API key; Group ID is a legacy optional query parameter
- Defaults to the current low-latency `speech-2.8-turbo` model
- Uses documented system voice presets
- Global and mainland China endpoint support
- Supports speed/volume/pitch tuning and audio settings  
  (sample rate: 8k/16k/22.05k/24k/32k/44.1k Hz, bitrate: 32/64/128/256 kbps)

#### 9. **xAI TTS**
- Requires xAI API key
- Voices: ara, eve, leo, rex, sal
- Supports language, codec, sample rate, and bitrate

#### 10. **Unreal Speech**
- Requires Unreal Speech API key
- Uses the v8 `/stream` endpoint
- Supports bitrate, codec, speed, pitch, and temperature options

#### 11. **ElevenLabs**
- Requires ElevenLabs API key
- Fetches voices from the ElevenLabs Voices API and lets users select by name
- Defaults to the low-latency `eleven_flash_v2_5` model and offers the current
  curated model choices
- Supports model, output format, language code, voice settings, seed, and text normalization options

#### 12. **Fish Audio**
- Requires a Fish Audio API key
- Defaults to S2 Pro and supports format, sample rate, MP3 bitrate, latency,
  and speed controls
- Fetches reference voices through the Vite development/preview proxy
- Production apps should keep the API key server-side and proxy requests
  through their own backend because the official API does not support direct
  browser CORS

#### 13. **Cartesia**
- Requires a Cartesia API key
- Defaults to Sonic 3.5 with language, output container, sample rate, and MP3
  bitrate controls
- Fetches and filters voices from the Cartesia Voices API

#### 14. **Inworld**
- Requires Inworld Basic Base64 credentials
- Fetches voices from the Inworld Voices API and lets users select by name
- Supports model, audio encoding, sample rate, bitrate, language, delivery mode, and temperature options

#### 15. **Gradium**
- Requires Gradium API key
- Lets users select flagship Gradium voices by readable names
- Supports output format, temperature, voice similarity, padding bonus, and rewrite rules

#### 16. **Piper Plus**
- Browser-side WASM TTS
- No API key required
- Requires `public/piper/` assets
- Supports speed and noise scale

#### 17. **Web Speech API**
- Browser-native speech synthesis with no API key
- Loads the browser's available voices and supports language, rate, pitch, and volume
- Plays directly through the browser, so audio-buffer-based lip sync is not supported

### Speech Chunking Settings

This example enables `speechChunking` so that long responses start speaking
sooner. Default configuration in `App.tsx`:

```ts
speechChunking: {
  enabled: true,
  minWords: 40,
  locale: 'all',
}
```

- `locale: 'all'` merges Japanese/English/Korean/Chinese punctuation presets,
  making the splitter robust even when multiple languages appear in one reply.
- You can override this runtime by calling
  `aituber.updateSpeechChunking({ enabled: true, minWords: 30, locale: 'en', separators: ['.', '!', '?'] })`
  or set `enabled: false` to revert to the legacy single-audio flow.
- Leaving `speechChunking` undefined keeps backwards-compatible behaviour
  (single TTS request per assistant response).

### Voice Engine Setup

1. Navigate to the Voice tab in settings
2. Select your preferred engine
3. Enter API key if required
4. Choose speaker/voice from available options
5. Click "設定を反映" to apply

### Piper Plus Setup

`piperPlus` is a browser-side WASM TTS engine using ONNX Runtime Web and
OpenJTalk. Its runtime assets are not bundled with this example because of
their size and third-party license requirements. You need to place them under
`public/piper/` before use.

### Quick setup (recommended)

```bash
cd packages/core/examples/react-basic
curl -L -o piper-assets.tar.gz \
  https://github.com/shinshin86/chrome-on-aituber/releases/download/piper-assets-v1/piper-assets.tar.gz
mkdir -p public
tar -xzf piper-assets.tar.gz -C public/
rm piper-assets.tar.gz
npm run dev
```

This downloads and extracts the full asset set (about 85 MB) into
`public/piper/`. After extraction, start the dev server and select
`Piper Plus`.

### Reuse an existing asset directory

You can also reuse the prepared assets from the voice example:

```bash
cd packages/core/examples/react-basic
mkdir -p public
cp -R ../../../voice/examples/react-basic/public/piper public/
```

### Manual setup

If you prefer to collect assets yourself, you need files from these 3 sources:

1. [piper-plus](https://github.com/ayutaz/piper-plus) (`dev` branch):
   `piper-global-loader.js`, `src/`, OpenJTalk WASM/dictionary, HTS voice
2. [onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web):
   `ort.min.js`, `ort-wasm-simd.wasm`, `ort-wasm.wasm`
3. [piper-plus-tsukuyomi-chan](https://huggingface.co/ayousanz/piper-plus-tsukuyomi-chan):
   ONNX model and config JSON

Place them under `public/piper/` following this layout:

```text
public/piper/
├── piper-global-loader.js
├── dist/
│   ├── ort.min.js
│   ├── ort-wasm-simd.wasm
│   ├── openjtalk.js
│   └── openjtalk.wasm
├── src/
├── assets/
│   ├── dict/
│   └── voice/
└── models/
    ├── tsukuyomi-wavlm-300epoch.onnx
    └── tsukuyomi-config.json
```

For the original setup script, detailed asset sources, and license notes, see
[`packages/voice/examples/react-basic/README.md`](../../../voice/examples/react-basic/README.md).

## 🎨 AI Avatar Generation

### Gemini-2.5-Flash-Image Integration

The application features dynamic avatar generation that creates personalized avatar images based on conversation context using Google's Gemini-2.5-Flash-Image API.

#### Key Features

- **Context-Aware Generation**: Avatars are generated based on the assistant's responses and conversation mood
- **Base Image Modification**: Uses existing avatar as a base to maintain character consistency
- **Automatic Updates**: Avatar automatically updates after each assistant response
- **Expression Matching**: Facial expressions adjust to match conversation emotions
- **Real-time Status**: Visual indicators show when avatar generation is in progress

#### Setup

1. Navigate to the AI画像生成機能 (AI Image Generation) section in settings
2. Check "アシスタントの返答に基づいてアバター画像を自動生成する"
3. Enter your Gemini API Key in the password field
4. The system will automatically generate and update avatars based on conversations

#### Requirements

- Valid Gemini API Key with access to Gemini-2.5-Flash-Image-Preview model
- Internet connection for API requests
- Modern browser with blob URL support

#### How It Works

1. When the assistant responds, the system creates a context-aware prompt
2. Current avatar image is sent as a base image to Gemini API
3. Gemini generates a modified version reflecting the conversation mood
4. New avatar is automatically applied and displayed in the interface

## 📁 Project Structure

```
react-basic/
├── src/
│   ├── App.tsx                 # Main application component
│   ├── main.tsx               # Application entry point
│   ├── index.css              # Global styles
│   ├── constants/             # Configuration constants
│   │   ├── openai.ts          # OpenAI models and settings
│   │   ├── gemini.ts          # Gemini models
│   │   ├── claude.ts          # Claude models
│   │   ├── voiceEngines.ts    # TTS engine configurations
│   │   ├── tools.ts           # Tool definitions
│   │   ├── mcp.ts             # MCP server configs
│   │   └── speakers/          # Speaker configurations
│   │       ├── openaiTts.ts
│   │       ├── voicevox.ts
│   │       ├── aivisCloud.ts
│   │       ├── aivisSpeech.ts
│   │       ├── voicepeak.ts
│   │       └── minimax.ts
│   ├── mcpClient.ts           # MCP client implementation
│   ├── utils/                 # Utility functions
│   │   └── geminiImageGeneration.ts  # Gemini image generation utilities
│   └── assets/                # Static assets
│       └── icons/             # UI icons
├── index.html                 # HTML template
├── package.json               # Dependencies and scripts
├── vite.config.ts            # Vite configuration
└── tsconfig.json             # TypeScript configuration
```

## 🔌 Advanced Features

### Tool Integration

The example includes a sample tool implementation (`randomInt`) that demonstrates how to extend the AI's capabilities:

```typescript
// Define tool schema
const randomIntTool = {
  name: 'randomInt',
  description: 'Generate a random integer',
  parameters: { /* ... */ }
};

// Implement tool handler
const randomIntHandler = async (args) => {
  // Tool logic here
};
```

### MCP (Model Context Protocol) Support

Enable DeepWiki MCP integration for enhanced knowledge access:

1. Check "Enable DeepWiki MCP" in settings
2. The AI can then access DeepWiki for additional context
3. Uncomment MCP client code for custom MCP servers

### Image Chat Support

Upload images for vision-enabled models:
1. Click the image attachment button
2. Select an image file
3. The AI will analyze and respond to image content

For `openai-compatible`, the example also allows image upload when configured.
Because the endpoint/model is arbitrary, vision support cannot be pre-validated
and may fail at runtime.

## 🎨 Customization

### Styling

The application uses inline styles for simplicity. Key style customization points:

- Header styling in `App.tsx`
- Chat message bubbles
- Settings modal appearance
- Button themes

### Adding New Features

To extend the application:

1. **New LLM Provider**: Add model definitions in `constants/`
2. **New TTS Engine**: Update `voiceEngines.ts` and add speaker configs
3. **Custom Tools**: Define in `tools.ts` with handler implementation
4. **UI Components**: Modify `App.tsx` or create new components

## 🐛 Troubleshooting

### Common Issues

**"API Keyを入力してください"**
- Ensure you've entered a valid API key in settings

**Voice not working**
- Check if the selected TTS engine server is running (for local engines)
- Verify API key for cloud-based engines
- Ensure speaker is selected

**Avatar generation not working**
- Verify Gemini API Key has access to Gemini-2.5-Flash-Image-Preview model
- Check browser console for API errors
- Ensure stable internet connection
- Confirm Gemini API usage quotas

**Streaming not working**
- Verify your LLM provider supports streaming
- Check network connectivity

**CORS errors with local TTS**
- Ensure local TTS servers are configured to allow CORS
- Check server is running on the correct port

### Local TTS Server Endpoints

- VOICEVOX: `http://localhost:50021`
- VoicePeak: `http://localhost:19000`
- Aivis Speech: `http://localhost:10101`

## 🔗 Related Resources

- [AITuber OnAir Core Documentation](https://github.com/shinshin86/aituber-onair/tree/main/packages/core)
- [AITuber OnAir Main Repository](https://github.com/shinshin86/aituber-onair)
- [NPM Package](https://www.npmjs.com/package/@aituber-onair/core)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Google AI Studio](https://aistudio.google.com/)
- [Anthropic Console](https://console.anthropic.com/)

## 📄 License

This example is part of the AITuber OnAir project and follows the same license terms.

## 🤝 Contributing

Contributions are welcome! Feel free to submit issues or pull requests to improve this example.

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
The sample saves the model, voice, and endpoint locally when you apply settings.

Chat 0.63.0 adds Claude Haiku 5.5 at the end of the Claude selector, and the
Claude effort selector starts at Low for faster replies.

Chat 0.62.0 adds the OpenRouter options Ling 3.1 Flash, Solar Pro 4, Solar
Mini4, MiMo V2.6 Flash, Apodex 1.1 Mini Free, and Pareto 26.10 Preview. MiMo
and Pareto accept images; the others are text-only. The selector keeps
`openrouter/auto` first.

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

## OpenRouter catalog discovery

Choosing OpenRouter automatically fetches the official public model catalog
without an API key or inference probe. Search by name/ID and filter by published
zero, paid, or unknown pricing. Model metadata is not a guarantee of availability,
free usage, quotas, or SDK support. Only text-chat output candidates are listed.

A successful snapshot replaces old choices. Your selected ID stays visible if
missing; choose an available model deliberately before sending. Pricing changes
require acknowledgment. Failures preserve a timestamped last-good cache; without
a cache, curated and legacy IDs are explicitly unverified. No paid fallback is
chosen automatically. Vision, reasoning, and tools are conservatively restricted
to the intersection of metadata and existing SDK support. The public SDK's
request defaults are unchanged. No inference is sent merely by browsing or
refreshing this list.

See [catalog behavior and SDK boundaries](../../../../docs/sample-openrouter-catalog.md)
for cache, pricing, capability, and request limitations. Run `npm test` in this
example directory for its offline regression suite.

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

This example uses Core 0.26.40 with Chat 0.78.0 and Voice 0.34.0. Sarashina is
shown but disabled for new browser selections, like Sakana AI. Avatar apps preserve saved provider, model and key values;
the Basic example persists catalog settings and Aniwaffle model, voice, and endpoint settings. The backend provider offers text-only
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
