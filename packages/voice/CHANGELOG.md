# @aituber-onair/voice

## 0.37.0

### Minor Changes

- Add four engines that generate Japanese speech in the browser or Node.js with no server or API key. The README compares their download sizes, voices and controls.
  - mame-tts (`engineType: 'mameTts'`): Japanese and English voices with speed, pitch and intonation controls. Install the pinned `mame-tts` tarball and pass `mameTtsLoader: () => import('mame-tts')`.
  - kome-tts (`engineType: 'komeTts'`): one Japanese voice with speed control. Pass `komeTtsLoader` to import the standalone module. Self-hosting is recommended for production.
  - awa-tts (`engineType: 'awaTts'`): three very small Japanese voice models for short kana phrases. It misreads many kanji. Files download from a pinned jsDelivr URL unless `awaTtsBaseUrl` is set.
  - tsubu-tts (`engineType: 'tsubuTts'`): a Japanese whisper for short effects, with speed and pitch controls. The voice is included in the package. The kanji reader downloads from a pinned jsDelivr URL unless `tsubuTtsReaderBaseUrl` is set.
- Include `THIRD_PARTY_NOTICES.md` in the package for the code and voice data ported from tsubu-tts (Apache-2.0).

## 0.36.0

### Minor Changes

- Add Chatterbox Multilingual as an explicit OpenRouter one-shot MP3 option with its published `default` voice.

- Add Voxtral Mini TTS 3.1, Inworld TTS-2 and TTS-2 Flash, and English-only Chatterbox Turbo as explicit OpenRouter models for one-shot MP3 synthesis with model-scoped catalog voices.

## 0.35.0

### Minor Changes

- Add the chibi-tts engine (`engineType: 'chibiTts'`), which generates Japanese speech in the browser with no server or API key. Install the optional `chibi-runtime` package and pass `chibiTtsLoader: () => import('chibi-runtime/tts')`. The React example adds chibi-tts with a voice selector and speed control.

## 0.34.0

### Minor Changes

- Add AssemblyAI TTS 1.1 as an explicit OpenRouter option for one-shot MP3 synthesis with model-specific catalog voices.
- Add Fish Audio S3 Pro as an explicit model for one-shot speech through
  the native Fish Audio engine. The default remains S2 Pro.

### Patch Changes

- Correct the Fish Audio S1 retirement notice: Fish Audio will serve `s1` requests with `s3-pro` after December 31, 2026. The Voice engine default is unchanged.

## 0.33.0

### Minor Changes

