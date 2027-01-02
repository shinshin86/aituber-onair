# @aituber-onair/chat

## Unreleased

### Added

- Add Voight as a chat provider (`voight`) with Qwen and GLM models, image input,
  streaming, function tools, and optional `reasoning_effort`.

## 0.83.1

### Deprecated

- Deprecate paid Ling 3.2 Flash (`inclusionai/ling-3.2-flash`) ahead of its
  OpenRouter retirement on January 4, 2027. Remove it from supported models
  and the React picker. Keep the exported ID and preserve explicitly configured
  requests without substitution.

## 0.83.0

### Added

- Add Tencent Hy4.1 Flash as an opt-in OpenRouter model with text and image
  input, streaming, and function tools. Reasoning defaults to `none` with
  optional `high`; provider defaults remain unchanged.

### Fixed

- Send every system message to Claude instead of only the first. Text from all
  system messages is joined into the `system` field, so memory summaries and
  the vision system prompt added by `@aituber-onair/core` now reach Claude.
  Requests that include them use more input tokens than before; requests with a
  single system message are unchanged.

## 0.82.0

### Added

- Add Claude Opus 5.6 and Sonnet 5.6 as explicit options for Claude and
  OpenRouter with image input, streaming, tool calls, and five effort levels.

## 0.81.0

### Added

- Add a Muse Inference preset for Muse Glimmer 1.5 and a Reasoning effort
  selector to the Chat React example. The preset selects `low` for faster replies.
- Forward explicit `reasoning_effort` values to OpenAI-compatible chat servers
  and omit the field when unset.

## 0.80.0

### Added

- Add Gemini Helium as an opt-in model for Gemini and OpenRouter with
  streaming, image input, and tool calls. Existing provider defaults are unchanged.

- Add GPT-6.3 Astra as an opt-in OpenRouter model with image input, streaming,
  and function tools. Reasoning defaults to `low`; provider defaults
  are unchanged.

## 0.79.0

### Added

- Add a Strata preset for local OpenAI-compatible servers. The React example
  keeps Strata and llama.cpp selections distinct even when their URLs match.

## 0.78.0

### Added

- Add DeepSeek V4.1 Flash 1214 and paid Ling 3.2 Flash as opt-in OpenRouter
  models for text, images, streaming, and tools. Flash 1214 defaults to
  `none` reasoning. Ling omits reasoning effort and token budget.

### Changed

- Update the direct DeepSeek Flash label to 1214. The rolling `deepseek-flash`
  ID and all provider defaults are unchanged.

### Deprecated

- Remove direct Gemini 4 Argon and OpenRouter Ling 3.0 Flash VL from model
  lists and selectors while retaining their exports.

## 0.77.0

### Added

- Add GPT-6.3 Astra as an opt-in direct OpenAI Chat model for text, images,
  streaming, and function tools. Responses and `low` reasoning are the model
  defaults; the provider default model is unchanged.
- Add Muse Ember 1.1 Free as an optional OpenRouter model for text, images,
  streaming, and tools. It defaults to mandatory reasoning at `minimal`; the
  OpenRouter model default is unchanged.

## 0.76.0

### Added

- Add Qwen4 35B A3B and MiniMax M4 as opt-in OpenRouter Chat models for text,
  images, streaming, and tools. Qwen defaults to reasoning `none`, M4 to
  `low`; existing defaults are unchanged.
- Preserve M4 reasoning details in memory for continuation through the originating
  service instance. Its
  current provisional provider requires an explicit OpenRouter privacy opt-in.

## 0.75.0

### Minor Changes

