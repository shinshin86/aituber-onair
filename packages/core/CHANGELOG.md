# @aituber-onair/core

## Unreleased

### Changed

- Hide the retiring OpenRouter Ling 3.2 Flash paid ID from new selection in
  the React Basic sample without changing the default or compatibility export.

## 0.27.1

### Patch Changes

- Update to Voice 0.37.0 and re-export its four new engines, `MameTtsEngine`,
  `KomeTtsEngine`, `AwaTtsEngine`, and `TsubuTtsEngine`, with their voice lists
  and option types. They generate Japanese speech in the browser with no server
  or API key.

## 0.27.0

### Minor Changes

- Add an optional, zero-dependency `memoryProvider` (`CoreMemoryProvider`) hook
  to `AITuberOnAirCore` and `ChatProcessor`, enabling integration with
  `@aituber-onair/memory` or any custom external memory backend across all chat
  providers (including Agent SDK providers) while keeping built-in
  `MemoryManager` backward compatible.
- Add per-turn options to `processChat(text, options?)` (`{ entityId?, chatType? }`)
  and `processVisionChat(imageDataUrl, visionPrompt?, options?)` (`{ entityId? }`)
  so multi-viewer applications can scope external memory recall and post-turn
  ingestion to the current viewer.
- Add `clearMemoryProviderOnReset` (default `false`) and
  `clearChatHistory({ clearMemoryProvider? })` so clearing session chat history
  retains external long-term memory unless explicitly opted in.

## 0.26.47

### Patch Changes

- Keep the spaces and line breaks between sentences when `speechChunking` merges
  them with `minWords`. Previously, "Hi there. How are you?" reached the voice
  engine as "Hi there.How are you?". The text is still split at the same places.

## 0.26.46

### Patch Changes

- Update to Chat 0.83.0. With Claude, memory summaries and `visionSystemPrompt`
  now reach the model. Earlier versions sent only the first system message, so
  both were dropped. Claude requests that include them use more input tokens.
- Re-export `MODEL_TENCENT_HY4_1_FLASH` (`tencent/hy4.1-flash`) and add it to the
  React Basic picker. Provider defaults are unchanged.
- Update to Voice 0.36.0. Add Voxtral Mini TTS 3.1, Inworld TTS-2, Inworld TTS-2
  Flash, Chatterbox Turbo, and Chatterbox Multilingual to the OpenRouter speech
  settings in every React example.

## 0.26.45

### Patch Changes

- Re-export Claude Opus 5.6 and Sonnet 5.6 from Chat 0.82.0 for Claude and
  OpenRouter. React Basic offers both models with `low` reasoning effort
  and keeps the existing provider defaults.

## 0.26.44

### Patch Changes

- Update to Chat 0.81.0, which adds the Muse Inference preset for Muse Glimmer 1.5.
- Add a Reasoning effort selector to the OpenAI-compatible settings in all
  React examples. Muse Inference selects `low` for faster replies. Choosing
  “Not set” omits `reasoning_effort` from chat requests.

## 0.26.43

### Patch Changes

- Update to Voice 0.35.0. Re-export `ChibiTtsEngine`, `CHIBI_TTS_VOICES`, and
  the chibi-tts option and loader types. chibi-tts generates Japanese speech in
  the browser with no API key or server; apps that use it install the optional
  `chibi-runtime` package.
- Add chibi-tts to every React example with speech settings, with voice and
  speed controls.

## 0.26.42

### Patch Changes

- Update to Chat 0.80.0. Re-export `MODEL_GEMINI_HELIUM` (`gemini-helium`),
  `MODEL_GOOGLE_GEMINI_HELIUM` (`google/gemini-helium`), and
  `MODEL_OPENAI_GPT_6_3_ASTRA` (`openai/gpt-6.3-astra`) and add them to the
  Basic model pickers. Provider defaults are unchanged.
- Let the Basic example keep `xhigh` as a Gemini thinking level so it can be
  selected for Helium.

## 0.26.41

### Patch Changes

- Update to Chat 0.79.0 and add Strata to the local server presets in the
  React examples. Selecting Strata or llama.cpp highlights the chosen server
  even though both use the same default URL.

## 0.26.40

### Patch Changes

- Update to Chat 0.78.0. Re-export `MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1214`
  (`deepseek/deepseek-v4.1-flash-1214`) and `MODEL_INCLUSIONAI_LING_3_2_FLASH`
  (`inclusionai/ling-3.2-flash`) and add both to the Basic model picker. Flash
  1214 defaults to `none` reasoning; Ling has no effort setting.
- Label the direct `deepseek-flash` model as DeepSeek V4.1 Flash 1214 in the
  React examples. The model ID and provider defaults are unchanged.
- Remove direct Gemini 4 Argon and OpenRouter Ling 3.0 Flash VL from the Basic
  model pickers. Their constants remain exported.

## 0.26.39

### Patch Changes

- Update to Chat 0.77.0 and Voice 0.34.0. Re-export `MODEL_GPT_6_3_ASTRA`
  (`gpt-6.3-astra`) and `MODEL_META_MUSE_EMBER_1_1_FREE`
  (`meta/muse-ember-1.1:free`) and add both to the Basic model pickers.
  GPT-6.3 Astra defaults to the Responses API and `low` reasoning; Muse Ember
  1.1 Free requires reasoning and defaults to `minimal`.
- Add AssemblyAI TTS 1.1 (`assemblyai/assemblyai-tts-1-1`) to every React
  example with OpenRouter speech settings, and Fish Audio S3 Pro (`s3-pro`) to
  the React examples and the character support bot admin. `s2-pro` remains the
  Fish Audio default.

## 0.26.38

### Patch Changes

- Re-export the Aniwaffle TTS engine, options, and endpoints from Voice 0.33.0.
  The React speech settings and character support bot admin offer Waffle Mono
  (default), Mono Flash, and Stereo previews, built-in voices, and workspace
  voice lookup with an Aniwaffle API key.

## 0.26.37

### Patch Changes

- Re-export `MODEL_QWEN_QWEN_4_35B_A3B` (`qwen/qwen4-35b-a3b`) and
  `MODEL_MINIMAX_M4` (`minimax/minimax-m4`) from Chat 0.76.0 and add both to
  the Basic OpenRouter model picker. Both accept text and image input and
  support streaming and tool calls. Qwen4 35B A3B defaults to `none`
  reasoning; MiniMax M4 requires reasoning and defaults to `low`.

## 0.26.36

### Patch Changes

- Re-export `MODEL_GLM_5_4` (Z.ai) and `MODEL_ZAI_GLM_5_4` (OpenRouter)
  from Chat 0.75.0 and add both to the Basic model picker. Both routes accept
  text and image input, support streaming and tool calls, and default to
  `low` reasoning.

## 0.26.35

### Patch Changes

- Re-export three OpenRouter chat models from Chat 0.74.0 and add them to the
  Basic model picker. Solar Mini 4.5 (`MODEL_UPSTAGE_SOLAR_MINI_4_5`) accepts
  text. Step 5 (`MODEL_STEPFUN_STEP_5`) and MiMo V2.6 Flash MOPD
  (`MODEL_XIAOMI_MIMO_V2_6_FLASH_MOPD`) also accept images.