- [#463](https://github.com/shinshin86/aituber-onair/pull/463) Thanks [@tarafans](https://github.com/tarafans)! - Add the Aniwaffle TTS engine (`engineType: 'aniwaffle'`) with the Waffle Mono, Mono Flash, and Stereo models, 48 kHz WAV output, emotion tags, and a voice list. The React example adds Aniwaffle with built-in voices and a model selector.

## 0.32.0

### Minor Changes

- Add Voxtral TTS 3 to OpenRouter with MP3 output and a Japanese voice option, Haruto, in the React example.

### Patch Changes

- Update the earliest shutdown date for the Gemini 3.1 and 2.5 TTS previews to December 18, 2026. Google recommends `gemini-3.8-flash-tts` or `gemini-3.8-flash-lite-tts`. [Gemini deprecations](https://aistudio.google.com/docs/deprecations).
- Update the ElevenLabs README example to use Eldrin, the suggested replacement for George.

## 0.31.1

### Patch Changes

- Fix plain Node.js ESM imports of `@aituber-onair/voice`. The ESM build now
  uses explicit `.js` relative specifiers and ships `dist/esm/package.json`
  with `"type": "module"`, so `import` works without a bundler (#443).

## 0.31.0

### Minor Changes

- Add explicit OpenRouter `qwen/qwen3-tts-1.7b` support for one-shot MP3
  synthesis with its published preset voices, including `ono_anna` for
  Japanese. The React example uses model-scoped voice selection and
  does not expose reference audio, instructions, or speed controls.

## 0.30.0

### Minor Changes

- Add Japanese Deepgram Flux voices alongside English voices through the
  existing one-shot `POST /v2/speak` integration: `flux-ayumi-ja`,
  `flux-hayato-ja`, `flux-nozomi-ja`, and `flux-sayaka-ja`. Supply the full
  voice ID as `speaker` and use text matching the voice's language.
- Include English and Japanese Flux voices in
  `getVoiceEngineVoiceList('deepgram')` results from the public `/v2/models`
  catalog. Recognize `-en` / `-ja` voice ID suffixes for language filtering,
  including entries without language metadata. Use `language: 'en'` or
  `language: 'ja'` to narrow the list; other Flux languages and Aura voices
  remain excluded.
- Add the four Japanese voices as fixed presets in the React voice example,
  alongside Haley, so they can be selected without a catalog request.
  Catalog refreshes preserve the current selection and deduplicate presets.
  The existing `flux-haley-en` default is unchanged.

### Patch Changes

- Share Flux voice ID validation between speech requests and catalog
  filtering, and update English/Japanese documentation and example labels.
- Add mocked request, voice-list language filtering, runtime update, and
  example DOM regression coverage for Japanese voices.

### Known Limitations

- Japanese voice availability is documented in the official voice catalog
  and public model catalog. MP3 output and speed with Japanese voices have
  not been live-verified through this package. Speed support varies by
  model/language, and unsupported combinations may return
  `SPEED_NOT_SUPPORTED`.
- Direct browser CORS has not been live-verified. Aura, WebSocket streaming,
  interruption handling, callbacks, and beta expressivity remain outside
  this integration.

## 0.29.0

### Minor Changes

- Add explicit OpenRouter `elevenlabs/eleven-v4` and
  `elevenlabs/eleven-v4-turbo` support through the speech endpoint, with
  model-scoped voice discovery and binary MP3 playback. Keep model and voice
  selection explicit and preserve existing MAI preview PCM/WAV handling.
- Include all 13 OpenAI Speech API voices and add model selection to the React
  example, filtering voices and resetting incompatible selections on model changes.
- Default Gemini TTS to stable `gemini-3.8-flash-tts` via the Interactions API.
  Retain legacy preview model selection with earliest-shutdown notices for
  2026-11-17. Cover language control state and request routing in the example.
- Default Cartesia to stable `sonic-3.6` and retain `sonic-3.5` as an explicit option.

### Patch Changes

- Document OpenAI Speech API shutdown on 2027-01-06, Fish Audio S1 retirement
  on 2026-12-31, and the S2.1 Pro Free promotion ending on 2026-11-30.
- Clarify that Gradium's beta alias currently matches the production model
  and will track future beta releases; retain the stable default.
- Mark Gradium's legacy `gradiumVoiceSimilarity` / `cfg_coef` option as
  deprecated and remove it from README samples because the current model
  ignores it. Preserve explicit values for compatibility.

## 0.28.0

### Minor Changes

- Add released Fish Audio `drama-3` as an explicit option for the existing
  one-shot, single-speaker HTTP path and React voice example. Preserve
  `drama-3-preview` and the `s2-pro` default.
- Cover the released model's request headers, tagged text, audio bytes,
  runtime updates, example selection, and development/preview proxy errors
  with mock-only regression tests.

## 0.27.0

### Minor Changes

- Add Fish Audio `drama-3-preview` as an explicit preview option for one-shot,
  single-speaker TTS, including React sample selection and runtime updates.
  Behavior and availability may change; the `s2-pro` default is unchanged.
- Cover the preview request, model switching, binary response, errors, and
  existing development/preview proxy routes with mock-only regression tests.
- Support multilingual piper-plus models (fine-tuned from the `zs-v1` base) in
  `PiperPlusEngine`: pass the `lid` language input, build the padded phoneme
  id sequence with raw accent features the way piper-plus 2.0 does, and add
  `setLanguage()`. Single-language Japanese models keep their existing
  behavior.

### Patch Changes

- Skip playback of empty audio buffers, including those returned by the `none`
  engine, so custom playback callbacks do not try to decode missing audio.
  Silent requests complete immediately and invoke `onComplete` once.

## 0.26.0

### Minor Changes

- Add a dedicated `openRouter` TTS engine with explicit opt-in selection of
  `microsoft/mai-voice-2.1` and `microsoft/mai-voice-2.1-flash`. Both models
  are public previews without an SLA and are not recommended for production.
  No preview model or voice is selected automatically.
- Send one-shot speech requests to OpenRouter's `/api/v1/audio/speech`
  endpoint and wrap its 24 kHz mono, 16-bit little-endian PCM output as WAV
  for the existing playback and `onPlay` paths.
- Add flat OpenRouter options, runtime updates, factory registration, public
  exports, capabilities, and model-scoped voice discovery. Support separate
  custom speech and model-catalog endpoints.

### Patch Changes

- Add OpenRouter model and voice selectors to the React voice example,
  preserve only valid selections across catalog refreshes, and clear stale
  model-specific voices when switching models. Display the provider as
  `OpenRouter` in the engine selector, keeping model names and preview
  warnings in their dedicated controls.
- Add English/Japanese documentation and request, audio-format, adapter,
  voice-list, and example DOM regression coverage.

### Known Limitations

- Model catalogs checked on October 1, 2026 did not list Japanese voices.
  Speed, style, voice cloning, and realtime streaming are not exposed.

## 0.25.0

### Minor Changes

- Add explicit opt-in selection of Gradium's public beta model
  (`gradium-tts-beta`) through `gradiumModel` and `GradiumEngine.setModel()`.
  The model is sent as the top-level `model_name` of the existing one-shot
  REST request. When the option is omitted, `model_name` is not sent and
  Gradium uses its production model; `default` selects production explicitly.
- Support changing or clearing `gradiumModel` at runtime through
  `updateOptions()`.
- Export the `GradiumModel` type.

### Patch Changes

- Add a Gradium model selector to the React voice example. Production stays
  selected by default, and switching engines resets the choice to production.
- Document the Gradium model option in the English and Japanese READMEs.

## 0.24.0

### Minor Changes

- Add ElevenLabs `eleven_v4` as an explicit model option through the existing
  HTTP speech endpoint. Retain Stability and Similarity settings while omitting
  Style, Speed, and Speaker Boost for v4.
- Add Cartesia `sonic-3.6` and `sonic-3.6-2026-08-27` as explicit model options.
  Keep `sonic-3.5` as the default and preserve the existing API version and
  request format.
- Add Deepgram Flux TTS via `engineType: 'deepgram'` using one-shot
  `POST /v2/speak` requests with Token authentication and binary MP3 output.
  - Support explicit English Flux voice IDs, `deepgramApiUrl`, and
    `deepgramSpeed` (0.5–1.5 in 0.05 steps).
  - Add typed configuration errors, factory registration, public exports,
    capabilities, and runtime `updateOptions()` integration.
  - Add `getVoiceEngineVoiceList('deepgram')` using the unauthenticated public
    `/v2/models` catalog, with English Flux filtering and display-name labels.
- Update the React voice example with the new model choices, Deepgram voice
  selection and settings, and development/preview proxy routes. Preserve the
  selected voice across catalog refreshes, keep the existing list on empty or
  failed responses, and always offer the Haley preset.
- Add regression coverage for model requests, provider integration, DOM flows,
  and loopback proxy behavior, and run the React example tests and build in CI.

## 0.23.0

### Minor Changes

- Add OpenAI-compatible speech endpoint helpers for settings UIs:
  `resolveOpenAICompatibleSpeechEndpoint` (accepts an origin, API base URL, or
  full `/audio/speech` URL), `listOpenAICompatibleSpeechModels`
  (`GET /models`), best-effort `listOpenAICompatibleSpeechVoices`
  (`GET /audio/voices`, then `GET /voices`), best-effort
  `getOpenAICompatibleSpeechServerInfo` (server root JSON with an `engine`
  field), `testOpenAICompatibleSpeech` (one short synthesis with a typed
  result), and `OpenAICompatibleSpeechEndpointError`.
- Add optional `openAiCompatibleInstructions` and
  `openAiCompatibleResponseFormat` options to the OpenAI-compatible engine.
  They are sent as `instructions` / `response_format` only when non-empty.
- OpenAI-compatible request failures now throw `VoiceEngineError` with
  `kind: 'api'`, the HTTP status in `statusCode`, and the response body in the
  message, instead of a generic `Error`.

## 0.22.0

### Minor Changes

- Add Gemini 3.8 Flash TTS and Flash-Lite TTS as selectable models in the
  existing Gemini TTS engine and React example.
- Use the Interactions API for Gemini 3.8 speech generation, return its WAV
  audio directly, and send style prompts as speech metadata. Keep the existing
  `generateContent` path and default model for earlier Gemini TTS models.

## 0.21.0

### Minor Changes

- Add `inworld-tts-2-flash` as an explicit model option using the existing
  non-streaming Inworld REST speech endpoint. Keep `inworld-tts-2` as the default.
- Export `InworldModel` with TTS-2 model suggestions while preserving custom
  model strings and runtime model switching.
- Omit delivery mode for Flash and disable its control in the React example.
- Replace deprecated TTS 1.5 example choices with TTS-2 Flash and update the
  English and Japanese usage documentation.

## 0.20.0

### Minor Changes

- Add Fish Audio TTS support via `engineType: 'fishAudio'`.
  - Introduce `FishAudioEngine` using the one-shot `POST /v1/tts` endpoint
    with Bearer authentication and direct audio-byte responses.
  - Support `fishAudioApiUrl`, `fishAudioModel`, `fishAudioFormat`,
    `fishAudioSampleRate`, `fishAudioMp3Bitrate`, `fishAudioLatency`, and
    `fishAudioSpeed`. `s2-pro` is the default model; `s2.1-pro-free` must be
    selected explicitly.
  - Add Fish Audio model/voice-list support through
    `getVoiceEngineVoiceList()`, with pagination bounded by `limit`
    (default 100) and `pageSize`.
- Add Cartesia TTS support via `engineType: 'cartesia'`.
  - Introduce `CartesiaEngine` using the synchronous `POST /tts/bytes`
    endpoint with the `Cartesia-Version: 2026-03-01` header.
  - Support `cartesiaApiUrl`, `cartesiaModel`, `cartesiaLanguage`,
    `cartesiaOutputContainer`, `cartesiaSampleRate`, and `cartesiaMp3Bitrate`.
    `sonic-3.5`, Japanese, and WAV output are the defaults.
  - Add Cartesia voice-list support through `getVoiceEngineVoiceList()`,
    including `language` filtering and cursor pagination.
- Register both engines in the voice engine factory, public exports, engine
  capabilities, internal option handlers, README, and tests.
- Refresh MiniMax defaults for the current T2A v2 API.
  - Add `speech-2.8-hd` and `speech-2.8-turbo` to `MinimaxModel` and make
    `speech-2.8-turbo` the default model.
  - Treat `groupId` as an optional legacy query parameter: it is no longer
    required, no placeholder `GroupId=1` is appended, and the missing-GroupId
    warning is removed.
  - Send `output_format: 'hex'` explicitly and align the text length limit
    with the synchronous API (fewer than 10,000 characters).
- Change the ElevenLabs default model from `eleven_multilingual_v2` to
  `eleven_flash_v2_5`. `eleven_v3`, `eleven_multilingual_v2`, and
  `eleven_flash_v2_5` are the curated choices; `eleven_turbo_v2_5` remains
  accepted as a custom string.
- Resolve voice-list endpoints relative to the page URL in browsers so
  same-origin proxy paths (for example `/api/fish-audio/model`) work with
  `voiceListApiUrl`.
- Update the React voice example with Fish Audio and Cartesia settings,
  voice-list selectors, a Vite development/preview proxy for Fish Audio
  (whose official endpoint does not complete browser CORS preflight), and
  refreshed MiniMax/ElevenLabs model choices.

## 0.19.0

### Minor Changes

- Add browser-native Web Speech API support via `engineType: 'webSpeech'`.
  - Introduce `WebSpeechEngine` for browser `speechSynthesis` playback,
    including voice selection by `SpeechSynthesisVoice.name` or `voiceURI`.
  - Add self-playing voice engine support in `VoiceEngineAdapter` for engines
    that play audio directly instead of returning audio bytes.
  - Support `webSpeechRate`, `webSpeechPitch`, `webSpeechVolume`, and
    `webSpeechLanguage` options.
  - Add Web Speech voice-list support through `getVoiceEngineVoiceList()`,
    including browser `voiceschanged` handling for delayed voice population.
  - Update the React voice example with automatic Web Speech voice loading,
    sample-side language filtering, and browser-only setup notes.

## 0.18.0

### Minor Changes

- Add engine capability and voice-list introspection helpers.
  - Export `getVoiceEngineCapabilities()` and
    `getAllVoiceEngineCapabilities()` so apps can inspect static engine
    metadata before synthesis.
  - Export `getVoiceEngineVoiceList()` to fetch normalized `{ id, label }`
    voice choices for VOICEVOX, AivisSpeech, Aivis Cloud, xAI, ElevenLabs,
    Inworld, and Gradium.
  - Update the React example to use the shared voice-list helper instead of
    duplicating provider-specific fetch logic.
  - Keep MiniMax on documented system voice ID presets because the linked
    dynamic voice-list API is currently unavailable.
  - Mark Aivis Cloud as voice-list capable at the package level while keeping
    browser examples on manual model UUID entry because model search can fail
    browser CORS checks.
  - Prefer `Response.arrayBuffer()` in OpenAI TTS response handling for better
    browser and Node compatibility.

## 0.17.0

### Minor Changes

- Add Gradium TTS support via `engineType: 'gradium'`.
  - Introduce `GradiumEngine` using the one-shot Gradium REST endpoint without
    adding the Gradium SDK.
  - Support `gradiumApiUrl`, `gradiumOutputFormat`,
    `gradiumTemperature`, `gradiumVoiceSimilarity`,
    `gradiumPaddingBonus`, and `gradiumRewriteRules`.
  - Register Gradium in the voice engine factory, public exports, internal
    option handlers, README, and tests.
  - Update the React example with Gradium flagship voice presets so browser
    users can select readable names while sending voice IDs internally.

## 0.16.0

### Minor Changes

- Add Inworld TTS support via `engineType: 'inworld'`.
  - Introduce `InworldEngine` using the non-streaming Inworld TTS REST
    endpoint without adding the Inworld SDK.
  - Support `inworldApiUrl`, `inworldModel`, `inworldAudioEncoding`,
    `inworldSampleRateHertz`, `inworldBitRate`, `inworldSpeakingRate`,
    `inworldLanguage`, `inworldDeliveryMode`, and `inworldTemperature`.
  - Register Inworld in the voice engine factory, public exports, internal
    option handlers, README, and tests.

## 0.15.0

### Minor Changes

- Add Unreal Speech v8 support via `engineType: 'unrealSpeech'`.
  - Introduce `UnrealSpeechEngine` using the v8 `/stream` endpoint.
  - Support `unrealSpeechApiUrl`, `unrealSpeechBitrate`,
    `unrealSpeechSpeed`, `unrealSpeechPitch`, `unrealSpeechCodec`,
    and `unrealSpeechTemperature`.
  - Register Unreal Speech in the voice engine factory, public exports,
    internal option handlers, React example, README, and tests.
- Add ElevenLabs Text to Speech support via `engineType: 'elevenLabs'`.
  - Introduce `ElevenLabsEngine` using the ElevenLabs Text to Speech API
    without adding the ElevenLabs SDK.
  - Support `elevenLabsApiUrl`, `elevenLabsModel`,
    `elevenLabsOutputFormat`, `elevenLabsLanguageCode`,
    `elevenLabsVoiceSettings`, individual voice-setting overrides,
    generation context, text normalization, and logging controls.
  - Add React example voice-list fetching from ElevenLabs Voices API so users
    can select voices by readable names while using `voice_id` internally.

## 0.14.0

### Minor Changes

- Add weighted VoicePeak emotion overrides while keeping the existing
  single-tag API backward compatible.
  - Introduce `VoicepeakEmotionInput` and
    `VoicepeakEmotionWeights` public types.
  - Accept either a single legacy tag or weighted emotion map through
    `voicepeakEmotion`.
  - Require `vpeakserver >= v0.2.0` for weighted emotion serialization.
  - Ignore `neutral`, ignore zero weights, and allow `{}` to suppress
    emotion output without falling back to `Talk.style`.

## 0.13.0

### Minor Changes

- Add support for `gemini-3.1-flash-tts-preview` in Gemini TTS.
  - Promote Gemini 3.1 Flash TTS Preview to an explicit supported model and
    make it the default model for `GeminiTtsEngine`.
  - Expand the React example with the latest Gemini prebuilt voice list and
    update Gemini TTS documentation in English and Japanese.
  - Keep the existing `geminiTtsPrompt` option so style and audio-tag
    instructions continue to work without public API changes.

## 0.12.1

### Patch Changes

- Prevent redundant Piper Plus reinitialization when identical assets are
  applied again to the same engine instance.
- Reuse the same Piper Plus engine inside `VoiceEngineAdapter` across repeated
  speaks while keeping other providers on the existing per-request engine
  creation path.
- Add regression tests covering repeated Piper Plus playback, engine switching,
  and unchanged behavior for non-Piper providers.

## 0.12.0

### Minor Changes

- Added piper-plus browser WASM TTS engine via `engineType: 'piperPlus'`.
  - Introduce `PiperPlusEngine` using ONNX Runtime Web and OpenJTalk WASM for
    fully on-device Japanese speech synthesis in the browser.
  - Support `piperPlusModelPath`, `piperPlusSpeed`, `piperPlusNoiseScale`,
    `piperPlusNoiseW`, and `piperPlusLengthScale` options.
  - Register piper-plus in the voice engine factory, public exports, internal
    engine handlers, React example with asset detection UI and setup guide, and
    tests.

## 0.11.0

### Minor Changes

- Add Gemini TTS support via `engineType: 'geminiTts'`.
  - Introduce `GeminiTtsEngine` using the Gemini API
    (`generativelanguage.googleapis.com`) with preview TTS models
    (`gemini-2.5-flash-preview-tts`, `gemini-2.5-pro-preview-tts`, etc.).
  - Support `geminiTtsModel`, `geminiTtsLanguageCode`,
    `geminiTtsPrompt`, and `geminiTtsApiUrl` options.
  - Simplify authentication to Google API key only via `x-goog-api-key`.
  - Register Gemini TTS in the voice engine factory, public exports, internal
    option handlers, React example, README, and tests.

## 0.10.0

### Minor Changes

- Add xAI cloud TTS support via `engineType: 'xai'`.
  - Introduce `XaiEngine` with `xaiLanguage`, `xaiCodec`,
    `xaiSampleRate`, and `xaiBitRate` option support.
  - Register xAI in the voice engine factory, public exports, internal option
    handlers, React example, README, and tests.

## 0.9.0

### Minor Changes

- Add OpenAI-compatible TTS support for self-hosted `/v1/audio/speech`
  endpoints.
  - Introduce `engineType: 'openaiCompatible'` with
    `openAiCompatibleApiUrl`, `openAiCompatibleModel`, and
    `openAiCompatibleSpeed`.
  - Allow `speaker` to be omitted for compatible endpoints that do not require
    a `voice` field.
  - Update the React example, tests, and documentation for browser-based
    validation of compatible TTS servers.
- Refactor internal engine option handling to move provider-specific override
  logic out of `VoiceEngineAdapter` into internal handler modules while keeping
  the public API unchanged.

## 0.8.0

### Minor Changes

- Remove the NijiVoice engine and related public types/exports (including the
  `nijivoice` engine type and `voiceActor` parameter).

## 0.7.0

### Minor Changes

- Add support for MiniMax speech-2.6 HD/Turbo models and update docs plus defaults accordingly.

## 0.6.0

### Minor Changes

- feat: introduce asynchronous speech queueing to support chunked playback
  - `VoiceEngineAdapter` now prefetches audio buffers per chunk and enqueues playback so long responses can start speaking immediately while later parts render in the background.
  - Added graceful cancellation when `stop()` is invoked and improved error handling for both fetch and playback stages.
  - This update keeps the public `VoiceService` API unchanged, so standalone consumers benefit from smoother playback without code changes.

## 0.5.1

### Patch Changes

- docs: add per-engine parameter reference and highlight new 0.5.0 overrides in English/Japanese README

## 0.5.0

### Minor Changes

- feat: expand engine parameter coverage (all engines except NijiVoice) so developers can tune key overrides directly from the React example while leveraging existing `VoiceServiceOptions`

  **Engine highlights:**

  - **OpenAI TTS** — surfaced `openAiSpeed` override; UI defaults remain at 1.0 with real-time adjustment.
  - **VOICEVOX** — exposed full query overrides including speed/pitch/intonation/volume scales, phoneme lengths, pause controls, sampling rate, stereo, katakana-English handling, interrogative upspeak, and core version.
  - **AivisSpeech** — matched VOICEVOX-style controls for speed, pitch, intonation, volume, silence lengths, sampling rate, and channel selection.
  - **Aivis Cloud** — added most frequently requested sliders for speaking rate, emotional intensity, tempo, pitch, volume, leading/trailing/line-break silence plus output format options.
  - **VoicePeak** — enabled emotion selection alongside slider-based speed and pitch overrides to mirror the engine's API ranges.
  - **MiniMax** — reorganized voice/audio settings with sliders for speed, volume, pitch, and dropdowns for sample rate, bitrate, format, and channel while keeping language boost configurable.

- feat: refresh the React example UI to introduce reusable slider components, reset buttons, and collapsible cards that keep each engine's extended parameter set tidy and discoverable.

## 0.4.0

### Minor Changes

- feat: add MiniMax TTS new models and enhanced UI configuration

  **New MiniMax TTS Models:**

  - speech-2.5-hd-preview: Latest high-definition preview model (new default)
  - speech-2.5-turbo-preview: Enhanced turbo model for faster processing
  - speech-02-turbo: Updated turbo model with improved quality
  - Maintained compatibility with existing speech-01, speech-02-hd, speech-02 models

  **Enhanced React UI:**

  - Separated API Key and Group ID configuration fields for better security
  - Added comprehensive Voice ID selection with 18 voice options including new voices:
    - Wise_Woman, Deep_Voice_Man, Cute_Boy, Energetic_Woman_1, Energetic_Woman_2
    - Gentle_Woman, Mature_Woman_1, Mature_Woman_2, Soft_Woman, Sweet_Woman
    - Youthful_Woman_1, Youthful_Woman_2, and more
  - Improved configuration interface for better user experience

  **Comprehensive Test Coverage:**

  - Added MinimaxEngine.test.ts with 7 configuration tests
  - Added VoiceEngineAdapter.test.ts with 15 integration tests
  - CI/CD-friendly testing without API key dependencies
  - Complete coverage for model selection, emotion conversion, and error handling
  - 45 total tests ensuring robust functionality across all engines

  **Code Quality Improvements:**

  - Translated all Japanese comments to English for international development
  - Enhanced TypeScript type safety with MinimaxModel union type
  - Improved error handling and validation throughout the codebase

## 0.3.0

### Minor Changes

- feat: add Aivis Cloud API support with comprehensive examples

  Added complete support for Aivis Cloud API, a high-quality Japanese text-to-speech service:

  **New Features:**

  - Full Aivis Cloud API integration with all parameters support
  - SSML (Speech Synthesis Markup Language) support for rich voice expression
  - Emotional intensity control and speaking rate adjustment
  - Multiple output formats: WAV, FLAC, MP3, AAC, Opus
  - Comprehensive error handling (401, 402, 404, 422, 429, 5xx)
  - Response header parsing for billing and usage information

  **Cross-Platform Examples:**

  - Node.js example with environment variable support and parallel format testing
  - Deno example with TypeScript and security-focused implementation
  - Bun example with performance benchmarking and streaming simulation
  - React example with UI integration and engine comparison guide

  **Technical Implementation:**

  - AivisCloudEngine class with full API parameter support
  - Comprehensive test suite with 100% feature coverage
  - Runtime-specific optimizations for each platform
  - Real-time streaming capability demonstration

  The Aivis Cloud API provides industry-leading synthesis speed (2-second audio in 0.3s) and supports advanced features like custom voice models, speaker UUID selection, and fine-grained voice parameter control.

## 0.2.1

### Patch Changes

- Add subpath exports for direct build access

  Added ./dist/cjs/_ and ./dist/esm/_ subpath exports to package.json to enable direct access to build artifacts. This provides a workaround for Deno ESM compatibility issues by allowing imports like:

  `import { VoiceEngineAdapter } from "npm:@aituber-onair/voice/dist/cjs/index.js"`

  Maintains backward compatibility while enabling flexible access patterns for various runtime environments.

## 0.2.0

### Minor Changes

- feat: implement comprehensive cross-platform runtime support and dual package compatibility

  This update brings significant improvements to the voice package, making it compatible with multiple JavaScript runtimes and module systems:

  **Cross-Platform Runtime Support:**

  - Full Node.js support with dynamic audio format detection
  - Bun runtime compatibility with fast execution
  - Deno runtime support (file output with external playback)
  - Browser environment with HTMLAudioElement support

  **Dual Package Architecture:**

  - CommonJS build for Node.js-like environments
  - ESModule build for modern browsers and bundlers
  - Automatic format selection based on import method
  - Maintains full backward compatibility

  **Audio Engine Improvements:**

  - Dynamic WAV header parsing for sample rate detection
  - Support for 24000Hz, 44100Hz, and 48000Hz audio formats
  - Fixed audio playback issues across different TTS engines
  - Unified audio player interface with runtime-specific implementations

  **Developer Experience:**

  - Comprehensive examples for each runtime environment
  - Optional audio dependency installation (no breaking installs)
  - Updated Node.js import protocols for lint compliance
  - Improved documentation with runtime-specific guidance

  **Technical Details:**

  - Removed optionalDependencies to prevent CI failures
  - Audio libraries (speaker, play-sound) now require manual installation
  - Fixed Transfer-Encoding header issues with Node.js fetch
  - Enhanced error handling and format validation

## 0.1.1

### Patch Changes

- [#48](https://github.com/shinshin86/aituber-onair/pull/48) [`4ae87df`](https://github.com/shinshin86/aituber-onair/commit/4ae87df53eb0569fe9365b15e27fc16c5b71e2c2) Thanks [@shinshin86](https://github.com/shinshin86)! - Fix README image display issue

  Updated README.md to properly display the package logo image. Fixed image path references to ensure the logo is visible on npm package page and GitHub repository.

## 0.1.0

### Minor Changes

- Initial release of independent voice synthesis package

  - Complete voice synthesis library with support for multiple TTS engines
  - Support for VOICEVOX, VoicePeak, OpenAI TTS, NijiVoice, MiniMax, AIVIS Speech engines
  - Emotion-aware speech synthesis with automatic emotion detection
  - Browser-compatible audio playback with HTMLAudioElement support
  - Independent usage without requiring core AITuber functionality
  - TypeScript support with comprehensive type definitions
  - Configurable voice engines with runtime switching capability

  This package can be used standalone for voice synthesis needs or together with @aituber-onair/core for full AITuber functionality.
