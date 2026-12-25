# React Chat Example

Interactive web application demonstrating the @aituber-onair/chat package with React, TypeScript, and Vite.

## Features

- 🔄 **Provider Switching** - Switch between OpenAI, OpenAI-compatible, Claude, Gemini, OpenRouter, Z.ai, Kimi, DeepSeek, Mistral, browser-disabled Sakana AI and Sarashina, and PLaMo in real-time
- 💬 **Real-time Streaming** - See AI responses as they're generated
- 📝 **Chat History** - Full conversation history with role indicators
- 🖼️ **Vision Support** - Upload and analyze images (drag & drop supported)
- 🎛️ **Response Control** - Adjust response lengths and model settings
- 🎨 **Modern UI** - Clean, responsive interface
- ⚡ **Fast Development** - Vite with hot module replacement
- 🔒 **Secure** - API keys stored in browser session only

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Open http://localhost:5173 in your browser

4. Enter your API key(s) and start chatting!

## Development

### Prerequisites

- Node.js 16+
- npm or yarn
- API keys for at least one provider:
  - OpenAI: https://platform.openai.com/api-keys
  - OpenAI-compatible (Local LLM): use your own endpoint and token (or dummy key)
  - Claude: https://console.anthropic.com/
  - Gemini: https://makersuite.google.com/app/apikey
  - OpenRouter: https://openrouter.ai/
  - Z.ai: https://platform.z.ai/
  - Kimi (Moonshot): https://platform.moonshot.cn/
  - DeepSeek: https://platform.deepseek.com/
  - Mistral: https://console.mistral.ai/
  - PLaMo: https://plamo.preferredai.jp/

### Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

### Project Structure

```
react-basic/
├── src/
│   ├── App.tsx              # Main application component
│   ├── App.css              # Application styles
│   ├── main.tsx             # Application entry point
│   └── components/
│       ├── ChatInterface.tsx # Chat UI component
│       ├── ProviderSelector.tsx # Provider switching
│       └── MessageList.tsx  # Message display
├── index.html               # HTML template
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
└── vite.config.ts           # Vite configuration
```

## Usage Guide

### Basic Chat

1. Select a provider (OpenAI, OpenAI-compatible, Claude, Gemini, OpenRouter, Z.ai, Kimi, DeepSeek, Mistral, browser-disabled Sakana AI and Sarashina, or PLaMo)
2. Enter your API key
3. Type a message and press Enter or click Send
4. Watch the AI response stream in real-time

### Local LLM (OpenAI-Compatible)

1. Select `OpenAI-Compatible`
2. Choose an Ollama, LM Studio, llama.cpp, or vLLM preset, or enter a custom endpoint. An origin, `/v1` base URL, or full Chat Completions URL works; the resolved request URL appears below the field.
3. Click `Fetch models` and choose an ID, or type the exact model ID yourself.
4. Enter an API key if your server requires one, then click `Test connection`. The test uses `/v1/models` and does not generate text.
5. Send a message to check chat streaming. For local server setup and browser CORS, see the [local LLM guide](../../../../docs/local-llm.md).

To try the bundled mock server, run `node packages/chat/examples/mock-openai-server/server.js --port=18080` from the repository root. Use the default endpoint, API key `test-key`, and model `mock-chat-model` in this example.

### Image Analysis (Vision)

1. Ensure you're using a vision-capable model
2. Click the image icon or drag & drop an image
3. Add a text prompt about the image
4. Send to analyze

### Response Length Control

Use the dropdown to select response length:
- Very Short: ~40 tokens
- Short: ~100 tokens
- Medium: ~200 tokens (default)
- Long: ~300 tokens
- Very Long: ~1000 tokens
- Deep: ~5000 tokens

OpenRouter dynamic routers (`openrouter/auto` and `openrouter/auto-beta`) do not
send token limits derived from these presets because a routed reasoning model
can consume the output budget before producing visible text. Use a length
instruction in the prompt when selecting either router.

For Gemini Nano, the presets also apply concrete sentence-count guidance:
`Very Short` up to 1 sentence, `Short` up to 2, `Medium` up to 3, `Long` up
to 5, and `Very Long` up to 10. `Deep` has no sentence-count limit. The
example supplies two short Japanese user/assistant examples through
`initialPrompts` only for `Very Short` and `Short`, so longer presets are not
biased toward one-sentence answers. Chat input remains disabled until the
built-in model status is `available`.

### Provider-Specific Features

