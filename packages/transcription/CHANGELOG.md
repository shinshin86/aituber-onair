# @aituber-onair/transcription

## 0.0.11

### Added

- Added `local-whisper` to `createTranscriber()` in browsers with WebGPU and
  Node.js 18+. Node.js runs on the CPU and needs the optional
  `@huggingface/transformers` peer dependency. Models are cached on disk, and
  audio over 30 seconds is processed in overlapping chunks.
- Added a clear error when Haas and Local Whisper would load different
  `onnxruntime-node` versions in one Node.js process, which can crash it at
  exit.
- Added Local Whisper to the Node.js WAV transcription example.

### Fixed

- Corrected the `local-whisper` documentation: English is assumed when
  `language` is omitted. The runtime does not detect the language.

## 0.0.10

### Added

- Added `haas` to `createTranscriber()` in browsers and Node.js 18+.
  Node.js runs on the CPU and needs the optional `onnxruntime-node` peer
  dependency. The verified model is cached on disk, like `chibi-asr`.
- Added Haas to the Node.js WAV transcription example.

## 0.0.9

### Added

- Added `createTranscriber()` to transcribe one utterance of mono PCM in
  browsers and Node.js without a microphone session. It supports `chibi-asr`
  and `openai-compatible`.
- Added Node.js 22+ support for `chibi-asr`, with a verified on-disk model
  cache that `cacheDir` can move or disable.
- Added a Node.js WAV transcription example.

## 0.0.8

### Fixed

- Fixed clipped beginnings of browser microphone recordings when speech
  starts quietly or with short pauses.

## 0.0.7

### Added

- Added experimental Japanese transcription with `chibi-asr` in a browser worker.
  Choose int8 (default) or int4. The browser example accepts microphone input
  and short recordings.

### Changed

- Made `haas` and `HaasTranscriptionOptions` the main names. The deprecated
  `local-haas` and `LocalHaasTranscriptionOptions` still work. Sessions,
  errors and utterance IDs preserve the supplied name. Both names use
  `local-haas.worker.js`.

## 0.0.6

### Changed

- Upgraded `local-haas` from Haas-ja v1.0 Ternary to Haas-ja v1.5 Ternary
  (168.05 MiB) with pinned Hugging Face revision and SHA-256 verification.
  After verification, the worker removes the old `aituber-haas-v1` cache for
  the current origin.
- Added the optional `mode` option (`'verbatim'` default, or `'intended'` to
  reduce fillers and false starts) to `LocalHaasTranscriptionOptions` and the
  browser example UI.
- Updated `THIRD_PARTY_NOTICES.md` and added upstream Haas-ja v1.5 license
  and notice files under `licenses/`.

## 0.0.5

### Added

- Added the experimental `local-haas` provider for Japanese speech recognition
  in the browser. It runs Haas-ja-v1.0-Ternary in a worker, prefers WebGPU,
  and falls back to WebAssembly. Set `device: 'wasm'` for CPU-only inference.
  Audio stays on the device and no API key is required.
- Added model download progress and SHA-256 verification. The browser
  downloads the 166.54 MiB checkpoint from Hugging Face on first use and
  caches it when Cache Storage is available.
- Added Local Haas microphone and short audio file controls to the browser
  example. The public session API continues to accept microphone input only.
- Bundled the ONNX Runtime Web WASM binary (about 23 MiB) and included
  license texts and third-party notices in the npm package and example
  build. Model weights are downloaded separately.

## 0.0.4

### Added

- Added the `openai-compatible` provider, which sends each detected utterance
  as 16 kHz mono PCM16 WAV to a server implementing OpenAI's
  `POST /v1/audio/transcriptions`, such as a local speech.cpp server. It reuses
  the Local Whisper capture and voice activity detection, emits final
  transcripts only, sends only `file`, `response_format`, and non-empty
  `model`, `language`, and `prompt`, and supports optional browser API key
  authentication.
- Exported `resolveOpenAICompatibleTranscriptionEndpoint()`, which accepts an
  origin, an API base URL, or a full `/audio/transcriptions` URL.
- Added the provider to the browser example with a preset menu for servers
  verified with the sample (currently speech.cpp), the resolved request URL,
  and the page origin to allow through CORS.
- Added a local STT guide (`docs/local-stt.md`) with the speech.cpp setup,
  CORS notes, and troubleshooting.

### Fixed

- Prepended 1 second of silence to each OpenAI-compatible upload, because some
  recognizers, including ReazonSpeech v2 on speech.cpp, drop the first word
  when speech starts near the beginning of the file.

## 0.0.3

### Added

- Added Gemini 3.5 Transcribe Live support over browser WebSocket with
  ephemeral-token and explicitly acknowledged browser BYOK authentication.
- Added 16 kHz PCM16 microphone streaming, interim and final transcript
  snapshots, language hints, custom vocabulary, and verbatim or smart modes.
- Added Gemini controls, English/Japanese guidance, capability detection, and
  connection-limit guidance to the browser example and package documentation.

### Fixed

- Preserved Gemini WebSocket close codes and reasons so authentication,
  provider-policy, and transport failures can be diagnosed separately.
- Accepted Gemini WebSocket responses delivered as text, `Blob`, or
  `ArrayBuffer`, and distinguished socket-open from setup-response timeouts.

## 0.0.2

### Added

- Added browser-local Whisper Tiny transcription through a bundled module
  worker, Transformers.js, and WebGPU, with no API key or microphone audio
  upload.
- Added browser PCM capture with AudioWorklet batching, voice activity
  detection, pre-roll, 16 kHz resampling, 30-second turn splitting, and
  configurable end-of-utterance silence.
- Added typed Local Whisper options, browser capability detection, language
  normalization, sequential inference, lifecycle cleanup, and guards for short
  noise and common Whisper hallucinations.
- Added Local Whisper controls and English/Japanese guidance to the browser
  example.
- Added provider-neutral initialization progress events, normalized Local
  Whisper download/initialization phases, and aggregated loading progress in
  the browser example.
- Added selectable Tiny, Base, and Small Local Whisper models with size-specific
  worker caching, browser example guidance, and measured download and inference
  comparisons.

## 0.0.1

### Added

- Added the initial alpha release of a realtime transcription package with a
  provider-neutral session API, typed lifecycle states, transcript snapshots,
  capability metadata, and structured errors.
- Added browser Web Speech support with continuous recognition and normalized
  interim and final transcript events.
- Added OpenAI Realtime transcription over browser WebRTC with browser-side
  silence detection, explicit per-turn commits, short-lived client-secret
  authentication, and explicitly acknowledged browser BYOK authentication.
- Added OpenAI transcription context options for expected languages, keywords,
  prompts, and delay, plus validation for unsupported or unsafe input.
- Added browser support detection, connection cancellation, graceful stop and
  disposal behavior, and focused unit tests for both providers.
- Added a framework-free browser sample for comparing both providers. The
  OpenAI flow reads an end-user API key from the page when starting a session
  and connects to OpenAI directly from the browser. The interface supports
  English and Japanese display with automatic browser-language detection and
  an on-page language selector.
- Added English and Japanese documentation, package artwork, and dual ESM/CJS
  build output with TypeScript declarations.
