# create-aituber-onair

## 0.3.3

### Patch Changes

- Updated generated starter templates to depend on
  `@aituber-onair/core@^0.27.1` and
  `@aituber-onair/transcription@^0.0.11`.
- Added four in-browser Japanese voice engines to every starter: `mame-tts`,
  `kome-tts`, `awa-tts`, and `tsubu-tts`. They need no server or API key.
- Added five speech models to the OpenRouter voice settings: Voxtral Mini TTS
  3.1, Inworld TTS-2, Inworld TTS-2 Flash, Chatterbox Turbo, and Chatterbox
  Multilingual.
- Claude now receives memory summaries and the vision system prompt, which
  earlier versions dropped. Requests that include them use more input tokens.
- The Live2D starter can now be installed with npm 12, which refuses Git
  dependencies by default. Its Live2D renderer now comes from npm.

## 0.3.2

### Patch Changes

- Updated generated starter templates to depend on
  `@aituber-onair/core@^0.26.45`,
  `@aituber-onair/transcription@^0.0.8`,
  `@aituber-onair/manneri@^0.5.0`, and
  `@aituber-onair/comment-intelligence@^0.0.10`.
- Added three voice input options that recognize speech on the device:
  `chibi-asr`, Haas, and Local Whisper. Voice input also no longer clips the
  start of quiet speech.
- Starters now include the current Core example features, including the
  chibi-tts voice engine, Claude Opus 5.6 and Sonnet 5.6, and the Muse
  Inference preset with a reasoning effort setting for OpenAI-compatible
  servers.

## 0.3.1

### Patch Changes

- Updated generated starter templates to depend on
  `@aituber-onair/core@^0.26.41`, which adds the Strata local LLM preset.
- The local LLM setup in each starter now highlights the preset you clicked,
  even when two presets share the same default URL (Strata and llama.cpp).

## 0.3.0

### Minor Changes

- Added `media-avatar`, `mesh-avatar`, and `single-image-avatar` starter
  templates generated from the corresponding Core examples. PNGTuber remains
  the default template.
- Bundle the four emotion GIFs for Media Avatar, the Miko `.mavatar` file for
  Mesh Avatar, and the illustration and puppet images for Single Image Avatar.
  Mesh Avatar and Single Image Avatar include `MIKO_ASSET_TERMS.md`.

## 0.2.4

### Patch Changes

- Updated generated starter templates to depend on
  `@aituber-onair/core@^0.26.16`,
  `@aituber-onair/comment-intelligence@^0.0.8`, and
  `@aituber-onair/kizuna@^0.0.3`.
- Starters now include the current Core example features, including Kizuna
  bond tracking, the local LLM setup helpers, and the optional Jev comment
  analysis engine with per-comment response plans and mock moderator alerts.

## 0.2.3

### Patch Changes

- Updated generated starter templates to depend on
  `@aituber-onair/core@^0.26.8`.

## 0.2.2

### Patch Changes

- Generate starter templates from the matching Core React examples during
  testing and package creation, removing the manually maintained copies.
- Added PuruPuru PNGTuber, PSD Tachie, and Inochi2D starter templates.
- Updated the existing starters to match current Core example features,
  including the latest chat, voice, screen-vision, and live-comment settings.
- Added an optional, integrity-checked Aka model download for the Inochi2D
  starter without bundling the large model files in the npm package.

## 0.2.1

### Patch Changes

- Updated starter templates to depend on `@aituber-onair/core@^0.26.6`.
- Updated the Pet starter template to use `@aituber-onair/manneri@^0.4.0`.

## 0.2.0

### Minor Changes

- Added a `pet` starter template aligned with the React Pet core example.
- Added bundled Miko pet assets and setup guidance for replacing the pet with
  user-provided Codex Pet-compatible assets.
- Added Pet template documentation and CLI template selection support.

## 0.1.0

### Minor Changes

- Added a `live2d` starter template aligned with the React Live2D core
  example.
- Added Live2D setup guidance for user-provided model files and Cubism Core
  runtime files.

## 0.0.1

### Minor Changes

- Initial release of the AITuber OnAir project generator.
- Added `pngtuber` and `vrm` starter templates with bundled avatar assets.
- Added CLI options for template selection and optional dependency
  installation.