**OpenAI**
- Models: GPT-6.2 Sol, GPT-6.2 Astra, GPT-6.1 Terra, GPT-6.1 Sol, GPT-6 Astra, GPT-6 Sol, GPT-6 Luna, GPT-5.6 (Sol/Terra/Luna), GPT-5.5, GPT-5.4 Pro, GPT-5.4, GPT-5.4 Mini
- Default: GPT-5.6 Luna. Models that OpenAI has deprecated or shut down (GPT-4o, GPT-4o Mini, GPT-4.1, GPT-4.1 Mini, GPT-5, GPT-5 Mini/Nano, GPT-5.1, GPT-5.4 Nano, GPT-4.1 Nano, o1, o1-mini, o3-mini) are no longer selectable.
- For recommended replacements and shutdown dates, see [OpenAI's deprecation schedule](https://developers.openai.com/api/docs/deprecations).
- Verbosity: defaults to `low` for concise replies, including after switching providers. Select `medium` or `high` for more detail, or choose a GPT-5 preset to use its verbosity setting.
- Vision: Current image-capable OpenAI models
- Best for: General purpose, code generation, advanced reasoning
- Reasoning Effort: GPT-5.5 supports None/Low/Medium/High/XHigh and defaults to None in this package, GPT-5.4 supports None/Low/Medium/High/XHigh, GPT-5.4 Pro supports Medium/High/XHigh (Responses API only), and GPT-5.6 supports None/Low/Medium/High/XHigh/Max

**OpenAI-Compatible (Local/Self-Hosted)**
- Endpoint: server origin, API base URL, or full Chat Completions URL
- Model: user-configurable model ID
- Vision: depends on your server/model implementation
- Best for: local LLMs (Ollama/LM Studio/vLLM-compatible endpoints)

**Claude**
- Models: Claude Opus 5.6, Claude Sonnet 5.6, Claude Haiku 5.5, Claude Opus 5.5, Claude Sonnet 5.5, Claude Fable 5, Claude Opus 5, Claude Sonnet 5, Claude Opus 4.8, Claude Opus 4.7, Claude Opus 4.6, and Claude 4.5 (Opus, Haiku). Claude Sonnet 4.5 is deprecated (retires 2026-11-30) and is no longer selectable
- Vision: All listed Claude models
- Opus 5.6, Sonnet 5.6, and Opus 5.5 expose Low/Medium/High/XHigh/Max and start at `low`; the API
  default label is `medium`. Adaptive thinking stays on, and explicit effort
  choices are preserved when reselecting the model.
- For signed thinking, preserve the returned assistant message (including empty
  thinking blocks), earlier messages, system prompt, and tools. Opus 5.6 and
  Sonnet 5.6 count thinking toward `max_tokens`. Opus 5.6 requires 30-day
  data retention unless the organization qualifies for zero data retention.
- Haiku 5.5 is an explicit option appended to the Claude selector; Haiku 4.5
  remains the default. Selecting Haiku 5.5 starts at `low` effort for chat;
  its API default is `medium`. The effort control sends any of the five
  supported levels, and reselecting the active model preserves your setting.
- Haiku 5.5 keeps adaptive thinking enabled. Short response-length budgets
  include thinking tokens and may finish before visible text, especially at
  higher effort. The package API's `chatOnce` max-token argument allows a
  larger budget. Keep signed-thinking conversation history append-only.
- Claude requests go directly to `https://api.anthropic.com/v1/messages`,
  using the existing `anthropic-dangerous-direct-browser-access: true`
  header. The configured Vite `/api/anthropic` development proxy is not used
  by this route; preview also makes direct requests. Anthropic's
  [official SDK](https://github.com/anthropics/anthropic-sdk-typescript#requirements)
  documents browser opt-in and its credential-exposure risk. Use only your
  own key in a trusted local demo. Shared production deployments need an
  application backend that keeps credentials server-side; do not ship shared
  keys in a frontend.
  Offline tests do not verify current upstream CORS or account access.
- Effort: Supported models expose model-aware Low/Medium/High/XHigh/Max options. The control maps to `output_config.effort`, and every configurable model starts at Low for responsive chat.
- Refusals: Streaming refusal metadata is preserved as a terminal completion rather than surfaced as a tool error.
- Best for: Long context, tool use + advanced reasoning

**Gemini**

- Gemini 4 models (currently Carbon, Hydrogen, and Neon) are explicit image-capable options.
- Gemini 4 Carbon (`gemini-4-carbon`, `MODEL_GEMINI_4_CARBON`) requires the paid tier.
  Google defaults to `medium` thinking.
- The package retains `gemini-4-argon` (`MODEL_GEMINI_4_ARGON`) for compatibility.
  From December 15, 2026, [Google routes Argon requests to Carbon at Carbon rates](https://aistudio.google.com/docs/deprecations).
- Gemini 4 Neon (`gemini-4-neon`, `MODEL_GEMINI_4_NEON`) is an explicit paid
  option with `low` (package default), `medium`, and `high` thinking. As with
  other Gemini 4 models whose GenerateContent REST enum for `xhigh` is not
  documented, `xhigh` is not exposed on this native route.
  Google defaults to `high`; the package sends `LOW` explicitly. Its implicit
  output budget and per-request cap are 65,536 in both modes, including thinking.
  Append the returned `assistant_message` unchanged to subsequent `chatOnce` /
  `visionChatOnce` history to preserve all original model parts and signatures,
  including hidden thoughts and text signatures. Reconstructing plain assistant
  text loses that metadata. Tool calls rebuilt from `blocks` keep their
  function-call signatures within the same service instance. This applies to
  Chat and the React example, not Core.
  Keep this metadata only within the same provider and model. SDK callers must
  rebuild visible-text-only history when switching routes. Neon metadata is
  stored under a symbol and only the matching Neon route puts it on the wire;
  JSON serialization intentionally drops it. Keep the returned messages in
  memory: JSON persistence/reloading of signed Neon history is not supported.
  The React example also enforces this route boundary. Do not log raw messages.
  See the [Neon migration guide](https://aistudio.google.com/docs/whats-new-gemini-4-neon).
- Gemini Helium is available under Gemini (`gemini-helium`) and OpenRouter
  (`google/gemini-helium`) without changing either provider default. Signed
  history stays in memory on the same provider and model; it is not shown,
  passed to other routes, or supported for JSON persistence.
- Gemini 4 Hydrogen (`gemini-4-hydrogen`) is available on the rate-limited free tier.
  Google defaults to `high`; the package exposes `low` (default), `medium`, and `high`.
  The undocumented REST enum for `xhigh` is not exposed.
- Gemini 4 output caps include thinking. Even short response-length presets use
  an implicit cap of at least 32,768; request short answers in your prompt.
  Direct Carbon requests are capped at 32,768 non-streaming / 65,536 streaming;
  Hydrogen permits 65,536 in both modes. Explicit lower caller limits are preserved.
  Automatic continuation and long decode are not implemented.
- Models: Gemini 4 Hydrogen (explicit, free tier available), Gemini 4 Carbon (explicit paid option), Gemini 3.8 Flash, Gemini 3.6 Flash, Gemini 3.5 Flash-Lite, Gemini 3.1 Flash-Lite, Gemini 3.1 Pro Preview, Gemini 3 Flash Preview, Gemini 2.5 Flash Lite, Gemma 4 31B IT, Gemma 4 26B A4B IT
- Vision: Supported for all listed Gemini models. Deprecated lifecycle models, including Gemini 3.7 Flash and Gemini 3.5 Flash, remain selectable with a deprecated label for explicit compatibility.
- Reasoning Effort: Gemini 3 models default to their lowest supported effort. Minimal-capable Flash/Flash-Lite models expose Minimal/Low/Medium/High; models without Minimal expose Low/Medium/High. The latter currently includes Gemini 3.8 Flash, Gemini 3.7 Flash, and Gemini 3 Pro. Gemini 2.5 uses `thinkingBudget`, so this control is disabled for 2.5 models. The [generateContent reference](https://ai.google.dev/api/generate-content#ThinkingConfig) restricts `thinkingLevel` to Gemini 3 and later; Interactions API settings are not used here.
- Best for: Fast responses and multimodal chat. The lowest supported thinking level keeps latency and hidden-token usage low.

**OpenRouter**

Qwen4 35B A3B (`qwen/qwen4-35b-a3b`) and MiniMax M4
(`minimax/minimax-m4`) are explicit paid Chat Completions choices for text,
images, streaming, and tools. Qwen supports `none` (SDK default), `low`,
`high`, and `xhigh`. M4 requires reasoning and supports `low` (SDK default),
`medium`, `high`, `xhigh`, and `max`. Neither exposes a reasoning token
budget. The provider default model is unchanged.

**MiniMax M4:** OpenRouter currently marks its only provider as provisional,
meaning OpenRouter has not finished reviewing that provider's security
practices. The account must allow provisional providers before this route can
be used. Review the provider's data handling before opting in; AITuber OnAir
does not change privacy settings. Keep returned `assistant_message` objects in
memory for M4 tool and chat continuation; reasoning details are replayed only
by the service instance that produced them, for the same model and endpoint.
They are not shown as reply text and do not survive JSON serialization.
A new service instance starts without that reasoning history.

See [Qwen endpoint metadata](https://openrouter.ai/api/v1/models/qwen/qwen4-35b-a3b/endpoints)
and the [MiniMax M4 listing](https://openrouter.ai/minimax/minimax-m4).
Video input and live inference are outside this integration's validation.

Gemini 4 Neon is also available through OpenRouter as `google/gemini-4-neon`
(`MODEL_GOOGLE_GEMINI_4_NEON`). It supports image input, streaming and tools;
reasoning is mandatory with `xhigh`/`high`/`medium`/`low` and package default `low`.
No reasoning token budget is sent. The implicit output budget is 65,536;
explicit lower limits remain supported. Preserve returned `assistant_message` in memory for tool continuation. Its
symbol-keyed metadata is restored as `reasoning_details` only on this route;
JSON serialization drops that metadata and is not supported for persistence. Existing provider/model
and saved effort defaults are unchanged. See [OpenRouter Neon](https://openrouter.ai/google/gemini-4-neon).


Additional curated OpenRouter choices are paid and image-capable, with tools and
streaming. The default stays Gemma 4 31B IT (Free).

| Model ID | Reasoning efforts (package default) |
| --- | --- |
| `~openai/gpt-luna-latest` | none, low, medium, high, xhigh, max (none) |
| `~openai/gpt-terra-latest` | none, low, medium, high, xhigh, max (none) |
| `~deepseek/deepseek-flash-latest` | none, low, high, max (none) |
| `~z-ai/glm-flash-latest` | low, high, max (low) |
| `xiaomi/mimo-v2.6-pro` | Visibility only; no effort or token budget |
| `tencent/hy4` | none, low, high (none) |
| `tencent/hy4-flash` | Visibility only; no effort or token-budget control |
| `tencent/hy4.1-flash` | none, high (none); no token-budget control |
| `qwen/qwen4-max` | xhigh, high, low, none (none) |
| `openai/gpt-6.2-sol` | max, xhigh, high, medium, low (low) |
| `openai/gpt-6.2-astra` | max, xhigh, high, medium, low (low) |
| `openai/gpt-6.3-astra` | max, xhigh, high, medium, low (low) |
| `thinkingmachines/inkling-2-mini` | max, high, medium, low, minimal, none (none) |
| `cohere/command-a-plus` | Visibility only; no effort or token budget |
| `bytedance-seed/seed-2-1-turbo` | Visibility only; no effort or token budget |
| `nvidia/nemotron-3.5-super-vl` | Visibility only; no effort or token budget |
| `sakana/sakana-namazu` | none, high (none) |
| `z-ai/glm-5.4` | max, high, low (low) |
| `stepfun/step-5` | max, xhigh, high, medium, low (low) |

Select Step 5 (`stepfun/step-5`) for text or image input, streaming, and tools. The sample starts at `low` for responsive chat. OpenRouter defaults to `max`. Step 5 requires reasoning and has no reasoning token budget control. [OpenRouter model details](https://openrouter.ai/stepfun/step-5).

This group uses the existing OpenRouter API key and Chat Completions endpoint.
GPT-6.2 Sol and Astra require reasoning; the package starts at `low` instead
of the catalog's `medium` default. Qwen4 Max and Inkling 2 Mini start at
`none` instead of the catalog's `high` default to favor responsive chat.
Hy4 Flash follows the provider's reasoning default because its exact catalog
entry does not publish effort levels. Hy4.1 Flash is an explicit paid text and
image option with streaming and function tools. It starts at `none` rather
than the catalog's `high` to favor responsive chat. [Model details](https://openrouter.ai/tencent/hy4.1-flash).
For these six routes, undocumented
reasoning-token budgets are omitted. Choose an explicit effort to trade
latency for deeper reasoning where supported. Additional vendor input types
such as video and files are not exposed.

Latest-family aliases can change their upstream target. Use the Luna/Terra
aliases instead of removed `~openai/gpt-latest`. GLM Flash thinking cannot be
disabled. The paid Nemotron entry is separate from the existing free variant.
The example exposes text/image input only. Sakana Namazu does not support an
output token cap on this route: the package omits even explicit `max_tokens`,
so ask for short replies in your prompt. Its reasoning token-budget control is
also hidden. See the [live catalog](https://openrouter.ai/api/v1/models) and
[parameter routing](https://openrouter.ai/docs/guides/routing/provider-selection#requiring-providers-to-support-all-parameters).

Gemini 4 Argon (`google/gemini-4-argon`) is an explicit paid choice for
text/image input, tools and streaming. Reasoning is mandatory and starts at
`low`, with `medium` and `high` also selectable. Its implicit output cap is
at least 32,768, including thinking. No reasoning token-budget control is
offered; the default provider model is unchanged. Gemini 4 Carbon
(`google/gemini-4-carbon`) is an explicit paid choice with the same
reasoning controls and output cap. Hydrogen (`google/gemini-4-hydrogen`) uses
the same controls and implicit 32,768 floor; it is paid on OpenRouter.
See the [Hydrogen migration guide](https://aistudio.google.com/docs/whats-new-gemini-4-hydrogen).

For catalog-verified effort controls, omitted options send the lightest accepted
value; heavier efforts remain explicit choices. The following additional
OpenRouter routes use these package defaults (including aliases as currently
resolved by the catalog):

| Package effort | Model IDs |
| --- | --- |
| `none` | `upstage/solar-mini-4-5`, `~openai/gpt-mini-latest`, `openai/gpt-5.6-sol`, `openai/gpt-5.6-terra`, `openai/gpt-5.6-luna`, `openai/gpt-5.5`, `~anthropic/claude-haiku-latest`, `anthropic/claude-opus-5`, `anthropic/claude-opus-4.8`, `~moonshotai/kimi-latest`, `moonshotai/kimi-k3` |
| `minimal` | `google/gemini-3.6-flash`, `google/gemini-3.5-flash-lite` |
| `low` | `openai/gpt-5.1-codex`, `~anthropic/claude-sonnet-latest`, `anthropic/claude-fable-5`, `~google/gemini-pro-latest`, `~google/gemini-flash-latest`, `google/gemini-3.7-flash`, `~x-ai/grok-latest`, `x-ai/grok-4.6`, `x-ai/grok-4.5` |
| `medium` | `openai/gpt-5.5-pro` |

Models whose minimum effort is `medium` or higher are explicit options, not
provider defaults; currently `openai/gpt-5.5-pro` requires at least `medium`.
Dynamic routers, non-reasoning models, and models without documented effort
selection do not gain an automatic effort setting. In particular, OpenRouter's
Claude Haiku 4.5, GLM-4.x, and Kimi K2.7 Code routes do not
publish effort levels in the catalog; their upstream thinking defaults remain
in effect. [Model catalog](https://openrouter.ai/api/v1/models),
[reasoning controls](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens#discovering-per-model-reasoning-options).

Additional explicit options (provider default unchanged):

- `meta/muse-ember`: Muse Ember; image input, tools, streaming; mandatory max/xhigh/high/medium/low/minimal reasoning (default `minimal`).
- `meta/muse-ember-1.1:free`: Muse Ember 1.1 (Free, OpenRouter); text and image input, tools, streaming; mandatory max/xhigh/high/medium/low/minimal reasoning (default `minimal`). [Free model rate limits](https://openrouter.ai/docs/api/reference/limits) apply.
- `thinkingmachines/inkling-2-small`: Inkling 2 Small; image input, tools, streaming; mandatory max/high/medium/low/minimal reasoning (default `minimal`).

These models omit the reasoning token budget. [Muse Ember 1.1 Free](https://openrouter.ai/meta/muse-ember-1.1%3Afree/), [Muse Ember](https://openrouter.ai/meta/muse-ember?view=api), [Inkling 2 Small](https://openrouter.ai/thinkingmachines/inkling-2-small?view=api).

- `openai/gpt-6.1-terra`: GPT-6.1 Terra; image input, tools and streaming; none/low/medium/high/xhigh/max reasoning (package default `none`).

- `anthropic/claude-haiku-5.5`: Claude Haiku 5.5 (OpenRouter); image input; none, low, medium, high, xhigh, max (default `none`).
- `deepseek/deepseek-v4.1-flash-1017`: DeepSeek V4.1 Flash 1017 (OpenRouter); image input; none, low, high, max (default `none`).
- `deepseek/deepseek-v4.1-flash-1214`: DeepSeek V4.1 Flash 1214 (OpenRouter); image input; none, low, high, max (default `none`).
- `openai/gpt-6.3-astra`: GPT-6.3 Astra (OpenRouter); optional paid model with image input, streaming, and tool calls. Reasoning defaults to `low`. [OpenRouter API](https://openrouter.ai/openai/gpt-6.3-astra#api).
- `moonshotai/kimi-k3.1-pro`: Kimi K3.1 Pro (OpenRouter); image input; none, low, high, max (default `none`).
- `minimax/minimax-m3.1-flash`: MiniMax M3.1 Flash; image input; low, medium, high, xhigh, max (default `low`).
- `inclusionai/ling-3.2-flash`: Ling 3.2 Flash; image input; no reasoning effort or token budget.

These additions support tools and streaming. MiniMax requires reasoning. Ling 3.2 Flash uses a paid ID.

OpenRouter lists December 15, 2026 as the expiration date for `inclusionai/ling-3.0-flash-vl`. Its constant remains exported. The paid `inclusionai/ling-3.2-flash` ID is distinct from the retired `:free` variant.

- Models: Current text-chat candidates from the public catalog, with unverified curated fallback IDs when discovery is unavailable
- Vision: Requires both catalog image-input metadata and exact SDK model support
- Reasoning Effort: The intersection of catalog-advertised and SDK-supported values. Controls stay disabled when the catalog does not publish the required metadata.
- Best for: Flexible model routing and unified API usage
- Auto Beta: Selects a model per request and charges the selected model's rate
- Default: Gemma 4 31B IT (Free) (`google/gemma-4-31b-it:free`). Nemotron 3.5 Super VL (Free) is also listed. IDs removed from the OpenRouter catalog, such as GPT OSS 20B (Free), Apodex 1.1 Mini (Free), Pareto 26.10 Preview, and KAT-Coder V2.5, are no longer in the curated fallback list.
- Fusion Cost: `openrouter/fusion` bills the combined underlying model calls and any enabled web search/fetch usage
- Catalog discovery: Automatic anonymous GET, with search and published-price filters; refreshing never generates a completion
- Persistence: A separate versioned catalog cache retains last-good metadata. Legacy dynamic-model IDs remain unverified fallback choices. API keys are not stored in the catalog cache.

**Z.ai**
- Models: GLM-5.2, GLM-5.1, GLM-5, GLM-5-Turbo, GLM-5V-Turbo, GLM-4.7/4.6, GLM-4.6V family
- Vision: GLM-5V-Turbo and GLM-4.6V family (`glm-5.2`, `glm-5.1`, `glm-5`, and `glm-5-turbo` are text-only)
- Reasoning Effort: GLM-5.2 exposes all protocol values and defaults to None for low latency. The UI shows their effective None/High/Max mapping.
- Best for: OpenAI-compatible GLM integration

**xAI**
- Models: Grok 4.7, Grok 4.6, Grok 4.5, Grok 4.3, Grok 4.20 Reasoning/Non-Reasoning
- Vision: Supported
- Best for: Grok models with OpenAI-compatible API
- Grok 4.7 and 4.6 expose Low/Medium/High/XHigh `reasoning_effort`; Grok 4.7, 4.6, and 4.5 default to `low` for faster chat responses, while Grok 4.3 defaults to `none`
- Grok 4.3 is the package and sample default.

**Kimi**
- Models: Kimi K3.1 Pro (`kimi-k3.1-pro`), Kimi K3.1 Pro Highspeed (`kimi-k3.1-pro-highspeed`), Kimi K3, Kimi K2.7 Code, Kimi K2.7 Code HighSpeed, Kimi K2.6 (Kimi K2.5 was discontinued on 2026-08-31)
- Vision: Supported
- Best for: Moonshot models with OpenAI-compatible API. Kimi K2.6 remains the chat-oriented default; Kimi K3 is an explicit reasoning option, and Kimi K2.7 Code models are coding-oriented.
- Kimi K3 and K3.1 Pro reasoning: selectable `low`, `high`, or `max`, with `low` as the package default (the API default is `max`). Reasoning cannot be disabled.
- The legacy K2 thinking control starts at `disabled` for responsive chat. K2.7 Code models require thinking and keep it enabled; K3 models use reasoning effort instead of this control.

**DeepSeek**
- Models: DeepSeek V4.1 Flash 1214 (`deepseek-flash`, text/vision default) and V4 Pro. Retired Flash aliases remain exported for explicit compatibility but are not selectable.
- Vision: Supported for `deepseek-flash` and the legacy vision alias.
- Reasoning Effort: Current Flash exposes None/Low/High/Max; V4 Pro exposes None/High/Max. None is the package default for responsive chat. Thinking with tool calling is not supported yet.
- Best for: DeepSeek's OpenAI-compatible API without manually configuring an endpoint

The direct DeepSeek selector labels `deepseek-flash` as DeepSeek V4.1 Flash
1214. The [official API guide](https://api-docs.deepseek.com/) documents this
rolling ID for the December 14, 2026 update; it follows future provider updates
as well. Search/Fetch APIs are not exposed by this example.

**Mistral**
- Models: Mistral Small Latest, Ministral 3 3B/8B/14B, Mistral Large Latest/4, Mistral Small 2603, GLM-5.3 (Mistral), GLM-5.3 Flash (Mistral), DeepSeek V4.1 Flash 1017 (Mistral Preview)
- Vision: Supported, including GLM-5.3 Flash; the existing GLM-5.3 option remains text-only.
- GLM-5.3 Flash (`zai-glm-5-3-flash`) is explicit and uses `low` reasoning by default, with `high` and `max` available. `none` is not supported. The provider default remains Mistral Small Latest. The [official model page](https://docs.mistral.ai/models/zai-glm-5-3-flash.md) documents image input and Chat Completions; the [reasoning guide](https://docs.mistral.ai/inference/conversations/reasoning) lists its effort values.
- DeepSeek V4.1 Flash 1017 (`deepseek-v4-1-flash-1017`) is a public-preview option hosted by Mistral with text/image input, streaming, and tools. Select it under **Mistral** and supply a Mistral API key. No reasoning control is shown or sent because model-specific settings are not documented for this route; direct DeepSeek settings do not apply. See the [official model card](https://docs.mistral.ai/models/deepseek-v4-flash-1017). The default remains Mistral Small Latest.
- Mistral Large 4 is generally available; its existing package reasoning behavior is unchanged.
- Best for: Mistral Chat Completions with streaming and optional adjustable reasoning

**PLaMo**
- The selector starts on PLaMo 3.1 Prime. You can also choose PLaMo 3.0 Prime. The PLaMo API will discontinue 3.0 on January 31, 2027 and route later requests for its ID to 3.1. [PLaMo API reference](https://docs.plamo.preferredai.jp/en/api).
- Vision: Not supported by this provider
- Best for: Japanese-focused chat through PLaMo's OpenAI-compatible API

### OpenRouter Catalog (Manual Check)

1. Select `OpenRouter` without entering an API key and confirm the catalog loads
2. Search by name or ID and change the published-price filter
3. Confirm filtering does not change the selected model
4. Click `Refresh catalog`; verify the update timestamp and pricing labels
5. Reload and confirm cached catalog choices remain available
6. If a saved model is missing, confirm the warning remains until a listed model
   is deliberately selected

Discovery does not test generation. Sending chat requires an API key and may
incur the selected model's current charges.

## Troubleshooting

### Build Issues

If you encounter module resolution errors:
```bash
cd ../../  # Go to chat package root
npm run build
cd examples/react-basic
npm install
```

### API Errors

- **401**: Invalid API key
- **429**: Rate limit exceeded
- **500**: Server error (try again)

### Sarashina (backend-only beta)

Sarashina appears disabled in the provider list. Its source model metadata lists
`sarashina3-nano` (lightweight chat default), `sarashina3-mini`, and
`sarashina3.2-mini-thinking`; Guard is moderation-only and is excluded. No Sarashina
requests or API keys are sent by this browser example. Use the Node sample.
The backend provider supports text, streaming, tools and encrypted reasoning replay.
It defaults thinking effort to `low` and limits `max_completion_tokens` to 8000;
keep the returned `assistant_message` unchanged in continuation history.
See [API docs](https://docs.sarashina.ai/api-reference/chat-completions),
[models](https://docs.sarashina.ai/models), and the package README for full limits.
The [service](https://sarashina.ai/) is a free beta; [terms](https://sarashina.ai/terms)
allow input/output use for training and describe training opt-out for paid plans only.
Live inference, account access and browser rendering have not been verified.

### CORS Issues

Named providers in this sample send requests directly to their configured
upstream endpoints. The `/api/openai`, `/api/anthropic`, and `/api/google`
rules in `vite.config.ts` only proxy requests made to those local paths;
selecting a provider does not automatically use those rules. In particular,
native OpenAI, Z.ai, and OpenRouter requests remain direct browser requests.
Their success depends on the upstream service permitting your origin and
request headers. Mock transport tests do not verify live CORS behavior.

Providers that cannot be called directly by this browser example are shown disabled;
currently Sakana AI and Sarashina. Sakana requests may fail CORS; Sarashina's
[security guide](https://docs.sarashina.ai/introduction) requires a protected backend
and forbids exposing API keys in browser/mobile clients. Use
`../node-basic/sakana-example.js` or `../node-basic/sarashina-example.js` in Node.js,
or an application backend that keeps provider credentials server-side.

For production, you'll need to:
1. Use a backend proxy
2. Configure CORS on your server
3. Keep provider credentials on that backend; browser SDKs cannot bypass CORS

### Offline React integration tests

From the repository root after `npm ci`, run:

```bash
npm -w @aituber-onair/chat run test:example:react
```

The same tests are discovered by the normal Chat `npm test` command and the
repository test workflow. They mount the real React app in JSDOM, change the
rendered provider/model/settings controls, submit messages, and use the real
Chat services with fail-closed mocked fetch responses and fake credentials.
No provider inference or live API calls are made, and no new test dependencies
are required beyond the existing monorepo installation.

Coverage includes all nine GPT-6.1 Sol / GLM-5.3 FlashX native and new OpenRouter
options, every offered reasoning effort, endpoint selection, image requests,
fragmented streaming text, conversation history, repeated sends, clearing an
in-flight conversation, schema validation, provider/model switching, and
recovery from HTTP, network, and in-stream provider errors. These tests verify
DOM behavior and request/response wiring, not browser layout, live provider
availability, account permissions, actual model output, or CORS/preflight.

## Customization

### Styling

Modify `App.css` for custom styling. The app uses CSS variables for theming:

```css
:root {
  --primary-color: #007bff;
  --background: #f5f5f5;
  --text-color: #333;
}
```

### Adding Features

Common extensions:
- Chat export/import
- Message editing
- Voice input/output
- Custom system prompts
- Tool/function integration

## Production Deployment

1. Build the app:
   ```bash
   npm run build
   ```

2. Deploy the `dist` folder to your hosting service

3. Set up environment variables for API keys (don't hardcode!)

4. Configure a backend proxy for API calls

## Security Notes

- Never commit API keys
- Use environment variables in production
- Implement rate limiting
- Add user authentication for public deployments
- Validate and sanitize all inputs

## Learn More

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Chat Package Documentation](../../README.md)

### Additional model options

The model selector includes GPT-6.1 Terra, GPT-6.1 Sol, GPT-6 Astra, GPT-6 Sol, and GPT-6 Luna (native
OpenAI), Claude Fable 5.1/5.2, and DeepSeek V4.1 Flash 1214 (`deepseek-flash`). Astra
uses Responses and starts at low reasoning; GPT-6 Sol and GPT-6 Luna use Responses
and default to none for responsive chat. Fable 5.1/5.2 always thinks and uses automatic
tool selection. DeepSeek tools require reasoning to be set to none.

GPT-6.1 Terra is an explicit native option with image input, streaming, and
None/Low/Medium/High/XHigh/Max reasoning. Its package effort default is None
(API default Medium). Responses is the default; tool-free Chat Completions is
available at every supported effort. Tools and MCP require Responses at the
standard endpoint, and custom endpoints reject tools before sending. Sampling
fields are not sent. The OpenRouter variant defaults to None effort and uses
Chat Completions. Existing provider defaults are preserved.

GPT-6.3 Astra (`gpt-6.3-astra`, `MODEL_GPT_6_3_ASTRA`) is an opt-in model
for the direct OpenAI provider. It supports text and image input, streaming,
and function calling. Use an OpenAI API key with model access. Responses is
the package default, and this package sends tools and MCP through Responses,
as it does for GPT-6.2; tool-free requests can use Chat Completions. Custom
endpoints with tools are rejected before sending. Reasoning supports `low`, `medium`, `high`, `xhigh`, and `max`;
`none` and `minimal` map to `low`, the package default. This integration does
not expose audio input, video understanding, or persistent reasoning.
See the [OpenAI model documentation](https://developers.openai.com/api/docs/models/gpt-6.3-astra).

Models that require Responses for tools use it by default. Native GPT-6.2 Sol
(`gpt-6.2-sol`, `MODEL_GPT_6_2_SOL`) and Astra (`gpt-6.2-astra`,
`MODEL_GPT_6_2_ASTRA`) are explicit text/image options with streaming and function
calling. Use an OpenAI API key; the provider default model is unchanged.
The package exposes the migration guide's documented `low` and `medium` effort
settings, defaulting to `low` for conversational latency. `none`/`minimal` map
to `low`; higher settings map to `medium` pending model-specific confirmation.
Tool-free requests may use Chat Completions. Tools/MCP require Responses;
custom endpoints with tools fail before sending rather than redirecting keys.
Sampling parameters are omitted. Tests use mocked transports, not live inference.
See the [Sol model](https://developers.openai.com/api/docs/models/gpt-6.2-sol),
[Astra model](https://developers.openai.com/api/docs/models/gpt-6.2-astra), and
[migration guide](https://developers.openai.com/api/docs/guides/latest-model).

GPT-6.1 Sol defaults to low reasoning and Responses. Its tools require Responses;
Chat Completions is available only without tools. Unsupported none/minimal
reasoning settings normalize to low.

Select **GLM-5.4** under Z.ai with a general Model API key, or search for `z-ai/glm-5.4` under OpenRouter with an OpenRouter key. Both routes support images, streaming, and tools, and offer `low` (selected initially), `high`, and `max` reasoning. On Z.ai, uncheck **Clear Thinking** to request retention of prior thinking. On OpenRouter this is a paid model with no separate reasoning budget. [Z.ai model guide](https://docs.z.ai/guides/llm/glm-5.4) · [OpenRouter model details](https://openrouter.ai/z-ai/glm-5.4)

GLM-5.3 FlashX is an explicit Z.ai vision/streaming/tool option using the public
Model API key and endpoint, not the Coding Plan endpoint. Like other GLM-5.3
models, it always thinks and defaults to low reasoning.

On OpenRouter, models that require reasoning use a supported effort even when
you select `none`. For `anthropic/claude-opus-5.6` and `anthropic/claude-sonnet-5.6`,
the example starts at `low` and uses automatic tool selection.

OpenRouter also offers GPT-6.1 Sol, GPT-6 Sol/Luna, Claude Sonnet/Opus 5.5,
Grok 4.7, and GLM-5.3 FlashX, alongside Astra/Pro, Fable 5.1/5.2, DeepSeek V4.1
Flash, Gemini 3.8 Flash, Qwen3.8 Max (0902), and Muse Spark 1.3. Reasoning choices follow each model's
capabilities. Models with configurable reasoning default to their lowest supported
effort: `none` where available, otherwise `minimal` or `low`. Qwen3.8 Max (0902)
and Muse Spark 1.3 default to `minimal`; Astra/Pro, Fable 5.1/5.2, and Gemini 3.8
Flash default to `low`. Tools use OpenRouter Chat Completions. Claude 5.5 tool
selection stays automatic. Provider defaults are
unchanged.

### Additional explicit Chat Completions models

OpenRouter includes Nemotron 3.5 Lightning (`nvidia/nemotron-3.5-lightning`, text-only), Qwen3.8 27B (`qwen/qwen3.8-27b`), and Qwen3.8 Omni Flash (`qwen/qwen3.8-omni-flash`). The Qwen models accept images; audio and video are not supported by this example. These models and Mistral GLM-5.3 do not expose an effort selector because model-specific effort values are not documented. Select the provider, enter its API key, and choose the model. Requests go directly to the existing provider endpoint; defaults are unchanged.

### Additional OpenRouter chat options

Select OpenRouter, enter your API key, and choose Solar Mini 4.5
(`upstage/solar-mini-4-5`) or MiMo V2.6 Flash (`xiaomi/mimo-v2.6-flash`).
Existing defaults stay unchanged. Only MiMo in this group accepts image input.
Solar starts at `none`. Its other effort settings are `low`, `medium`, `high`,
`xhigh`, and `max`. Both omit reasoning token budgets. MiMo also omits effort
fields and uses the provider's reasoning defaults. These choices use the direct `https://openrouter.ai/api/v1/chat/completions`
endpoint without a provider proxy.

To use the higher-priced MOPD variant, select `xiaomi/mimo-v2.6-flash-mopd` in the OpenRouter picker. Like regular Flash, it accepts text and images, supports streaming and tool calls, and exposes only the **Include Reasoning** checkbox for reasoning settings. [OpenRouter model details](https://openrouter.ai/xiaomi/mimo-v2.6-flash-mopd).

### Ling 3.1 Flash on OpenRouter

Select **OpenRouter → Ling 3.1 Flash** and enter your OpenRouter API key.
The explicit, non-default model ID is `inclusionai/ling-3.1-flash`, without a
`:free` suffix. It supports text input; image upload is disabled. The effort
and reasoning-token-budget controls are hidden, and stale values from another
model are omitted. Provider-default reasoning remains enabled; **Include
Reasoning** controls upstream output, not computation, and does not display
reasoning in this example.

The sample sends authenticated JSON directly to
`https://openrouter.ai/api/v1/chat/completions` and parses SSE text deltas.
There is no additional proxy setup. Selection, settings, streaming, and error
recovery are covered by mocked rendered-DOM tests; these do not prove live
inference or browser CORS. The provider can parse tool calls, but does not retain
`reasoning_details` for reasoning-state-preserving multi-turn tool continuations.
See the [model API example](https://openrouter.ai/inclusionai/ling-3.1-flash?view=api)
and the [package limitations](../../README.md#openrouter).

### Retired OpenRouter models

The picker hides retired IDs in both the fetched catalog and the offline list. OpenRouter lists December 3, 2026 as the expiration date for Solar Mini 4 and December 11, 2026 for GPT-5 Mini and Nano. To change an existing configuration, select a replacement explicitly. See the [OpenRouter model catalog](https://openrouter.ai/api/v1/models) and the [package migration table](../../README.md#retired-openrouter-models).

### Solar Pro 4 on OpenRouter

Select **OpenRouter → Solar Pro 4** with your OpenRouter API key. This text-only,
non-default option uses `upstage/solar-pro4`. Reasoning starts at `none`; select
any documented effort through `max`, including `minimal`. Reasoning token budgets
and image upload are unavailable. Ordinary tool calls with reasoning disabled
are supported; reasoning-state preservation across tool calls is not provided.
Development, preview, and deployed builds call
`https://openrouter.ai/api/v1/chat/completions` directly, without a proxy.
Mocked request/DOM checks do not establish authenticated browser CORS support.
Use an application backend to protect production credentials; this sample does
not include one. No live inference was used to validate this option.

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

### Mistral Large 4 on OpenRouter

Select **OpenRouter → Mistral Large 4** (`mistralai/mistral-large-4-0`), an
explicit public-preview option. Text and image input are supported when
the catalog confirms image support. The sample and package start reasoning at
`none` for responsive chat; the vendor default is `high`. The selector offers
only `none` and `high` when confirmed by catalog metadata, and hides reasoning
token budgets. Stale budgets from another model are never sent.

Development, preview, and deployed builds send authenticated requests directly
to `https://openrouter.ai/api/v1/chat/completions`; no OpenRouter proxy is
configured. The provider supports ordinary tool calls with reasoning disabled.
This sample UI does not configure tools; the provider parser does not preserve
`reasoning_details` across tool continuations, so state-preserving multi-turn
reasoning/tool sessions at `high` are not promised.
Audio/video input and enforced structured output are not enabled here.
Rendered-DOM tests use fake credentials and mocked SSE to cover None/High,
streaming, image requests, repeated sends, and HTTP/in-stream error recovery.
These checks do not prove live inference, account access, or browser CORS.

Fable 5.2 is selectable as `claude-fable-5-2` (Claude) or
`anthropic/claude-fable-5.2` (OpenRouter), with low reasoning by default.
Native requests omit thinking and sampling parameters and use automatic tool
selection; OpenRouter omits `tool_choice`, matching Fable 5.1. Keep returned
signed thinking and its preceding history unchanged. Both routes accept images;
Fable 5.1 remains available and provider defaults are unchanged.