- Update the Basic PLaMo default to `plamo-3.1-prime` and remove ten retired
  OpenRouter IDs from the fixed choices. Existing Core exports remain available.
  See the [OpenRouter migration table](../chat/README.md#retired-openrouter-models).
- Add Voxtral TTS 3 (`mistralai/voxtral-mini-tts-3-0`) from Voice 0.32.0 to
  the React speech settings. Its model-scoped catalog lists Haruto
  (`voice_3133`) for Japanese MP3 speech when available.
- Update the earliest shutdown date for the Gemini 3.1 and 2.5 TTS previews
  to December 18, 2026 in settings and documentation.
  [Gemini deprecations](https://aistudio.google.com/docs/deprecations).

## 0.26.34

### Patch Changes

- Route memory summarization through the selected chat service for every
  API-based provider. Summaries use the same provider, model, endpoint, and API
  key as normal chat, including custom endpoints configured for `openai`.
  Previously, providers other than Gemini and Claude sent conversations and
  the selected provider's API key (when present) to the OpenAI API for
  summarization. The three existing summarizer classes remain available as
  public exports. Agent SDK providers reject memory summarization at
  initialization with the existing error message; `cursor-sdk` was missing
  from that guard and now raises the same error instead of sending summaries
  to the OpenAI API.

## 0.26.33

### Patch Changes

- Fix plain Node.js imports of `@aituber-onair/core` and
  `@aituber-onair/core/agent`. The build now uses explicit `.js` relative
  specifiers and the package declares `"type": "module"`, so `import` works
  without a bundler and `require()` works on Node.js versions that support
  loading ES modules synchronously (#443).

## 0.26.32

### Patch Changes

- Propagate published Chat 0.73.0 and Voice 0.31.0 and re-export Gemini 4
  Neon for native Gemini (`MODEL_GEMINI_4_NEON`) and OpenRouter
  (`MODEL_GOOGLE_GEMINI_4_NEON`), plus OpenRouter Hy4 Flash, Qwen4 Max,
  GPT-6.2 Sol / Astra, and Inkling 2 Mini (`MODEL_TENCENT_HY4_FLASH`,
  `MODEL_QWEN_QWEN_4_MAX`, `MODEL_OPENAI_GPT_6_2_SOL`,
  `MODEL_OPENAI_GPT_6_2_ASTRA`, `MODEL_THINKINGMACHINES_INKLING_2_MINI`).
- Add these models to Basic selectors. Native Neon exposes `low` (default),
  `medium`, and `high`; OpenRouter routes use their model-specific reasoning
  profiles. Provider defaults are unchanged.
- Within one tool-call loop, Core forwards Neon's signed `assistant_message`
  unchanged on both routes. The chat log keeps only visible reply text, so
  signed history is not carried across turns or saved logs.
- Add OpenRouter Qwen3 TTS 1.7B (`qwen/qwen3-tts-1.7b`) to the React TTS
  examples. When no saved voice is listed, the Japanese preset `ono_anna` is
  preselected; speed, instructions, and reference audio are not exposed.
- Refresh Core and example READMEs (EN/JA), embedded example lockfile
  metadata, and starter version expectations.

### Known Limitations

- No live inference or speech synthesis was performed; provider compatibility
  follows the published Chat and Voice releases and mocked transport tests.

## 0.26.31

### Patch Changes

- Propagate published Chat 0.72.0 and re-export native GPT-6.2 Sol and Astra
  (`MODEL_GPT_6_2_SOL`, `MODEL_GPT_6_2_ASTRA`) with the `isGPT62Model` and
  `normalizeGPT62ReasoningEffort` helpers, plus Mistral-hosted DeepSeek V4.1
  Flash 1017 (`MODEL_MISTRAL_DEEPSEEK_V4_1_FLASH_1017`).
- Add these models to Basic selectors. GPT-6.2 starts at `low`, exposes only
  `low` and `medium`, normalizes other saved levels to that range, and
  defaults to the Responses endpoint required for tools. DeepSeek V4.1 Flash
  is labeled as a preview and sends no reasoning control. Mistral Large 4 is
  no longer labeled as a preview. Provider defaults are unchanged.
- Mistral tool calls continue correctly in follow-up requests through the
  published Chat fix.
- Refresh Core and example READMEs (EN/JA), embedded example lockfile
  metadata, and starter version expectations.

### Known Limitations

- No live inference was performed; provider compatibility follows the
  published Chat release and mocked transport tests.

## 0.26.30

### Patch Changes

- Propagate published Chat 0.71.0 and re-export Gemini 4 Hydrogen for
  Gemini and OpenRouter, plus Muse Ember, Inkling 2 Small, Nex N2.6, and
  Ling 3.2 Flash Free on OpenRouter as explicit image-capable options.
- Add these models to Basic selectors and preserve model-specific reasoning
  controls: low for Hydrogen, minimal for Muse Ember and Inkling, medium for
  Nex N2.6, and no effort or budget control for Ling. Provider defaults are
  unchanged; other React examples inherit the supported lists through Core.
- Document the direct Hydrogen free tier and its 65,536-token caps in both
  modes. Argon and Carbon retain 32,768 non-streaming / 65,536 streaming;
  all Gemini 4 models retain the implicit 32,768-token floor.
- Refresh embedded Core example metadata and starter version expectations.

### Known Limitations

- No live inference was performed; provider compatibility follows the
  published Chat release and mocked transport tests.

## 0.26.29

### Patch Changes

- Propagate published Chat 0.70.0 and re-export Gemini 4 Carbon for Gemini
  and OpenRouter as explicit image-capable options. Provider defaults remain
  unchanged; reasoning supports low/medium/high and defaults to low.
- Add Carbon to Basic model selectors; other React examples inherit the
  released model lists and reasoning helpers through Core.
- Document Gemini 4 output budgets and Carbon latency, token usage, and
  Gemini API free-tier limitations. Refresh embedded Core example metadata
  and starter version expectations.

### Known Limitations

- No live inference was performed; provider compatibility follows the
  published Chat release and mocked transport tests.

## 0.26.28

### Patch Changes

- Propagate published Chat 0.69.0 and re-export Claude Fable 5.2, Gemini 4
  Argon, Mistral-hosted GLM-5.3 Flash, ten additional OpenRouter options,
  and the model-specific Mistral reasoning helpers and expanded effort type.
- Update Basic model selectors and Mistral effort controls. All React
  examples inherit current supported lists and the DeepSeek Flash text/vision
  default. Preserve compatibility exports and saved deprecated selections;
  hide deprecated OpenRouter catalog rows at picker call sites.
- Document mandatory reasoning, Argon output budgets, Namazu token-limit
  omission, and Fable thinking-history requirements.
- Refresh all embedded Core example metadata and starter version expectations.

### Known Limitations

- No live inference was performed; provider compatibility follows the
  published Chat release and mocked transport tests.

## 0.26.27

### Patch Changes

- Propagate published Chat 0.68.0 and re-export the Sarashina provider,
  options, model constants, endpoint, limits, and reasoning helpers.
- Show Sarashina disabled in the ten direct-browser React provider selectors,
  matching Sakana's handling. Keep API keys on a protected backend and
  preserve saved provider settings. Guard is not a general chat option.
- Inherit Chat's model-specific minimum OpenRouter reasoning defaults and
  Claude Opus 5.5 low effort. Correct the API-default label for Opus 5.5 and
  Haiku 5.5 without replacing explicit effort choices. Gemini 2.5 behavior
  remains unchanged on the generateContent path.
- Refresh provider documentation and all embedded Core example metadata.

### Known Limitations

- Sarashina is a free beta subject to provider eligibility and data-use terms.
  No live inference, account/region access, or rendered-browser verification
  was performed.

## 0.26.26

### Patch Changes

- Propagate published Chat 0.67.0 and Voice 0.30.0. Re-export PLaMo 3.1
  Prime and Mistral Large 4 (public preview), retaining deprecated exports.
- Use Kimi K3.1 Pro for new configurations and the lightest supported
  reasoning defaults. Preserve saved deprecated K2 and Mistral model IDs
  and display their deprecation status.
- Add the four Japanese Deepgram Flux presets and English/Japanese catalog
  selection to all ten React TTS settings examples, preserving saved voices.
- Refresh documentation and all embedded Core example package metadata.

### Known Limitations

- No paid chat inference or speech synthesis was performed. Japanese Deepgram
  MP3 output and speed remain documented but not live-verified.

## 0.26.25

### Patch Changes

- Propagate published Chat 0.66.0 and Voice 0.29.0.
- Re-export new Chat model and deprecation constants, refresh supported model
  selectors, and use GPT-5.6 Luna for new OpenAI configurations.
- Migrate shut-down saved OpenAI models to GPT-5.6 Luna in avatar examples;
  preserve still-routed deprecated models and display their saved selection.
- Apply Gemini 3.8 Flash TTS and Cartesia Sonic 3.6 defaults throughout the
  React TTS examples while preserving saved explicit legacy model selections.
- Add OpenAI speech model selection with model-specific voices and incompatible
  voice resets, OpenRouter ElevenLabs v4/v4 Turbo catalog voices, and provider
  lifecycle notices across the TTS settings examples and admin interface.
- Refresh Core and example documentation and embedded package metadata.

### Known Limitations

- No paid inference or speech synthesis was performed. Existing provider CORS
  restrictions still apply. OpenRouter Gemini and Fish Audio TTS candidates
  remain outside the supported speech model list.

## 0.26.24

### Patch Changes

- Add `AITuberOnAirCore.dispose()`. It stops speech playback, disposes the
  active and pending chat services, and removes all event listeners. Use it
  before discarding a Core instance so that resources such as persistent
  Gemini Nano Prompt API sessions are released right away instead of waiting
  for garbage collection.

## 0.26.23

### Patch Changes

- Propagate published Chat 0.65.0 and Voice 0.27.0 / 0.28.0.
- Document DeepSeek-V4.1-Flash-1017 through the existing rolling
  `deepseek-flash` ID and `MODEL_DEEPSEEK_FLASH` export. Preserve Chat's
  default model and disabled thinking setting.
- Add Fish Audio `drama-3` and `drama-3-preview` to all ten React TTS settings
  examples, using the existing model option, saved settings, reference-voice
  lists, and development/preview proxies. Keep `s2-pro` as the default.
- Add both models to the Character Support Bot admin settings. Restore its
  provider list with current Voice catalogs by explicitly listing OpenRouter
  and Deepgram as unsupported by that admin example, with reasons.
- Include Voice's Piper Plus multilingual model input fixes and skip
  playback of empty audio buffers while completing silent requests once.
- Refresh Core/example documentation and embedded Core lockfile metadata.

### Known Limitations

- Live DeepSeek inference and Fish Audio synthesis have not been verified
  for this propagation. Fish Audio uses one-shot, single-speaker HTTP speech;
  `drama-3-preview` remains an explicit preview option.
- Piper Plus defaults to Japanese. Its engine-level `setLanguage()` method
  is not exposed through Core's `voiceOptions` or the example settings.

## 0.26.22

### Patch Changes

- Propagate published Chat 0.64.0.
- Re-export Mistral Large 4 (`MODEL_OPENROUTER_MISTRAL_LARGE_4_0`), an explicit
  OpenRouter public preview with text and image input, and add it after Pareto
  in the React basic OpenRouter selector. Avatar examples list it after Pareto
  through the Core model list. The model selected when switching to OpenRouter
  is unchanged.
- Its reasoning defaults to `none` through Chat 0.64.0; explicit `high` is
  preserved.
- Refresh Core and example documentation and all embedded Core lockfiles.

## 0.26.21

### Patch Changes

- Fix `chatOptions.responseLength` being ignored for text chat since 0.23.8.
  Core now forwards it to the chat provider, so the selected preset sets the
  provider's output-token budget again instead of the provider default.
- An explicit `providerOptions.responseLength` still takes precedence, and an
  explicit `chatOptions.maxTokens` still overrides both.
- `openai-compatible` keeps token limits opt-in: it does not inherit
  `chatOptions.responseLength`. Set `providerOptions.responseLength` or
  `chatOptions.maxTokens` to request a limit.
- `updateChatOptions({ responseLength })` now reaches the provider. Core
  rebuilds the chat service while keeping chat history, memory, tools, and
  listeners, and switches only after in-flight chat, vision, and one-shot
  requests finish. If the rebuild fails, `updateChatOptions` throws and none of
  the passed options are applied.
- Short presets now cap output tokens again. Reasoning-capable models outside
  the OpenAI minimum-token floors may need a longer preset to avoid empty or
  truncated replies.

## 0.26.20

### Patch Changes

- Propagate published Chat 0.63.0.
- Re-export Claude Haiku 5.5 (`MODEL_CLAUDE_5_5_HAIKU`) and add it to the
  React basic Claude selector.
- Configurable Claude models now default to `low` effort through Chat 0.63.0
  instead of the API's `high` default. Set `reasoning_effort` explicitly to
  keep the previous behavior.
- Avatar examples that list Claude models newest first (Inochi2D, Live2D,
  Purupuru, and VRM) now select Haiku 5.5 when switching to Claude; the other
  examples keep their first model.
- Refresh Core and example documentation and all embedded Core lockfiles.

## 0.26.19

### Patch Changes

- Propagate published Chat 0.62.0 and Voice 0.26.0.
- Re-export the new OpenRouter model constants (Ling 3.1 Flash, Solar Pro 4,
  Solar Mini4, MiMo V2.6 Flash, Apodex 1.1 Mini Free, and Pareto 26.10
  Preview), and Voice's `OpenRouterEngine`, `OpenRouterTtsModel`, OpenRouter
  option types, and speech/model catalog URL constants.
- `getSupportedModels('openrouter')` now lists Ling 3.1 Flash first, so the
  avatar examples select it when switching to OpenRouter. The OpenRouter
  default model is unchanged. React basic lists the new models and keeps
  `openrouter/auto` first.
- Add an OpenRouter TTS engine to all ten React TTS examples for the
  public-preview MAI Voice 2.1 models. No model is preselected; after one is
  chosen, its voices load and an English voice is selected by default. The
  TTS API key field shares the OpenRouter key from the LLM settings.
- React samples: discover OpenRouter text-chat candidates from the anonymous
  public catalog, with searchable pricing filters, cached/stale metadata,
  deliberate pricing-change acknowledgment, and conservative SDK capability
  gates. The picker and catalog messages are shown in Japanese. Public SDK
  behavior and defaults are unchanged.
- Refresh Core and example documentation and all embedded Core lockfiles.

### Known Limitations

- The OpenRouter MAI Voice models are public previews without an SLA, and
  catalogs checked on October 1, 2026 had no Japanese voices. The examples
  call OpenRouter directly from the browser, so API keys are visible to the
  page.

## 0.26.18

### Patch Changes

- Propagate published Chat 0.60.0 / 0.61.0 and Voice 0.24.0 / 0.25.0.
- Re-export new native and OpenRouter model constants, the OpenRouter
  reasoning-budget capability list, Deepgram's engine and configuration
  types/constants, and the Gradium model type.
- Add the new models to React basic; avatar selectors use Core's provider
  lists. Preserve avatar reasoning controls and Chat's model-specific defaults.
  React basic omits OpenRouter effort controls for models without documented
  reasoning budgets and defaults GPT-6.1 Sol to Responses for tool support.
- Update all ten React TTS settings examples with Deepgram Flux voice lists,
  API key/endpoint/speed settings, and dev/preview proxies. Preserve voice
  selections across catalog refreshes, retain lists on empty/failed results,
  and keep the Haley preset available.
- Add ElevenLabs v4 with compatible settings, Cartesia Sonic 3.6 options,
  and explicit Gradium beta selection while preserving production defaults.
- Refresh Core and example documentation and all embedded Core lockfiles.

## 0.26.17

### Patch Changes

- Propagate published Voice 0.23.0 to Core and its React examples.
- Re-export the OpenAI-compatible speech endpoint helpers from Voice 0.23.0
  (`resolveOpenAICompatibleSpeechEndpoint`,
  `listOpenAICompatibleSpeechModels`, `listOpenAICompatibleSpeechVoices`,
  `getOpenAICompatibleSpeechServerInfo`, `testOpenAICompatibleSpeech`, and
  `OpenAICompatibleSpeechEndpointError`) for local TTS servers.
- Add a local TTS setup UI to the OpenAI-Compatible TTS settings of the React
  basic example and the nine avatar examples: endpoint resolution from an
  origin, `/v1` base URL, or full `/audio/speech` URL with a request preview;
  server detection that fills model and voice selects (with an Other/manual
  option) when the server provides them; engine-specific hints when the server
  reports a known engine name; an optional instructions field; and a speech
  test that plays a short sample and shows server error details. Saved full
  endpoint URLs keep working.
- Add a local TTS guide (`docs/local-tts.md`, `docs/local-tts.ja.md`) and link
  it from the Core and example READMEs.

## 0.26.16

### Patch Changes

- Propagate published Chat 0.58.0 to Core and its examples.
- Re-export the Claude Sonnet 5.5 model constant and add it to the React basic
  selector; avatar examples pick it up from Core's provider model lists.
- Re-export the OpenAI-compatible endpoint helpers from Chat 0.57.0
  (`resolveOpenAICompatibleEndpoint`, `listOpenAICompatibleModels`,
  `testOpenAICompatibleConnection`, and `OPENAI_COMPATIBLE_LOCAL_PRESETS`) for
  local LLM setups such as Ollama, LM Studio, llama.cpp, and vLLM.
- Add a local LLM setup UI to the OpenAI-compatible settings of the React
  basic example and the eight avatar examples: local server presets, base URL
  resolution with a request preview, model listing with an Other/manual
  option, and a connection test with CORS guidance. Saved full endpoint URLs
  keep working.
- Refresh Core documentation and example lockfile metadata.

## 0.26.15

### Patch Changes

- Propagate published Chat 0.56.0 and Voice 0.22.0 to Core and its examples.
- Re-export GPT-6 Sol, GPT-6 Luna, Claude Opus 5.5, and Grok 4.7 model
  constants. Add the models to the React basic selector; avatar examples use
  Core's provider model lists.
- Add Gemini 3.8 Flash TTS and Flash-Lite TTS choices to the Core React
  examples. Preserve the existing preview default and disable the language
  code control for 3.8 models, which use speech metadata for style prompts.
- Refresh Core documentation and example lockfile metadata.

## 0.26.14

### Patch Changes

- Propagate Chat 0.55.0 and Voice 0.21.0 to Core and all examples while
  preserving existing provider defaults.
- Re-export the new native and OpenRouter model constants, OpenAI reasoning
  helpers, and Inworld model type. Extend the React basic model selector and
  apply the OpenAI reasoning preset to Astra in avatar chat and comment
  analysis flows.
- Add Inworld TTS-2 Flash to all eight React examples. Disable Delivery Mode
  and omit saved delivery-mode values from Flash speech options.
- Refresh all example lockfiles, update English/Japanese documentation, and
  cover the new public exports with regression tests.

## 0.26.13

### Patch Changes

- Synced Gemini 3.8 Flash support from `@aituber-onair/chat@0.54.0` into Core:
  - re-exported `MODEL_GEMINI_3_8_FLASH`
  - added Gemini 3.8 Flash to the React basic model selector while keeping
    Gemini 3.1 Flash-Lite as the default
  - documented its Vision and tool-calling support and its `low`, `medium`, and
    `high` reasoning efforts, with `low` as the responsive-chat default
  - refreshed every Core example lockfile for Chat 0.54.0

## 0.26.12

### Patch Changes

- Synced Chat updates through `@aituber-onair/chat@0.53.0` into Core:
  - re-exported Z.ai GLM-5.3 / GLM-5.3 Flash, DeepSeek V4 Flash Vision Exp,
    Sakana Namazu, and the expanded OpenRouter model constants
  - re-exported the new model-aware Vision helpers and Z.ai always-thinking
    capability helper
  - refreshed the React basic selectors and reasoning guidance; all other Core
    React examples receive the new models from Core's dynamic provider lists
  - documented GLM-5.3's required low/high/max thinking levels and the
    low-latency defaults for DeepSeek Vision and Sakana Namazu

## 0.26.11

### Patch Changes

- Synced Chat updates through `@aituber-onair/chat@0.52.0` into Core:
  - re-exported Gemini 3.7 Flash, Grok 4.6, Claude Fable 5, refreshed
    OpenRouter models, provider lifecycle metadata, and Z.ai/xAI reasoning
    helpers
  - refreshed the React basic model selectors and model-aware reasoning
    controls while removing retired models from new-user selectors
- Synced Voice updates through `@aituber-onair/voice@0.20.0` into Core:
  - re-exported Fish Audio and Cartesia engines, option types, endpoints, and
    voice-list support
  - added Fish Audio and Cartesia settings with selectable voice lists to all
    Core React examples, including a Fish Audio development/preview proxy
  - refreshed MiniMax system voice presets and current ElevenLabs defaults

- Added the Node.js-only `@aituber-onair/core/agent` entry for Codex SDK,
  Claude Agent SDK, and Copilot SDK providers. Agent providers can now be used
  through `createAgentChatService()` or `AITuberOnAirCore` without an API key,
  while the main Core entry remains free of agent-provider registration side
  effects.

- Added `AITuberOnAirCore.updateChatOptions()` to update chat processor
  options (for example the system prompt) without recreating the core
  instance. Used by the `react-pngtuber-app` example to inject Kizuna bond
  context into the live system prompt.

## 0.26.10

### Patch Changes

- Synced Chat updates through `@aituber-onair/chat@0.50.0` into Core:
  - re-exported DeepSeek and OpenRouter reasoning-effort types, defaults,
    normalization helpers, and the OpenRouter DeepSeek V4 Flash model constants
  - added the fixed DeepSeek V4 Flash 0731 and preview OpenRouter model IDs to
    the React basic example
  - added model-aware DeepSeek and OpenRouter reasoning controls that default
    to `none` for responsive chat
  - refreshed every Core example lockfile so all examples use the Chat 0.50.0
    provider behavior
- Updated dependencies []:
  - @aituber-onair/chat@0.50.0

## 0.26.9

### Patch Changes

- Synced Chat updates through `@aituber-onair/chat@0.49.0` into Core:
  - re-exported Claude Opus 5, Claude reasoning-effort helpers, Gemini Nano
    initial-prompt types, and the expanded curated OpenRouter model constants
  - added model-aware Claude reasoning controls to the React basic example
    while keeping Claude Haiku 4.5 as the default
  - refreshed the React basic Claude and OpenRouter model lists and documented
    Auto Router token-limit behavior and model availability constraints
  - refreshed every Core example lockfile so React examples that source model
    lists from Core receive the Chat 0.49.0 models automatically
- Updated dependencies []:
  - @aituber-onair/chat@0.49.0

## 0.26.8

### Patch Changes

- Synced LLM updates through `@aituber-onair/chat@0.48.0` into Core:
  - re-exported Gemini 3.6 Flash, Gemini 3.5 Flash-Lite, Ministral 3,
    GLM-5.1, GLM-5V-Turbo, and Gemini reasoning-effort helpers
  - added Gemini 3 model-aware reasoning controls and Kimi K3's required
    `reasoning_effort: 'max'` behavior to the React basic example
  - refreshed Core example model lists and documentation for the new Gemini,
    Kimi, Mistral, and Z.ai models
- Updated dependencies []:
  - @aituber-onair/chat@0.48.0

## 0.26.7

### Patch Changes

- Synced Chat updates through `@aituber-onair/chat@0.46.0` into Core:
  - re-exported Grok 4.5, GPT-5.6 family constants, and the related reasoning
    capability helpers
  - updated React examples for Grok 4.5's `low` reasoning default and GPT-5.6
    model selection
- Synced Web Speech support from `@aituber-onair/voice@0.19.0` into Core:
  - re-exported the Web Speech engine, option types, and voice-list helpers
  - added browser voice selection and rate, pitch, volume, and language
    settings to all Core React examples
  - documented that Web Speech plays directly through the browser and does not
    support the examples' audio-buffer-based lip sync
- Updated dependencies []:
  - @aituber-onair/chat@0.46.0
  - @aituber-onair/voice@0.19.0

## 0.26.6

### Patch Changes

- Synced package upgrade surfaces from `@aituber-onair/chat@0.44.0` and
  `@aituber-onair/voice@0.18.0` into core:
  - re-exported chat provider capability metadata, OpenRouter provider classes,
    Claude Sonnet 5, and related provider option types
  - added `AITuberOnAirCore` static helpers for provider capability and vision
    support discovery
  - re-exported voice engine capability and voice-list helpers from core
  - refreshed Core example lockfile metadata for the updated voice, manneri,
    and comment-intelligence package versions
- Updated dependencies []:
  - @aituber-onair/chat@0.44.0
  - @aituber-onair/voice@0.18.0

## 0.26.5

### Patch Changes

- Synced xAI reasoning effort support from `@aituber-onair/chat@0.43.0` into
  core:
  - re-exported the xAI reasoning effort type and capability helpers
  - added xAI reasoning effort controls to the Core React examples for Grok 4.3
  - kept the default xAI reasoning effort at `none` for low-latency character
    chat responses
- Updated dependencies []:
  - @aituber-onair/chat@0.43.0

## 0.26.4

### Patch Changes

- Synced Sakana AI and PLaMo support from `@aituber-onair/chat@0.42.0` into
  core:
  - re-exported Sakana AI and PLaMo provider classes, options, model constants,
    endpoints, and the PLaMo reasoning effort type
  - added PLaMo to the Core React examples and showed Sakana AI as disabled in
    browser UIs because direct browser requests can fail with CORS
  - refreshed Core docs and example READMEs for the newly synced providers
- Updated dependencies []:
  - @aituber-onair/chat@0.42.0

## 0.26.3

### Patch Changes

- Synced Kimi K2.7 Code and GLM-5.2 support from
  `@aituber-onair/chat@0.40.0` into core:
  - re-exported the new Kimi, Z.ai, and OpenRouter model constants and Kimi
    thinking capability helpers
  - added Kimi K2.7 Code, Kimi K2.7 Code HighSpeed, GLM-5.2, and the matching
    OpenRouter curated IDs to the React basic example model lists
  - documented that Kimi K2.7 Code models require thinking mode and that
    OpenRouter GLM-5.2 avoids automatic `max_tokens` while defaulting
    reasoning effort to `none`
- Updated dependencies []:
  - @aituber-onair/chat@0.40.0

## 0.26.2

### Patch Changes

- Synced OpenRouter Fusion support from `@aituber-onair/chat@0.39.0` into
  core:
  - re-exported `MODEL_OPENROUTER_FUSION`
  - added `openrouter/fusion` to the React basic example OpenRouter model list
  - documented Fusion's multi-model billing behavior in core docs
- Updated dependencies []:
  - @aituber-onair/chat@0.39.0

## 0.26.1

### Patch Changes

- Synced GPT-5 reasoning behavior from `@aituber-onair/chat@0.38.0` into the
  React examples:
  - updated the React basic example's local reasoning effort normalization to
    round unsupported values to the nearest supported effort
  - kept GPT-5 examples on the low-latency `casual` preset and very short
    replies for AITuber-style interactions
  - applied the same terse GPT-5 defaults to the PNGTuber, VRM, and Live2D
    examples, including comment analysis providers
- Updated dependencies []:
  - @aituber-onair/chat@0.38.0

## 0.26.0

### Minor Changes

- Synced the Gemini 2.0 shutdown cleanup from `@aituber-onair/chat@0.37.0`
  into core:
  - removed core re-exports for `MODEL_GEMINI_2_0_FLASH` and
    `MODEL_GEMINI_2_0_FLASH_LITE`
  - updated Gemini summarization to default to `MODEL_GEMINI_2_5_FLASH_LITE`
  - removed Gemini 2.0 entries from the React basic example model list and docs
- Updated dependencies []:
  - @aituber-onair/chat@0.37.0

## 0.25.12

### Patch Changes

- Synced Claude Opus 4.8 support from `@aituber-onair/chat@0.36.0` into the
  core entry point and React basic example:
  - re-exported `MODEL_CLAUDE_4_8_OPUS`
  - added Claude Opus 4.8 to the core React basic example Claude model list
- Synced Gradium TTS support from `@aituber-onair/voice@0.17.0` into the core
  entry point and React examples:
  - added core export test coverage for `GradiumEngine`, endpoint constants,
    and Gradium option types
  - added Gradium selection, preset voices, API URL, output format, and tuning
    controls to the React basic, PNGTuber, VRM, and Live2D examples
- Refreshed core README docs and example READMEs to mention Claude Opus 4.8
  and Gradium support.
- Updated dependencies []:
  - @aituber-onair/chat@0.36.0
  - @aituber-onair/voice@0.17.0

## 0.25.11

### Patch Changes

- Synced Gemini 3.5 Flash support from `@aituber-onair/chat@0.35.0` into the
  core entry point and React examples:
  - re-exported `MODEL_GEMINI_3_5_FLASH`
  - added Gemini 3.5 Flash to the core React basic example Gemini model list
  - noted that PNGTuber, VRM, and Live2D examples source model lists from core,
    so Gemini 3.5 Flash appears automatically after the core sync
  - documented that Gemini 3.5 Flash uses minimal thinking automatically for
    chat-style responses
- Updated dependencies []:
  - @aituber-onair/chat@0.35.0

## 0.25.10

### Patch Changes

- Synced chat updates through `@aituber-onair/chat@0.34.1` into the core entry
  point and React examples:
  - re-exported the stable Gemini 3.1 Flash-Lite constant
  - re-exported DeepSeek provider classes, options, model constants, and
    endpoint constants
  - re-exported Mistral provider classes, options, model constants, endpoint
    constants, and reasoning/vision helpers
  - added DeepSeek and Mistral to the core React example settings
  - required the Mistral message sanitization patch for core usage
- Synced Inworld TTS support from `@aituber-onair/voice@0.16.0` into the core
  entry point and React examples:
  - re-exported `InworldEngine`, related option types, and the endpoint
    constant
  - added Inworld selection, voice-list fetching, and parameter controls to the
    React basic, PNGTuber, VRM, and Live2D examples
- Refreshed core README docs and example READMEs to mention DeepSeek, Mistral,
  Gemini 3.1 Flash-Lite, and Inworld support.
- Added core export test coverage for the new chat and voice re-exports.
- Updated dependencies []:
  - @aituber-onair/chat@0.34.1
  - @aituber-onair/voice@0.16.0

## 0.25.9

### Patch Changes

- Synced xAI Grok 4.3 support from `@aituber-onair/chat@0.30.0` into the
  core entry point and React basic example:
  - re-exported `MODEL_GROK_4_3`
  - updated the React basic example xAI model list so Grok 4.3 is selectable
- Refreshed core README docs and the React basic example README to mention
  Grok 4.3 support.
- Added core export test coverage for the new Grok 4.3 model constant.
- Updated dependencies []:
  - @aituber-onair/chat@0.30.0

## 0.25.8

### Patch Changes

- Synced OpenRouter updates from `@aituber-onair/chat@0.29.0` into the core
  entry point and React basic example:
  - re-exported OpenRouter Auto Router, latest-family aliases, GPT-5.5, and
    GPT-5.5 Pro model constants
  - updated the React basic example OpenRouter model list so the new routed
    models are selectable
- Refreshed core README docs and the React basic example README to mention the
  expanded OpenRouter routed model coverage.
- Added core export test coverage for the new OpenRouter model constants.
- Updated dependencies []:
  - @aituber-onair/chat@0.29.0

## 0.25.7

### Patch Changes

- Synced Unreal Speech and ElevenLabs TTS support from
  `@aituber-onair/voice@0.15.0` into the core entry point and React examples:
  - re-exported `UnrealSpeechEngine`, `ElevenLabsEngine`, related option
    types, and endpoint constants
  - added React basic example selection and parameter controls for
    `engineType: 'unrealSpeech'` and `engineType: 'elevenLabs'`
  - added VRM, PNGTuber, and Live2D example selection and settings wiring for
    Unreal Speech and ElevenLabs
  - added ElevenLabs voice-list fetching to the React examples so users can
    select a voice by name instead of typing an opaque voice ID
- Refreshed core README docs and the React basic example README to mention the
  new voice providers.
- Added core export test coverage for the new voice re-exports.
- Updated dependencies []:
  - @aituber-onair/voice@0.15.0

## 0.25.6

### Patch Changes

- Synced OpenAI GPT-5.5 support from `@aituber-onair/chat@0.28.0` into the
  core entry point and examples:
  - re-exported `MODEL_GPT_5_5`
  - updated the React basic example OpenAI model list to add GPT-5.5
  - kept VRM, PNGTuber, and Live2D examples on dynamic model discovery through
    `AITuberOnAirCore.getSupportedModels()`, so GPT-5.5 appears through the
    core provider model list
- Refreshed core README docs and example READMEs to reflect GPT-5.5 support and
  note that GPT-5.5 Pro is intentionally omitted because it is non-streaming.
- Added core export test coverage for the GPT-5.5 model constant and capability
  helper behavior.
- Updated dependencies []:
  - @aituber-onair/chat@0.28.0

## 0.25.5

### Patch Changes

- Synced Kimi updates from `@aituber-onair/chat@0.27.0` into the core entry
  point and React basic example:
  - re-exported `MODEL_KIMI_K2_6`
  - updated the React basic example Kimi model list to add Kimi K2.6 while
    keeping Kimi K2.5 available
- Synced VoicePeak weighted emotion support from `@aituber-onair/voice@0.14.0`
  into the core entry point, docs, and React basic example:
  - re-exported `VoicepeakEmotionInput` and
    `VoicepeakEmotionWeights`
  - updated the React basic example VoicePeak controls to switch between
    legacy single-tag emotion overrides and weighted emotion maps
- Refreshed core README docs (EN/JA) and the React basic example README to
  reflect Kimi K2.6 and VoicePeak weighted emotion support.
- Added core export test coverage for the latest Kimi model constant and
  VoicePeak weighted emotion types.
- Updated dependencies []:
  - @aituber-onair/chat@0.27.0
  - @aituber-onair/voice@0.14.0

## 0.25.4

### Patch Changes

- Synced Claude updates from `@aituber-onair/chat@0.26.0` into the core
  entry point and examples:
  - re-exported `MODEL_CLAUDE_4_7_OPUS`
  - updated the React basic example Claude model list to add Claude Opus 4.7,
    keep Claude Haiku 4.5 as the default, and remove retired Claude 3.5 /
    Claude 3.7 options from the selectable list
- Updated `ClaudeSummarizer` to default to Claude Haiku 4.5, matching the
  current Claude provider default from `@aituber-onair/chat`.
- Refreshed core README docs (EN/JA) and the React basic example README to
  reflect the current Anthropic Claude lineup and recommended Claude examples.
- Added core export test coverage for the latest Claude model constants and
  refreshed Anthropic API model IDs.
- Updated dependencies []:
  - @aituber-onair/chat@0.26.0

## 0.25.3

### Patch Changes

- Synced Gemini TTS 3.1 defaults from `@aituber-onair/voice@0.13.0` into core
  docs and React examples.
- Updated the React basic / VRM / PNGTuber examples to default Gemini TTS to
  `gemini-3.1-flash-tts-preview`, surface the expanded prebuilt voice list, and
  clarify style/audio-tag prompt usage.
- Updated dependencies []:
  - @aituber-onair/voice@0.13.0

## 0.25.2

### Patch Changes

- Picked up the Gemini Nano `responseLength` handling and multilingual
  conversation-history prompt fixes from `@aituber-onair/chat@0.25.1`.
- Updated dependencies []:
  - @aituber-onair/chat@0.25.1

## 0.25.1

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/voice@0.12.1

## 0.25.0

### Minor Changes

- Added Gemini Nano support to `AITuberOnAirCore`, including provider-option
  forwarding and core entry-point re-exports for:
  - `GeminiNanoChatService`
  - `GeminiNanoChatServiceProvider`
  - `GeminiNanoChatServiceOptions`
  - `MODEL_GEMINI_NANO`
  - `GEMINI_NANO_MAX_CONTEXT_MESSAGES`
- Re-exported additional Gemini model constants from the core entry point:
  - `MODEL_GEMMA_4_31B_IT`
  - `MODEL_GEMMA_4_26B_A4B_IT`
- Updated the core React basic example to support:
  - Gemini Nano provider selection with Built-in AI setup guidance
  - Gemma 4 model selection in the Gemini model list
- Re-exported additional voice package items from the core entry point:
  - `GeminiTtsEngine`
  - `GeminiTtsModel`
  - `PiperPlusEngine`
  - `PiperPlusAssets`
  - `GEMINI_TTS_API_URL`
- Updated the React VRM and PNGTuber examples to support Gemini TTS and Piper
  Plus configuration.
- Updated core README docs and example READMEs to reflect Gemini Nano, Gemma 4,
  Gemini TTS, and Piper Plus support.
- Added core export and options test coverage for the new chat and voice
  re-exports.

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/chat@0.25.0
  - @aituber-onair/voice@0.12.0

## 0.24.0

### Minor Changes

- Added xAI provider support to `AITuberOnAirCore`, including xAI chat
  provider option handling and xAI chat exports from the core entry point.
- Re-exported xAI voice engine items from the core entry point:
  - `XaiEngine`
  - `XaiCodec`
  - `XaiSampleRate`
  - `XaiBitRate`
  - `XAI_TTS_API_URL`
- Updated the React VRM example settings UI to support xAI chat and xAI TTS
  configuration, including shared xAI API key handling and xAI audio options.

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/chat@0.23.0
  - @aituber-onair/voice@0.10.0

## 0.23.9

### Patch Changes

- Re-exported `VisionSupportLevel` from the core entry point.
- Updated the React basic example to allow image uploads for
  `openai-compatible` models/endpoints whose vision capability is unknown and
  surface the runtime-failure caveat in the UI.
- Updated core README docs to clarify that `openai-compatible` vision support
  is treated as `unknown` and may fail at runtime on unsupported endpoints or
  models.
- Updated dependencies []:
  - @aituber-onair/chat@0.22.0

## 0.23.8

### Patch Changes

- Updated `ChatProcessor` to pass text `responseLength` through to the chat
  provider so model-aware providers can adjust output token limits without a
  core-side fixed token mapping.
- Added truncation metadata propagation for assistant responses, including
  `truncated`, `finishReason`, `responseStatus`, `incompleteDetails`, and
  `usage`, and added the `assistantResponseTruncated` event to distinguish
  token-budget truncation from normal completion.
- Updated the React basic example and README to clarify that GPT-5 response
  length presets are base values and may be internally expanded by the OpenAI
  provider.
- Updated dependencies []:
  - @aituber-onair/chat@0.21.2

## 0.23.7

### Patch Changes

- Re-exported additional voice package items from the core entry point:
  - `AivisCloudEngine`
  - `OpenAiCompatibleEngine`
  - `AIVIS_CLOUD_API_URL`
  - `OPENAI_COMPATIBLE_TTS_API_URL`
- Updated core README docs (EN/JA) to mention OpenAI-compatible TTS support.
- Added core export test coverage for the new voice re-exports.
- Updated dependencies []:
  - @aituber-onair/voice@0.9.0

## 0.23.6

### Patch Changes

- Re-exported additional chat model constants from the core entry point:
  - `MODEL_GPT_5_4_MINI`
  - `MODEL_GPT_5_4_NANO`
  - `MODEL_GLM_5_TURBO`
- Updated the core React basic example model lists to include GPT-5.4 Mini,
  GPT-5.4 Nano, and GLM-5-Turbo.
- Updated core README docs (EN/JA) and the React basic example README to
  reflect GPT-5.4 Mini/Nano and GLM-5-Turbo support.
- Added core export test coverage for the new OpenAI and Z.ai model constants.
- Updated dependencies []:
  - @aituber-onair/chat@0.21.0

## 0.23.5

### Patch Changes

- Re-exported OpenAI GPT-5.4 additions and capability helpers from the core
  entry point:
  - `MODEL_GPT_5_4`
  - `MODEL_GPT_5_4_PRO`
  - `OpenAIReasoningEffort`
  - `isResponsesOnlyGPT5Model`
  - `allowsReasoningNone`, `allowsReasoningMinimal`, `allowsReasoningLow`,
    `allowsReasoningXHigh`
  - `getDefaultReasoningEffortForGPT5Model`
- Updated the core React basic example OpenAI model list and GPT-5 settings UI:
  - added GPT-5.4 and GPT-5.4 Pro
  - fixed GPT-5.4 Pro endpoint preference to Responses API
  - switched reasoning effort options to model-capability-based controls,
    including `xhigh`
- Updated core README docs (EN/JA) and React basic example README to reflect
  GPT-5.4 and GPT-5.4 Pro support.
- Added core export test coverage for GPT-5.4 model constants and capability
  helpers.
- Updated dependencies []:
  - @aituber-onair/chat@0.19.0

## 0.23.4

### Patch Changes

- Re-exported `MODEL_GEMINI_3_1_FLASH_LITE_PREVIEW` from the core entry point
  so integrations can target Gemini 3.1 Flash-Lite Preview via
  `@aituber-onair/core`.
- Updated the core React basic example Gemini model list to include Gemini 3.1
  Flash-Lite Preview.
- Updated core README docs (EN/JA) and React basic example README to reflect
  Gemini 3.1 Flash-Lite Preview support.
- Updated dependencies []:
  - @aituber-onair/chat@0.18.0

## 0.23.3

### Patch Changes

- Re-exported OpenRouter free-model refresh utility and related types from the
  core entry point:
  - `refreshOpenRouterFreeModels`
  - `RefreshOpenRouterFreeModelsOptions`
  - `RefreshOpenRouterFreeModelsFailure`
  - `RefreshOpenRouterFreeModelsResult`
- Updated core README docs (EN/JA) to mention OpenRouter free-tier discovery
  via `@aituber-onair/core`.
- Added core export test coverage for chat re-exports.
- Updated dependencies []:
  - @aituber-onair/chat@0.17.0

## 0.23.2

### Patch Changes

- Removed `MODEL_GPT_4_5_PREVIEW` re-export from the core entry point to align
  with `@aituber-onair/chat@0.16.0`.
- Updated the core React basic example OpenAI model list/docs to remove GPT-4.5
  Preview.
- Updated dependencies []:
  - @aituber-onair/chat@0.16.0

## 0.23.1

### Patch Changes

- Re-exported Gemini 3 preview model constants
  (`MODEL_GEMINI_3_1_PRO_PREVIEW`, `MODEL_GEMINI_3_PRO_PREVIEW`,
  `MODEL_GEMINI_3_FLASH_PREVIEW`) from the core entry point.
- Updated the core React basic example model list to include Gemini 3 preview
  models and use the exported Claude Sonnet 4.6 constant.
- Updated core README (EN/JA) and React basic example README to reflect the
  latest Gemini model support.
- Updated dependencies []:
  - @aituber-onair/chat@0.15.0

## 0.23.0

### Minor Changes

- Added `openai-compatible` provider options handling in `AITuberOnAirCore` so endpoint/model settings are forwarded correctly.
- Re-exported `OpenAICompatibleChatServiceProvider`, related option types, and `MODEL_CLAUDE_4_6_SONNET` from the core entry point.
- Updated core React examples (`react-basic`, `react-pngtuber-app`) to support `openai-compatible` setup (endpoint + optional API key), and improved local LLM compatibility.
- Added Claude Sonnet 4.6 to the React basic example model list and documentation.

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/chat@0.14.0

## 0.22.2

### Patch Changes

- Re-exported `MODEL_GLM_5` from the core entry point so integrations can target GLM-5 via `@aituber-onair/core`.
- Updated the React basic example Z.ai model list to include GLM-5.
- Updated core and example README files to reflect current Z.ai/OpenRouter/Kimi model coverage.
- Updated dependencies []:
  - @aituber-onair/chat@0.12.0

## 0.22.1

### Patch Changes

- Re-exported `MODEL_CLAUDE_4_6_OPUS` from the core entry point so
  integrations can target Claude Opus 4.6 via `@aituber-onair/core`.
- Updated the React basic example Claude model list to include Claude Opus 4.6.
- Updated dependencies []:
  - @aituber-onair/chat@0.11.1

## 0.22.0

### Minor Changes

- Remove NijiVoice exports from the core entry point and drop related docs and
  React basic example references.

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/voice@0.8.0

## 0.21.0

### Minor Changes

- Re-exported Kimi (Moonshot) provider and model constants from the core entry point.
- Re-exported curated OpenRouter model constants and vision-supported model lists.

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/chat@0.10.0

## 0.20.0

### Minor Changes

- Re-exported Z.ai (GLM) provider and model constants from the core entry point.
- Updated the React basic example to include Z.ai models and disable image uploads for non-vision models.
- Updated README (EN/JA) to list Z.ai as a supported provider.

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/chat@0.9.0

## 0.19.1

### Patch Changes

- Re-exported `MODEL_CLAUDE_4_5_OPUS` so the core React example can reference the new Claude 4.5 Opus model.
- Updated dependencies []:
  - @aituber-onair/chat@0.8.0

## 0.19.0

### Minor Changes

- Removed deprecated Gemini 1.5 Flash/Pro model constants and documentation references to align with the current Gemini 2.x lineup.

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/chat@0.7.0

## 0.18.3

### Patch Changes

- Normalize GPT-5.1 reasoning defaults across the public exports and the React basic example so selecting GPT-5.1 automatically uses `reasoning_effort='none'`, while legacy GPT-5 variants retain the `'minimal' | 'low' | 'medium' | 'high'` options. The example UI now exposes GPT-5.1 as the default OpenAI model to match the latest chat package behavior.
- Updated dependencies []:
  - @aituber-onair/chat@0.6.0

## 0.18.2

### Patch Changes

- Add Claude Sonnet 4.5 / Haiku 4.5 constants to the public exports so React/Vite integrations can target the newest Anthropic releases out of the box, and update the core React example (settings dropdown + README) to include the new models by default.

## 0.18.1

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/voice@0.7.0

## 0.18.0

### Minor Changes

- feat: add configurable `speechChunking` (`enabled`, `minWords`, `locale`, and
  custom `separators`) so long responses can be split by punctuation in multiple
  languages and spoken chunk-by-chunk with reduced perceived latency. Updated
  the English/Japanese README and the React example to document the new option
  and enable `locale: 'all'` by default.

### Patch Changes

- chore: bump @aituber-onair/voice to v0.6.0 to pick up the new asynchronous
  speech queue so chunked playback can start immediately while later audio is
  generated in the background.

## 0.17.3

### Patch Changes

- chore: bump @aituber-onair/voice dependency to v0.5.1 so core ships the latest engine parameter overrides and synced README docs

## 0.17.2

### Patch Changes

- Update @aituber-onair/voice dependency to v0.4.0
  - **New MiniMax TTS Models**: Added support for three new high-quality MiniMax TTS models:
    - speech-2.5-hd-preview (new default model)
    - speech-2.5-turbo-preview
    - speech-02-turbo
  - **Enhanced Type Safety**: Improved TypeScript type definitions across voice engines
  - **Better Test Coverage**: Added comprehensive test suite with 45 total tests
  - **Code Quality**: Translated all Japanese comments to English for better international collaboration
  - **UI Improvements**: Enhanced React example with separated API Key/Group ID fields and model selection dropdown

## 0.17.1

### Patch Changes

- Update @aituber-onair/chat dependency to v0.2.1
  - **GPT-5 Model Support**: Added support for GPT-5 models in OpenAI provider
  - **MCP Compatibility Improvements**: Enhanced Model Context Protocol support with better endpoint selection behavior
  - **Responses API Integration**: Improved compatibility with OpenAI's Responses API for vision and MCP features
  - **Test Coverage**: Updated test expectations to reflect the improved MCP endpoint selection behavior

## 0.17.0

### Minor Changes

- Add @aituber-onair/chat package as dependency for unified LLM API integration
  - Enables support for multiple chat providers (OpenAI, Claude, Gemini) through a single interface
  - Chat functionality is now provided through the dedicated @aituber-onair/chat package
  - Maintains backward compatibility with existing APIs
  - Provides comprehensive MCP (Model Context Protocol) support across all providers
  - Includes emotion detection, screenplay conversion, and configurable response lengths

## 0.16.1

### Patch Changes

- Update @aituber-onair/voice dependency to v0.3.0 to support newly added voice engines

## 0.16.0

### Minor Changes

- Add support for Gemini 2.5 Flash Lite model
  - Add `MODEL_GEMINI_2_5_FLASH_LITE` constant for the new `gemini-2.5-flash-lite` model
  - Include the model in `GEMINI_VISION_SUPPORTED_MODELS` array to enable vision capabilities
  - This provides users with a lightweight alternative to the standard Gemini models while maintaining vision support

## 0.15.0

### Minor Changes

- Introduce Changesets-based version management and voice package separation

  - Add @changesets/cli for automated version management
  - Configure independent versioning for core and voice packages
  - Split voice functionality into separate @aituber-onair/voice package
  - Update core package to use peer + optional dependencies for voice
  - Add GitHub Actions for automated releases
  - Enable separate release cycles for voice and core packages

  This change improves package management flexibility and allows voice package to be used independently while maintaining backward compatibility.

### Patch Changes

- Updated dependencies []:
  - @aituber-onair/voice@0.1.0
