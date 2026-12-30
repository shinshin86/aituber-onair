# AITuber OnAir Core

### Four small in-browser speech engines in Voice 0.37.0

Core 0.27.1 adds four engines that generate Japanese speech in the browser with
no API key or speech server:

| Engine | `engineType` | First download | Suggested use | Required option |
| --- | --- | --- | --- | --- |
| mame-tts | `mameTts` | ~634 KB | Japanese and English, pitch control | `mameTtsLoader` |
| kome-tts | `komeTts` | ~775 KB | Japanese dialogue | `komeTtsLoader` |
| awa-tts | `awaTts` | ~72 KB | Short kana phrases | None |
| tsubu-tts | `tsubuTts` | ~23 KB | Short whispered effects | None |

```typescript
import type { TsubuTtsVoiceServiceOptions } from '@aituber-onair/core';

const voiceOptions = {
  engineType: 'tsubuTts',
  speaker: 'sasayaki',
} satisfies TsubuTtsVoiceServiceOptions;
```

Core re-exports the engine classes, voice lists, and option types. mame-tts and
kome-tts need a runtime that your app supplies through the loader. awa-tts and
tsubu-tts misread many kanji, so listen to the result before broadcasting. See
the [Voice setup guide](../voice/README.md#choosing-an-in-browser-speech-engine)
for installation, self-hosting, and limits.

### Chat 0.83.0 and Voice 0.36.0

Core 0.26.46 uses Chat 0.83.0 and Voice 0.36.0.

With Claude, memory summaries and `visionSystemPrompt` now reach the model.
Earlier versions sent only the first system message, so both were dropped.
Claude requests that include them use more input tokens than before.

OpenRouter chat adds the paid `tencent/hy4.1-flash` (`MODEL_TENCENT_HY4_1_FLASH`), with text and image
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

### chibi-tts in Voice 0.35.0

Core 0.26.43 re-exports `ChibiTtsEngine`, `CHIBI_TTS_VOICES`, and the types
`ChibiTtsLoader`, `ChibiTtsModule`, `ChibiTtsSpeaker`, and
`ChibiTtsVoiceServiceOptions`. chibi-tts generates Japanese speech inside the
browser, with no API key or speech server. Core does not depend on its runtime,
so install `chibi-runtime` in your app and pass a function that imports it:

```bash
npm install @aituber-onair/core chibi-runtime
```

```typescript
const voiceOptions = {
  engineType: 'chibiTts',
  speaker: 'yamato', // or 'mio'
  chibiTtsLoader: () => import('chibi-runtime/tts'),
  chibiTtsSpeed: 1.1, // Optional: 0.5-2.0
} satisfies ChibiTtsVoiceServiceOptions;
```

The first speech downloads about 10 MB of model files, which the browser keeps.
All React examples with speech settings offer the engine. See the
[Voice setup guide](../voice/README.md#chibi-tts) for Vite settings and limits.

### Gemini Helium in Chat 0.80.0

Core 0.26.42 exports `MODEL_GEMINI_HELIUM` (`gemini-helium`, Gemini API) and
`MODEL_GOOGLE_GEMINI_HELIUM` (`google/gemini-helium`, OpenRouter). Both are
opt-in models with text and image input, streaming, and tool calls; provider
default models are unchanged. Native Gemini offers `minimal` (the package
default for chat), `low`, `medium`, `high`, and `xhigh`. OpenRouter offers
`low` (default), `medium`, and `high`. Like Neon, Helium returns signed model
history. Core forwards it unchanged within one tool-call loop, but the chat log
keeps only the visible reply text. To keep signed history across turns, call
Chat directly and append the returned `assistant_message`.

Core also exports `MODEL_OPENAI_GPT_6_3_ASTRA` (`openai/gpt-6.3-astra`), an
opt-in OpenRouter route with image input, streaming, and tool calls. Reasoning
defaults to `low`. Select any of these in React Basic.

### Chat 0.78.0

Core 0.26.40 exports `MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1214`
(`deepseek/deepseek-v4.1-flash-1214`) and `MODEL_INCLUSIONAI_LING_3_2_FLASH`
(`inclusionai/ling-3.2-flash`, paid) for OpenRouter. DeepSeek V4.1 Flash 1214
supports text and image input, streaming, and tool calls, and reasoning defaults
to `none`. The direct `deepseek-flash` ID serves DeepSeek V4.1 Flash 1214.

OpenRouter [retires paid Ling 3.2 Flash on January 4, 2027](https://openrouter.ai/inclusionai/ling-3.2-flash).
Its constant remains exported for compatibility, but React Basic does not offer
it for new selection. Choose a replacement explicitly; the model ID is not
rewritten.

Direct `gemini-4-argon` and OpenRouter `inclusionai/ling-3.0-flash-vl` are no
longer offered for new selection; their constants remain exported. From
December 15, 2026,
[Google routes direct Argon requests to Carbon at Carbon rates](https://aistudio.google.com/docs/deprecations).
OpenRouter `google/gemini-4-argon` remains available.

### Chat 0.77.0 and Voice 0.34.0

Core 0.26.39 exports `MODEL_GPT_6_3_ASTRA` (`gpt-6.3-astra`) and
`MODEL_META_MUSE_EMBER_1_1_FREE` (`meta/muse-ember-1.1:free`). GPT-6.3 Astra is
an opt-in OpenAI model for text and image input, streaming, and tool calls. It
uses the Responses API and `low` reasoning by default, and offers `low`,
`medium`, `high`, `xhigh`, and `max`. Muse Ember 1.1 Free is a rate-limited
free OpenRouter model with image input, streaming, and tool calls. It requires
reasoning and defaults to `minimal`. Select either in React Basic.

Every React example with OpenRouter speech settings adds AssemblyAI TTS 1.1
(`assemblyai/assemblyai-tts-1-1`). Choose a voice from the model's catalog; any
voice can speak the model's 25 supported languages, and audio is MP3. Fish
Audio's Model selector adds S3 Pro (`s3-pro`); `s2-pro` remains the default.
Fish Audio retires `s1` on 2026-12-31 and then serves `s1` requests with
`s3-pro`. Convert parenthesis emotion tags to bracket tags yourself. See the
[Fish Audio migration guide](https://docs.fish.audio/developer-guide/models-pricing/migrate-from-s1).

### Aniwaffle speech in Voice 0.33.0

Core 0.26.38 re-exports `AniwaffleEngine`, `AniwaffleModel`,
`AniwaffleVoiceServiceOptions`, and the API URL constants. Set
`voiceOptions.engineType` to `'aniwaffle'` with an Aniwaffle workspace API key
and a `speaker` such as `'builtin_voice_051'`. Waffle Mono is the default.
Set `aniwaffleModel` to choose Mono Flash or Stereo, or `aniwaffleApiUrl`
to change the speech endpoint. The React examples list built-in voices and
can look up workspace voices. See the [Voice setup guide](../voice/README.md#aniwaffle).

### Qwen4 35B A3B and MiniMax M4 in Chat 0.76.0

Core 0.26.37 exports `MODEL_QWEN_QWEN_4_35B_A3B` (`qwen/qwen4-35b-a3b`) and
`MODEL_MINIMAX_M4` (`minimax/minimax-m4`), both paid OpenRouter routes. Select
either in React Basic for text or image input, streaming, and tool calls.
Qwen4 35B A3B offers `none` (the SDK default), `low`, `high`, and `xhigh`.
MiniMax M4 requires reasoning and offers `low` (the SDK default), `medium`,
`high`, `xhigh`, and `max`.

OpenRouter currently marks MiniMax M4's only provider as provisional, so the
OpenRouter account must allow provisional providers before this route works.
Review the provider's data handling before opting in; AITuber OnAir does not
change privacy settings.

### GLM-5.4 in Chat 0.75.0

Core 0.26.36 exports `MODEL_GLM_5_4` (`glm-5.4`, Z.ai Model API) and
`MODEL_ZAI_GLM_5_4` (`z-ai/glm-5.4`, paid OpenRouter route). Select either
in React Basic for text or image input, streaming, and tool calls. Both require
reasoning and offer `low` (the SDK default), `high`, and `max`.

On native Z.ai, Core forwards the assistant's reasoning with tool results
within the same turn. The conversation log stores only the visible reply.
For reasoning continuity across turns, use Chat directly with
`thinking.clear_thinking` set to `false` and replay the returned `assistant_message`.

### Chat 0.74.0 and Voice 0.32.0

Core 0.26.35 uses Chat 0.74.0 and Voice 0.32.0. OpenRouter chat supports three
more models with streaming and tools. Solar Mini 4.5 (`upstage/solar-mini-4-5`)
accepts text. Step 5 (`stepfun/step-5`) and MiMo V2.6 Flash MOPD
(`xiaomi/mimo-v2.6-flash-mopd`) also accept images. PLaMo defaults to
`plamo-3.1-prime`. For saved OpenRouter IDs, see the [migration table](../chat/README.md#retired-openrouter-models).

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
for Japanese. Speed, instructions, and reference audio are not exposed.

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
file inputs are not added. See the [Chat documentation](../chat/README.md).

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


![AITuber OnAir Core - logo](https://raw.githubusercontent.com/shinshin86/aituber-onair/refs/heads/main/packages/core/images/aituber-onair-core.png)

[AITuber OnAir Core](https://www.npmjs.com/package/@aituber-onair/core) is a TypeScript library developed to provide functionality for the [AITuber OnAir](https://aituberonair.com) web service, designed for AI-based virtual streaming (AITuber).  

[日本語版はこちら](https://github.com/shinshin86/aituber-onair/blob/main/packages/core/README_ja.md)

While it is primarily intended to provide functionality for [AITuber OnAir](https://aituberonair.com), this project is published as open-source software and is available as an [npm package](https://www.npmjs.com/package/@aituber-onair/core) under the MIT License.

It specializes in generating response text and audio from text or image inputs, and is designed to easily integrate with other parts of an application (storage, YouTube integration, avatar control, etc.).

## Chat and Voice model updates

Core exposes the models and capability helpers from Chat 0.65.0 and the
speech engines, option types, and endpoint helpers from Voice 0.28.0.
Existing provider defaults are unchanged.

- Chat 0.65.0 identifies DeepSeek-V4.1-Flash-1017 through the existing
  rolling `deepseek-flash` ID (`MODEL_DEEPSEEK_FLASH`). It supports text/image
  input and streaming; the ID follows provider updates rather than pinning
  this revision. Thinking stays disabled by default and is required to be
  disabled for tool calling. See the [DeepSeek API guide](https://api-docs.deepseek.com/).
- Voice 0.27.0 / 0.28.0 add explicit Fish Audio `drama-3-preview` / `drama-3`
  choices to all ten React TTS settings examples. These use the existing
  one-shot, single-speaker HTTP path; `s2-pro` remains the default and the
  preview model's availability may change.
- Voice 0.27.0 also fixes empty-audio completion and Piper Plus multilingual
  model inputs. Piper Plus still defaults to Japanese; `setLanguage()` is an
  engine-level method, not a Core `voiceOptions` or example setting.
- Chat 0.64.0 adds Mistral Large 4 (`mistralai/mistral-large-4-0`) as an
  explicit OpenRouter public preview after Pareto, with text and image input.
  Its reasoning defaults to `none`; explicit `high` is preserved. The model
  selected when switching to OpenRouter is unchanged.
- Chat 0.63.0 adds Claude Haiku 5.5 (`claude-haiku-5-5`) as an explicit option
  appended to the Claude model list. Avatar examples that list Claude models
  newest first (Inochi2D, Live2D, Purupuru, and VRM) now select Haiku 5.5
  when switching to Claude; the other examples keep their first model. Claude models with adjustable effort now
  default to `low` and send it when no effort is set; previously requests ran
  at the API's `high` default. Set `reasoning_effort` explicitly to use
  another level.

- Chat 0.62.0 adds explicit OpenRouter options: Ling 3.1 Flash
  (`inclusionai/ling-3.1-flash`), Solar Pro 4 (`upstage/solar-pro4`), Solar
  Mini4 (`upstage/solar-mini4`), MiMo V2.6 Flash (`xiaomi/mimo-v2.6-flash`),
  Apodex 1.1 Mini Free (`apodex/apodex-1.1-mini:free`), and Pareto 26.10
  Preview (`unbiased/pareto-26.10-preview`). MiMo and Pareto accept images;
  the others are text-only.
- The OpenRouter default model is unchanged, but
  `AITuberOnAirCore.getSupportedModels('openrouter')` now lists Ling 3.1 Flash
  first. Avatar examples select the first listed model when switching to
  OpenRouter, so they now pick Ling 3.1 Flash.
- Voice 0.26.0 adds an `openRouter` TTS engine for the public-preview
  `microsoft/mai-voice-2.1` and `microsoft/mai-voice-2.1-flash` models. See
  [OpenRouter TTS setup](#openrouter-tts-setup).

- Native models: GPT-6 Astra, Sol, and Luna; Claude Fable 5.1/5.2, Opus 5.5, and
  Sonnet 5.5;
  DeepSeek V4.1 Flash 1017; and Grok 4.7.
- OpenAI-compatible endpoint helpers: `resolveOpenAICompatibleEndpoint`,
  `listOpenAICompatibleModels`, `testOpenAICompatibleConnection`, and
  `OPENAI_COMPATIBLE_LOCAL_PRESETS` (Ollama, LM Studio, llama.cpp, vLLM, Strata,
  Muse Inference). See
  the [local LLM guide](../../docs/local-llm.md).
- OpenAI-compatible speech helpers: `resolveOpenAICompatibleSpeechEndpoint`,
  `listOpenAICompatibleSpeechModels`, `listOpenAICompatibleSpeechVoices`,
  `getOpenAICompatibleSpeechServerInfo`, and `testOpenAICompatibleSpeech` for
  local TTS servers. See the [local TTS guide](../../docs/local-tts.md).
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

- New explicit Chat options include native GPT-6.1 Sol and Z.ai GLM-5.3
  FlashX, Mistral-hosted `zai-glm-5-3`, and OpenRouter GPT-6.1 Sol / GPT-6
  Sol / Luna, Claude Sonnet / Opus 5.5, Grok 4.7, GLM-5.3 FlashX,
  `nvidia/nemotron-3.5-lightning`, `qwen/qwen3.8-27b`, and
  `qwen/qwen3.8-omni-flash`.
- Models without documented reasoning effort or token-budget controls omit
  those fields. `OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET` identifies the
  three new Nemotron/Qwen options; the two Qwen models support images, while
  Nemotron and Mistral GLM-5.3 are text-only. Mistral GLM-5.3 requires an
  eligible subscription tier and has no adjustable reasoning effort.
- GPT-6.1 Sol uses `low` reasoning for the casual preset. Responses is the
  default and is required for tools; tool-free Chat Completions supports
  `low`, `medium`, `high`, `xhigh`, and `max`. Z.ai GLM-5.3 FlashX always
  reasons, supports images, and requires a Model API key. Native Z.ai
  browser calls may fail because of provider CORS restrictions.
- Voice options include ElevenLabs `eleven_v4` (Stability and Similarity;
  no Style, Speed, or Speaker Boost), Cartesia `sonic-3.6` and
  `sonic-3.6-2026-08-27` (default remains `sonic-3.5`), Deepgram Flux, and
  the opt-in Gradium `gradium-tts-beta` model through `gradiumModel`.

For endpoint details and limitations, see the
[Chat README](../chat/README.md) and [Voice README](../voice/README.md).

### Deepgram Flux setup

Use `engineType: 'deepgram'`, an API key, and an English or Japanese Flux voice ID
such as `flux-haley-en`. Core re-exports `DeepgramEngine`, its option types,
and the speech/catalog URL constants. `getVoiceEngineVoiceList('deepgram')`
lists English and Japanese voices from the public v2 catalog without an API key.
`deepgramSpeed` accepts 0.5–1.5 in 0.05 steps. This integration returns a
complete MP3 from `POST /v2/speak`; it does not use Aura or WebSocket speech.
See the [Deepgram batch guide](https://developers.deepgram.com/docs/flux-tts/batch).

All ten React TTS examples use `/api/deepgram/v2/speak` and
`/api/deepgram/v2/models` via Vite dev/preview proxies. Production apps need
equivalent authenticated backend routes with API keys kept server-side.
Avatar settings allow custom TTS/catalog URLs. Voice-list refreshes preserve
the selected voice and the previous list on empty or failed responses;
Haley remains selectable. Gradium settings default to production and reset
to production when switching back to Gradium.

### OpenRouter TTS setup

Set `engineType: 'openRouter'`, your API key, an explicit `openRouterModel`,
and a `speaker` ID from that model's catalog. For Japanese MP3 speech with
Voxtral TTS 3, use `mistralai/voxtral-mini-tts-3-0` and select Haruto
(`voice_3133`) if listed. AssemblyAI TTS 1.1
(`assemblyai/assemblyai-tts-1-1`) returns MP3, and any of its catalog voices can
speak its 25 supported languages. The Microsoft MAI models are public previews
without an SLA. Their October 1, 2026 catalogs listed no Japanese voices.

Core re-exports `OpenRouterEngine`, `OpenRouterTtsModel`, the option types,
and `OPENROUTER_TTS_API_URL` / `OPENROUTER_MODELS_API_URL`.
`getVoiceEngineVoiceList('openRouter', { openRouterModel })` returns only the
selected model's voices. In the React examples, choose a model to load its
voice list and select a speaker. If OpenRouter is also the chat provider, the
speech settings can use the same API key.
The examples call OpenRouter directly from the browser, so the API key is
visible to the page; deploy shared apps behind your own backend. Direct access
depends on the provider's CORS policy.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Main Features](#main-features)
- [Basic Usage](#basic-usage)
- [Tool System](#tool-system)
- [Function Calling Differences](#function-calling-differences)
- [Using MCP](#using-mcp)
- [Using OpenAI Remote MCP](#using-openai-remote-mcp)
- [Using Claude MCP Connector](#using-claude-mcp-connector)
- [Response Length Control](#response-length-control)
- [Architecture](#architecture)
- [Main Components](#main-components)
- [Event System](#event-system)
- [Supported Speech Engines](#supported-speech-engines)
- [AI Provider System](#ai-provider-system)
- [Agent SDK providers (Codex / Claude Agent SDK / Copilot)](#agent-sdk-providers-codex--claude-agent-sdk--copilot)
- [Memory & Persistence](#memory--persistence)
- [Examples](#examples)
- [Integration with Existing Applications](#integration-with-existing-applications)
- [Testing & Development](#testing--development)
- [Migration Guide for Memory Events](#migration-guide-for-memory-events)

## Overview

**AITuberOnAirCore** is the central module that provides core features for AI tubers. It forms the core of the AITuber OnAir application. It encapsulates complex AI response generation, conversation context management, speech synthesis, and more, making these features available through a simple API.

## Installation

You can install AITuber OnAir Core using npm:

```bash
npm install @aituber-onair/core
```

Or using yarn:

```bash
yarn add @aituber-onair/core
```

Or using pnpm:

```bash
pnpm install @aituber-onair/core
```

## Main Features

- **AI Response Generation from Text Input**  
  Generates natural responses to user text input using OpenAI GPT models.
- **AI Response Generation from Images (Vision)**  
  Generates AI responses based on recognized content from images (e.g., live broadcast screens).
- **Conversation Context Management & Memory**  
  Maintains long-running conversation context via short-, mid-, and long-term memory systems.
- **Text-to-Speech Conversion**  
  Compatible with multiple speech engines (VOICEVOX, VoicePeak, AivisSpeech, Aivis Cloud, OpenAI TTS, Gemini TTS, xAI, Unreal Speech, ElevenLabs, Inworld, Gradium, Piper Plus, Web Speech API).
- **Emotion Extraction & Processing**  
  Extracts emotion from AI responses and utilizes it for speech synthesis or avatar expressions.
- **Event-Driven Architecture**  
  Emits events at each stage of processing to simplify external integrations.
- **Customizable Prompts**  
  Allows customization of prompts for vision processing and conversation summarization.
- **Pluggable Persistence**  
  Memory features can be persisted via LocalStorage, IndexedDB, or other customizable methods.
- **Function Calling with Tools Support**  
  Enables AI to use tools for performing actions beyond text generation, such as calculations, API calls, or data retrieval.

## Basic Usage

Below is a simplified example of how to use **AITuber OnAir Core**:

```typescript
import {
  AITuberOnAirCore,
  AITuberOnAirCoreEvent,
  AITuberOnAirCoreOptions
} from '@aituber-onair/core';

// 1. Define options
const options: AITuberOnAirCoreOptions = {
  chatProvider: 'openai', // Optional. If omitted, the default OpenAI will be used.
  apiKey: 'YOUR_API_KEY',
  chatOptions: {
    systemPrompt: 'You are an AI streamer. Act as a cheerful and friendly live broadcaster.',
    visionSystemPrompt: 'Please comment like a streamer on what is shown on screen.',
    visionPrompt: 'Look at the broadcast screen and provide commentary suited to the situation.',
    memoryNote: 'This is a summary of past conversations. Please refer to it appropriately to continue the conversation.',
    // Response length control
    maxTokens: 150,                    // Direct token limit for text chat
    responseLength: 'medium',          // Or use preset: 'veryShort', 'short', 'medium', 'long'
    visionMaxTokens: 200,              // Direct token limit for vision processing
    visionResponseLength: 'long',      // Or use preset for vision responses
  },
  // OpenAI Default model is gpt-4o-mini
  // You can specify different models for text chat and vision processing
  // model: 'o3-mini',        // Lightweight model for text chat (no vision support)
  // visionModel: 'gpt-4o',   // Model capable of image processing
  memoryOptions: {
    enableSummarization: true,
    shortTermDuration: 60 * 1000, // 1 minute
    midTermDuration: 4 * 60 * 1000, // 4 minutes
    longTermDuration: 9 * 60 * 1000, // 9 minutes
    maxMessagesBeforeSummarization: 20,
    maxSummaryLength: 256,
    // You can specify a custom summarization prompt
    summaryPromptTemplate: 'Please summarize the following conversation in under {maxLength} characters. Include important points.'
  },
  voiceOptions: {
    engineType: 'voicevox', // Speech engine type
    speaker: '1',           // Speaker ID
    apiKey: 'ENGINE_SPECIFIC_API_KEY', // If required (e.g., OpenAI, MiniMax)
    groupId: 'YOUR_GROUP_ID',          // If using MiniMax
    endpoint: 'global',                // If using MiniMax: 'global' or 'china'
    onComplete: () => console.log('Voice playback completed'),
    // Custom API endpoint URLs (optional)
    voicevoxApiUrl: 'http://custom-voicevox-server:50021',
    voicepeakApiUrl: 'http://custom-voicepeak-server:20202',
    aivisSpeechApiUrl: 'http://custom-aivis-server:10101',
  },
  debug: true, // Enable debug output
};

// 2. Create an instance
const aituber = new AITuberOnAirCore(options);

// 3. Set up event listeners
aituber.on(AITuberOnAirCoreEvent.PROCESSING_START, () => {
  console.log('Processing started');
});

aituber.on(AITuberOnAirCoreEvent.ASSISTANT_PARTIAL, (text) => {
  // Receive streaming responses and display in UI
  console.log(`Partial response: ${text}`);
});

aituber.on(AITuberOnAirCoreEvent.ASSISTANT_RESPONSE, (data) => {
  const { message, screenplay, rawText } = data;
  console.log(`Complete response: ${message.content}`);
  console.log(`Original text with emotion tags: ${rawText}`);
  if (screenplay.emotion) {
    console.log(`Emotion: ${screenplay.emotion}`);
  }
});

aituber.on(AITuberOnAirCoreEvent.SPEECH_START, (data) => {
  // The SPEECH_START event includes the screenplay object and rawText
  if (data && data.screenplay) {
    console.log(`Speech playback started: emotion = ${data.screenplay.emotion || 'neutral'}`);
    console.log(`Original text with emotion tags: ${data.rawText}`);
  } else {
    console.log('Speech playback started');
  }
});

aituber.on(AITuberOnAirCoreEvent.SPEECH_END, () => {
  console.log('Speech playback finished');
});

aituber.on(AITuberOnAirCoreEvent.TOOL_USE, (toolBlock) => 
  console.log(`Tool use -> ${toolBlock.name}`, toolBlock.input));

aituber.on(AITuberOnAirCoreEvent.TOOL_RESULT, (resultBlock) => 
  console.log(`Tool result ->`, resultBlock.content));

aituber.on(AITuberOnAirCoreEvent.ERROR, (error) => {
  console.error('Error occurred:', error);
});

// Memory and chat history related events
aituber.on(AITuberOnAirCoreEvent.CHAT_HISTORY_SET, (messages) => 
  console.log('Chat history set:', messages.length));

aituber.on(AITuberOnAirCoreEvent.CHAT_HISTORY_CLEARED, () => 
  console.log('Chat history cleared'));

aituber.on(AITuberOnAirCoreEvent.MEMORY_CREATED, (memory) => 
  console.log(`New memory created: ${memory.type}`));

aituber.on(AITuberOnAirCoreEvent.MEMORY_REMOVED, (memoryIds) => 
  console.log('Memory removed:', memoryIds));

aituber.on(AITuberOnAirCoreEvent.MEMORY_LOADED, (memories) => 
  console.log('Memory loaded:', memories.length));

aituber.on(AITuberOnAirCoreEvent.MEMORY_SAVED, (memories) => 
  console.log('Memory saved:', memories.length));

// 4. Process text input
await aituber.processChat('Hello, how is the weather today?');

// 5. Clear event listeners if needed
aituber.offAll();
```

## Tool System

AITuber OnAir Core includes a powerful tool system that allows AI to perform actions beyond text generation, such as retrieving data or making calculations. This is particularly useful for creating interactive AITuber experiences.

### Tool Definition Structure

Tools are defined using the `ToolDefinition` interface, which conforms to the function calling specification used by LLM providers:

```typescript
type ToolDefinition = {
  name: string;                 // The name of the tool
  description?: string;         // Optional description of what the tool does
  parameters: {
    type: 'object';             // Must be 'object' (strictly typed)
    properties?: Record<string, {
      type?: string;            // Parameter type (e.g. 'string', 'integer')
      description?: string;     // Parameter description
      enum?: any[];             // For enumerated values
      items?: any;              // For array types
      required?: string[];      // Required nested properties
      [key: string]: any;       // Other JSON Schema properties
    }>;
    required?: string[];        // Names of required parameters
    [key: string]: any;         // Other JSON Schema properties
  };
  config?: { timeoutMs?: number }; // Optional configuration
};
```

Note that the `parameters.type` property is strictly typed as `'object'` to conform to function calling standards used by LLM providers.

### Registering and Using Tools

Tools are registered when initializing AITuberOnAirCore:

```typescript
// Define a tool
const randomIntTool: ToolDefinition = {
  name: 'randomInt',
  description: 'Return a random integer from 0 to (max - 1)',
  parameters: {
    type: 'object',  // This must be 'object'
    properties: {
      max: {
        type: 'integer',
        description: 'Upper bound (exclusive). Defaults to 100.',
        minimum: 1,
      },
    },
  },
};

// Create a handler for the tool
async function randomIntHandler({ max = 100 }: { max?: number }) {
  return Math.floor(Math.random() * max).toString();
}

// Register the tool with AITuberOnAirCore
const aituber = new AITuberOnAirCore({
  // ... other options ...
  tools: [{ definition: randomIntTool, handler: randomIntHandler }],
});

// Set up event listeners for tool use
aituber.on(AITuberOnAirCoreEvent.TOOL_USE, (toolBlock) => 
  console.log(`Tool use -> ${toolBlock.name}`, toolBlock.input));

aituber.on(AITuberOnAirCoreEvent.TOOL_RESULT, (resultBlock) => 
  console.log(`Tool result ->`, resultBlock.content));
```

### Tool Iteration Control

You can limit the number of tool call iterations using the `maxHops` option:

```typescript
const aituber = new AITuberOnAirCore({
  // ... other options ...
  chatOptions: {
    systemPrompt: 'Your system prompt',
    // ... other chat options ...
    maxHops: 10,  // Maximum number of tool call iterations (default: 6)
  },
  tools: [/* your tools */],
});
```

### Function Calling Differences

AITuber OnAir Core supports major AI providers including OpenAI, Claude, Gemini, and Z.ai. Each provider has a different implementation of function calling (tool invocation). These differences are abstracted by AITuber OnAir Core, allowing developers to use a unified interface, but understanding the background is important.

> Note: This explanation covers the API versions as of May 2025. APIs are frequently updated, so please refer to the official documentation for the latest information.

#### OpenAI Function Calling Implementation

OpenAI's function calling has the following characteristics:

- **Tool Definition Format**: Uses an array of `functions` (deprecated) or `tools` (recommended from 2023-12-01) based on JSON Schema
- **Response Format**: Returns a response object containing a `tool_calls` array when using tools
- **Tool Result Submission**: Tool results are sent as messages with `role: 'tool'`
- **Multiple Tool Support**: Can call multiple tools simultaneously (Parallel function calling)

```typescript
// OpenAI tool definition example (minimal form)
const tools = [
  {
    type: "function", 
    function: {
      name: "randomInt",
      description: "Return a random integer from 0 to (max - 1)",
      parameters: {
        type: "object",
        properties: {
          max: {
            type: "integer",
            description: "Upper bound (exclusive). Defaults to 100."
          }
        },
        required: [] // Explicitly specifying even when empty improves schema validity
      }
    }
  }
];

// OpenAI tool call response example
{
  role: "assistant",
  content: null,
  tool_calls: [
    {
      id: "call_abc123",
      type: "function",
      function: {
        name: "randomInt",
        arguments: "{\"max\":10}" // Note that this is returned as a stringified JSON
      }
    }
  ]
}

// Multiple tool calls example (Parallel function calling)
{
  role: "assistant",
  content: null,
  tool_calls: [
    {
      id: "call_abc123",
      type: "function",
      function: {
        name: "randomInt",
        arguments: "{\"max\":10}"
      }
    },
    {
      id: "call_def456",
      type: "function",
      function: {
        name: "getCurrentTime",
        arguments: "{\"timezone\":\"JST\"}"
      }
    }
  ]
}

// OpenAI tool result submission example
{
  role: "tool",
  tool_call_id: "call_abc123",
  content: "7"
}
```

When handling OpenAI's function calling, AITuber OnAir Core converts tool definitions to OpenAI's format and processes tool calls and results. The `transformToolToFunction` method in the class performs this conversion.

#### Claude's Tool Calling Implementation

Claude's tool calling has the following characteristics:

- **Tool Definition Format**: Specifies `name`, `description`, and `input_schema` for each tool in the `tools` array
- **Response Format**: Returned as a special block with `type: 'tool_use'` and stops with `stop_reason: 'tool_use'`
- **Tool Result Submission**: Included in user role messages as `type: 'tool_result'`
- **Special Streaming Handling**: Requires special logic to handle tool calls in streaming responses

```typescript
// Claude tool definition example
const tools = [
  {
    name: "randomInt",
    description: "Return a random integer from 0 to (max - 1)",
    input_schema: {
      type: "object",
      properties: {
        max: {
          type: "integer",
          description: "Upper bound (exclusive). Defaults to 100."
        }
      }
    }
  }
];

// Claude tool call response example
{
  id: "msg_abc123",
  model: "claude-haiku-4-5-20251001",
  role: "assistant",
  content: [
    { type: "text", text: "I'll generate a random number for you." },
    { 
      type: "tool_use", 
      id: "tu_abc123",
      name: "randomInt",
      input: { max: 10 }
    }
  ],
  stop_reason: "tool_use"
}

// Example with only tool use, no text content
{
  id: "msg_xyz789",
  model: "claude-haiku-4-5-20251001",
  role: "assistant",
  content: [
    { 
      type: "tool_use", 
      id: "tu_xyz789",
      name: "randomInt",
      input: { max: 100 }
    }
  ],
  stop_reason: "tool_use"
}

// Claude tool result submission example
{
  role: "user",
  content: [
    {
      type: "tool_result",
      tool_use_id: "tu_abc123",
      content: "7"
    }
  ]
}
```

When handling Claude's tool calls, AITuber OnAir Core processes Claude's unique format and abstracts the complex processing, especially during streaming responses. Special handling is included in the `runToolLoop` method.

#### Gemini's Tool Calling Implementation

Gemini's tool calling has the following characteristics:

- **Tool Definition Format**: Describes definitions in `functionDeclarations` within the `tools` array
- **Response Format**: Returned as content objects containing `functionCall` parts
- **Tool Result Submission**: Sent as `functionResponse` objects included in content parts
- **Compositional Calling**: Supports Compositional Function Calling

```typescript
// Gemini tool definition example
const tools = [
  {
    functionDeclarations: [
      {
        name: "randomInt",
        description: "Return a random integer from 0 to (max - 1)",
        parameters: {
          type: "object",
          properties: {
            max: {
              type: "integer",
              description: "Upper bound (exclusive). Defaults to 100."
            }
          }
        }
      }
    ]
  }
];

// Gemini tool call response example (note the deep structure)
{
  candidates: [
    {
      content: {
        parts: [
          {
            functionCall: {
              name: "randomInt",
              args: {
                max: 10
              }
            }
          }
        ]
      }
    }
  ]
}

// Compositional function calling example
{
  candidates: [
    {
      content: {
        parts: [
          {
            functionCall: {
              name: "randomInt",
              args: {
                max: 10
              }
            }
          },
          {
            functionCall: {
              name: "formatResult",
              args: {
                prefix: "Random number:",
                value: "<function_response:randomInt>"
              }
            }
          }
        ]
      }
    }
  ]
}

// Gemini tool result submission example
// Include functionResponse directly in content parts (SDK automatically sets the role)
{
  parts: [
    {
      functionResponse: {
        name: "randomInt",
        response: {
          value: "7"
        }
      }
    }
  ]
}

// When directly calling REST API, you might include role like this
{
  role: "function",
  parts: [
    {
      functionResponse: {
        name: "randomInt",
        response: {
          value: "7"
        }
      }
    }
  ]
}
```

When handling Gemini's tool calls, AITuber OnAir Core processes Gemini's complex response structure and tool result format. Special logic is needed to convert tool responses to the appropriate JSON format.

#### Streaming Implementation Differences

Each provider also has differences in how tool calls are processed during streaming responses:

1. **OpenAI**:
   - During streaming, delta updates are sent as `delta.tool_calls`
   - Requires accumulation to reconstruct complete tool call data

2. **Claude**:
   - SSE streaming uses special event types `content_block_delta` and `content_block_stop`
   - Sends `stop_reason: "tool_use"` when a tool call is completed
   - Requires a special parser to detect tool calls

3. **Gemini**:
   - During streaming, `functionCall` may be split across chunks
   - Requires buffering to reconstruct complete JSON structures

AITuber OnAir Core abstracts these streaming processing differences, allowing you to process tool calls and results with the same interface regardless of which provider you use.

### Key Differences and Abstraction Between Providers

AITuber OnAir Core abstracts the differences between these three providers and provides a unified interface:

1. **Input Format Differences**:
   - Each provider uses its own tool definition format
   - AITuber OnAir Core performs appropriate conversions internally and provides a common `ToolDefinition` interface

2. **Response Processing Differences**:
   - OpenAI uses `tool_calls` objects
   - Claude uses `tool_use` blocks
   - Gemini uses `functionCall` objects
   - AITuber OnAir Core processes each format and converts to unified `TOOL_USE` events

3. **Tool Result Submission Format Differences**:
   - Each provider accepts tool results in different formats
   - AITuber OnAir Core converts and sends in the appropriate format

4. **Streaming Processing Differences**:
   - Claude in particular requires special handling for tool calls during streaming
   - AITuber OnAir Core abstracts this and provides a consistent streaming experience across all providers

5. **Tool Call Iteration**:
   - The `runToolLoop` method is implemented according to each provider's characteristics, providing consistent tool iteration

Through these abstractions, developers can use tool functionality through AITuber OnAir Core's unified interface without worrying about the details of provider implementations. Even when switching providers, there's no need to change tool definition and processing code.

## Using MCP
AITuber OnAir Core allows you to integrate [MCP](https://modelcontextprotocol.io/introduction) using tool calls.

Here's an example of integration.  
The following is a simple sample that integrates an `MCP` that returns a random number.

```typescript
// mcpClient.ts
import { Client as MCPClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
  
let clientPromise: Promise<MCPClient> | null = null;
  
async function getMcpClient(): Promise<MCPClient> {
  if (clientPromise) return clientPromise;

  const client = new MCPClient({
    name: "random-int-server",
    version: "0.0.1",
  });
  const endpoint = import.meta.env.VITE_MCP_ENDPOINT as string;
  if (!endpoint) throw new Error("VITE_MCP_ENDPOINT is not defined");

  const transport = new StreamableHTTPClientTransport(new URL(endpoint));
  clientPromise = client.connect(transport).then(() => client);
  return clientPromise;
}

export function createMcpToolHandler<T extends { [key: string]: unknown } = any>(toolName: string) {
    return async (args: T): Promise<string> => {
      const client = await getMcpClient();
      const out = await client.callTool({ name: toolName, arguments: args });
      return (out.content as { text: string }[] | undefined)?.[0]?.text ?? "";
    };
  }
```

```typescript
import { createMcpToolHandler } from './mcpClient';

// tool definition
const randomIntTool: ToolDefinition<{ max: number }> = {
  name: 'randomInt',
  description:
    "Return a random integer from 0 (inclusive) up to, but not including, `max`. If `max` is omitted the default upper‑bound is 100.",
  parameters: {
    type: 'object',
    properties: {
      max: { type: 'integer', description: 'Exclusive upper bound for the random integer', minimum: 1 },
    },
    required: ['max'],
  },
};

// mcp tool handler
const randomIntHandler = createMcpToolHandler<{ max: number }>('randomInt');

// create options
const aituberOptions: AITuberOnAirCoreOptions = {
  chatProvider,
  apiKey: apiKey.trim(),
  model,
  chatOptions: {
    systemPrompt: systemPrompt.trim() || DEFAULT_SYSTEM_PROMPT,
    visionPrompt: visionPrompt.trim() || DEFAULT_VISION_PROMPT,
  },
  tools: [{ definition: randomIntTool, handler: randomIntHandler }],
  debug: true,
};

// create new instance
const newAITuber = new AITuberOnAirCore(aituberOptions);
```

## Using OpenAI Remote MCP

OpenAI's Responses API allows connecting to remote MCP servers. When you specify 
MCP server configurations via the `mcpServers` option, **AITuberOnAirCore** 
automatically switches to the Responses API endpoint for OpenAI.

```typescript
import {
  AITuberOnAirCore,
  AITuberOnAirCoreOptions,
  MCPServerConfig,
} from '@aituber-onair/core';

const mcpServers: MCPServerConfig[] = [
  {
    type: 'url',
    url: 'https://mcp-server.example.com/',
    name: 'example-mcp',
    require_approval: 'never', // Optional: 'always' | 'never'
    tool_configuration: { allowed_tools: ['example_tool'] },
    authorization_token: 'YOUR_TOKEN',
  },
];

const options: AITuberOnAirCoreOptions = {
  chatProvider: 'openai',
  apiKey: 'your-openai-api-key',
  model: 'gpt-4.1',
  mcpServers, // Automatically switches to Responses API when MCP servers are configured
};

const aituber = new AITuberOnAirCore(options);
```

**Note**: The `endpoint` configuration is OpenAI-specific and is automatically managed 
based on MCP server configuration. Other providers (Claude, Gemini) use their own 
fixed endpoints.

## Using Claude MCP Connector

AITuber OnAir Core supports Claude's Model Context Protocol (MCP) connector feature, allowing you to connect to remote MCP servers directly from the Messages API without a separate MCP client.

### Basic Usage

When using the Claude provider, you can specify MCP servers in the `mcpServers` option:

```typescript
import { AITuberOnAirCore, AITuberOnAirCoreOptions } from '@aituber-onair/core';
import { MCPServerConfig } from '@aituber-onair/core';

// Define MCP server configuration
const mcpServers: MCPServerConfig[] = [
  {
    type: 'url',
    url: 'https://mcp-server.example.com/sse',
    name: 'example-mcp',
    tool_configuration: {
      enabled: true,
      allowed_tools: ['example_tool_1', 'example_tool_2']
    },
    authorization_token: 'YOUR_TOKEN' // Optional, for OAuth-enabled servers
  }
];

// Create AITuberOnAirCore instance with MCP servers
const options: AITuberOnAirCoreOptions = {
  chatProvider: 'claude', // MCP is only supported with Claude
  apiKey: 'your-claude-api-key',
  model: 'claude-haiku-4-5-20251001',
  chatOptions: {
    systemPrompt: 'You are an AI streamer with access to remote tools via MCP.',
  },
  // Traditional tools (optional, can be used alongside MCP)
  tools: [
    {
      definition: {
        name: 'local_tool',
        description: 'A local tool',
        parameters: {
          type: 'object',
          properties: {
            input: { type: 'string', description: 'Input text' }
          }
        }
      },
      handler: async (input) => {
        return `Local result: ${input.input}`;
      }
    }
  ],
  // MCP servers configuration
  mcpServers: mcpServers,
  debug: true,
};

const aituber = new AITuberOnAirCore(options);
```

### Multiple MCP Servers

You can connect to multiple MCP servers by including multiple configurations:

```typescript
const mcpServers: MCPServerConfig[] = [
  {
    type: 'url',
    url: 'https://mcp-server-1.example.com/sse',
    name: 'server-1',
    authorization_token: 'TOKEN_1'
  },
  {
    type: 'url',
    url: 'https://mcp-server-2.example.com/sse',
    name: 'server-2',
    tool_configuration: {
      enabled: true,
      allowed_tools: ['specific_tool_1', 'specific_tool_2']
    }
  }
];
```

### OAuth Authentication

For MCP servers that require OAuth authentication, you can obtain an access token using the MCP inspector:

```bash
npx @modelcontextprotocol/inspector
```

Follow the OAuth flow in the inspector and copy the `access_token` value to use as the `authorization_token` in your configuration.

### Event Handling

MCP tool usage is handled through the same event system as traditional tools:

```typescript
// Listen for tool usage (includes both traditional tools and MCP tools)
aituber.on(AITuberOnAirCoreEvent.TOOL_USE, (toolBlocks) => {
  console.log('Tools used:', toolBlocks);
});

aituber.on(AITuberOnAirCoreEvent.TOOL_RESULT, (resultBlocks) => {
  console.log('Tool results:', resultBlocks);
});
```

### Limitations

- MCP connector is only available with the Claude provider
- Only HTTP-based MCP servers are supported (STDIO servers are not supported)
- Currently only tool calls are supported from the MCP specification
- Not available on Amazon Bedrock and Google Vertex

### Coexistence with Traditional Tools

MCP servers and traditional tool definitions can be used simultaneously. The AI can access both local tools and remote MCP tools seamlessly.

## Response Length Control

AITuber OnAir Core provides comprehensive response length control functionality, allowing you to fine-tune AI response lengths for both text chat and vision processing.

### Overview

Response length control helps you:
- **Optimize costs** by limiting token usage
- **Control response verbosity** for different scenarios
- **Maintain consistent response patterns** across your application
- **Separate control** for text chat and vision processing

### Configuration Options

You can control response length using two approaches:

#### 1. Direct Token Specification

Specify exact token limits directly:

```typescript
const options: AITuberOnAirCoreOptions = {
  chatOptions: {
    maxTokens: 150,         // Direct token limit for text chat
    visionMaxTokens: 200,   // Direct token limit for vision processing
  },
  // ... other options
};
```

#### 2. Preset Response Lengths

Use predefined presets for convenience:

```typescript
const options: AITuberOnAirCoreOptions = {
  chatOptions: {
    responseLength: 'medium',        // Preset for text chat
    visionResponseLength: 'long',    // Preset for vision processing
  },
  // ... other options
};
```

Base token budgets for the presets (providers may apply model-specific minimums
or use prompt instructions instead of hard limits):
- `'veryShort'`: 40 tokens - Brief, essential responses only
- `'short'`: 100 tokens - Concise but complete responses
- `'medium'`: 200 tokens - Balanced length for most scenarios
- `'long'`: 300 tokens - Detailed responses with context

### Priority System

For text chat, the following priority order applies:

1. `chatOptions.maxTokens`
2. `providerOptions.responseLength`
3. `chatOptions.responseLength`
4. Provider defaults

For local and self-hosted endpoints, token limits remain opt-in to avoid
truncating reasoning output. The `openai-compatible` provider does not inherit
`chatOptions.responseLength`; set `providerOptions.responseLength` or an explicit
`chatOptions.maxTokens` to request a limit.

### Vision-Specific Settings

Vision processing often requires different response lengths than text chat. You can configure them separately:

```typescript
const options: AITuberOnAirCoreOptions = {
  chatOptions: {
    // Text chat settings
    responseLength: 'short',      // Concise text responses
    
    // Vision processing settings
    visionResponseLength: 'long', // Detailed image descriptions
  },
};
```

Vision requests use `visionMaxTokens`, then `visionResponseLength`, then
`maxTokens`, and finally the provider's response-length setting or default.

### Dynamic Updates

Response length settings can be updated at runtime:

```typescript
aituber.updateChatOptions({
  responseLength: 'short',
  visionMaxTokens: 250,
});
```

Changing `responseLength` updates the provider while preserving chat history,
memory, tools, and event listeners. Provider overrides and the
`openai-compatible` exception still apply. Active chat, vision, and one-shot
requests finish before the replacement takes effect. Provider-owned sessions
(such as Gemini Nano persistent sessions) are recreated using Core's history.

### Usage Examples

#### Different Lengths for Different Scenarios

```typescript
// Short responses for quick interactions
const quickChat = new AITuberOnAirCore({
  chatOptions: {
    responseLength: 'veryShort',
  },
});

// Detailed responses for educational content
const educationalChat = new AITuberOnAirCore({
  chatOptions: {
    responseLength: 'long',
    visionResponseLength: 'long',
  },
});
```

#### Mixing Direct Values and Presets

```typescript
const options: AITuberOnAirCoreOptions = {
  chatOptions: {
    maxTokens: 120,                  // Direct value for text chat
    visionResponseLength: 'medium',  // Preset for vision
  },
};
```

### Provider Compatibility

Response length control is supported across all AI providers:
- **OpenAI**: Uses `max_tokens` parameter
- **Claude**: Uses `max_tokens` parameter  
- **Gemini**: Uses `maxOutputTokens` parameter

The implementation handles provider-specific differences automatically.

## Architecture

**AITuberOnAirCore** is designed with the following layered structure:

```
AITuberOnAirCore (Integration Layer)
    ├── ChatProcessor (Conversation handling)
    │     └── ChatService (AI Chat)
    ├── MemoryManager (Memory handling)
    │     └── Summarizer (Summarization)
    └── VoiceService (Speech processing)
          └── VoiceEngineAdapter (Speech Engine Interface)
                └── Various Speech Engines (VOICEVOX, OpenAI, etc.)
```

### Directory Structure

The source code is organized around the following directory structure:

```
src/
  ├── constants/             # Constants and configuration
  │     ├── index.ts         # Exported constants
  │     └── prompts.ts       # Default prompts and templates
  ├── core/                  # Core components
  │     ├── AITuberOnAirCore.ts
  │     ├── ChatProcessor.ts
  │     └── MemoryManager.ts
  ├── services/              # Service implementations
  │     ├── chat/            # Chat services
  │     │    ├── ChatService.ts            # Base interface
  │     │    ├── ChatServiceFactory.ts     # Factory for providers
  │     │    └── providers/                # AI provider implementations
  │     │         ├── ChatServiceProvider.ts  # Provider interface
  │     │         ├── claude/              # Claude-specific
  │     │         │    ├── ClaudeChatService.ts
  │     │         │    ├── ClaudeChatServiceProvider.ts
  │     │         │    └── ClaudeSummarizer.ts
  │     │         ├── gemini/              # Gemini-specific
  │     │         │    ├── GeminiChatService.ts
  │     │         │    ├── GeminiChatServiceProvider.ts
  │     │         │    └── GeminiSummarizer.ts
  │     │         └── openai/              # OpenAI-specific
  │     │              ├── OpenAIChatService.ts
  │     │              ├── OpenAIChatServiceProvider.ts
  │     │              └── OpenAISummarizer.ts
  │     ├── voice/           # Voice services
  │     │    ├── VoiceService.ts
  │     │    ├── VoiceEngineAdapter.ts
  │     │    └── engines/    # Voice engine implementations
  │     └── youtube/         # YouTube API integration
  │          └── YouTubeDataApiService.ts  # YouTube Data API client
  ├── types/                 # TypeScript type definitions
  └── utils/                 # Utilities and helpers
       ├── screenplay.ts     # Text and emotion processing
       └── storage.ts        # Storage utilities
```

## Main Components

### AITuberOnAirCore

This is the overall integration class, responsible for initializing and coordinating other components. It extends `EventEmitter` and emits events at various processing stages. In most cases, you will interact primarily with this class to use its features.

**Main methods** include:

- `processChat(text, options?)` – Process text input
- `processVisionChat(imageDataUrl, visionPrompt?, options?)` – Process image input (optionally pass a custom prompt)
- `stopSpeech()` – Stop speech playback
- `getChatHistory()` – Retrieve chat history
- `setChatHistory(messages)` – Set chat history from external source (e.g., for replay or migration)
- `clearChatHistory(options?)` – Clear chat history
- `updateVoiceService(options)` – Update speech settings
- `isMemoryEnabled()` – Check if memory functionality is enabled
- `generateOneShotContentFromHistory(prompt, messageHistory)` – Generate new content from a system prompt and provided message history (one-shot, no impact on internal chat history)
- `offAll()` – Remove all event listeners
- `dispose()` – Stop speech, release chat service resources (such as persistent Gemini Nano sessions), and remove all event listeners. Call it before discarding an instance, for example when recreating Core after a settings change

### ChatProcessor

The component that sends text input to an AI model (e.g., OpenAI GPT) and receives responses. It manages the conversation flow and supports streaming responses. It also handles emotion extraction from responses.

- `updateOptions(newOptions)` – Allows you to update settings at runtime

### MemoryManager

**MemoryManager is designed to prevent issues such as API token limits, increased costs, and slow responses that can occur when the chat log grows too large. When a certain time or message threshold is exceeded, older chat history is summarized and stored as short-, mid-, and long-term memory. This allows recent conversation to be sent as-is, while past context is provided as a summary, maintaining context for the AI while keeping API requests efficient.**

Handles conversational context. In long conversations, older messages are summarized and maintained as short-term (1 min), mid-term (4 min), and long-term (9 min) memory. This helps maintain consistency in AI responses.

- **Custom Settings**: 
  - `summaryPromptTemplate` can be customized for summarization (it uses a `{maxLength}` placeholder).

### VoiceService

Converts text to speech. It integrates with multiple external speech synthesis engines through the `VoiceEngineAdapter`.

#### speakTextWithOptions Method

The `AITuberOnAirCore` class provides a flexible `speakTextWithOptions` method for speech playback:

```typescript
// Example of speaking text with temporary settings
await aituberOnairCore.speakTextWithOptions('[happy] Hello, everyone watching!', {
  // Enable or disable avatar animation
  enableAnimation: true,
  
  // Temporarily override current speech settings
  temporaryVoiceOptions: {
    engineType: 'voicevox',
    speaker: '8',
    apiKey: 'YOUR_API_KEY'  // If required
  },
  
  // Specify the ID of the HTML audio element for playback
  audioElementId: 'custom-audio-player'
});
```

**Key Features**:

1. **Temporary Voice Settings**: Override current speech settings without permanently changing them.  
2. **Animation Control**: Control avatar animation with the `enableAnimation` option.  
3. **Flexible Audio Playback**: Play audio in a specified HTML audio element.  
4. **Automatic Emotion Extraction**: Extract emotion tags (e.g., `[happy]`) from text and provide them in the `SPEECH_START` event.

## Event System

**AITuberOnAirCore** emits the following events:

- `PROCESSING_START`: When processing begins  
- `PROCESSING_END`: When processing finishes  
- `ASSISTANT_PARTIAL`: Upon receiving partial responses from the assistant (streaming)  
- `ASSISTANT_RESPONSE`: Upon receiving a complete response (includes a screenplay object and rawText with emotion tags)  
- `SPEECH_START`: When speech playback starts (includes a screenplay object with emotion and rawText with emotion tags)  
- `SPEECH_END`: When speech playback ends  
- `TOOL_USE`: When the AI calls a tool (includes the name of the tool and its input parameters)  
- `TOOL_RESULT`: When a tool execution completes and returns a result  
- `ERROR`: When an error occurs  
- `CHAT_HISTORY_SET`: When chat history is set
- `CHAT_HISTORY_CLEARED`: When chat history is cleared
- `MEMORY_CREATED`: When a new memory is created
- `MEMORY_REMOVED`: When memory is removed
- `MEMORY_LOADED`: When memory is loaded from storage
- `MEMORY_SAVED`: When memory is saved to storage
- `STORAGE_CLEARED`: When storage is cleared

### Safely Handling Event Data

In particular, when implementing a listener for the `SPEECH_START` event, it is recommended to check if data is present:

```typescript
// Safe handling of SPEECH events
aituber.on(AITuberOnAirCoreEvent.SPEECH_START, (data) => {
  if (!data) {
    console.log('No data available');
    return;
  }
  
  const screenplay = data.screenplay;
  if (!screenplay) {
    console.log('No screenplay object');
    return;
  }
  
  const emotion = screenplay.emotion || 'neutral';
  console.log(`Speech started: Emotion = ${emotion}`);
  
  // Get original text with emotion tags
  console.log(`Original text: ${data.rawText}`);
  
  // Update UI or avatar animation
  updateUIWithEmotion(emotion);
});
```

### Emotion Handling

In a React application, you might use `useRef` to store the latest emotion data for immediate access:

```typescript
// Example in a React component
const [currentEmotion, setCurrentEmotion] = useState('neutral');
const emotionRef = useRef({ emotion: 'neutral', text: '' });

useEffect(() => {
  if (aituberOnairCore) {
    aituberOnairCore.on(AITuberOnAirCoreEvent.SPEECH_START, (data) => {
      if (data?.screenplay?.emotion) {
        setCurrentEmotion(data.screenplay.emotion);
        emotionRef.current = data.screenplay;
      }
    });
  }
}, [aituberOnairCore]);

// Use the ref for animation callbacks
const handleAnimation = () => {
  const emotion = emotionRef.current.emotion || 'neutral';
  // Perform animation based on emotion
};
```

### ChatProcessor Events

The internal `ChatProcessor` emits additional events:

- `chatLogUpdated`: Fired when the chat log is updated (e.g., when new messages are added or history is cleared).

You can access this event by referencing the `ChatProcessor` instance directly:

```typescript
// Example: using the chatLogUpdated event in ChatProcessor
const aituber = new AITuberOnAirCore(options);
const chatProcessor = aituber['chatProcessor']; // Accessing internal component

chatProcessor.on('chatLogUpdated', (chatLog) => {
  console.log('Chat log updated:', chatLog);
  
  // Example: Update UI
  updateChatDisplay(chatLog);
  
  // Example: Sync with an external system
  syncChatToExternalSystem(chatLog);
});
```

Possible use cases for `chatLogUpdated` include:

1. **Real-Time Chat UI Updates**  
   Reflect new messages or cleared logs in the UI immediately.
2. **External System Integration**  
   Save chat logs to a database or send them to an analytics service.
3. **Debugging & Monitoring**  
   Monitor changes in the chat log during development.

## Supported Speech Engines

**AITuberOnAirCore** supports the following speech engines:

- **VOICEVOX**: High-quality Japanese speech synthesis engine.  
- **VoicePeak**: Speech synthesis engine with rich emotional expression, supporting single-tag or weighted emotion overrides.  
- **AivisSpeech**: Speech synthesis using AI technology.  
- **Aivis Cloud**: High-quality Japanese text-to-speech service with SSML support, emotional intensity control, and multiple output formats (WAV, FLAC, MP3, AAC, Opus).
- **OpenAI TTS**: Text-to-speech API from OpenAI.
- **Gemini TTS**: Gemini API-based text-to-speech with style and audio-tag prompts. For the 3.1 and 2.5 TTS previews, the earliest shutdown is December 18, 2026. [Gemini deprecations](https://aistudio.google.com/docs/deprecations).
- **xAI TTS**: xAI text-to-speech with selectable codec, sample rate, and bit rate options.
- **Unreal Speech**: Unreal Speech v8 `/stream` endpoint with bitrate, speed, pitch, codec, and temperature options.
- **ElevenLabs**: ElevenLabs Text to Speech API with model, output format, language code, voice settings, and text normalization options.
- **Fish Audio**: Fish Audio one-shot, single-speaker TTS with explicit `s3-pro`, `drama-3`, and `drama-3-preview` model choices, S2 Pro by default, configurable output/latency options, and reference-voice list discovery.
- **Cartesia**: Cartesia synchronous TTS with Sonic 3.5 / 3.6, language/output controls, and voice-list discovery.
- **Deepgram Flux**: English/Japanese one-shot MP3 speech with a public voice catalog and optional speed control.
- **Inworld**: Inworld TTS REST API with selectable model, audio encoding, sample rate, bitrate, language, delivery mode, and temperature options.
- **Gradium**: Gradium REST TTS API with selectable preset voices, output format, temperature, similarity, padding, and rewrite-rule options.
- **OpenAI-Compatible TTS**: Self-hosted or third-party `/v1/audio/speech` compatible endpoints.
- **MiniMax**: Multi-language TTS using the current T2A v2 models and documented system voice presets. An API key is required; GroupId is a legacy optional query parameter.
- **Piper Plus**: Browser WASM TTS using ONNX Runtime Web and OpenJTalk assets for on-device synthesis.
- **Web Speech API**: Browser-native speech synthesis with runtime voice-list
  discovery and configurable rate, pitch, volume, and language. It plays audio
  directly through the browser and does not expose audio bytes, so the Core
  React examples do not support audio-buffer-based lip sync with this engine.
- **None**: No voice mode (no audio output).

You can dynamically switch the speech engine via `updateVoiceService`:

```typescript
// Example of switching speech engines
aituber.updateVoiceService({
  engineType: 'openai',
  speaker: 'alloy',
  apiKey: 'YOUR_OPENAI_API_KEY'
});
```

### Speech Chunking (Optional)

Speech synthesis can optionally split assistant responses into smaller chunks so
that playback starts sooner for long messages. Chunking is **disabled by
default** to preserve the previous behaviour (one TTS request per response).

You can enable and configure it when creating `AITuberOnAirCore`:

```ts
const aituber = new AITuberOnAirCore({
  // ... existing options ...
  speechChunking: {
    enabled: true,
    // Minimum "word" count before a new chunk is started. Japanese text falls
    // back to character counts when spaces are not present.
    minWords: 40,
    // Pick a preset for punctuation detection (ja | en | ko | zh | all)
    locale: 'ja',
    // Or override with your own separator characters
    // separators: ['.', '!', '?'],
  },
});
```

- When enabled, the core splits text at punctuation (`。！？!?` and commas) and
  merges adjacent segments until the `minWords` threshold is reached. This keeps
  the number of TTS requests manageable while still reducing perceived
  latency.
- Setting `minWords` to `0` (or omitting it) keeps the raw punctuation-based
  segments and simply streams them in order.
- You can toggle the behaviour at runtime, for example when the viewer switches
  between local and cloud TTS engines:

```ts
aituber.updateSpeechChunking({ enabled: false });
aituber.updateSpeechChunking({
  enabled: true,
  minWords: 25,
  locale: 'en',
  separators: ['.', '!', '?'],
});
```

### Custom API Endpoints

For locally hosted or overridable voice engines (VOICEVOX, VoicePeak, AivisSpeech, OpenAI-Compatible TTS, Unreal Speech, ElevenLabs, Inworld, Gradium), you can specify custom API endpoint URLs:

```typescript
// Example of setting custom API endpoints
aituber.updateVoiceService({
  engineType: 'voicevox',
  speaker: '1',
  // Custom endpoint for a self-hosted or alternative VOICEVOX server
  voicevoxApiUrl: 'http://custom-voicevox-server:50021'
});

// Example for VoicePeak
aituber.updateVoiceService({
  engineType: 'voicepeak',
  speaker: '2',
  voicepeakApiUrl: 'http://custom-voicepeak-server:20202',
  voicepeakEmotion: { happy: 40, fun: 60 },
  voicepeakSpeed: 140,
  voicepeakPitch: 20,
});

// Example for AivisSpeech
aituber.updateVoiceService({
  engineType: 'aivisSpeech',
  speaker: '3',
  aivisSpeechApiUrl: 'http://custom-aivis-server:10101'
});

// Example for OpenAI-compatible TTS
aituber.updateVoiceService({
  engineType: 'openaiCompatible',
  openAiCompatibleApiUrl: 'http://localhost:8880/v1/audio/speech',
  openAiCompatibleModel: 'your-model-id',
  openAiCompatibleSpeed: 1.1
});

// Example for Aivis Cloud (high-quality Japanese TTS with SSML support)
aituber.updateVoiceService({
  engineType: 'aivisCloud',
  speaker: 'YOUR_SPEAKER_UUID', // Speaker UUID from Aivis Cloud
  apiKey: 'YOUR_AIVIS_CLOUD_API_KEY',
  // Optional parameters for advanced control
  emotionalIntensity: 1.0,     // 0.0-2.0 range for emotional expression
  speakingRate: 1.0,           // 0.5-2.0 range for speaking speed
  outputFormat: 'wav'          // wav, flac, mp3, aac, opus
});

// Example for MiniMax (simplified configuration)
aituber.updateVoiceService({
  engineType: 'minimax',
  speaker: 'Japanese_IntellectualSenior', // or another system voice preset
  apiKey: 'YOUR_MINIMAX_API_KEY',
  groupId: 'YOUR_GROUP_ID',  // Legacy optional query parameter
  endpoint: 'global'         // Optional: 'global' (default) or 'china'
});

// Example for Unreal Speech
aituber.updateVoiceService({
  engineType: 'unrealSpeech',
  speaker: 'af_bella',
  apiKey: 'YOUR_UNREAL_SPEECH_API_KEY',
  unrealSpeechBitrate: '192k',
  unrealSpeechCodec: 'libmp3lame',
  unrealSpeechSpeed: 0.3,
});

// Example for ElevenLabs
aituber.updateVoiceService({
  engineType: 'elevenLabs',
  speaker: 'YOUR_ELEVENLABS_VOICE_ID',
  apiKey: 'YOUR_ELEVENLABS_API_KEY',
  elevenLabsModel: 'eleven_flash_v2_5',
  elevenLabsOutputFormat: 'mp3_44100_128',
  elevenLabsLanguageCode: 'ja',
});

// MiniMax GroupId is a legacy optional query parameter.
// MiniMax also supports region-specific endpoints:
// - 'global': For international users (default)
// - 'china': For users in mainland China
```

This is useful when running voice engines on different ports or remote servers.

## AI Provider System

AITuber OnAir Core adopts an extensible provider system, enabling integration with various AI APIs.
Currently, OpenAI API, OpenAI-compatible APIs, Gemini API, Gemini Nano
(Chrome Built-in AI), Claude API, xAI API, Z.ai API, Kimi API, and OpenRouter
API, DeepSeek API, Mistral API, Sakana AI, Sarashina, and PLaMo are available. If you
would like to use any other API, please submit a PR or send us a message.

### Available Providers

Currently, the following AI provider is built-in:

- **OpenAI**: Supports models like GPT-6.2 Sol/Astra, GPT-6.1 Sol/Terra, GPT-6 Astra/Sol/Luna, GPT-5 family (Nano/Mini/Standard/5.1/5.4/5.5/5.6 Sol/Terra/Luna/5.4 Mini/5.4 Nano/5.4 Pro), GPT-4.1 (including Mini/Nano), GPT-4o, GPT-4o-mini, O3-mini, o1, o1-mini. GPT-5.6 models also support `max` reasoning effort. GPT-6.2 exposes only `low` (default) and `medium`.
- **Gemini**: Supports models like Gemini 3.8 Flash, Gemini 3.7 Flash, Gemini 3.6 Flash, Gemini 3.5 Flash / Flash-Lite, Gemini 3.1 Flash-Lite, Gemini 3.1 Pro Preview, Gemini 3 Flash Preview, Gemini 2.5 Pro, Gemini 2.5 Flash, Gemini 2.5 Flash Lite, Gemma 4 31B IT, and Gemma 4 26B A4B IT. Gemini 3 Flash-family models support configurable `reasoning_effort`; Gemini 3.8 Flash and Gemini 3.7 Flash start at `low`, while earlier Flash models start at `minimal` and Pro models at `low`. Gemini 3.8 Flash also supports Vision and tool calling through the native Gemini provider. Gemini 2.5 continues to use `thinkingBudget` instead.
- **Gemini Nano**: Supports the built-in Chrome `gemini-nano` model without an API key (Chrome 138+ with Prompt API flags enabled)
- **Claude**: Supports current Claude API model IDs including Claude Haiku 5.5, Claude Fable 5, Claude Opus 5, Claude Sonnet 5, Claude Opus 4.8, Claude Opus 4.7, Claude Opus 4.6, Claude Opus 4.5, Claude Sonnet 4.6, Claude Sonnet 4.5, and Claude Haiku 4.5. Retired IDs remain exported for source compatibility but are not advertised in selectors. Supported models accept `reasoning_effort`, which maps to Anthropic's `output_config.effort`; the package defaults these models to `low` (the API default is `high`).
- **xAI**: Supports Grok 4.6, Grok 4.5, Grok 4.3, and Grok 4.20 model families. Grok 4.6 supports `low`, `medium`, `high`, and `xhigh` reasoning effort and defaults to `low`; Grok 4.5 also defaults to `low`, while Grok 4.3 defaults to `none` for lower latency. Retired Grok 4.1 Fast IDs remain compatibility exports only.
- **DeepSeek**: Supports DeepSeek V4 Flash, DeepSeek V4 Pro, and the vision-capable DeepSeek V4 Flash Vision Exp through the first-class `deepseek` provider. These models expose model-aware `reasoning_effort`; Core keeps Chat's low-latency `none` default, while higher supported efforts remain selectable. Thinking and tool calling cannot currently be combined in one request.
- **Mistral**: Supports the vision-capable Ministral 3 family (`ministral-3b-2512`, `ministral-8b-2512`, `ministral-14b-2512`) and current Mistral generalist models such as `mistral-small-latest`, `zai-glm-5-3-flash`, and `mistral-large-latest`, including adjustable reasoning for supported models. Mistral Large 4 (`mistral-large-4-0`) is generally available; its reasoning levels are not exposed by this package. Mistral-hosted DeepSeek V4.1 Flash 1017 (`deepseek-v4-1-flash-1017`) is an image-capable public preview without reasoning controls.
Providers whose APIs must not be called directly from this browser example are
shown disabled: currently Sakana AI and Sarashina. Sarashina API keys must stay
on a protected backend; use a Node/backend integration.

- **Sakana AI**: Supports Fugu (`fugu`), the exact Fugu Ultra v1.1 ID (`fugu-ultra-v1.1`), and the Japanese-focused, vision-capable Sakana Namazu (`sakana-namazu`) through the first-class `sakana` provider. Namazu disables optional thinking by default for responsive chat and can enable it explicitly through chat template options. Older aliases remain compatibility exports. Browser examples show this provider as disabled because direct browser requests can fail with CORS; use Node.js or a backend proxy.
- **Sarashina**: Backend-only free-beta text, streaming and tool calls. Nano is the lightweight chat default; Mini and Mini Thinking are explicit options. Its API keys must remain server-side, so direct-browser examples show it disabled. Keep returned assistant reasoning state unchanged for continuation. See [API docs](https://docs.sarashina.ai/) and [data-use terms](https://sarashina.ai/terms).
- **PLaMo**: Defaults to `plamo-3.1-prime`. You can explicitly select `plamo-3.0-prime` until its scheduled retirement on January 31, 2027. Retired PLaMo 2.2 Prime remains a compatibility export.
- **Z.ai**: Supports GLM-5.3, the vision-capable GLM-5.3 Flash, GLM-5.2, GLM-5.1, GLM-5/GLM-5-Turbo (text-only), GLM-5V-Turbo (vision), GLM-4.7, GLM-4.7 Flash/FlashX, GLM-4.6, GLM-4.6V, and GLM-4.6V Flash/FlashX. GLM-5.3 models always use thinking, expose only `low`, `high`, and `max`, and default to the minimum `low` level for responsive chat. GLM-5.2 continues to default to `none`.
- **Kimi**: Kimi K3.1 Pro (`kimi-k3.1-pro`, default), K3.1 Pro Highspeed, and K3 support vision and `low` / `high` / `max` reasoning. The package defaults to `low`; the API defaults to `max`. Deprecated K2 constants remain exported for saved configurations. Optional K2 thinking defaults to disabled; K2.7 Code models require thinking.
- **OpenRouter**: Supports a curated OpenRouter model list, including Auto Router and Auto Router Beta, Fusion, latest-family aliases, OpenAI GPT-5.6, Claude Fable 5 / Sonnet 5 / Opus 5 / Opus 4.8, Gemini 3.7/3.6/3.5, Z.ai GLM-5.3 / GLM-5.3 Flash / GLM-5.2, xAI Grok 4.6/4.5, Kimi K3 / Kimi K2.6, Qwen3.8 Flash, KAT-Coder V2.5, and DeepSeek V4 Flash / V4 Flash Vision Exp / V4 Pro 0813. Model-aware vision and reasoning controls use Chat's current per-model values and low-latency defaults; catalog-absent IDs remain compatibility exports but are not advertised.
- **OpenAI-Compatible**: Supports arbitrary OpenAI-compatible Chat Completions endpoints; vision capability is treated as unknown until the target endpoint/model responds

For OpenRouter free-tier discovery, you can also use
`refreshOpenRouterFreeModels` via `@aituber-onair/core`
(re-exported from `@aituber-onair/chat`).

### Specifying a Provider

You can specify the provider when instantiating `AITuberOnAirCore`:

```typescript
const aituberCore = new AITuberOnAirCore({
  chatProvider: 'openai',  // Provider name
  apiKey: 'your-api-key',
  model: 'gpt-4o-mini',    // Optional (if omitted, the default model 'gpt-4o-mini' will be used)
  // Other options...
});
```

### Model-Specific Feature Limitations

Different AI models support different features. For example:

- **GPT-4o**, **GPT-4o-mini**: Support both text chat and image processing (Vision)
- **O3-mini**: Supports text chat only (does not support image processing)
- **GPT-5.4 Pro**: Uses Responses API only (Chat Completions API is not available)
- **GPT-5.5 Pro**: Not included in supported models because OpenAI documents it as non-streaming, while the standard chat flow expects streaming support

When selecting a model, be aware of these limitations. Attempting to use unsupported features will result in an explicit error.

For `openai-compatible`, vision support is treated as `unknown` because the
library cannot pre-validate arbitrary local/self-hosted endpoints. Image
requests are allowed, but unsupported endpoint/model combinations will fail at
runtime with the upstream API error.

**Note**: If you don't specify a model, the default model used is 'gpt-4o-mini'. This model supports both text chat and image processing.

### Using Different Models Together

If you want to use different models for text chat and image processing, you can use the `visionModel` option:

```typescript
const aituberCore = new AITuberOnAirCore({
  apiKey: 'your-api-key',
  chatProvider: 'openai',
  model: 'o3-mini',       // For text chat 
  visionModel: 'gpt-4o',  // For image processing
  // Other options...
});
```

This allows for optimizations such as using a lightweight model for text chat and a more powerful model only when image processing is needed.

Note: When specifying a `visionModel`, ensure it supports vision capabilities.
Built-in providers are validated during initialization. For
`openai-compatible`, support is treated as unknown, so the request is allowed
and the endpoint may reject it at runtime if vision is unsupported.

If you need to surface this in your own UI, `@aituber-onair/core` re-exports
the chat capability helpers:

```typescript
import { ChatServiceFactory, type VisionSupportLevel } from '@aituber-onair/core';

const visionSupport: VisionSupportLevel =
  ChatServiceFactory.getVisionSupportLevelForModel(
    'openai-compatible',
    'local-model',
  );
// 'supported' | 'unsupported' | 'unknown'
```

### Retrieving Providers & Models

You can programmatically retrieve available providers and their supported models:

```typescript
// Get all available providers
const providers = AITuberOnAirCore.getAvailableProviders();

// Get supported models for a specific provider
const models = AITuberOnAirCore.getSupportedModels('openai');
```

### Creating a Custom Provider

To add a new AI provider, implement the `ChatServiceProvider` interface in a custom class and register it with the `ChatServiceFactory`:

```typescript
import { ChatServiceFactory } from 'aituber-onair-core';
import { MyCustomProvider } from './MyCustomProvider';

// Register the custom provider
ChatServiceFactory.registerProvider(new MyCustomProvider());

// Use the registered provider
const aituberCore = new AITuberOnAirCore({
  chatProvider: 'myCustomProvider',
  apiKey: 'your-api-key',
  // Other options...
});
```

## Agent SDK providers (Codex / Claude Agent SDK / Copilot)

Agent SDK providers use local subscription authentication instead of API keys.
They are available from the Node.js-only `@aituber-onair/core/agent` entry and
are kept out of the main entry so browser applications do not load or register
them.

The `./agent` subpath is resolved through package `exports`. TypeScript
consumers must use `moduleResolution: "node16"`, `"nodenext"`, or `"bundler"`;
legacy `"node"` resolution cannot resolve it. This is the same requirement as
`@aituber-onair/chat/agent`.

Install only the SDK package that matches the provider your application uses:

```bash
npm install @aituber-onair/core @openai/codex-sdk
# or
npm install @aituber-onair/core @anthropic-ai/claude-agent-sdk
# or
npm install @aituber-onair/core @github/copilot-sdk
```

The current provider-to-package mappings are `codex-sdk` to
`@openai/codex-sdk`, `claude-agent-sdk` to
`@anthropic-ai/claude-agent-sdk`, and `copilot-sdk` to
`@github/copilot-sdk`. These SDKs are loaded dynamically and are not
dependencies of `@aituber-onair/core`.

Use `createAgentChatService` when you only need a standalone chat service:

```typescript
import { createAgentChatService } from '@aituber-onair/core/agent';

const service = createAgentChatService('codex-sdk', {
  workingDirectory: process.cwd(),
  skipGitRepoCheck: true,
});

const result = await service.chatOnce(
  [{ role: 'user', content: 'Give me one short news headline.' }],
  false,
);
```

The same entry registers the providers for `AITuberOnAirCore`, so the full
Core flow does not need an API key:

```typescript
import { AITuberOnAirCore } from '@aituber-onair/core/agent';

const core = new AITuberOnAirCore({
  chatProvider: 'codex-sdk',
  chatOptions: {
    systemPrompt: 'You are a concise news presenter.',
  },
  providerOptions: {
    workingDirectory: process.cwd(),
    skipGitRepoCheck: true,
  },
  voiceOptions: {
    engineType: 'aivisSpeech',
    speaker: '888753760',
  },
});

await core.processChat('What should we cover today?');
```

Current limitations apply to the Agent SDK provider group as a whole: it is
Node.js-only and text-only, and Core tools, vision chat, and MCP servers are not
supported. Streaming capability follows the underlying chat provider metadata;
currently Codex SDK returns a completed response, while Claude Agent SDK and
Copilot SDK can forward partial text when their SDKs emit it. Core memory
summarization is not supported with Agent SDK providers; enabling
`memoryOptions.enableSummarization` throws a clear initialization error.
Missing SDK packages or unavailable local authentication are reported at
runtime with the underlying SDK error details.

## Memory & Persistence

**AITuberOnAirCore** includes a memory feature that maintains the context of long-running conversations. The AI summarizes older messages, preserving short-, mid-, and long-term context for more coherent responses.

For API-based providers, memory summaries use the same chat provider, model,
endpoint, and API key as normal chat.

### External memory for individual viewers

Pass a `CoreMemoryProvider` to recall context before each reply and receive the completed turn after `assistantResponse`. This also works with Agent SDK providers. Core has no runtime dependency on `@aituber-onair/memory`. To use its adapter, install both packages in your app. This Node.js example recalls a saved profile. To extract memories after replies, also pass an `AsyncMemoryPipeline` as `pipeline` to `createCoreMemoryProvider`.

```ts
import { AITuberOnAirCore } from '@aituber-onair/core';
import { createCoreMemoryProvider, PersonalMemoryEngine } from '@aituber-onair/memory';

const engine = new PersonalMemoryEngine();
await engine.upsertProfile({
  scope: 'viewer', entityId: 'A', key: 'instrument', value: 'piano',
});

const core = new AITuberOnAirCore({
  apiKey: process.env.OPENAI_API_KEY,
  chatOptions: { systemPrompt: 'You host a music show.' },
  memoryProvider: createCoreMemoryProvider({
    engine,
    defaultScope: 'viewer',
    recallOptions: { scopes: ['viewer'], maxItems: 4 },
  }),
});

await core.processChat('Any jazz recommendations?', { entityId: 'A' });
core.clearChatHistory();
await core.processChat('What did we discuss?', { entityId: 'B' });
```

Supply a trusted `entityId` on **every turn**, including `processVisionChat(imageDataUrl, prompt, { entityId: 'A' })`. Without an ID or a configured fallback, the adapter can search across viewers. The ID scopes external memory only. A Core instance shares its chat log and built-in summaries, so use separate instances for concurrent private conversations.

`clearChatHistory()` clears the chat log and built-in `MemoryManager` summaries and retains external memory by default. `clearChatHistory({ clearMemoryProvider: true })` also calls the provider's optional `clear()`. **This adapter clears the entire engine for all viewers.** Set `clearMemoryProviderOnReset: true` in the constructor to opt in by default. Pass `{ clearMemoryProvider: false }` to override it for one reset. The method returns immediately and reports provider failures via `AITuberOnAirCoreEvent.ERROR`.

### Memory Types

There are three types of memory:

1. **Short-Term Memory**  
   - Generated **1 minute** after the conversation starts  
   - Holds recent conversation details

2. **Mid-Term Memory**  
   - Generated **4 minutes** after the conversation starts  
   - Holds slightly broader summaries of the conversation

3. **Long-Term Memory**  
   - Generated **9 minutes** after the conversation starts  
   - Holds key themes and important information from the overall conversation

These memory records are automatically included in the AI prompts, helping the AI respond consistently over time.

### Memory Persistence

AITuberOnAirCore has a pluggable design for memory persistence, so that the conversation context can be retained even if the application is restarted.

#### MemoryStorage Interface

Persistence is provided through the abstract `MemoryStorage` interface:

```typescript
interface MemoryStorage {
  load(): Promise<MemoryRecord[]>;
  save(records: MemoryRecord[]): Promise<void>;
  clear(): Promise<void>;
}
```

#### Default Implementations

1. **LocalStorageMemoryStorage**  
   - Uses the browser's LocalStorage  
   - Simple solution (subject to storage limits)

2. **IndexedDBMemoryStorage** (Planned)  
   - Uses the browser's IndexedDB  
   - Supports larger capacity and more complex data structures

#### Custom Storage Implementations

To create your own storage implementation, simply implement the `MemoryStorage` interface:

```typescript
class CustomMemoryStorage implements MemoryStorage {
  async load(): Promise<MemoryRecord[]> {
    // Load records from a custom storage
    return customStorage.getItems();
  }
  
  async save(records: MemoryRecord[]): Promise<void> {
    // Save records to a custom storage
    await customStorage.setItems(records);
  }
  
  async clear(): Promise<void> {
    // Clear records in a custom storage
    await customStorage.clear();
  }
}
```

### Configuring the Memory Feature

Enable the memory feature and set up persistence when initializing **AITuberOnAirCore**:

```typescript
import { AITuberOnAirCore } from './lib/aituber-onair-core';
import { createMemoryStorage } from './lib/aituber-onair-core/utils/storage';

// Create a memory storage (LocalStorage example)
const memoryStorage = createMemoryStorage('myapp.aiMemoryRecords');

// Initialize AITuberOnAirCore
const aiTuber = new AITuberOnAirCore({
  // Other options...
  
  // Memory options
  memoryOptions: {
    enableSummarization: true,
    shortTermDuration: 60 * 1000,     // 1 minute (ms)
    midTermDuration: 4 * 60 * 1000,   // 4 minutes
    longTermDuration: 9 * 60 * 1000,  // 9 minutes
    maxMessagesBeforeSummarization: 20,
    maxSummaryLength: 256,
    memoryRetentionPeriod: 60 * 60 * 1000, // 1 hour
  },
  
  // Memory storage
  memoryStorage: memoryStorage,
});
```

### Memory-Related Events

The memory feature triggers the following events:

- `memoriesLoaded`: When memory is loaded from storage (corresponds to AITuberOnAirCoreEvent.MEMORY_LOADED)
- `memoryCreated`: When a new memory record is created (corresponds to AITuberOnAirCoreEvent.MEMORY_CREATED)
- `memoriesRemoved`: When a memory record is deleted (corresponds to AITuberOnAirCoreEvent.MEMORY_REMOVED)
- `memoriesSaved`: When memory records are saved to storage (corresponds to AITuberOnAirCoreEvent.MEMORY_SAVED)
- `storageCleared`: When the storage is cleared (corresponds to AITuberOnAirCoreEvent.STORAGE_CLEARED)

These events are emitted by the `MemoryManager` instance internally, but in the latest version, the same events are also emitted by AITuberOnAirCore, so it's recommended to use the AITuberOnAirCore events.

#### Using AITuberOnAirCore Events

AITuberOnAirCore emits memory-related events that you can use directly:

```typescript
// Example of setting up memory and chat history related event listeners
aituber.on(AITuberOnAirCoreEvent.CHAT_HISTORY_SET, (messages) => {
  console.log('Chat history set:', messages.length);
  // Update UI, etc.
});

aituber.on(AITuberOnAirCoreEvent.CHAT_HISTORY_CLEARED, () => {
  console.log('Chat history cleared');
  // Clear UI, etc.
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_CREATED, (memory) => {
  console.log(`New memory created: ${memory.type}`);
  // Display memory creation notification, etc.
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_REMOVED, (memoryIds) => {
  console.log('Memory removed:', memoryIds);
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_LOADED, (memories) => {
  console.log('Memory loaded:', memories.length);
  // Display loaded memory information, etc.
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_SAVED, (memories) => {
  console.log('Memory saved:', memories.length);
  // Display save confirmation, etc.
});

aituber.on(AITuberOnAirCoreEvent.STORAGE_CLEARED, () => {
  console.log('Storage cleared');
});
```

You can use these events to reflect memory state changes in your UI, display debug information, or trigger other actions.

### Memory Cleanup

Over time, memory records may grow and consume storage space. **AITuberOnAirCore** automatically removes old memories beyond the set retention period (default is 1 hour).

- `cleanupOldMemories` is invoked automatically during user input processing.  
- You can manually trigger a cleanup if necessary.

```typescript
// Clear chat history and built-in summaries
aiTuber.clearChatHistory();

// Or access the memory manager directly (not recommended for production)
const memoryManager = aiTuber['memoryManager'];
if (memoryManager) {
  await memoryManager.cleanupOldMemories();
}
```

## Examples

- [Biim-style explainer video (Node)](./examples/node-biim-explainer/README.md): JSON timelines with one or two characters, video/image slots, information panels, and MP4 output.
- [Yukkuri explainer video (Node)](./examples/node-yukkuri-explainer/README.md): two-character JSON conversations rendered to MP4.
- [All runnable examples](../../docs/examples.md)

### Vision (Image) Input Processing

```typescript
// Obtain image data URL (e.g., via camera capture)
const imageDataUrl = captureScreenshot();

// Basic vision processing with default prompt
await aituber.processVisionChat(imageDataUrl);

// Vision processing with a custom prompt
await aituber.processVisionChat(
  imageDataUrl,
  'Analyze the broadcast screen and provide entertaining comments for viewers.'
);
```

### Custom Summarization Prompts

```typescript
// Using a custom summarization prompt
const aiTuberCore = new AITuberOnAirCore({
  openAiKey: 'your_api_key',
  chatOptions: { /* ... */ },
  memoryOptions: {
    enableSummarization: true,
    // Other memory settings
    summaryPromptTemplate: 'Please summarize the following conversation in under {maxLength} characters, highlighting the key points.',
  },
  });
```

### Generating One-Shot Content from Chat History

The `generateOneShotContentFromHistory` method allows you to generate standalone content based on a provided message history without affecting the internal chat history. This is perfect for creating blog posts, reports, summaries, or other content derived from existing conversations.

```typescript
// Define the conversation history you want to use
const conversationHistory: Message[] = [
  { role: 'user', content: 'How was the show today?', timestamp: Date.now() },
  { role: 'assistant', content: 'It went fantastic! We had over 1000 viewers.', timestamp: Date.now() },
  { role: 'user', content: 'What was the most popular segment?', timestamp: Date.now() },
  { role: 'assistant', content: 'The cooking segment got the most engagement!', timestamp: Date.now() },
];

// Generate a blog post from the conversation
const blogPost = await aituber.generateOneShotContentFromHistory(
  'Write a short blog post summarizing this conversation about a live streaming show.',
  conversationHistory
);
console.log(blogPost);

// Generate a summary report
const summary = await aituber.generateOneShotContentFromHistory(
  'Create a brief summary report highlighting the key points from this conversation.',
  conversationHistory
);
console.log(summary);

// Generate social media content
const snsPost = await aituber.generateOneShotContentFromHistory(
  'Create a social media content celebrating the success of today\'s show based on this conversation.',
  conversationHistory
);
console.log(snsPost);
```

**Key Benefits:**
- **Isolated Operation**: Does not modify or interfere with the current chat session
- **Flexible Input**: Works with any message history array
- **Multiple Use Cases**: Blog posts, reports, summaries, social media content, etc.
- **Reusable**: Can be called multiple times with different prompts and histories

### Synchronized Speech Playback

```typescript
// Example of waiting for speech playback to finish (using handleSpeakAi)
async function playSequentially() {
  // Wait for the listener's speech playback
  await handleSpeakAi(
    listenerScreenplay,
    listenerVoiceType,
    listenerSpeaker,
    openAiKey
  );
  
  console.log('Listener speech playback has finished');
  
  // AI avatar response
  await aituber.processChat('Hello, any updates on the show so far?');
}
```

## Integration with Existing Applications

AITuberOnAirCore can be integrated into existing applications relatively easily. For example:

1. Initialize with relevant API keys or settings at application startup.  
2. Set up event listeners to handle various stages of processing.  
3. Call the appropriate methods (`processChat`, `processVisionChat`, etc.) when a user or vision input occurs.

```typescript
// Example in App.tsx
useEffect(() => {
  // If AITuberOnAirCore is already initialized, set up event listeners
  if (aituberOnairCore) {
    // Clear old listeners
    aituberOnairCore.offAll();
    
    // Register new listeners
    aituberOnairCore.on(AITuberOnAirCoreEvent.PROCESSING_START, () => {
      setChatProcessing(true);
      setAssistantMessage('Loading...');
    });

    aituberOnairCore.on(AITuberOnAirCoreEvent.ASSISTANT_PARTIAL, (text) => {
      setAssistantMessage((prev) => {
        if (prev === 'Loading...') return text;
        return prev + text;
      });
    });
    
    // Other event listeners...
  }
}, [aituberOnairCore]);
```

In real-world applications, you might update the speech engine settings when the user changes preferences, toggle the memory feature on or off, and so on. Though optimized for AITuber OnAir, it's flexible enough to be embedded into custom AITuber apps.

## Testing & Development

**AITuberOnAirCore** includes a comprehensive test suite to ensure quality and stability.

### Test Structure

Tests are organized in the following directory structure:

```
tests/
├── core/         # Tests for core components
├── services/     # Tests for services (speech, chat, etc.)
├── utils/        # Tests for utility functions
└── README.md     # Detailed info on the test structure
```

### Naming Conventions

- Test files use the `.test.ts` suffix (e.g., `AITuberOnAirCore.test.ts`).  
- There should be a corresponding test file for each source file.

### Running Tests

The test framework uses **Vitest**:

```bash
# Navigate to the AITuberOnAirCore root directory
cd src/lib/aituber-onair-core

# Run all tests
npm test

# Watch mode (automatically reruns tests on file changes)
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Writing Tests

Follow these guidelines:

1. Use the Arrange-Act-Assert pattern.  
2. Properly mock external dependencies.  
3. Keep tests isolated and independent.  
4. Test both success and error cases.

**Example**:

```typescript
import { describe, it, expect } from 'vitest';
import { AITuberOnAirCore } from '../../core/AITuberOnAirCore';

describe('AITuberOnAirCore', () => {
  describe('constructor', () => {
    it('initializes properly with valid options', () => {
      // Arrange
      const options = { /* ... */ };
      
      // Act
      const instance = new AITuberOnAirCore(options);
      
      // Assert
      expect(instance).toBeDefined();
    });
  });
});
```

### Coverage Requirements

Particularly high test coverage is sought for:

- Core functionality  
- Public APIs  
- Edge cases  
- Error handling

### Setting Up the Development Environment

You will need:

1. Node.js (version 20 or higher)  
2. npm (version 10 or higher)

```bash
# Install dependencies
npm install

# Run the test suite
npm test
```

## Migration Guide for Memory Events

### Changes in v0.8.0

In version 0.8.0, we've unified the event system by forwarding all memory-related events from the internal `MemoryManager` component to the main `AITuberOnAirCore` instance. This creates a more consistent API where all events can be listened to in one place.

### What Changed

- Previously: Memory-related events (`memoriesLoaded`, `memoryCreated`, etc.) were only emitted by the internal `MemoryManager` instance, requiring direct access to this component.
- Now: These events are also emitted as standardized `AITuberOnAirCoreEvent` enum values from the main `AITuberOnAirCore` instance.

### How to Migrate

If you were previously accessing the `MemoryManager` directly to listen for memory events:

```typescript
// Old approach (deprecated)
const memoryManager = aituber['memoryManager'];
if (memoryManager) {
  memoryManager.on('memoriesLoaded', (memories) => {
    console.log('Memories loaded:', memories.length);
  });
}
```

Update your code to use the main AITuberOnAirCore instance:

```typescript
// New approach (recommended)
aituber.on(AITuberOnAirCoreEvent.MEMORY_LOADED, (memories) => {
  console.log('Memories loaded:', memories.length);
});
```

### Event Mapping

Here's how the internal MemoryManager events map to AITuberOnAirCoreEvent values:

| MemoryManager Event  | AITuberOnAirCoreEvent   |
|----------------------|-------------------------|
| `memoriesLoaded`     | `MEMORY_LOADED`         |
| `memoryCreated`      | `MEMORY_CREATED`        |
| `memoriesRemoved`    | `MEMORY_REMOVED`        |
| `memoriesSaved`      | `MEMORY_SAVED`          |
| `storageCleared`     | `STORAGE_CLEARED`       |

Additionally, these new events were added:

| New Event                 | Description              |
|---------------------------|--------------------------|
| `CHAT_HISTORY_SET`        | When chat history is set |
| `CHAT_HISTORY_CLEARED`    | When chat history is cleared |

### Benefits of the New Approach

- **Simplified API**: All events are available through a single entry point
- **Type Safety**: Using enum values provides better TypeScript support
- **Abstraction**: Internal implementation details are properly hidden
- **Consistency**: All events follow the same pattern
- **Documentation**: Events are clearly documented with the enum values

### Will This Break My Code?

If you were directly accessing the `MemoryManager` instance to subscribe to events, your code will continue to function but is now considered deprecated. We recommend migrating to the new approach for future compatibility.

## Released model updates

Core re-exports Chat 0.66.0 model and deprecation constants, including
`MODEL_GPT_6_1_TERRA`, `MODEL_KIMI_K3_1_PRO`,
`MODEL_KIMI_K3_1_PRO_HIGHSPEED`, and `KIMI_DEPRECATED_MODELS`.
New OpenAI and OpenRouter provider defaults are `gpt-5.6-luna` and
`google/gemma-4-31b-it:free`. Deprecated constants remain exported for
compatibility but are omitted from new model selectors.

Voice 0.29.0 defaults to Gemini `gemini-3.8-flash-tts` and Cartesia
`sonic-3.6`. Core React examples expose OpenAI speech model-specific voice
selection, lifecycle notices and OpenRouter ElevenLabs v4/v4 Turbo catalog
voices with MP3 playback. Saved explicit Gemini legacy TTS choices still load.
See the [Voice documentation](../voice/README.md) for provider limitations.

### Chat 0.67.0 and Voice 0.30.0

Core re-exports `MODEL_PLAMO_3_1_PRIME` and `MODEL_MISTRAL_LARGE_4_0` (public preview). New Kimi settings use `kimi-k3.1-pro` with package-default low reasoning. Deprecated K2 and Mistral Large 3 constants remain exported; saved selections are preserved. Models with optional reasoning use the lightest supported default from Chat, and higher levels remain explicit options.

Deepgram Japanese presets are `flux-ayumi-ja`, `flux-hayato-ja`, `flux-nozomi-ja`, and `flux-sayaka-ja`. All ten React TTS examples offer them alongside Haley without a catalog lookup. `language: 'en'` or `language: 'ja'` filters the public voice list. Japanese MP3 output and speed have not been live-verified; speed support varies by language/model.

### Sarashina and reasoning defaults

This Core release uses Core 0.26.40 with Chat 0.78.0 and Voice 0.34.0. Sarashina is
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