- Add `glm-5.4` to Z.ai for text and image input, streaming, and tool calls on the general Model API. The SDK defaults to `low` reasoning and clears prior thinking. [Z.ai model guide](https://docs.z.ai/guides/llm/glm-5.4).
- Add `z-ai/glm-5.4` as a paid OpenRouter option for text and image input, streaming, and tool calls. Its mandatory reasoning defaults to `low` in the SDK. [OpenRouter model details](https://openrouter.ai/z-ai/glm-5.4).

## 0.74.0

### Minor Changes

- Add Solar Mini 4.5 (`upstage/solar-mini-4-5`) as an explicit OpenRouter text model with streaming and tools. Its reasoning effort defaults to `none`.
- Add Step 5 (`stepfun/step-5`) as an explicit OpenRouter model for text and image input, streaming, and tools. The SDK defaults its mandatory reasoning effort to `low`. [OpenRouter model details](https://openrouter.ai/stepfun/step-5).
- Add MiMo V2.6 Flash MOPD (`xiaomi/mimo-v2.6-flash-mopd`) as a paid OpenRouter option alongside MiMo V2.6 Flash. It supports text and image input, streaming, and tools. [OpenRouter model details](https://openrouter.ai/xiaomi/mimo-v2.6-flash-mopd).

### Behavior Changes

Applications that rely on the PLaMo default or list OpenRouter models from
`getSupportedModels()` may see different results after upgrading.

- Change the PLaMo default to `plamo-3.1-prime` in the SDK and React sample. Explicit `plamo-3.0-prime` requests keep their original model ID. The PLaMo API will discontinue 3.0 Prime on January 31, 2027. [PLaMo API reference](https://docs.plamo.preferredai.jp/en/api).
- Retire ten OpenRouter IDs from the supported list and React model picker. OpenRouter lists Solar Mini 4 as expiring on December 3, 2026 and GPT-5 Mini and Nano on December 11, 2026. On December 2, 2026 it listed no endpoints for Gemini 2.5 Pro and Flash, Pareto 26.9 and 26.10, Nex N2.6 and N2.5 Pro, or Ling 3.2 Flash Free. The SDK still exports their constants and sends explicitly configured IDs unchanged. See the [migration table](./README.md#retired-openrouter-models).

### Patch Changes

- Update the documented replacements for deprecated GPT-5 models to match [OpenAI's deprecation schedule](https://developers.openai.com/api/docs/deprecations).

## 0.73.1

### Patch Changes

- Fix plain Node.js ESM imports of `@aituber-onair/chat` and
  `@aituber-onair/chat/agent`. The ESM build now uses explicit `.js` relative
  specifiers and ships `dist/esm/package.json` with `"type": "module"`, so
  `import` works without a bundler (#443).

## 0.73.0

### Minor Changes

- Added explicit OpenRouter options for Hy4 Flash, Qwen4 Max, GPT-6.2 Sol,
  GPT-6.2 Astra, and Inkling 2 Mini, with image input, tool calls, and streaming.
  Their reasoning settings use the exact OpenRouter model profiles; the
  provider default is unchanged.
- Add Gemini 4 Neon as an opt-in native Gemini and OpenRouter Chat model with
  image input, streaming, tools, and explicit low thinking by default. The
  OpenRouter route also exposes its catalog-documented `xhigh` level; the native
  route does not because its REST enum spelling is undocumented. Existing
  provider and model defaults remain unchanged.
- Preserve Neon model-part history and signatures through assistant_message;
  hide thought text from visible replies. Tool calls rebuilt from blocks keep
  their native function-call signatures within the same service instance. Add
  mocked transport and React tests.

## 0.72.0

### Minor Changes

- Added native GPT-6.2 Sol and Astra as explicit image-capable Chat options and
  React example selections. Reasoning defaults to `low`; the documented
  `low`/`medium` settings are exposed, and unsupported selections normalize to
  that range. Responses is the default and required for tools/MCP. Tool-free
  Chat Completions remains available; custom tool endpoints fail before sending.
- Added transport and example regression coverage for model selection, effort
  normalization, streaming, vision, tool continuation, and endpoint safety.
- Add Mistral-hosted DeepSeek V4.1 Flash 1017 (`deepseek-v4-1-flash-1017`)
  as an explicit public-preview option with image input, streaming, and tools.
  Export `MODEL_MISTRAL_DEEPSEEK_V4_1_FLASH_1017` and expose it in the Chat
  React example. Undocumented reasoning controls are omitted; defaults are unchanged.

### Patch Changes

- Preserve Mistral assistant tool calls and tool-result references in follow-up
  requests so function-calling conversations can continue.
- Update direct Mistral Large 4 documentation and selector labeling to reflect
  general availability, without changing its reasoning behavior.

## 0.71.0

### Minor Changes

- Added Gemini 4 Hydrogen (`gemini-4-hydrogen`, `MODEL_GEMINI_4_HYDROGEN`) as
  an explicit recommended Gemini option over v1beta, and
  `google/gemini-4-hydrogen` (`MODEL_GOOGLE_GEMINI_4_HYDROGEN`) on OpenRouter.
  Google documents the same request schema as Gemini 4 Argon and Carbon.
  Thinking cannot be disabled; `low`, `medium`, and `high` are supported and
  the package default is `low` (Google default: `high`). The additional
  `xhigh` level is not exposed because its GenerateContent REST enum is not
  documented. Unlike Argon and Carbon, Hydrogen is available on the Gemini
  API free tier (rate-limited).
- Gemini 4 output caps are now per model: direct Hydrogen requests allow up to
  65,536 tokens for both streaming and non-streaming calls, while Argon and
  Carbon keep 32,768 (non-streaming) and 65,536 (streaming). The implicit
  32,768-token floor applies to all Gemini 4 models on both providers.
- Added OpenRouter routes `meta/muse-ember` (`MODEL_META_MUSE_EMBER`),
  `thinkingmachines/inkling-2-small`
  (`MODEL_THINKINGMACHINES_INKLING_2_SMALL`), `nex-agi/nex-n2.6`
  (`MODEL_NEX_AGI_NEX_N2_6`), and `inclusionai/ling-3.2-flash:free`
  (`MODEL_INCLUSIONAI_LING_3_2_FLASH_FREE`) as explicit image-capable options
  with tools and streaming. Reasoning defaults use the lightest documented
  level (`minimal` for Muse Ember and Inkling 2 Small, `medium` for Nex N2.6);
  Ling 3.2 Flash Free sends no effort or budget and is listed as a free model.
  Provider defaults are unchanged.

## 0.70.0

### Minor Changes

- Added Gemini 4 Carbon (`gemini-4-carbon`, `MODEL_GEMINI_4_CARBON`) as an
  explicit recommended Gemini option over v1beta, and
  `google/gemini-4-carbon` (`MODEL_GOOGLE_GEMINI_4_CARBON`) on OpenRouter.
  Google documents the same request schema as Gemini 4 Argon. Thinking
  cannot be disabled; `low`, `medium`, and `high` are supported and the
  package default is `low` (Google default: `medium`). Carbon spends more
  thinking tokens per turn than Argon, so expect higher latency and token
  usage; it is not available on the Gemini API free tier.
- Gemini 4 models (currently Argon and Carbon) share the same output-cap
  handling: implicit `responseLength` caps are floored at 32,768 tokens
  because thinking counts toward `maxOutputTokens`, and explicit caps are
  clamped to 32,768 (non-streaming) and 65,536 (streaming). Provider
  defaults are unchanged.

## 0.69.0

### Minor Changes

- Added Claude Fable 5.2 as an explicit option on the Claude provider
  (`claude-fable-5-2`, `MODEL_CLAUDE_5_2_FABLE`) and on OpenRouter
  (`anthropic/claude-fable-5.2`, `MODEL_ANTHROPIC_CLAUDE_FABLE_5_2`). Both
  accept images and all five effort levels (`low` to `max`); the package
  default is `low` for responsive chat while the API default is `high`.
  Native requests omit `thinking` and sampling parameters and use automatic
  tool selection; the OpenRouter route omits `tool_choice`, matching Fable
  5.1. Fable 5.1 remains supported. Claude Mythos 5.2 is not added because
  access is limited to verified organizations.
- Added Gemini 4 Argon (`gemini-4-argon`, `MODEL_GEMINI_4_ARGON`) as an
  explicit recommended Gemini option over v1beta, and
  `google/gemini-4-argon` on OpenRouter. Thinking cannot be disabled and
  defaults to `low`. Because Argon counts thinking tokens toward
  `maxOutputTokens`, implicit `responseLength` caps are floored at 32,768
  tokens; explicit caps are clamped to 32,768 (non-streaming) and 65,536
  (streaming). Ask for short replies in the prompt when needed.
- Added Mistral-hosted GLM-5.3 Flash (`zai-glm-5-3-flash`,
  `MODEL_MISTRAL_ZAI_GLM_5_3_FLASH`) with image input and function calling.
  It supports `low`, `high`, and `max` reasoning, defaults to `low`, and
  normalizes `none` or unsupported values to `low`. `MistralReasoningEffort`
  now includes `low` and `max`, and `getMistralSupportedReasoningEfforts` /
  `normalizeMistralReasoningEffort` are exported.
- Added ten explicit OpenRouter options: `~openai/gpt-luna-latest`,
  `~openai/gpt-terra-latest`, `~deepseek/deepseek-flash-latest`,
  `~z-ai/glm-flash-latest`, `xiaomi/mimo-v2.6-pro`, `tencent/hy4`,
  `cohere/command-a-plus`, `bytedance-seed/seed-2-1-turbo`, the paid
  `nvidia/nemotron-3.5-super-vl`, and `sakana/sakana-namazu`. Token limits
  are omitted for `sakana/sakana-namazu` because it does not accept
  `max_tokens`. [OpenRouter catalog](https://openrouter.ai/api/v1/models).

### Behavior Changes

- Models that were shut down or announced as deprecated moved from the
  supported lists to the `*_DEPRECATED_MODELS` arrays. Their constants stay
  exported and services can still be created with these IDs, but they no
  longer appear in `getSupportedModels()` or the example selectors.
  - OpenAI: `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini`
  - Gemini: `gemini-2.5-pro`, `gemini-2.5-flash`
  - DeepSeek: `deepseek-v4-flash`, `deepseek-v4-flash-vision-exp`
  - Mistral: `mistral-medium-3-5`
  - OpenRouter: `inception/mercury-2.5`, `inception/mercury-3`,
    `moonshotai/kimi-k2.5`, `~openai/gpt-latest`
- The DeepSeek provider default text and vision model changed from
  `deepseek-v4-flash` / `deepseek-v4-flash-vision-exp` to `deepseek-flash`.
- Constructing `OpenAIChatService` directly without a model now defaults to
  `gpt-5.6-luna` instead of `gpt-4o-mini`. The factory default is unchanged.
- The react-basic example's OpenRouter catalog picker hides deprecated IDs
  and shows the reasoning toggle for models that expose reasoning without
  documented effort levels.

### Patch Changes

- Examples and docs that still used the retired Claude 3 Haiku now use the
  provider default `claude-haiku-4-5-20251001`.

## 0.68.0

### Minor Changes

- Added the backend-only `sarashina` provider with text, streaming, automatic
  function tools, and encrypted reasoning-state replay. The default model is
  the lightweight conversational `sarashina3-nano`; `sarashina3-mini` and
  `sarashina3.2-mini-thinking` are explicit options. The moderation-only Guard
  model is excluded, and vision is unsupported.
- Sarashina maps `responseLength` to `max_completion_tokens` and clamps
  explicit limits to 1–8000. The thinking model alone accepts `low`, `medium`,
  and `high` reasoning effort, defaulting to `low`; explicit effort on other
  Sarashina models is rejected before sending. Retain the returned
  `assistant_message`, including its opaque `reasoning`, for continuation.
  Incomplete SSE streams without `[DONE]` are rejected.
- Added a Node Sarashina example with optional state-preserving continuation.
  Providers that cannot be called directly by the browser example are shown
  disabled: currently Sakana AI and Sarashina. Sarashina's official guidance
  requires protected backend execution and prohibits exposing API keys in
  browser/mobile clients.

### Behavior Changes

Omitted reasoning settings now send an explicit model-specific minimum where
verified. Applications relying on upstream defaults may produce different
responses after upgrading. Valid explicit efforts remain available; unsupported
efforts on the new OpenRouter profiles normalize to the package default.

The following OpenRouter routes previously omitted `reasoning.effort` and now
send the value in the last column. API defaults describe the catalog checked
on 2026-11-01; aliases can change upstream. `off` means the catalog disabled
reasoning by default. Some routes retain the same effective setting while
making it explicit.

| OpenRouter model ID | 0.67.0 omitted behavior | 0.68.0 explicit effort |
| --- | --- | --- |
| `~openai/gpt-mini-latest` | omitted (API: `off`) | `none` |
| `openai/gpt-5.6-sol` | omitted (API: `medium`) | `none` |
| `openai/gpt-5.6-terra` | omitted (API: `medium`) | `none` |
| `openai/gpt-5.6-luna` | omitted (API: `medium`) | `none` |
| `openai/gpt-5.5-pro` | omitted (API: `medium`) | `medium` |
| `openai/gpt-5.5` | omitted (API: `medium`) | `none` |
| `openai/gpt-5.1-codex` | omitted (API: `medium`) | `low` |
| `openai/gpt-5-mini` | omitted (API: `medium`) | `minimal` |
| `openai/gpt-5-nano` | omitted (API: `medium`) | `minimal` |
| `~anthropic/claude-sonnet-latest` | omitted (API: `high`) | `low` |
| `~anthropic/claude-haiku-latest` | omitted (API: `medium`) | `none` |
| `anthropic/claude-fable-5` | omitted (API: `high`) | `low` |
| `anthropic/claude-opus-5` | omitted (API: `high`) | `none` |
| `anthropic/claude-opus-4.8` | omitted (API: `off`) | `none` |
| `~google/gemini-pro-latest` | omitted (API: `medium`) | `low` |
| `~google/gemini-flash-latest` | omitted (API: `medium`) | `low` |
| `google/gemini-3.7-flash` | omitted (API: `medium`) | `low` |
| `google/gemini-3.6-flash` | omitted (API: `medium`) | `minimal` |
| `google/gemini-3.5-flash-lite` | omitted (API: `minimal`) | `minimal` |
| `~x-ai/grok-latest` | omitted (API: `high`) | `low` |
| `x-ai/grok-4.6` | omitted (API: `high`) | `low` |
| `x-ai/grok-4.5` | omitted (API: `high`) | `low` |
| `~moonshotai/kimi-latest` | omitted (API: `max`) | `none` |
| `moonshotai/kimi-k3` | omitted (API: `max`) | `none` |

- Models that require at least `medium` remain explicit choices rather than
  provider defaults; currently `openai/gpt-5.5-pro` requires `medium`.
  Dynamic routers, non-reasoning models, and models without documented effort
  levels retain their previous omitted-effort behavior. Provider default
  models are unchanged. [OpenRouter catalog](https://openrouter.ai/api/v1/models).
- OpenRouter requests now retain `minimal` on the wire for GPT-5 Mini/Nano and
  Gemini 3.6 Flash/3.5 Flash-Lite instead of converting it to `low`.
- Direct Claude Opus 5.5 now accepts all five effort levels and sends
  `output_config.effort: 'low'` when omitted, instead of leaving effort to the
  API's `medium` default. The React selector also starts at `low` and labels
  `medium` as the API default. Explicit supported efforts are preserved.
- The new message-level Sarashina `reasoning` field is removed when sending
  history to any other provider, preventing encrypted Sarashina state from
  being forwarded during provider switches. Existing `reasoning_content` and
  provider-native history handling are unchanged.

### Patch Changes

- Clarified that direct Gemini 2.5 Pro/Flash/Flash-Lite behavior is unchanged:
  this provider uses generateContent, where `thinkingLevel` is restricted to
  Gemini 3 and later. The Interactions API's Gemini 2.5 thinking-level table
  does not apply; a new `thinkingBudget` option was not introduced.
  Flash-Lite's off-by-default behavior is retained.
- Updated English/Japanese documentation and React/Node examples, with mocked
  transport coverage for all new defaults, explicit efforts, encrypted-state
  replay, output limits, errors, browser disabling, and provider isolation.

### Known Limitations

- Sarashina is a [free beta](https://sarashina.ai/). Its
  [terms](https://sarashina.ai/terms) restrict eligibility to Japan residents
  or companies headquartered in Japan and allow training/service-development
  use of input/output data. Training opt-out is described for paid plans only.
  Check current terms before sending data.
- Sarashina live inference, encrypted-state decryption, account/region access,
  and rendered-browser layout were not verified. Short output budgets can end
  during thinking before visible text is produced. Image input, structured-
  output configuration, and task-specific APIs are outside this integration.

## 0.67.0

### Minor Changes

- Added PLaMo 3.1 Prime (`plamo-3.1-prime`) as an explicit option on the
  existing Chat Completions endpoint, with the same `none` / `medium`
  reasoning settings as PLaMo 3.0 Prime. Web search options and the separate
  Responses-based Deep Research model are not exposed by this provider.
- Added Mistral Large 4 (`mistral-large-4-0`) as an explicit public preview
  option with text/image input and streaming. The provider omits
  `reasoning_effort`: this model accepts `low`, `medium`, and `high`, which
  the package does not expose yet. Thinking chunks are skipped so only the
  answer text is returned.

### Behavior Changes

Applications that rely on omitted reasoning/thinking settings or provider
defaults may behave differently after upgrading. Explicitly configure the
model and supported reasoning/thinking level to retain the previous behavior.

- Changed the Kimi default text and vision model from `kimi-k2.6` to
  `kimi-k3.1-pro`. K3-family models always reason and reject the K2.x
  `thinking` option; use `reasoning_effort` instead. Explicit K2 model IDs
  remain callable while the account and provider still allow access.
- Kimi K3, K3.1 Pro, and K3.1 Pro Highspeed now send
  `reasoning_effort: 'low'` by default instead of `max`, the API default.
  Set `high` or `max` explicitly for deeper reasoning.
- K2 models that allow thinking to be disabled now default to
  `thinking: { type: 'disabled' }` instead of `enabled`, including direct
  `KimiChatService` use. Explicit `enabled` remains available without tools;
  tools still force thinking off for these models. K2.7 Code and Code
  HighSpeed keep mandatory thinking enabled, including with tools, and
  continue to reject explicit `disabled` settings. Self-hosted endpoints map
  disabled thinking to `chat_template_kwargs: { thinking: false }`.
- Direct OpenAI defaults now use `none` for GPT-6 Sol (previously `medium`),
  GPT-6 Luna (previously `low`), and GPT-6.1 Terra (previously `low`). Terra
  also uses `none` when constructed directly. Responses remains the default
  endpoint; a Chat Completions preference now works for Sol/Luna without an
  explicit `none` setting. Explicit higher efforts still use Responses for
  Sol/Luna. GPT-6.1 Sol and GPT-6 Astra remain at their minimum `low` effort.
- Changed OpenRouter package defaults to the lowest effort already supported
  for each model. Unsupported effort requests also fall back to these new
  defaults; valid explicit efforts are preserved:
  - `anthropic/claude-haiku-5.5`: `low` -> `none`
  - `openai/gpt-6-astra`: `medium` -> `low`
  - `openai/gpt-6-astra-pro`: `medium` -> `low`
  - `anthropic/claude-fable-5.1`: `high` -> `low`
  - `google/gemini-3.8-flash`: `medium` -> `low`
  - `qwen/qwen3.8-max-0902`: `xhigh` -> `minimal`
  - `meta/muse-spark-1.3`: `medium` -> `minimal`
- The Mistral provider now explicitly sends `reasoning_effort: 'none'` when
  omitted for `mistral-small-latest` and `mistral-medium-3-5`. Explicit
  `high` is preserved. Other Mistral models, including Large 4, still omit
  the field.
- PLaMo now explicitly sends `reasoning_effort: 'none'` when omitted,
  including direct `PlamoChatService` construction. Set `medium` explicitly
  to enable reasoning.
- The React basic example now starts OpenAI verbosity at `low` instead of
  `medium`, including after provider switches. Explicit `medium` / `high`
  and preset-specific verbosity remain available. Its legacy Kimi thinking
  control also starts at `disabled`.

### Deprecations

The following models were removed from supported lists and the React example
selector. Constants remain exported for source compatibility; retaining an
import does not guarantee provider access.

- Mistral: `mistral-large-2512` (Mistral Large 3) was deprecated on
  2026-10-31 and retires on 2027-04-30. It is now included in
  `MISTRAL_DEPRECATED_MODELS`.
- Kimi: `kimi-k2.6`, `kimi-k2.7-code`, and `kimi-k2.7-code-highspeed` were
  added to `KIMI_DEPRECATED_MODELS`. Kimi stopped offering K2 models to new
  accounts on 2026-10-31 and plans to retire the series by the end of
  December 2026. The already-discontinued `kimi-k2.5` remains deprecated.

### Patch Changes

- Updated English/Japanese documentation and the React basic example for the
  new options and defaults.
- Expanded mocked transport and rendered-DOM regression coverage for default
  settings, explicit opt-ins, endpoint routing, and mandatory thinking.
- Removed an unnecessary global decoder override from Kimi tests to avoid
  affecting UTF-8 streaming tests in other providers.

### Known Limitations

- Live inference and authenticated upstream browser CORS have not been
  verified for the new model options. Mistral Large 4 remains a public
  preview, and its adjustable reasoning levels are not exposed yet.

## 0.66.0

### Minor Changes

- Added GPT-6.1 Terra (`gpt-6.1-terra`) as an explicit OpenAI option with
  image input and streaming. Tool calls use the Responses API, matching
  GPT-6.1 Sol. It is also available on OpenRouter as `openai/gpt-6.1-terra`.
- Added Kimi K3.1 Pro (`kimi-k3.1-pro`) and K3.1 Pro HighSpeed
  (`kimi-k3.1-pro-highspeed`) as explicit Kimi options. They reuse the K3
  reasoning (`low` / `high` / `max`), `max_completion_tokens`, and
  assistant-message replay handling. `kimi-k2.6` remains the default.
- Added explicit OpenRouter options, appended after the existing models:
  `anthropic/claude-haiku-5.5`, `inception/mercury-3`,
  `deepseek/deepseek-v4.1-flash-1017`, `moonshotai/kimi-k3.1-pro`,
  `minimax/minimax-m3.1-flash` (always reasons; package default `low`),
  `unbiased/pareto-26.10`, `inclusionai/ling-3.0-flash-vl`, and
  `nex-agi/nex-n2.5-pro`.
- Added stable Pareto 26.9 (`unbiased/pareto-26.9`) as an explicit OpenRouter
  text/image, streaming, and tool-calling option without reasoning controls.
- Changed the OpenAI provider default from `gpt-5-nano` (shutdown on
  2026-12-11) to `gpt-5.6-luna`, which defaults to `reasoning_effort: 'none'`.
- Changed the OpenRouter provider default from `openai/gpt-oss-20b:free`,
  which was removed from the OpenRouter catalog, to
  `google/gemma-4-31b-it:free`. `getFreeModels()` now returns
  `google/gemma-4-31b-it:free` and `nvidia/nemotron-3.5-super-vl:free`.

### Deprecations

The models below were removed from the supported model lists and the React
example selector. Their constants stay exported, so existing imports still
compile. Requests to models that were shut down fail at the provider.

- OpenAI (`OPENAI_DEPRECATED_MODELS`):
  - `o1`, `o3-mini`, `gpt-4.1-nano`: shut down on 2026-10-23
  - `o1-mini`: shut down in 2025
  - `gpt-5`, `gpt-5-mini`, `gpt-5-nano`: shutdown scheduled for 2026-12-11
  - `gpt-5.1`, `gpt-5.4-nano`: shutdown scheduled for 2027-04-01
- Claude: `claude-sonnet-4-5-20250929` retires on 2026-11-30 and was added to
  `CLAUDE_DEPRECATED_MODELS`.
- Gemini: `gemini-3.7-flash` and `gemini-3.5-flash` were deprecated by Google
  on 2026-10-08 and are now routed to `gemini-3.8-flash` and
  `gemini-3.6-flash`. They moved to `GEMINI_DEPRECATED_MODELS`.
- Kimi: `kimi-k2.5` was discontinued on 2026-08-31 and moved to the new
  `KIMI_DEPRECATED_MODELS`.
- OpenRouter: 12 IDs no longer returned by the catalog were added to
  `OPENROUTER_DEPRECATED_MODELS`. They include `openai/gpt-oss-20b:free`,
  `~openai/gpt-latest`, `unbiased/pareto-26.10-preview`, the KAT-Coder V2.5
  models, and the former free seed models.

### Patch Changes

- Corrected the retirement JSDoc for `mistral-medium-2508` and
  `plamo-2.2-prime`.
- Updated tests, the React example, and the English/Japanese documentation.

### Known Limitations

- New models are verified against official documentation, the live OpenRouter
  catalog, and mocked transport/rendered-DOM tests. No live inference or
  authenticated browser CORS validation was performed.

## 0.65.0

### Minor Changes

- Updated the direct DeepSeek integration's model label and documentation for
  DeepSeek-V4.1-Flash-1017, served through the existing `deepseek-flash` API ID
  and `MODEL_DEEPSEEK_FLASH` export. The ID follows future provider updates;
  it does not pin the 1017 revision.
- Documented text/image input, streaming, reasoning options, and legacy Flash
  alias routing. Existing model IDs, provider defaults, and the package's
  default `none` reasoning setting are preserved.

### Patch Changes

- Added mock transport and React example regression coverage for canonical-ID
  text/image requests, streaming replies, reasoning settings, and recovery
  after HTTP errors.

### Known Limitations

- Live inference and authenticated upstream browser CORS have not been
  verified for the 1017 revision. Thinking-enabled tool calling and the
  separate DeepSeek Search/Fetch APIs remain unsupported.

## 0.64.0

### Minor Changes

- Added Mistral Large 4 (`mistralai/mistral-large-4-0`) as an explicit
  OpenRouter public preview for text/image input, streaming, and tool calls.
  It is appended after Pareto without changing existing defaults or model
  order.
- Its reasoning defaults to `none` for responsive chat, explicit `high` is
  preserved, and unsupported reasoning-token budgets are omitted, including
  inherited settings.

### Patch Changes

- Updated the React example, English/Japanese documentation, and mock
  transport and rendered-DOM regression tests for Mistral Large 4.

### Known Limitations

- Live inference and authenticated upstream browser CORS have not been
  verified for Mistral Large 4. Reasoning-enabled tool continuations do not
  preserve upstream `reasoning_details`.

## 0.63.0

### Minor Changes

- Added Claude Haiku 5.5 (`claude-haiku-5-5`) as an explicit text, image,
  streaming, and automatic-tool option through the existing Messages API.
  Existing model order and the Haiku 4.5 provider default are unchanged.
- Claude models with adjustable effort now default to `low` for real-time
  chat and send `output_config.effort: 'low'` when no effort is set, instead
  of relying on the API's `high` default (`medium` on Haiku 5.5). Set
  `reasoning_effort` explicitly to keep the previous behavior. Unsupported
  `xhigh` or `max` requests still fall back to `high`.

### Patch Changes

- Updated the React example and English/Japanese documentation for Haiku 5.5.
  The example starts every configurable Claude model at Low and keeps the
  selected effort when switching Claude models.
- Added offline transport and rendered-DOM regression coverage for Haiku 5.5,
  including signed thinking with tool-result continuations.

### Known Limitations

- Thinking tokens count toward response-length budgets; short budgets can
  finish before visible text. Live generation and authenticated browser CORS
  have not been verified for Haiku 5.5. Signed thinking requires unchanged
  earlier history and replay through the same account.

## 0.62.0

### Minor Changes

- Added explicit OpenRouter options for Solar Mini4 (`upstage/solar-mini4`),
  MiMo V2.6 Flash (`xiaomi/mimo-v2.6-flash`), Apodex 1.1 Mini Free
  (`apodex/apodex-1.1-mini:free`), Ling 3.1 Flash
  (`inclusionai/ling-3.1-flash`), Solar Pro 4 (`upstage/solar-pro4`), and
  Pareto 26.10 Preview (`unbiased/pareto-26.10-preview`).
- Solar Mini4 and Solar Pro 4 default reasoning to `none` and keep all
  documented effort levels, including `minimal`. MiMo, Apodex, Ling, and
  Pareto omit effort fields and use provider defaults.
- Reasoning token budgets are omitted for all of these models, including
  inherited settings. Pareto sends no reasoning object, including when
  `includeReasoning` is set; Ling keeps the existing `includeReasoning` option.
- MiMo and Pareto accept image input; the other new models are text-only.
  Solar Mini4, MiMo, Apodex, Solar Pro 4, and Pareto support tool calls.

### Patch Changes

- The OpenRouter default model is unchanged (`openai/gpt-oss-20b:free`).
  `getSupportedModels('openrouter')` now lists Ling 3.1 Flash first instead of
  GPT-6.1 Sol, so apps that select the first listed model pick Ling 3.1 Flash.
  Pareto is appended at the end.
- Updated the React basic example, English/Japanese documentation, and
  request/parser/DOM regression coverage for the new models.
- The React basic example now discovers OpenRouter text-chat candidates from
  the anonymous public catalog, with search, pricing filters, cached metadata,
  and acknowledgment of pricing changes. Public SDK behavior and defaults are
  unchanged.

### Known Limitations

- Live inference and authenticated browser CORS have not been verified for
  Ling 3.1 Flash, Solar Pro 4, or Pareto 26.10 Preview. Pareto is a preview and
  may change without notice.
- Apodex 1.1 Mini Free is subject to OpenRouter's free-tier rate limits.
- The OpenRouter parser does not retain `reasoning_details` for
  reasoning-state-preserving multi-turn tool continuations.

## 0.61.0

### Minor Changes

- Added Mistral-hosted Z.ai GLM-5.3 (`zai-glm-5-3`) as an explicit text-only
  model with streaming and function calling. Vision and adjustable
  `reasoning_effort` are not enabled for this model.
- Added OpenRouter support for `nvidia/nemotron-3.5-lightning` (text-only),
  `qwen/qwen3.8-27b`, and `qwen/qwen3.8-omni-flash` (image input).
- Added `OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET`. OpenRouter requests for
  these models omit `reasoning.max_tokens` because the models do not document
  a reasoning token-budget control.

### Patch Changes

- Updated the React basic example and English/Japanese documentation for the
  new models. The OpenRouter reasoning effort and reasoning max tokens fields
  are hidden for models without a documented reasoning budget.

### Known Limitations

- Mistral GLM-5.3 availability depends on the Mistral subscription tier.
  Accounts without access receive HTTP 403 with `tier_not_allowed`.

## 0.60.0

### Minor Changes

- Added native OpenAI GPT-6.1 Sol (`gpt-6.1-sol`) and Z.ai GLM-5.3
  FlashX (`glm-5.3-flashx`) support with model-specific reasoning controls.
- Added OpenRouter support for `openai/gpt-6.1-sol`, `openai/gpt-6-sol`,
  `openai/gpt-6-luna`, `anthropic/claude-sonnet-5.5`,
  `anthropic/claude-opus-5.5`, `x-ai/grok-4.7`, and `z-ai/glm-5.3-flashx`.

### Patch Changes

- Updated the React basic example and English/Japanese documentation for the
  new models, including model-specific reasoning and reasoning-summary controls.
- Fixed fragmented OpenAI Responses streaming event handling and propagation
  of provider errors received during successful HTTP streams.
- Kept React example message IDs monotonic and added regression coverage for
  model selection, reasoning settings, repeated messages, and streaming failures.

### Known Limitations

- As of 2026-09-30, direct browser requests to the native Z.ai API encountered
  CORS preflight responses missing `Access-Control-Allow-Origin`. Browser use
  may fail; the cause and recovery time are unconfirmed.

## 0.59.0

### Minor Changes

- Added a text-only `cursor-sdk` provider to `@aituber-onair/chat/agent`. It
  runs a local Cursor agent through `@cursor/sdk`, which is loaded at runtime
  and is not a package dependency (requires Node.js 22.13+).
- The provider streams text deltas, accepts an optional `apiKey` (otherwise
  `CURSOR_API_KEY` or the key stored by `Cursor.auth.login()`), redacts it
  from errors, and defaults to the `default` model (Cursor's Auto). Tools,
  vision, and MCP are not supported.

### Patch Changes

- Updated the English/Japanese documentation and the agent-providers example
  for the Cursor SDK provider.

## 0.58.0

### Minor Changes

- Added Claude Sonnet 5.5 (`claude-sonnet-5-5`) support through the Messages
  API with image input, all five effort levels, and automatic tool selection.

### Patch Changes

- Updated the React basic example, English/Japanese documentation, and Claude
  compatibility tests for Claude Sonnet 5.5.

## 0.57.0

### Minor Changes

- Added OpenAI-compatible endpoint resolution, model listing, connection
  testing, and local server presets for Ollama, LM Studio, llama.cpp, and vLLM.

### Patch Changes

- Updated the local LLM CLI to accept base URLs and list models with
  `--list-models`, and added English/Japanese local LLM setup guides.
- Added local server presets, model listing, and a connection test to the
  React basic example's OpenAI-compatible settings, and added
  `GET /v1/models` to the mock OpenAI server example.

## 0.56.0

### Minor Changes

- Added native GPT-6 Sol (`gpt-6-sol`), GPT-6 Luna (`gpt-6-luna`), Claude Opus
  5.5 (`claude-opus-5-5`), and Grok 4.7 (`grok-4.7`) support with
  model-specific request handling and capabilities.

### Patch Changes

- Updated the React basic example, English/Japanese documentation, and
  provider compatibility coverage for the new models.

## 0.55.0

### Minor Changes

- Added native GPT-6 Astra, Claude Fable 5.1, and DeepSeek V4.1 Flash
  (`deepseek-flash`) with model-specific vision and reasoning capabilities.
- Added eleven OpenRouter models: GPT-6 Astra, GPT-6 Astra Pro, Claude Fable
  5.1, DeepSeek V4.1 Flash, Gemini 3.8 Flash, Ling 3.0 Flash VL (free),
  Mercury 2.5, Nex N2.5 Mini (free), Nex N2.5 Pro (free), Qwen3.8 Max 0902,
  and Muse Spark 1.3.
- Added `isOpenAIReasoningModel` and
  `getDefaultReasoningEffortForOpenAIModel` while preserving the existing
  GPT-5 helpers and their public return types.

### Patch Changes

- Route native Astra through the Responses API for streaming tool support,
  normalize its reasoning effort to supported values, and preserve existing
  provider defaults.
- Apply model-specific OpenRouter reasoning defaults and supported efforts.
  Use automatic tool selection for Claude Fable 5.1.
- Updated the React basic example, English/Japanese documentation, and
  transport regression coverage. Native DeepSeek thinking with tools remains
  unsupported; use non-thinking mode for tool calling.

## 0.54.0

### Minor Changes

- Added native Gemini 3.8 Flash (`gemini-3.8-flash`) as an explicit stable,
  vision-capable model with streaming and tool/function-calling support. It
  exposes `low`, `medium`, and `high` reasoning efforts and defaults to `low`
  for responsive chat because the model does not support `minimal`. Gemini 3.1
  Flash-Lite remains the default Gemini model.

### Patch Changes

- Updated the React basic model selector, capability metadata tests, transport
  tests, and English/Japanese documentation for Gemini 3.8 Flash.

## 0.53.0

### Minor Changes

- Added Z.ai GLM-5.3 and GLM-5.3 Flash through the native Z.ai provider and
  OpenRouter. Both always use thinking, default to the minimum supported `low`
  effort for responsive chat, and expose only `low`, `high`, and `max`.
- Added native vision support for DeepSeek V4 Flash Vision Exp and Sakana
  Namazu. Their optional thinking is disabled by default for responsive chat,
  while Sakana Namazu can enable it explicitly through chat template options.
- Expanded the curated OpenRouter catalog with DeepSeek V4 Flash Vision Exp,
  Qwen3.8 Flash, Claude Sonnet 5, Claude Opus 4.8, and Kimi K2.6, including
  model-aware vision and reasoning metadata.

### Patch Changes

- Updated the React basic example and English/Japanese documentation for the
  new models and reasoning defaults, and preserved readable contrast when a
  selected provider or model button is hovered.

## 0.52.0

### Minor Changes

- Added native Gemini 3.7 Flash (`gemini-3.7-flash`) as an explicit stable,
  vision-capable model with model-aware `reasoning_effort` support for `low`,
  `medium`, and `high`. It defaults to `low` because the model does not support
  `minimal`, while Gemini 3.1 Flash-Lite remains the default Gemini model.
- Added model-aware `reasoning_effort` support for Z.ai GLM-5.2, including the
  complete compatibility-level selector in the React basic example. Chat now
  defaults to `none` for the shortest response path and normalizes aliases to
  the effective GLM effort sent to the API.
- Refreshed the native and OpenRouter catalogs with Claude Fable 5, OpenRouter
  Gemini 3.7 Flash, Grok 4.6, and DeepSeek V4 Pro 0813. Retired or
  catalog-absent models are no longer advertised while their constants remain
  exported where source compatibility is required.
- Updated xAI's default from the retired Grok 4.1 Fast alias to Grok 4.3 and
  aligned the Mistral, Sakana AI, and PLaMo supported-model lists with current
  provider lifecycles. Sakana AI now advertises the exact
  `fugu-ultra-v1.1` model ID, with a Node.js sample for API smoke testing.

### Patch Changes

- Preserved Claude refusal metadata from streaming and one-shot responses as
  terminal completion metadata, including responses that do not use tools.
- Updated the React basic example, Node.js examples, focused provider tests,
  and English/Japanese documentation for the refreshed catalogs and
  model-aware reasoning controls.

## 0.51.0

### Minor Changes

- Added xAI Grok 4.6 (`grok-4.6`) as an explicit Chat Completions model with
  streaming, vision, tool calling, and model-aware `reasoning_effort` support
  for `low`, `medium`, `high`, and `xhigh`. The existing xAI default model
  remains unchanged, while Grok 4.6 defaults to `low` for responsive character
  chat.

## 0.50.0

### Minor Changes

- Added model-aware DeepSeek thinking controls for the official
  `deepseek-v4-flash` and `deepseek-v4-pro` Chat Completions models. Thinking
  now defaults to `reasoning_effort: 'none'` for responsive chat, while
  supported higher efforts remain selectable. Thinking with tool calling is
  rejected until DeepSeek `reasoning_content` replay is supported.
- Added the text-only OpenRouter models `deepseek/deepseek-v4-flash-0731` and
  `deepseek/deepseek-v4-flash` as explicit options with model-aware reasoning
  efforts. OpenRouter `none` now sends `reasoning.effort: 'none'` so reasoning
  is disabled instead of only hidden with `exclude: true`.

### Patch Changes

- Added a browser-only Gemini Nano customer-support example with EN/JA
  selection, Enter-to-send with IME-safe newline handling, concise replies,
  built-in model preparation, and the server example's complete public support
  knowledge. Updated Prompt API guidance for stable web support in Chrome 148+
  without flags, while retaining Chrome 138+ guidance for extensions.

## 0.49.0

### Minor Changes

- Expanded curated OpenRouter support with `openrouter/auto-beta`,
  `moonshotai/kimi-k3`, KAT-Coder Air/Pro V2.5, OpenAI GPT-5.6 Sol/Terra/Luna,
  Claude Opus 5, Gemini 3.6 Flash/3.5 Flash-Lite, and xAI Grok Latest/4.5.
  These are explicit options and do not change the existing default model.
- Added Claude Opus 5 (`claude-opus-5`) as an explicit Claude model with
  vision support, while keeping Claude Haiku 4.5 as the default.
- Added model-aware Claude `reasoning_effort` support through Anthropic's
  `output_config.effort`, including a configurable effort control in the React
  basic example.
- Expanded model-aware Kimi `reasoning_effort` support for models that expose
  the top-level Chat Completions option. Kimi K3 now accepts `low`, `high`, and
  `max`, keeps `max` as the default, and exposes all three levels in the React
  basic example.

### Patch Changes

- Prevented blank Auto Router responses by omitting `responseLength`-derived
  token limits for `openrouter/auto` and `openrouter/auto-beta`, surfacing API
  errors, and rejecting empty or whitespace-only streaming, tool, and one-shot
  responses. Explicit `maxTokens` values and directly selected model behavior
  remain unchanged.
- Preserved Claude provider-native thinking and tool-use blocks in
  `completion.assistant_message` so Claude 5 multi-turn tool continuations can
  return signed thinking blocks unchanged to the Messages API.
- Improved Gemini Nano character-chat responses by passing system
  instructions, optional few-shot examples, and recent conversation history
  through role-preserving Prompt API `initialPrompts`.
- Added concrete Gemini Nano response-length guidance for `veryShort`,
  `short`, `medium`, `long`, and `veryLong`, while keeping `deep` unrestricted
  by sentence count. The React basic example reinforces short presets with
  concise Japanese examples.
- Recreate Gemini Nano sessions with the latest configuration and prevent
  message submission while the browser model is still preparing in the React
  basic example.
- Documented English and Japanese usage tips for improving response-length
  consistency with character-appropriate examples.

## 0.48.0

### Minor Changes

- Added model-aware Gemini `reasoning_effort` support and an Advanced control
  to the React basic example. Gemini 3 Flash / Flash-Lite supports
  `minimal`, `low`, `medium`, and `high` with `minimal` as the chat default;
  Gemini 3 Pro supports `low`, `medium`, and `high` with `low` as the default.
  Gemini 2.5 remains excluded because it uses `thinkingBudget` instead.
- Added Gemini 3.6 Flash (`gemini-3.6-flash`) and Gemini 3.5 Flash-Lite
  (`gemini-3.5-flash-lite`) to the Gemini constants, supported-model and
  vision lists, React basic selector, tests, and English/Japanese
  documentation, while keeping Gemini 3.1 Flash-Lite as the default. Both new
  models use minimal thinking by default for low-latency chat and to reduce the
  risk of hidden thinking exhausting short output limits.
- Updated Gemini 3 tool-call history handling to preserve provider call IDs
  and thought signatures and to group parallel function calls and responses
  for Gemini API compatibility.
- Added Kimi K3 (`kimi-k3`) as an explicit Kimi model with vision support,
  while keeping Kimi K2.6 (`kimi-k2.6`) as the default chat model.
- Added Kimi K3 request handling for its currently required
  `reasoning_effort: 'max'`, `max_completion_tokens`, streaming, and tool-call
  flows, including preservation of `reasoning_content` and `tool_calls` for
  multi-turn history.
- Updated the React basic example, tests, and English/Japanese documentation
  for Kimi K3, with the reasoning control fixed to `max` until lower effort
  levels become available in the official API.

## 0.47.0

### Minor Changes

- Added the Ministral 3 family (`ministral-3b-2512`,
  `ministral-8b-2512`, and `ministral-14b-2512`) to the Mistral provider,
  including vision support, the React basic selector, tests, and
  English/Japanese documentation.
- Added Z.ai GLM-5.1 (`glm-5.1`) for text chat and GLM-5V-Turbo
  (`glm-5v-turbo`) for vision chat, including provider support, the React
  basic selector, tests, and English/Japanese documentation.
- Refreshed the React basic example with the package logo artwork, shared teal
  design tokens, coordinated selection and chat controls, and responsive
  desktop and mobile layouts.

## 0.46.0

### Minor Changes

- Added OpenAI GPT-5.6 (`gpt-5.6` / `gpt-5.6-sol`), GPT-5.6 Terra
  (`gpt-5.6-terra`), and GPT-5.6 Luna (`gpt-5.6-luna`) to the shared
  constants, supported-model and vision lists, React basic selector, tests,
  and English/Japanese documentation.
- Added GPT-5.6 `max` reasoning effort support for Chat Completions and
  Responses API requests, including model-aware normalization and output-token
  budgeting.

## 0.45.0

### Minor Changes

- Added xAI Grok 4.5 (`grok-4.5`) as an explicit chat model with
  `reasoning_effort` defaulting to `low` for chat-style responses.
- Enabled Grok 4.5 in the xAI vision support list so the React basic sample can
  send image chat requests with this model.

## 0.44.0

### Minor Changes

- Added provider capability discovery APIs for UI and agent planning, including
  metadata for tools, MCP, JSON mode, vision, response length, and reasoning
  effort support.
- Added Claude Sonnet 5 (`claude-sonnet-5`) to the Claude constants, provider
  supported model list, vision support metadata, tests, React basic selector,
  and English/Japanese README documentation.

## 0.43.0

### Minor Changes

- Added xAI `reasoning_effort` support for `grok-4.3`, including
  `none`, `low`, `medium`, and `high` values.
- Defaulted xAI `grok-4.3` reasoning effort to `none` for lower-latency
  character chat responses, while omitting the option for unsupported xAI
  models.
- Updated the React basic example and English/Japanese README docs to expose
  the xAI reasoning effort setting only when it applies.

## 0.42.0

### Minor Changes

- Added a first-class PLaMo provider (`provider: 'plamo'`) using
  OpenAI-compatible Chat Completions with `plamo-3.0-prime` as the default
  model and `plamo-2.2-prime` as an explicit compatibility model.
- Added PLaMo constants, service/provider exports, ChatServiceFactory
  registration, transport-level tests, React basic selector support, and
  English/Japanese README documentation.
- Added PLaMo `reasoning_effort` support for the documented `none` and
  `medium` values while keeping vision unsupported for this provider.

## 0.41.0

### Minor Changes

- Added a first-class Sakana AI provider (`provider: 'sakana'`) using
  OpenAI-compatible Chat Completions with `fugu` as the default model and
  `fugu-ultra` / `fugu-ultra-20260615` as supported models.
- Added Sakana constants, service/provider exports, ChatServiceFactory
  registration, tests, English/Japanese README documentation, and a Node.js
  `examples/sakana-basic` smoke-test sample.
- Kept the React basic example source-aware of Sakana models while disabling
  the provider in the browser UI because direct browser requests can fail with
  CORS unless Sakana enables CORS for the caller's origin.

## 0.40.0

### Minor Changes

- Added Kimi K2.7 Code (`kimi-k2.7-code`) and Kimi K2.7 Code HighSpeed
  (`kimi-k2.7-code-highspeed`) to the Kimi constants, provider supported
  model list, vision support metadata, tests, React basic selector, and
  English/Japanese README documentation.
- Kept thinking enabled for Kimi K2.7 Code models because those models do not
  support non-thinking mode, including when tools are configured. Explicitly
  setting `thinking: { type: 'disabled' }` for those models now throws before
  sending the request.
- Kept Kimi K2.6 as the Kimi provider default for chat-oriented usage.
- Added Z.ai GLM-5.2 (`glm-5.2`) to the Z.ai constants, provider supported
  model list, tests, React basic selector, and English/Japanese README
  documentation.
- Added OpenRouter curated entries for `moonshotai/kimi-k2.7-code` and
  `z-ai/glm-5.2`.
- Defaulted OpenRouter reasoning effort to `none` and disabled automatic
  `max_tokens` for `z-ai/glm-5.2` to avoid empty responses when reasoning
  tokens consume the whole output budget.

## 0.39.0

### Minor Changes

- Added OpenRouter Fusion (`openrouter/fusion`) to the OpenRouter constants,
  provider supported model list, React basic selector, tests, and
  English/Japanese README documentation.
- Documented that OpenRouter Fusion is billed as the sum of its underlying
  panel, judge, and web search/fetch usage rather than a single fixed model
  rate.

## 0.38.0

### Minor Changes

- Changed the default `reasoning_effort` for GPT-5.4 Mini and GPT-5.4 Nano
  from `medium` to `none`, so every model that supports `none` now defaults
  to the low-latency setting.
- Changed `reasoning_effort` normalization to round unsupported values to
  the nearest supported level instead of resetting to the model default.
  This fixes the `casual` preset escalating to `medium` reasoning on
  GPT-5.4 Mini/Nano and `xhigh` dropping to `none` on GPT-5.1.
- Documented GPT-5 presets, default/normalization rules, and recommended
  low-latency settings for real-time character chat (AITuber-style) in the
  English/Japanese README.

## 0.37.0

### Minor Changes

- Removed shutdown Gemini 2.0 model constants (`gemini-2.0-flash` and
  `gemini-2.0-flash-lite`) from the Gemini exports, deprecated model metadata,
  React basic selector, docs, and tests.
- Kept generic custom Gemini model strings supported for callers that explicitly
  pass model IDs through provider options.

## 0.36.0

### Minor Changes

- Added Claude Opus 4.8 (`claude-opus-4-8`) to the Claude constants,
  provider supported models, vision support metadata, tests, React basic
  selector, and English/Japanese README documentation.

## 0.35.0

### Minor Changes

- Added Gemini 3.5 Flash support through the Gemini provider, including the
  `MODEL_GEMINI_3_5_FLASH` constant, recommended model list entry, vision
  support metadata, React basic selector option, and README documentation.
- Updated Gemini 3.x API routing so stable Gemini 3.5 Flash uses the
  `v1beta` GenerateContent endpoint path.
- Set Gemini 3.5 Flash requests to use `MINIMAL` thinking and omit thought parts
  by default for low-latency chat-style responses.

## 0.34.1

### Patch Changes

- Removed internal message metadata such as `timestamp` from Mistral Chat
  Completions requests so messages produced by `@aituber-onair/core` are
  accepted by Mistral's strict request schema.

## 0.34.0

### Minor Changes

- Added a first-class DeepSeek provider (`provider: 'deepseek'`) using
  OpenAI-compatible Chat Completions with `deepseek-v4-flash` as the default
  model and `deepseek-v4-pro` as a supported current model.
- Exported DeepSeek constants for the API base URL, Chat Completions endpoint,
  current V4 model IDs, and deprecated legacy aliases (`deepseek-chat`,
  `deepseek-reasoner`).
- Documented DeepSeek usage, recommended models, streaming support, and the
  legacy model deprecation notice without adding DeepSeek-specific
  thinking/reasoning request parameters by default.
- Added a first-class Mistral provider (`provider: 'mistral'`) using Mistral
  Chat Completions with `mistral-small-latest` as the default model.
- Added Mistral constants and supported current generalist model IDs:
  `mistral-small-latest`, `mistral-medium-3-5`, `mistral-large-latest`,
  `mistral-large-2512`, `mistral-small-2603`, and `mistral-medium-2508`.
- Added Mistral streaming/non-streaming tests, vision request normalization,
  and adjustable `reasoning_effort` support for `mistral-small-latest` and
  `mistral-medium-3-5` only.

## 0.33.0

### Minor Changes

- Added the stable Gemini 3.1 Flash-Lite model constant
  (`MODEL_GEMINI_3_1_FLASH_LITE`, `gemini-3.1-flash-lite`) and made it the
  Gemini provider default.
- Updated Gemini recommended supported models so stable/current models are
  listed first and lifecycle-deprecated models are no longer advertised by
  `getSupportedModels()`.
- Kept deprecated Gemini model constants exported for backward compatibility,
  including Gemini 3.1 Flash-Lite Preview, Gemini 3 Pro Preview, Gemini 2.0
  Flash, and Gemini 2.0 Flash-Lite.
- Updated the React basic selector and README docs to label deprecated Gemini
  lifecycle models and recommend migrating production usage to stable/current
  models before shutdown.

## 0.32.0

### Minor Changes

- Added an experimental Claude Agent SDK provider (`claude-agent-sdk`) for the
  optional `@aituber-onair/chat/agent` entry.
- Kept `@anthropic-ai/claude-agent-sdk` optional and dynamically loaded so the
  default chat package install remains unchanged for normal API providers.
- Runs Claude Agent SDK as text chat by default with built-in tools disabled and
  without loading Claude Code project/user settings.
- Updated Agent SDK provider examples and English/Japanese README
  documentation to cover Codex, Claude, and Copilot in that order.

## 0.31.0

### Minor Changes

- Added the optional `@aituber-onair/chat/agent` sub-entry for Agent SDK
  providers without adding agent SDK packages to the default install.
- Added experimental text-chat providers for Codex SDK (`codex-sdk`) and
  Copilot SDK (`copilot-sdk`) with local SDK authentication, dynamic SDK
  loading, and no API-key requirement.
- Marked vision chat, tools, and MCP servers as unsupported for Agent SDK
  providers for now, and documented Copilot SDK permission handling with a
  safe default that denies SDK-managed tool execution unless callers provide
  `onPermissionRequest`.
- Added Agent SDK provider examples and English/Japanese README documentation
  showing AI-avatar style base prompts and conversation history.

## 0.30.0

### Minor Changes

- Added xAI Grok 4.3 (`grok-4.3`) to the xAI constants, provider supported
  models, vision-supported model list, tests, and the React basic selector.
- Updated English/Japanese docs and the React basic example docs to document
  Grok 4.3 support.

## 0.29.0

### Minor Changes

- Added OpenRouter Auto Router (`openrouter/auto`) and latest-family aliases for
  OpenAI, Claude, Gemini, and Kimi to the OpenRouter curated model list.
- Added OpenRouter GPT-5.5 (`openai/gpt-5.5`) and GPT-5.5 Pro
  (`openai/gpt-5.5-pro`) model constants, provider support, tests, and the
  React basic selector.
- Updated OpenRouter vision capability metadata and English/Japanese docs for
  the newly added routed models.

## 0.28.0

### Minor Changes

- Added OpenAI GPT-5.5 (`gpt-5.5`) to the shared constants, provider
  supported-model list, and the React basic example selector.
- Treated GPT-5.5 as a vision-capable GPT-5 family model so existing GPT-5
  option normalization applies consistently.
- Matched GPT-5.5 reasoning handling to the package's low-latency chat policy:
  default to `reasoning_effort: 'none'`, allow `xhigh`, and remap unsupported
  `minimal` requests back to `none`.
- Updated the English/Japanese README files and the React basic example docs to
  document GPT-5.5 API support.
- Documented that GPT-5.5 Pro is intentionally not added because OpenAI marks
  it as non-streaming while the package's standard chat flow expects streaming.

## 0.27.0

### Minor Changes

- Added Kimi K2.6 (`kimi-k2.6`) to the Kimi constants, provider supported
  models, and React basic example selector while keeping Kimi K2.5 available.
- Changed the Kimi provider default text/vision model from Kimi K2.5 to
  Kimi K2.6.
- Updated the English/Japanese README files and the React basic example docs
  to document Kimi K2.6 support.

## 0.26.0

### Minor Changes

- Added Claude Opus 4.7 (`claude-opus-4-7`) to the Claude constants,
  provider supported models, tests, and the React basic example selector.
- Updated Claude 4 Sonnet/Opus to the current Anthropic API model IDs
  (`claude-sonnet-4-20250514` and `claude-opus-4-20250514`).
- Removed retired Claude 3.5 Haiku/Sonnet and Claude 3.7 Sonnet from the
  provider's advertised supported-model list and the React basic example.
- Changed the Claude provider default model from Claude 3 Haiku to
  Claude Haiku 4.5 and refreshed the English/Japanese docs to reflect the
  currently valid Anthropic model lineup as of April 17, 2026.

## 0.25.1

### Patch Changes

- Fixed Gemini Nano `responseLength` handling by injecting an English
  token-budget instruction into the system prompt, since the Chrome
  on-device LanguageModel API does not expose a max output length parameter
  and the option was previously ignored. The instruction is language-neutral
  so it works across any `expectedOutputLanguages`.
- Also replaced the hardcoded Japanese conversation-history header in the
  Gemini Nano system prompt with an English equivalent, for the same
  multilingual reason.

## 0.25.0

### Minor Changes

- Added Gemma 4 support through the Gemini provider, including `gemma-4-31b-it` and `gemma-4-26b-a4b-it`.
- Added Gemma 4 models to the Gemini vision-supported model list and the React basic example model selector.
- Updated Chat README files (EN/JA) and the React basic example docs to include Gemma 4 support while keeping Gemini models prioritized in examples and selectors.
- Updated Gemini transport routing and tests so Gemma 4 models use the Gemini API `v1beta` endpoint.
- Reduced user-visible Gemma 4 thinking leakage by filtering `thought: true` parts from displayed text and by sending Gemma-specific thinking config (`includeThoughts: false`, `thinkingLevel: 'minimal'`).

## 0.24.1

### Patch Changes

- Added Gemini Nano provider documentation to both English and Japanese READMEs (usage example, Chrome 138+ requirements, flag setup, limitations).

## 0.24.0

### Minor Changes

- Added Gemini Nano (`gemini-nano`) support as a Chrome built-in AI chat provider for browser environments.
- Exported Gemini Nano constants, service, and provider types through the public package entry points.
- Added Gemini Nano test coverage and updated the React basic example with setup guidance and model preparation UI.

## 0.23.0

### Minor Changes

- Added xAI provider support with OpenAI-compatible chat completions, including Grok 4.20 and Grok 4-1 Fast model constants.
- Added xAI provider/service test coverage and updated the React basic example model selector with the new Grok models.
- Updated README files (EN/JA) and package exports to document and expose xAI support.

## 0.22.0

### Minor Changes

- Changed vision capability handling from a boolean check to a three-state
  model: `supported`, `unsupported`, or `unknown`.
- Updated `openai-compatible` so vision capability is treated as `unknown`
  instead of being hard-disabled, allowing image requests against compatible
  local/self-hosted models while still surfacing runtime errors for
  unsupported endpoints or model IDs.
- Added `ChatServiceFactory.getVisionSupportLevel()` and
  `ChatServiceFactory.getVisionSupportLevelForModel()` for pre-validation
  aware UI or application logic.
- Updated the `react-basic` example so the image button stays available for
  `openai-compatible` after the service is initialized, while still warning
  that vision support may fail at runtime.
- Updated README docs (EN/JA) and the compatibility probe README to document
  the new `unknown` vision behavior.

## 0.21.2

### Patch Changes

- Reduced premature truncation risk for the OpenAI GPT-5 family by treating
  `responseLength` presets as base targets and raising the actual
  `max_completion_tokens` / `max_output_tokens` when needed based on the model
  and `reasoning_effort`.
- Preserved truncation metadata from OpenAI responses, including
  `finish_reason: 'length'`, Responses API `incomplete` status,
  `incomplete_details`, and `usage`, so callers can distinguish shortened
  outputs from normal completions.
- Added OpenAI transport/parser test coverage for GPT-5 token budgeting and
  truncation metadata propagation.
- Updated README docs (EN/JA) to clarify that GPT-5 family models may use a
  higher effective output-token limit than the base preset values.

## 0.21.1

### Patch Changes

- Fixed OpenAI GPT-5.4 Mini (`gpt-5.4-mini`) and GPT-5.4 Nano
  (`gpt-5.4-nano`) capability normalization so `reasoning_effort: 'none'`
  remains available instead of being forced back to the model default.
- Updated README docs (EN/JA) to reflect that GPT-5.4 Mini/Nano support
  `'none' | 'low' | 'medium' | 'high' | 'xhigh'`.
- Added provider test coverage for GPT-5.4 Mini/Nano with
  `reasoning_effort: 'none'`.

## 0.21.0

### Minor Changes

- Added OpenAI GPT-5.4 Mini (`gpt-5.4-mini`) and GPT-5.4 Nano (`gpt-5.4-nano`) to shared constants and provider supported-model lists.
- Added GPT-5.4 Mini/Nano to `VISION_SUPPORTED_MODELS` so vision model resolution recognizes them.
- Extended GPT-5 capability handling so GPT-5.4 Mini/Nano are treated as GPT-5 models and allow `xhigh` reasoning effort.
- Updated OpenAI provider tests, React basic example model selector, and README docs (EN/JA) to include GPT-5.4 Mini/Nano.

## 0.20.0

### Minor Changes

- Added Z.ai GLM-5-Turbo (`glm-5-turbo`) to chat constants and provider supported models.
- Kept GLM-5-Turbo as text-only while preserving the existing GLM-4.6V family as the vision model set.
- Added Z.ai service/provider test coverage and updated the React basic example model selector for GLM-5-Turbo.
- Updated README files (EN/JA) and example documentation to reflect GLM-5-Turbo support.

## 0.19.0

### Minor Changes

- Added OpenAI GPT-5.4 (`gpt-5.4`) to shared constants and provider supported-model lists.
- Added OpenAI GPT-5.4 Pro (`gpt-5.4-pro`) to shared constants and provider supported-model lists.
- Included GPT-5.4 in vision-supported and GPT-5-family detection lists so provider behavior and option normalization stay consistent.
- Updated GPT-5 model capability handling:
  - force `gpt-5.4-pro` to use Responses API
  - add `xhigh` reasoning support for GPT-5.4/5.4 Pro
  - normalize unsupported reasoning levels by model family defaults
- Updated OpenAI provider tests, React basic model selector, and README docs (EN/JA) to include GPT-5.4/GPT-5.4 Pro.

## 0.18.0

### Minor Changes

- Added Gemini 3.1 Flash-Lite Preview (`gemini-3.1-flash-lite-preview`) to Gemini constants and provider supported models.
- Added Gemini 3.1 Flash-Lite Preview to `GEMINI_VISION_SUPPORTED_MODELS` so vision model resolution recognizes it.
- Added Gemini API transport test coverage to verify Gemini 3.1 Flash-Lite Preview routes via `v1beta`.
- Updated Gemini provider tests, React basic model selector, and README docs (EN/JA) to include Gemini 3.1 Flash-Lite Preview.

## 0.17.0

### Minor Changes

- Added `refreshOpenRouterFreeModels` utility to fetch and probe currently available OpenRouter `:free` models, with configurable timeout/concurrency/candidate limits and structured `working/failed/fetchedAt` results.
- Unified OpenRouter free-tier detection to model ID suffix matching (`:free`) so dynamically discovered free models consistently use free-tier rate limiting.
- Updated `react-basic` example to support dynamic OpenRouter free model fetching from UI, including runtime merge into model list, deduplication, and localStorage restore.
- Tuned refresh defaults for safer usage (`maxCandidates` default is now `1`) and added user-configurable max-candidates input in the example UI.
- Updated Chat README and example README docs to clarify probing behavior (`maxCandidates` means maximum candidates to probe, not a target number of working models).

## 0.16.0

### Minor Changes

- Removed the deprecated OpenAI model constant `MODEL_GPT_4_5_PREVIEW` (`gpt-4.5-preview`) from public exports.
- Removed `gpt-4.5-preview` from OpenAI provider supported-model and vision-supported lists.
- Updated OpenAI provider tests and the React basic model selector to remove GPT-4.5 Preview references.

## 0.15.0

### Minor Changes

- Added Gemini 3.1 Pro Preview (`gemini-3.1-pro-preview`), Gemini 3 Pro Preview (`gemini-3-pro-preview`), and Gemini 3 Flash Preview (`gemini-3-flash-preview`) to Gemini constants and provider supported models.
- Added Gemini 3.1/3 Pro/3 Flash Preview to `GEMINI_VISION_SUPPORTED_MODELS` so vision model resolution recognizes all Gemini 3 variants.
- Updated Gemini provider tests, React basic model selector, and README docs (EN/JA) to include Gemini 3.1 and Gemini 3 preview models.

## 0.14.0

### Minor Changes

- Added a dedicated `openai-compatible` provider for local/self-hosted OpenAI-compatible Chat Completions endpoints with explicit endpoint/model validation.
- Added OpenAI-compatible compatibility tooling: probe script, mock server, local LLM CLI example, and CI workflow for reproducible compatibility checks.
- Updated request behavior for `openai-compatible` to allow optional `apiKey` (Authorization header is omitted when no key is provided).
- Expanded the React basic example and README docs to configure OpenAI-compatible endpoint/model directly and document local LLM usage.

## 0.13.0

### Minor Changes

- Added Claude Sonnet 4.6 (`claude-sonnet-4-6`) to Claude constants and provider supported models.
- Added Claude Sonnet 4.6 to `CLAUDE_VISION_SUPPORTED_MODELS` so vision model resolution recognizes it.
- Updated Chat README (EN/JA), Claude provider tests, and the React basic example to include Claude Sonnet 4.6.

## 0.12.0

### Minor Changes

- Added Z.ai GLM-5 (`glm-5`) to chat constants and provider supported models.
- Treated GLM-5 as text-only while keeping GLM-4.6V family as the vision model set.
- Updated Z.ai provider tests and the React basic example model selector to include GLM-5.
- Updated README files (EN/JA) and example documentation to reflect GLM-5 support and current provider/model coverage.

## 0.11.1

### Patch Changes

- Added `require_approval` to `MCPServerConfig` for OpenAI remote MCP settings.
- Propagated `require_approval` to OpenAI Responses API MCP tool definitions.

## 0.11.0

### Minor Changes

- Added Claude Opus 4.6 (`claude-opus-4-6`) to Claude constants and provider supported models.
- Added Claude Opus 4.6 to `CLAUDE_VISION_SUPPORTED_MODELS` so vision model resolution recognizes it.
- Updated Chat README (EN/JA), Claude provider tests, and the React basic example to include Claude Opus 4.6.

## 0.10.0

### Minor Changes

- Added Kimi K2.5 provider support with OpenAI-compatible chat completions, including vision support and configurable base URL for self-hosted endpoints.
- Added curated OpenRouter model support (OpenAI/Claude/Gemini/Z.ai/Kimi) and documented the supported list.
- Added OpenRouter vision model mapping and updated the React example to expose the new OpenRouter model options.

## 0.9.0

### Minor Changes

- Added Z.ai (GLM) provider support with OpenAI-compatible chat completions, including streaming and tool/function calling.
- Added GLM model constants (GLM-4.7, GLM-4.7 Flash/FlashX, GLM-4.6, GLM-4.6V, GLM-4.6V Flash/FlashX) and vision model detection for Z.ai.
- Added `responseFormat` and `thinking` options to ChatServiceOptions for provider-specific JSON output and reasoning controls.
- Updated README (EN/JA) and React basic example to include Z.ai models and to disable image upload for non-vision models.

## 0.8.0

### Minor Changes

- Added Claude 4.5 Opus (`claude-opus-4-5-20251101`) to the Claude model constants, supported model list, and vision whitelist.
- Updated the Chat README (EN/JA) and the React basic example to list/select the new Claude 4.5 Opus model.

## 0.7.0

### Minor Changes

- Removed deprecated Gemini 1.5 Flash/Pro model constants and vision whitelist entries, aligning SDK exports, documentation, and React example UI with the currently supported Gemini 2.x lineup.

## 0.6.0

### Minor Changes

- **OpenAI GPT-5.1 Support**: Added the newly announced `gpt-5.1` model identifier across the OpenAI chat service, provider factory, UI examples, and documentation so apps can immediately target the latest tier. GPT-5 family metadata (vision support, presets, tests) now understands both 5.0 and 5.1 variants. Removed legacy GPT-5 chat_latest aliases to align with current OpenAI API offerings.
- **Efficient Reasoning Enhancements**: The `reasoning_effort` option accepts the new `'none'` value (matching GPT-5.1's default). Both the SDK and React example expose the toggle, and OpenRouter mappings gracefully skip sending an unsupported effort when `'none'` is selected.
- **Reasoning Guardrails**: Automatically remap unsupported combinations (e.g., `'minimal'` on GPT-5.1 or `'none'` on GPT-5) to valid values so API calls no longer fail when presets or UI selections drift from the model-specific contract. React/core examples hide invalid choices accordingly.
- **Docs & Examples**: Updated README files and the React example UI to highlight GPT-5.1 models and explain when to use `'none'` vs. higher reasoning levels.
- **Cleanup**: Removed `gpt-5-chat-latest` related constants, tests, and documentation references so the package now exposes only the stable IDs (`gpt-5.1`, `gpt-5`, `gpt-5-mini`, `gpt-5-nano`) that OpenAI currently documents. React/core examples and supported-model lists were updated accordingly.

## 0.5.0

### Minor Changes

- **Claude 4.5 Model Support**: Added the new Claude Sonnet 4.5 (`claude-sonnet-4-5-20250929`) and Claude Haiku 4.5 (`claude-haiku-4-5-20251001`) identifiers to the shared constants, provider factory, and test suite so applications can immediately target the latest Anthropic releases, including full vision support validation.
- **Documentation Updates**: Refreshed the Chat package README (English/Japanese) and the React example README to highlight Claude 4.5 defaults and clarify the supported model matrix.
- **React Example Improvements**: Updated the `react-basic` example's provider selector UI so end-users can pick the newly added Claude 4.5 models directly from the dropdown.

## 0.4.0

### Minor Changes

- **UMD Build Support**: Added comprehensive UMD/IIFE bundle generation for browser and Google Apps Script environments
  - Normal version: `dist/umd/aituber-onair-chat.js` (~105KB) for development with readable code
  - Minified version: `dist/umd/aituber-onair-chat.min.js` (~39KB) for production with optimized size
  - Global name: `AITuberOnAirChat` available in browser environments
  - Automatic inclusion in standard build process (`npm run build`)
- **Google Apps Script Integration**: Complete GAS support with specialized adapters and utilities
  - `installGASFetch()` function to replace fetch with UrlFetchApp for GAS compatibility
  - `runOnceText()` helper for non-streaming environments like GAS
  - Comprehensive GAS example with step-by-step setup documentation
  - V8 runtime configuration guidance and manifest file setup
- **CDN Distribution Optimization**: Enhanced CDN delivery via unpkg and jsDelivr
  - Configured unpkg/jsDelivr to serve minified version for optimal performance
  - Direct browser loading support via `<script>` tags
  - Alternative CDN-based setup option for GAS projects
- **Enhanced Documentation**: Comprehensive setup guides and examples
  - Detailed browser UMD usage examples with HTML templates
  - Complete GAS integration tutorial with UI screenshots and step-by-step instructions
  - Multiple setup options (local build vs CDN) for different use cases
  - Improved README with clear environment-specific guidance
- **Testing Infrastructure**: Added comprehensive test coverage for new features
  - UMD bundle structure and API verification tests
  - GAS adapter integration tests with UrlFetchApp mocking
  - Non-streaming helper function tests
  - Cross-platform compatibility validation

## 0.3.0

### Minor Changes

- **OpenRouter Provider Support**: Added comprehensive support for OpenRouter as a new chat service provider
  - New `OpenRouterChatService` and `OpenRouterChatServiceProvider` implementations with unified interface
  - Support for `openai/gpt-oss-20b:free` model with free tier access
  - Automatic rate limiting for free tier (20 requests per minute)
  - Application analytics support with optional `appName` and `appUrl` parameters
  - Token limits automatically disabled for free model due to technical limitations
  - Complete streaming response support with partial message callbacks
  - Tool/function calling capabilities
- **Documentation and Examples**: Added comprehensive documentation and usage examples
  - Node.js example with OpenRouter integration
  - React example with provider selection support
  - Updated README with OpenRouter configuration and usage guidelines
- **Test Coverage**: Added complete test suite for OpenRouter provider functionality

## 0.2.1

### Patch Changes

- **MCP Endpoint Selection**: Fixed MCP endpoint selection behavior for improved compatibility with Model Context Protocol servers
- **Test Updates**: Updated test expectations to reflect the corrected MCP endpoint selection behavior

## 0.2.0

### Minor Changes

- **GPT-5 Model Support**: Added support for GPT-5 models in OpenAI provider
  - Support for GPT-5 Nano, Mini, and Chat Latest variants
  - New GPT-5 specific configuration options (endpoint preference, reasoning effort, verbosity)
  - Added GPT-5 preset configurations (casual, balanced, expert)
- **Response Length Enhancement**: Added new "deep" response length option (5000 tokens) for extended conversations
- **Default Token Limit**: Increased DEFAULT_MAX_TOKENS from 1000 to 5000 tokens
- **Code Quality**: Removed debug logging statements and cleaned up unused code

## 0.1.0

### Minor Changes

- Initial release of the Chat and LLM API integration library
- Unified interface for multiple AI providers (OpenAI, Claude, Gemini)
- Streaming response support with partial message callbacks
- Tool/function calling support with unified `ToolDefinition` interface
- Vision/image processing capabilities for multimodal interactions
- Model Context Protocol (MCP) integration support
  - Direct MCP integration for OpenAI and Claude providers
  - Function calling integration for Gemini provider
  - Automatic MCP tool schema fetching and registration
  - Graceful fallback mechanisms for MCP failures
- Emotion detection and parsing from AI responses
- Screenplay format conversion utilities
- Configurable response length presets (veryShort, short, medium, long, veryLong)
- Provider-specific optimizations and error handling
- TypeScript support with comprehensive type definitions
- Zero runtime dependencies for maximum portability
- Dual package support (CommonJS and ESModule)
- Examples for both Node.js and React applications
