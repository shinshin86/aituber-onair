# AITuber OnAir Voice

![AITuber OnAir Voice - logo](https://github.com/shinshin86/aituber-onair/raw/main/packages/voice/images/aituber-onair-voice.png)

[@aituber-onair/voice](https://www.npmjs.com/package/@aituber-onair/voice) is an independent voice synthesis library that supports multiple TTS (Text-to-Speech) engines. While originally developed for the [AITuber OnAir](https://aituberonair.com) project, it can be used standalone for any voice synthesis needs.

[日本語版はこちら](https://github.com/shinshin86/aituber-onair/blob/main/packages/voice/README_ja.md)

This project is published as open-source software and is available as an [npm package](https://www.npmjs.com/package/@aituber-onair/voice) under the MIT License.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Main Features](#main-features)
- [Basic Usage](#basic-usage)
- [Supported TTS Engines](#supported-tts-engines)
- [Emotion-Aware Speech](#emotion-aware-speech)
- [Browser Compatibility](#browser-compatibility)
- [Advanced Configuration](#advanced-configuration)
- [Engine-Specific Features](#engine-specific-features)
- [Integration with AITuber OnAir Core](#integration-with-aituber-onair-core)
- [API Reference](#api-reference)
- [Examples](#examples)
- [Testing](#testing)
- [Contributing](#contributing)

## Overview

**@aituber-onair/voice** is a comprehensive voice synthesis library that provides a unified interface for multiple TTS engines. It specializes in emotion-aware speech synthesis, making it ideal for creating expressive virtual characters, AI assistants, and interactive applications.

Key design principles:
- **Engine Independence**: Switch between TTS engines without changing your code
- **Emotion Support**: Built-in emotion detection and synthesis
- **Browser Ready**: Full support for web audio playback
- **TypeScript First**: Complete type safety and excellent IDE support
- **Zero Dependencies**: Minimal external dependencies for maximum compatibility

## Installation

Install using npm:

```bash
npm install @aituber-onair/voice
```

Or using yarn:

```bash
yarn add @aituber-onair/voice
```

Or using pnpm:

```bash
pnpm install @aituber-onair/voice
```

## Main Features

- **Multiple TTS Engine Support**  
  Compatible with VOICEVOX, VoicePeak, OpenAI TTS, OpenRouter TTS (explicit opt-in), xAI TTS, Unreal Speech,
  ElevenLabs, Fish Audio, Cartesia, Deepgram Flux, Inworld, Gradium, Aniwaffle, Gemini TTS, MiniMax,
  AivisSpeech, Aivis Cloud, chibi-tts, mame-tts, kome-tts, awa-tts, tsubu-tts, Web Speech API, and more
- **Unified Interface**  
  Single API for all supported TTS engines
- **Emotion-Aware Synthesis**  
  Automatically detects and applies emotions from text tags like `[happy]`, `[sad]`, etc.
- **Screenplay Conversion**  
  Transforms text with emotion tags into structured screenplay format
- **Browser Audio Support**  
  Direct playback in web browsers using HTMLAudioElement
- **Custom Endpoints**  
  Support for self-hosted TTS servers
- **Language Detection**  
  Automatic language recognition for multi-language engines
- **Flexible Configuration**  
  Runtime engine switching and parameter updates

## Basic Usage

### Simple Text-to-Speech

```typescript
import { VoiceService, VoiceServiceOptions } from '@aituber-onair/voice';

// Configure the voice service
const options: VoiceServiceOptions = {
  engineType: 'voicevox',
  speaker: '1',
  // Optional: specify custom endpoint
  voicevoxApiUrl: 'http://localhost:50021'
};

// Create voice service instance
const voiceService = new VoiceService(options);

// Speak text
await voiceService.speak({ text: 'Hello, world!' });
```

### Using VoiceEngineAdapter (Recommended)

```typescript
import { VoiceEngineAdapter, VoiceServiceOptions } from '@aituber-onair/voice';

const options: VoiceServiceOptions = {
  engineType: 'openai',
  speaker: 'alloy',
  apiKey: 'your-openai-api-key',
  onPlay: async (audioBuffer) => {
    // Custom audio playback handler
    console.log('Playing audio...');
  }
};

const voiceAdapter = new VoiceEngineAdapter(options);

// Speak with emotion
await voiceAdapter.speak({ 
  text: '[happy] I am so excited to talk with you!' 
});
```

## Supported TTS Engines

### VOICEVOX
High-quality Japanese speech synthesis engine with multiple character voices.

```typescript
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1', // Character ID
  voicevoxApiUrl: 'http://localhost:50021' // Optional custom endpoint
});
```

### VoicePeak
Professional speech synthesis with rich emotional expression.

```typescript
const voiceService = new VoiceService({
  engineType: 'voicepeak',
  speaker: 'f1',
  voicepeakApiUrl: 'http://localhost:20202',
  voicepeakEmotion: 'happy',
  voicepeakSpeed: 140,
  voicepeakPitch: 20
});
```

Single-tag `voicepeakEmotion` remains backward compatible with existing
VoicePeak setups. Weighted emotion maps require `vpeakserver >= v0.2.0`.

```typescript
const weightedVoiceService = new VoiceService({
  engineType: 'voicepeak',
  speaker: 'f1',
  voicepeakApiUrl: 'http://localhost:20202',
  voicepeakEmotion: { happy: 40, fun: 60 },
});
```

- `neutral` is ignored when sending weighted emotions.
- Weight `0` is ignored.
- `{}` means "do not send emotion" and does not fall back to `Talk.style`.
- `undefined` means no override, so `Talk.style` still maps to a single tag.

### OpenAI TTS
OpenAI's text-to-speech API with multiple voice options.

The Speech API models `tts-1`, `tts-1-hd`, and `gpt-4o-mini-tts` are deprecated
and shut down on **2027-01-06**. The successor `gpt-realtime-2.1-mini` requires
the Realtime API; it cannot be used with this engine's `/v1/audio/speech` path.
See the [official migration notice](https://developers.openai.com/api/docs/guides/text-to-speech).

The speaker catalog includes all 13 built-in voices. `tts-1` and `tts-1-hd`
support alloy, ash, coral, echo, fable, onyx, nova, sage, and shimmer.
`gpt-4o-mini-tts` also supports ballad, verse, marin, and cedar. Set
`openAiModel` explicitly for these additional voices. The React example
filters voices by model and resets an invalid voice to alloy when switching.

```typescript
const voiceService = new VoiceService({
  engineType: 'openai',
  speaker: 'alloy',
  apiKey: 'your-openai-api-key'
});
```

### OpenRouter TTS (explicit opt-in)

All models require an explicit choice; no model or voice is selected automatically.
Supported explicit models include `elevenlabs/eleven-v4` and
`elevenlabs/eleven-v4-turbo`, using MP3 output and the exact model's
`supported_voices` catalog (for example, `george`). These use the same
[OpenRouter speech endpoint and MP3 contract](https://openrouter.ai/docs/guides/overview/multimodal/tts),
with binary `audio/mpeg` returned unchanged to the audio player. Direct
ElevenLabs engine model restrictions are separate.

[Qwen3 TTS 1.7B](https://openrouter.ai/qwen/qwen3-tts-1.7b/)
(`qwen/qwen3-tts-1.7b`, served by Together) is an explicit option on the same
endpoint. Select a published [preset voice](https://openrouter.ai/api/v1/audio/speech/models/qwen/qwen3-tts-1.7b),
such as `ono_anna` for Japanese, as `speaker`. The integration returns
one-shot MP3 as `audio/mpeg`; reference audio, speed, instructions, and
streaming are not exposed.

For Voxtral TTS 3, set `openRouterModel` to `mistralai/voxtral-mini-tts-3-0`.
Set `speaker` to a preset ID such as `voice_3133` (Haruto, Japanese), a catalog
slug such as `en_paul_neutral`, or the ID returned by Mistral for a saved voice.
The engine requests MP3 and omits the speed parameter. [OpenRouter model parameters](https://openrouter.ai/api/v1/audio/speech/models/mistralai/voxtral-mini-tts-3-0) · [Mistral voice list](https://docs.mistral.ai/studio/audio/text-to-speech/voices)

The following models are additional explicit one-shot MP3 options. Use only a
voice ID listed for the selected model and fetch its own catalog with
`getVoiceEngineVoiceList('openRouter', { openRouterModel })`.

| Model | `openRouterModel` | Example catalog voice |
| --- | --- | --- |
| [Voxtral Mini TTS 3.1](https://openrouter.ai/mistralai/voxtral-mini-tts-3-1) (public preview) | `mistralai/voxtral-mini-tts-3-1` | `voice_3133` (Haruto, Japanese) |
| [Inworld TTS-2](https://openrouter.ai/inworld/inworld-tts-2) | `inworld/inworld-tts-2` | `Aanya` |
| [Inworld TTS-2 Flash](https://openrouter.ai/inworld/inworld-tts-2-flash) | `inworld/inworld-tts-2-flash` | `Aanya` |
| [Chatterbox Turbo](https://openrouter.ai/resembleai/chatterbox-turbo) (English only) | `resembleai/chatterbox-turbo` | `default` |
| [Chatterbox Multilingual](https://openrouter.ai/resembleai/chatterbox-multilingual) | `resembleai/chatterbox-multilingual` | `default` |

The selected model and a voice remain mandatory, even for the single published
voice of each Chatterbox model. OpenRouter credentials are sufficient; the native
Inworld engine remains separate. The integration does not expose speed,
instructions, emotion controls, reference audio, cloning, or realtime
playback. Choose text appropriate to the selected voice.
OpenRouter [lists 23 languages](https://openrouter.ai/api/v1/audio/speech/models/resembleai/chatterbox-multilingual)
including Japanese for Chatterbox Multilingual. The integration does not send
a language override; actual language detection and Japanese speech quality
have not been verified by live synthesis.

[AssemblyAI TTS 1.1](https://openrouter.ai/assemblyai/assemblyai-tts-1-1/)
(`assemblyai/assemblyai-tts-1-1`) is an explicit one-shot MP3 option. Use an
`aai-...` voice slug from the model’s OpenRouter catalog, such as
`aai-antonioluis`. The model supports 25 languages with cross-lingual
synthesis, so any catalog voice can speak any supported language. The
integration does not expose language overrides or word timestamps and does not
require a separate AssemblyAI key.

Preview models are explicit compatibility options. This dedicated
engine supports `microsoft/mai-voice-2.1` and
`microsoft/mai-voice-2.1-flash` through OpenRouter's
[`POST /api/v1/audio/speech`](https://openrouter.ai/docs/api/api-reference/tts/create-speech).
The [OpenRouter TTS guide](https://openrouter.ai/docs/guides/overview/multimodal/tts)
documents both exact model IDs, full model-specific voice IDs, and 24 kHz mono PCM output.
Microsoft classifies both as [public preview, without an SLA and not recommended
for production](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/mai-voices).
The model catalogs checked on October 1, 2026 contained 97 voices across 28 locales
for each model, with no Japanese voices. Voice availability may change; fetch the
selected model's catalog instead of assuming a fixed list.

```typescript
import {
  VoiceEngineAdapter,
  getVoiceEngineVoiceList,
  type OpenRouterTtsModel,
} from '@aituber-onair/voice';

// Deliberate preview opt-in; no model is chosen when this option is omitted.
const model: OpenRouterTtsModel = 'microsoft/mai-voice-2.1';
const voices = await getVoiceEngineVoiceList('openRouter', {
  openRouterModel: model,
  // Optional for the public models catalog; synthesis requires your key.
  apiKey: 'your-openrouter-api-key',
});
const speaker = voices.find((voice) =>
  voice.id === 'en-US-Harper:MAI-Voice-2.1',
)?.id;
if (!speaker) throw new Error('Select an available voice for this model');

const voiceService = new VoiceEngineAdapter({
  engineType: 'openRouter',
  openRouterModel: model,
  speaker,
  apiKey: 'your-openrouter-api-key',
  // Optional full speech endpoint (not a base URL):
  // openRouterApiUrl: 'https://openrouter.ai/api/v1/audio/speech',
});
await voiceService.speakText('Hello! Welcome to the show.');
```

For MAI models, the engine sends Bearer authentication and JSON
`{ model, input, voice, response_format: 'pcm' }`. The speech API defines
`audio/pcm` as 16-bit little-endian; the MAI route specifies 24 kHz mono. The
engine wraps these bytes in a WAV header using the existing PCM helper, so the
browser/Node audio player and `onPlay` callback receive a complete WAV buffer,
not compressed MP3 or headerless PCM. Node playback still needs an optional
playback dependency as described below. Non-PCM, empty, or incomplete 16-bit
sample responses are rejected before playback. This is
one-shot synthesis, not realtime audio streaming. Emotion tags do not add voice
style, speed, or cloning parameters; these controls are intentionally omitted.
The voice locale determines the synthesis language.

`getVoiceEngineVoiceList('openRouter', { openRouterModel })` reads
`GET https://openrouter.ai/api/v1/models?output_modalities=speech` and returns
only that exact model's `supported_voices`. Use `openRouterModelsApiUrl` (or
`voiceListApiUrl`) on the lookup options for a separate models endpoint; a custom
`openRouterApiUrl` does not redirect catalog requests. Relative endpoint URLs work
in browsers; Node requires absolute HTTP(S) URLs. Configure only trusted endpoints
because requests with an API key send it to the configured destination.

When changing models at runtime, choose a voice from the new model's list and
update `openRouterModel` and `speaker` together. Updating only the model clears
the prior speaker. MAI full IDs end with `:MAI-Voice-2.1` or
`:MAI-Voice-2.1-Flash`; a stale suffix is rejected, never rewritten automatically.
ElevenLabs and Qwen3 TTS use catalog voice slugs without a MAI suffix.
The React example starts with no model or voice selected and provides
model-scoped voice selection, API key and separate endpoint controls.

The example uses the direct OpenRouter route. Browser-side keys are visible to
the page, so deploy shared apps with your own credential-protecting backend
rather than embedding a shared secret in client code. Direct access depends on
the provider's CORS policy and your deployment; custom endpoints must permit
your application's origin or run as same-origin backend routes.

### xAI TTS
xAI's cloud TTS API with selectable voice IDs, language control, and output
format tuning.

```typescript
const voiceService = new VoiceService({
  engineType: 'xai',
  speaker: 'eve',
  apiKey: 'your-xai-api-key',
  xaiLanguage: 'ja',
  xaiCodec: 'mp3',
  xaiSampleRate: 24000,
  xaiBitRate: 128000,
});
```

### Unreal Speech
Unreal Speech v8 cloud TTS via the `/stream` endpoint. It returns audio bytes
directly, so it works with `VoiceEngineAdapter` playback without an extra
download step.

```typescript
const voiceService = new VoiceService({
  engineType: 'unrealSpeech',
  speaker: 'af_bella',
  apiKey: 'your-unreal-speech-api-key',
  unrealSpeechBitrate: '192k',
  unrealSpeechSpeed: 0,
  unrealSpeechPitch: 1,
  unrealSpeechCodec: 'libmp3lame',
  unrealSpeechTemperature: 0.25,
});
```

Use `unrealSpeechApiUrl` to override the default
`https://api.v8.unrealspeech.com/stream` endpoint.

### ElevenLabs
ElevenLabs Text to Speech API support using direct `fetch` calls. No SDK is
required.

```typescript
const voiceService = new VoiceService({
  engineType: 'elevenLabs',
  speaker: '6WwXjDDEMyNmFG95zycZ',
  apiKey: 'your-elevenlabs-api-key',
  elevenLabsModel: 'eleven_flash_v2_5',
  elevenLabsOutputFormat: 'mp3_44100_128',
  elevenLabsStability: 0.5,
  elevenLabsSimilarityBoost: 0.75,
  elevenLabsUseSpeakerBoost: true,
});
```

All ElevenLabs Default voices expire on December 31, 2026. This example uses Eldrin - Crisp British Baritone, the suggested replacement for George. Its tone and style may differ. [ElevenLabs voice migration table](https://elevenlabs.io/docs/help-center/product/voices/my-voices/what-are-default-voices).

Use `elevenLabsApiUrl` to override the default
`https://api.elevenlabs.io/v1/text-to-speech` endpoint. The `speaker` value is
sent as the ElevenLabs `voice_id`.

The curated model choices include `eleven_v4` for highest-quality speech,
`eleven_v3` for previous-generation expressiveness,
`eleven_multilingual_v2` for high-quality multilingual output, and
`eleven_flash_v2_5` (the default) for low latency. The deprecated
`eleven_turbo_v2_5` remains accepted as a custom string for backward
compatibility, but is no longer presented as a recommended model.

Model-specific settings are filtered when building requests. For `eleven_v4`,
only Stability and Similarity are sent; configured Style, Speed, and Speaker
Boost values are retained for other models but omitted for v4. SSML is not
supported by v4; use plain text or its documented audio tags. This engine uses
one-shot [Create speech](https://elevenlabs.io/docs/api-reference/text-to-speech/convert)
and waits for the complete audio response. The [official TTS guide](https://elevenlabs.io/docs/eleven-creative/playground/text-to-speech)
confirms v4 support for that endpoint. Models outside the verified integration
scope are not offered as supported choices: `eleven_v4_turbo` is documented
for the [Text to Dialogue WebSocket](https://elevenlabs.io/docs/eleven-api/guides/how-to/websockets/realtime-tdd),
which this package does not implement. Turbo has not been verified through
this package's HTTP speech path; this is not a claim that the provider cannot
support it over HTTP.

### Fish Audio

Fish Audio one-shot TTS uses `POST /v1/tts` and returns audio bytes directly.

```typescript
const voiceService = new VoiceService({
  engineType: 'fishAudio',
  speaker: 'your-reference-id',
  apiKey: 'your-fish-audio-api-key',
  fishAudioModel: 's2-pro',
  fishAudioFormat: 'mp3',
  fishAudioLatency: 'normal',
});
```

`speaker` is sent as `reference_id`. Use `getVoiceEngineVoiceList('fishAudio',
{ apiKey })` to list usable models/voices. `s2-pro` is the stable default for
this integration; `s2.1-pro-free` must be selected explicitly and should not be
treated as an SLA-backed production tier. Its free promotion ends on
**2026-11-30**. Deprecated `s1` retires on **2026-12-31**; subsequent requests
that specify `s1` are served by Fish Audio as `s3-pro`. When migrating, change
`(parenthesis)` emotion tags to `[bracket]` tags yourself; this engine does not
convert them. Output loudness may change. See the
[Fish Audio migration guide](https://docs.fish.audio/developer-guide/models-pricing/migrate-from-s1).

Select `fishAudioModel: 's3-pro'` for [Fish Audio S3 Pro](https://fish.audio/blog/fish-audio-s3-pro/),
which supports Japanese through the existing single-speaker HTTP route. Use a
Fish Audio reference ID and API key. `s3-pro` is the paid tier; Fish Audio's
separate free `s3-pro-free` model (available through 2026-12-31) is not offered
by this integration. The default remains `s2-pro`.

Released models for directed performances are explicit choices. Select
`fishAudioModel: 'drama-3'` for Drama 3, [released October 13, 2026](https://fish.audio/blog/fish-audio-drama-3/).
The native [TTS endpoint](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech)
accepts `model: drama-3` with the existing request fields and binary audio
response. Existing format, speed, and latency options remain available.

Preview models are opt-in because behavior and availability may change. Select
`fishAudioModel: 'drama-3-preview'` to use Drama 3 Preview, announced in the
[September 23, 2026 changelog](https://docs.fish.audio/developer-guide/getting-started/changelog)
and still listed separately in the [Drama 3 guide](https://docs.fish.audio/features/text-to-speech/drama-3).
This integration sends one `reference_id` and returns one-shot audio. It does
not expose multi-speaker dialogue or translate `Talk.style` into model-specific
direction. The existing `s2-pro` default is unchanged.

To preserve provider directions and paired tags such as `[laugh]` or
`<whisper>quiet words</whisper>`, pass the script directly to
`voiceService.speak({ text: script })`. The `speakText()` convenience method
parses and removes simple bracketed emotion tags before synthesis. Interactive
editing and audio inpainting are not exposed by this integration.

Voice-list lookups return at most 100 entries by default so they do not traverse
the full public model catalog. Pass `limit` and optionally `pageSize` to request
a larger bounded result set.

The official `POST /v1/tts` endpoint does not currently complete browser CORS
preflight requests. Call it directly from Node.js or a server, or set
`fishAudioApiUrl` to a same-origin backend route in browser applications. Keep
the Fish Audio API key on the server in production. The React example includes
a Vite-only development/preview proxy for this purpose.

### Cartesia

Cartesia synchronous TTS uses `POST /tts/bytes` and returns audio bytes
directly.

```typescript
const voiceService = new VoiceService({
  engineType: 'cartesia',
  speaker: 'your-cartesia-voice-id',
  apiKey: 'your-cartesia-api-key',
  cartesiaModel: 'sonic-3.6',
  cartesiaLanguage: 'ja',
  cartesiaOutputContainer: 'wav',
  cartesiaSampleRate: 44100,
});
```

Use `getVoiceEngineVoiceList('cartesia', { apiKey, language: 'ja' })` to list
voices. The engine retains the `Cartesia-Version: 2026-03-01` header and
`voice: { id }` request shape. Stable `sonic-3.6` is the default. Select
`'sonic-3.6-2026-08-27'` to pin its stable snapshot, or `'sonic-3.5'` to use
the previous model. Cartesia documents Sonic 3.6 on
[`POST /tts/bytes`](https://docs.cartesia.ai/api-reference/tts/bytes) and
[backward compatibility for pinned integrations](https://docs.cartesia.ai/changelog/2026).
WAV/MP3 output and existing voice IDs continue through the same path.

### Deepgram Flux

Deepgram Flux uses the [one-shot `POST /v2/speak` endpoint](https://developers.deepgram.com/docs/flux-tts/batch)
with `Authorization: Token ...` and returns MP3 audio bytes. This integration
supports English (`flux-{voice}-en`) and Japanese (`flux-{voice}-ja`) Flux
voices; other Flux languages are rejected. It does not implement Aura (`/v1/speak`),
WebSocket streaming, interruption handling, callbacks, or beta expressivity.

```typescript
const voiceService = new VoiceService({
  engineType: 'deepgram',
  speaker: 'flux-haley-en',
  apiKey: process.env.DEEPGRAM_API_KEY,
  deepgramSpeed: 1.0,
});
```

The required full voice ID in `speaker` is sent as the `model` query parameter.
The example defaults to `flux-haley-en`. The documented Japanese voices are
`flux-ayumi-ja`, `flux-hayato-ja`, `flux-nozomi-ja`, and `flux-sayaka-ja`;
pair them with Japanese text. `deepgramSpeed` is optional (0.5–1.5,
in 0.05 steps). Deepgram documents that speed is not supported by every model
or language and returns `SPEED_NOT_SUPPORTED` for unsupported combinations.
Japanese voices are docs-verified against the official
[voice catalog](https://developers.deepgram.com/docs/flux-tts/voices) and the
public model catalog only; MP3 output and speed with Japanese voices have not
been live-verified through this package.
Use `getVoiceEngineVoiceList('deepgram')` to fetch the public v2 model catalog
(`GET /v2/models`, no API key) and keep its English and Japanese Flux entries.
Pass `language: 'en'` or `language: 'ja'` to narrow the list. The v1
catalog (`/v1/models`) lists Aura voices only. The React example always offers the documented Haley preset independently of
the catalog. Its optional catalog refresh preserves the selected voice, and
empty results or errors also preserve the existing list. See the
[voice catalog](https://developers.deepgram.com/docs/flux-tts/voices).

Call from Node.js/backend, or use `deepgramApiUrl` for a same-origin speech
proxy and `voiceListApiUrl` for the catalog proxy. Keep the API key on the server
in production. Direct browser CORS behavior has not been live-verified; the
React example supplies Vite development/preview proxies under `/api/deepgram`.
Production deployments must provide equivalent backend routes.

### Inworld
Inworld TTS non-streaming speech synthesis using direct `fetch` calls. This
engine uses the REST endpoint only; WebSocket and HTTP streaming are not
implemented.

```typescript
const voiceService = new VoiceService({
  engineType: 'inworld',
  speaker: 'Ashley',
  apiKey: process.env.INWORLD_API_KEY,
  inworldModel: 'inworld-tts-2',
  inworldAudioEncoding: 'MP3',
  inworldSampleRateHertz: 48000,
});
```

Use `inworldApiUrl` to override the default
`https://api.inworld.ai/tts/v1/voice` endpoint. The `apiKey` value should be
the Inworld Basic Base64 authorization value. Do not expose Basic credentials
in browser-side code; use a backend proxy or Inworld JWT authentication for
browser apps.

The current TTS-2 models are `inworld-tts-2` (the default, for quality)
and `inworld-tts-2-flash` (an explicit option for lower latency and cost).
Set `inworldModel: 'inworld-tts-2-flash'` to use Flash, or switch at runtime
with `voiceService.updateOptions({ inworldModel: 'inworld-tts-2-flash' })`.
Both use the same REST endpoint and voice-list configuration. This engine
waits for the complete audio response, so provider streaming latency figures
do not describe its playback latency.

`inworldDeliveryMode` is supported only by TTS-2 and is omitted for Flash.
Earlier model IDs remain accepted as strings for compatibility, but deprecated
TTS 1.5 models are no longer offered in the React model selector.
See the [model catalog](https://docs.inworld.ai/tts/tts-models) and
[speech API reference](https://docs.inworld.ai/api-reference/ttsAPI/texttospeech/synthesize-speech).

### Gradium
Gradium one-shot REST TTS support using direct `fetch` calls. This engine uses
the raw-audio response mode (`only_audio: true`) and does not add the Gradium
SDK.

Production remains the default: use `gradiumModel: 'default'` or omit it.
According to the [September 30, 2026 release notes](https://docs.gradium.ai/guides/release-notes),
`gradium-tts-beta` currently aliases that same production model and will track
future betas. Keep it as an explicit opt-in only when you want future beta
updates. The React example exposes both choices. Use
`updateOptions({ gradiumModel: 'default' })` to return to stable releases;
`undefined` clears the selection. `cfg_coef` is deprecated and ignored by the
current model; omit `gradiumVoiceSimilarity` for new integrations.

`gradiumModel` is sent as top-level `model_name` in the REST JSON body,
separately from `json_config`. This follows the official
[REST guide](https://docs.gradium.ai/guides/text-to-speech-rest) and
[model selection guide](https://docs.gradium.ai/guides/text-to-speech#model-selection).
The existing one-shot raw-audio response and output format handling are unchanged;
this does not add streaming synthesis or new emotion controls.

```typescript
const voiceService = new VoiceService({
  engineType: 'gradium',
  speaker: 'YTpq7expH9539ERJ',
  apiKey: process.env.GRADIUM_API_KEY,
  gradiumOutputFormat: 'wav',
  gradiumTemperature: 0.7,
  gradiumPaddingBonus: 0,
  gradiumRewriteRules: 'en',
});
```

Use `gradiumApiUrl` to override the default
`https://api.gradium.ai/api/post/speech/tts` endpoint. The `speaker` value is
sent as Gradium `voice_id`. The React example uses Gradium flagship voice
presets as a fallback and can fetch the Gradium voice list through
`getVoiceEngineVoiceList()` when an API key is provided. Browser-side voice
list requests may fail if the Gradium API does not allow direct CORS access;
use a backend proxy for production browser UIs that need dynamic Gradium voice
selection.

### Aniwaffle
[Aniwaffle](https://aniwaffle.com) TTS (Waffle models) through the one-shot
REST endpoint `POST https://aniwaffle.com/v1/tts`, using direct `fetch` calls.
The engine requests 48 kHz 16-bit PCM and wraps it in a WAV, so browsers and
Node.js play it without an extra decoder.

```typescript
const voiceService = new VoiceService({
  engineType: 'aniwaffle',
  speaker: 'builtin_voice_051',
  apiKey: process.env.ANIWAFFLE_API_KEY,
  // Optional: Waffle Stereo instead of the default Waffle Mono
  aniwaffleModel: 'waffle:0.1-stereo-preview',
});
```

- `speaker` is sent as `voice_id`. Built-in voices such as
  `builtin_voice_051` work in every workspace.
  `getVoiceEngineVoiceList('aniwaffle', { apiKey })` returns the built-in
  voices and the workspace's own cloned voices.
- Omit `aniwaffleModel` for Waffle Mono (`waffle:0.1-preview`).
  `waffle:0.1-flash-preview` starts speaking sooner.
  `waffle:0.1-stereo-preview` returns
  two-channel audio and supports position tags such as `<left:near>`. See
  [models](https://aniwaffle.com/docs/models) and
  [stereo](https://aniwaffle.com/docs/stereo).
- Emotion: `happy`, `sad`, `angry` and `surprised` wrap the line in the
  matching Waffle tag, so `[happy] Hello!` is sent as `<happy>Hello!</happy>`.
  `talk` and `neutral` send the text as is. A line that already contains
  Waffle span tags, such as `<whispering>` or `<left:near>`, is sent
  unchanged. See [emotion and sound tags](https://aniwaffle.com/docs/emotion-tags).
- Square-bracket sound tags such as `[laughing]` are removed by the package's
  emotion parser before they reach the engine, so they are not spoken.
- The API accepts cross-origin requests, so the engine and voice list work
  directly from the browser with the user's own API key.
- Use `aniwaffleApiUrl` to override the default endpoint.

### OpenAI-Compatible TTS
OpenAI-compatible speech endpoints for self-hosted servers such as Kokoro FastAPI.

```typescript
const voiceService = new VoiceService({
  engineType: 'openaiCompatible',
  openAiCompatibleApiUrl: 'http://localhost:8880/v1/audio/speech',
  openAiCompatibleModel: 'your-model-id'
});
```

`speaker` is optional for compatible endpoints. When omitted, the request body
does not include a `voice` field.
`openAiCompatibleModel` should be set explicitly to a model name accepted by
your endpoint.
`openAiCompatibleApiUrl` is used as-is, so pass the full `/audio/speech` URL.
`openAiCompatibleInstructions` and `openAiCompatibleResponseFormat` are
optional and sent as `instructions` / `response_format` only when non-empty.
Servers that support `instructions` typically use it as a voice style prompt.
Failed requests throw a `VoiceEngineError` with `kind: 'api'`, the HTTP
status in `statusCode`, and the response body in the message.

#### Endpoint setup helpers

These helpers make settings UIs easier to build. They accept an origin, an API
base URL, or a full `/audio/speech` URL.

```typescript
import {
  resolveOpenAICompatibleSpeechEndpoint,
  listOpenAICompatibleSpeechModels,
  listOpenAICompatibleSpeechVoices,
  getOpenAICompatibleSpeechServerInfo,
  testOpenAICompatibleSpeech,
} from '@aituber-onair/voice';

const endpoint = 'http://localhost:8880/v1';
const { speechUrl } = resolveOpenAICompatibleSpeechEndpoint(endpoint);
// -> http://localhost:8880/v1/audio/speech

const models = await listOpenAICompatibleSpeechModels({ endpoint });
const voices = await listOpenAICompatibleSpeechVoices({ endpoint }); // or null
const info = await getOpenAICompatibleSpeechServerInfo({ endpoint }); // or null

const result = await testOpenAICompatibleSpeech({
  endpoint,
  model: models[0],
  voice: voices?.defaultVoice,
});
if (result.ok) {
  // result.audio is an ArrayBuffer you can play back
} else {
  console.error(result.error.code, result.error.status, result.error.detail);
}
```

- `listOpenAICompatibleSpeechModels` uses the standard `GET /models`.
- OpenAI's API has no voice listing endpoint, so
  `listOpenAICompatibleSpeechVoices` is best-effort. It tries
  `GET /audio/voices` (for example Kokoro-FastAPI) and then `GET /voices`,
  and returns `null` when neither answers with a recognizable list.
- `getOpenAICompatibleSpeechServerInfo` is also best-effort. It reads the
  server root and returns `{ engine, model?, defaultVoice? }` only when the
  root answers with JSON that has an `engine` field. Otherwise it returns
  `null`.
- `testOpenAICompatibleSpeech` synthesizes one short sentence and returns a
  result object instead of throwing. Errors carry a `code`
  (`invalid-url`, `network`, `aborted`, `timeout`, `http`,
  `invalid-response`), plus `status` and `detail` for HTTP errors.
- Browser requests also need CORS permission from the server. A `network`
  error in the browser usually means CORS blocked the request or the server
  is not running.

### MiniMax
Multi-language TTS supporting 24 languages with HD quality.

```typescript
const voiceService = new VoiceService({
  engineType: 'minimax',
  speaker: 'Japanese_IntellectualSenior',
  apiKey: 'your-minimax-api-key',
  minimaxModel: 'speech-2.8-turbo',
  groupId: 'legacy-group-id', // Optional for older accounts
  endpoint: 'global' // or 'china'
});
```

**Note**: Current MiniMax T2A v2 endpoints require Bearer authentication but
do not require `GroupId`. The optional `groupId` field is kept for older
accounts or endpoints that still expect the query parameter. Speech 2.8 Turbo
is the default; Speech 2.8 HD is available when output quality is preferred.

Use MiniMax system voice IDs for `speaker`, such as
`Japanese_IntellectualSenior`. MiniMax documents these IDs in its
[System Voice ID List](https://platform.minimax.io/docs/faq/system-voice-id).
The linked dynamic Get Voice API is not currently available, so
`getVoiceEngineVoiceList()` does not expose MiniMax voice-list fetching.

### AivisSpeech
AI-powered speech synthesis with natural voice quality.

```typescript
const voiceService = new VoiceService({
  engineType: 'aivisSpeech',
  speaker: '888753760',
  aivisSpeechApiUrl: 'http://localhost:10101'
});
```

### Aivis Cloud

High-quality cloud-based TTS service with advanced SSML support and streaming capabilities.

```typescript
const voiceService = new VoiceService({
  engineType: 'aivisCloud',
  speaker: 'unused', // Not used when model UUID is specified
  apiKey: 'your-aivis-cloud-api-key',
  aivisCloudModelUuid: 'a59cb814-0083-4369-8542-f51a29e72af7', // Required
  
  // Optional advanced settings
  aivisCloudSpeakerUuid: 'speaker-uuid', // For multi-speaker models
  aivisCloudStyleId: 0, // Or use aivisCloudStyleName: 'ノーマル'
  aivisCloudUseSSML: true, // Enable SSML tags
  aivisCloudSpeakingRate: 1.0, // 0.5-2.0
  aivisCloudEmotionalIntensity: 1.0, // 0.0-2.0
  aivisCloudOutputFormat: 'mp3', // wav, flac, mp3, aac, opus
  aivisCloudOutputSamplingRate: 44100, // Hz
});
```

**Key Features**:
- **SSML Support**: Rich markup for prosody, breaks, aliases, and emotions
- **Streaming Audio**: Real-time audio generation and delivery  
- **Multiple Formats**: WAV, FLAC, MP3, AAC, Opus output
- **Emotion Control**: Fine-grained emotional intensity settings
- **High Quality**: Professional-grade voice synthesis

`getVoiceEngineVoiceList('aivisCloud')` uses the Aivis Cloud model search API
(`GET https://api.aivis-project.com/v1/aivm-models/search`) and returns model
UUID choices that can be passed as `speaker` or `aivisCloudModelUuid`. Direct
browser requests to model/list endpoints can fail CORS checks, so browser apps
should call this helper from a Node.js backend or relay/proxy when they need
dynamic model, speaker, or style selection. The React example intentionally
keeps manual model UUID input instead of calling the model search endpoint from
the browser.

### Gemini TTS
Gemini API text-to-speech supports `gemini-3.8-flash-lite-tts` for fast,
cost-efficient speech and `gemini-3.8-flash-tts` for more expressive speech.
`gemini-3.8-flash-tts` is the default. Deprecated legacy models
`gemini-3.1-flash-tts-preview`, `gemini-2.5-flash-preview-tts`, and
`gemini-2.5-pro-preview-tts` remain selectable for compatibility. Their earliest
possible shutdown date is **2026-12-18**. Google recommends either 3.8 model
as a replacement. [Gemini deprecations](https://aistudio.google.com/docs/deprecations).
Both 3.8 models use the Interactions API and return WAV audio; preview models
continue to use `generateContent`.

```typescript
const voiceService = new VoiceService({
  engineType: 'geminiTts',
  speaker: 'Zephyr',
  apiKey: 'your-google-api-key',
  geminiTtsModel: 'gemini-3.8-flash-tts',
  geminiTtsPrompt: 'cheerful and friendly', // Optional speech_metadata.style for 3.8
  geminiTtsApiUrl:
    'https://generativelanguage.googleapis.com/v1beta', // Optional Gemini API base URL
});
```

**Note**: Use a standard Google API key. `apiKey` is sent as
`x-goog-api-key` to the Gemini API. `speaker` accepts a prebuilt voice name
such as Zephyr or Kore; for 3.8 it also accepts a `voice_...` ID created in
Google AI Studio. Gemini 3.8 detects the input language automatically, so
`geminiTtsLanguageCode` applies only to the preview models. For 3.8,
`geminiTtsPrompt` is sent as a style annotation instead of being spoken as
part of the transcript. This engine returns complete audio rather than
streaming chunks. Voice creation and replication are handled in Google AI
Studio or the Gemini Voices API.

### Choosing an in-browser speech engine

mame-tts, kome-tts, awa-tts and tsubu-tts synthesize speech on the calling thread. Long passages can temporarily freeze the page if synthesis runs on the main thread. Send one sentence at a time to keep the page responsive.

These engines synthesize in the browser or Node.js without an API key. Each request returns one 24 kHz mono WAV. Emoji-only input completes silently. None offers emotion control, streaming output or a voice-list API. Download sizes are approximate, before compression, for the default models (including the runtime for mame, kome and awa).

| Engine | Initial download | Voices | Languages | Controls | Suggested use |
| --- | --- | --- | --- | --- | --- |
| chibi-tts | ~10 MB | yamato, mio | Japanese | Speed, model, model location | Japanese dialogue with a choice of models |
| [mame-tts](https://github.com/shunmoridev/mame-tts/tree/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8) | ~634 KB | yamato, mio, heart, michael | Japanese, English | Speed, pitch, intonation | Bilingual speech or pitch control |
| [kome-tts](https://github.com/satoru-net/kome-tts/tree/6025327e574325dda3394d908d334de88925778c/standalone) | ~775 KB | voice-16kb | Japanese | Speed | Japanese dialogue in the kome voice |
| [awa-tts](https://github.com/sizumita/awa-tts/tree/cb7086c5cc52079a0382aaed4d91ced353202828/web) | ~72 KB | 2kb, 754b, 500b | Japanese | Voice model, asset location | Small downloads for short kana phrases |
| [tsubu-tts](https://github.com/852wa/tsubu-tts/tree/aff8c6dca8f4094919c431901ad62fe468e97e73) | ~23 KB for the reader | sasayaki | Japanese | Speed, pitch, reader location | Short whispered effects |

### mame-tts

[shunmoridev/mame-tts](https://github.com/shunmoridev/mame-tts/tree/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8) is a separate project from Kizuna Intelligence's MameTTS. Install the pinned tarball in your application and pass the loader. The runtime loads its own model files. For Node.js, use 20.12 or later.

```bash
npm install @aituber-onair/voice https://codeload.github.com/shunmoridev/mame-tts/tar.gz/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8
```

npm 12 refuses tarball URLs by default. If you use it, add `allow-remote=root` to your project's `.npmrc` before you run the command. It allows only the URLs listed in your own `package.json`.

```ts
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const voice = new VoiceEngineAdapter({
  engineType: 'mameTts',
  speaker: 'yamato',
  mameTtsLoader: () => import('mame-tts'),
  mameTtsSpeed: 1.1,
  mameTtsPitch: -2,
  mameTtsIntonation: 1,
});

await voice.speak({ text: 'こんにちは、今日はいい天気ですね。' });
```

**To self-host the runtime instead of installing it**, review the following eight files (633,509 bytes total) from the [pinned commit](https://github.com/shunmoridev/mame-tts/tree/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8) and keep the `src` and `models` folders side by side, because the module finds its models by relative path. Include `NOTICE`, `LICENSES` and `LICENSE`.

`src/index.js`, `src/mame-yomi.js`, `src/chibi-tts-looped-cnn.js`, `src/english.js`, `src/matmul.js`, `models/mame-yomi.bin`, `models/chibi-tts-looped-cnn.bin`, `models/english.bin`

This example serves the folders under `/mame-tts/`. If your app is served under a sub-path, include it in the URL. This option needs neither the npm setting nor the Vite setting described in this section.

```ts
const moduleUrl = new URL('/mame-tts/src/index.js', location.href).href;
const mameTtsLoader = () =>
  import(/* @vite-ignore */ /* webpackIgnore: true */ moduleUrl);
```

- `MAME_TTS_VOICES` lists `yamato` and `mio` for Japanese and `heart` and `michael` for English. An unknown name selects `yamato`.
- Speed defaults to 1 and is limited to 0.25–4. Pitch defaults to 0 semitones. This adapter limits the shift to ±12 semitones (one octave). Intonation defaults to 1 and accepts non-negative multipliers, with 0 for a flat delivery.
- With Vite, add `optimizeDeps: { exclude: ['mame-tts'] }` so that the dev server can find the model files.
- When redistributing the runtime or its assets, keep its [NOTICE](https://github.com/shunmoridev/mame-tts/blob/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8/NOTICE), [LICENSES](https://github.com/shunmoridev/mame-tts/tree/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8/LICENSES) and [LICENSE](https://github.com/shunmoridev/mame-tts/blob/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8/LICENSE).

### kome-tts

Choose [kome-tts](https://github.com/satoru-net/kome-tts/tree/6025327e574325dda3394d908d334de88925778c/standalone) for its distinct Japanese voice. According to the upstream [NOTICE](https://github.com/satoru-net/kome-tts/blob/6025327e574325dda3394d908d334de88925778c/NOTICE), the `voice-16kb` model was trained to imitate chibi-tts's mio. Despite the small voice file, the in-browser edition downloads more than mame-tts because it includes the same reading model along with a WebAssembly engine.

WebAssembly SIMD is required. All speaker names select the same voice. Speed ranges from 0.25 to 4 (default 1). The standalone module has no pitch control. Synthesis blocks the calling thread, so send short sentences.

**Self-hosting is recommended for production.** Review the following seven files (774,945 bytes total) from [standalone](https://github.com/satoru-net/kome-tts/tree/6025327e574325dda3394d908d334de88925778c/standalone) and serve them together. Include `LICENSE` and `NOTICE` from the repository root and `LICENSE-ipadic.txt` from standalone.

`index.js`, `mame-yomi.js`, `matmul.js`, `kome.wasm`, `mame-yomi.lzma`, `voice-16kb.lzma`, `words.lzma`

This example serves the files under `/kome-tts/`. Use an absolute URL, because the Vite dev server rejects imports of `/` paths in the `public` folder. Keep the import comments so Vite and webpack leave the URL intact. If your app is served under a sub-path, include it in the URL.

```ts
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const moduleUrl = new URL('/kome-tts/index.js', location.href).href;
const komeTtsLoader = () =>
  import(/* @vite-ignore */ /* webpackIgnore: true */ moduleUrl);

const voice = new VoiceEngineAdapter({
  engineType: 'komeTts',
  speaker: 'voice-16kb',
  komeTtsLoader,
  komeTtsSpeed: 1,
});

await voice.speak({ text: 'こんにちは。今日はいい天気ですね。' });
```

**For a trial**, replace the two loader declarations above with the following. This runs third-party JavaScript from jsDelivr in your page, even though the URL pins a specific commit.

```ts
const moduleUrl =
  'https://cdn.jsdelivr.net/gh/satoru-net/kome-tts@6025327e574325dda3394d908d334de88925778c/standalone/index.js';
const komeTtsLoader = () =>
  import(/* @vite-ignore */ /* webpackIgnore: true */ moduleUrl);
```

Node.js does not import HTTPS URLs by default. Put the `standalone` folder, including its `package.json`, beside your script and import the file directly.

```js
const komeTtsLoader = () => import('./standalone/index.js');
```

### awa-tts

[awa-tts](https://github.com/sizumita/awa-tts/tree/cb7086c5cc52079a0382aaed4d91ced353202828/web) trades reading accuracy for a tiny download. **It misreads many kanji.** Hiragana helps, but pronunciation can still be unclear. Listen to the result before broadcasting. There is no speed control. `AWA_TTS_VOICES` lists the three voice models. Empty or unknown names select `2kb`.

```ts
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const voice = new VoiceEngineAdapter({
  engineType: 'awaTts',
  speaker: '2kb',
});

await voice.speak({ text: 'こんにちは、きょうはいいてんきですね。' });
```

The first call fetches two WASM modules, the 6 KB reading model and the selected voice model from the pinned jsDelivr URL (`AWA_TTS_BASE_URL`). Only files are downloaded. The engine never sends your text to the file host. To self-host, set `awaTtsBaseUrl` to a trusted URL with the same [web directory layout](https://github.com/sizumita/awa-tts/tree/cb7086c5cc52079a0382aaed4d91ced353202828/web), including `awa_g2p.wasm`, `awa_tts.wasm`, `models/awa-g2p.ag2u` and the selected `models/awa-voice-*` files. Use a plain folder URL without a query string, and an absolute URL in Node.js. awa-tts is licensed under Apache-2.0, so include its [LICENSE](https://github.com/sizumita/awa-tts/blob/cb7086c5cc52079a0382aaed4d91ced353202828/LICENSE) when you redistribute the files.

### tsubu-tts

[tsubu-tts](https://github.com/852wa/tsubu-tts/tree/aff8c6dca8f4094919c431901ad62fe468e97e73) produces a Japanese whisper for short effects such as a secret aside. Choose a regular speaking voice for everyday dialogue. It often misreads kanji. Try hiragana and listen before broadcasting.

```ts
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const voice = new VoiceEngineAdapter({
  engineType: 'tsubuTts',
  speaker: 'sasayaki',
  tsubuTtsSpeed: 1,
  tsubuTtsPitch: 0,
});

await voice.speak({ text: 'ここだけの、ひみつだよ。' });
```

The only voice is `sasayaki`. Other names select the same voice. Speed ranges from 0.6 to 1.6 (default 1), and pitch from −6 to +6 semitones (default 0). Synthesis blocks the calling thread. The engine splits long passages, normalizes each part separately and returns one WAV.

The package includes the 505-byte voice. The kanji reader is shared with awa-tts and downloads from jsDelivr on first use. It uses the 6 KB reading model instead of the smaller one on the tsubu-tts page, so some kanji readings differ from that page. To self-host it, set `tsubuTtsReaderBaseUrl` to the folder containing `awa_g2p.wasm` and `models/awa-g2p.ag2u`. Use an absolute URL in Node.js.

See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for the license covering the ported synthesis code and voice data.

### chibi-tts
[chibi-tts](https://github.com/simulacra-inc/chibi-tts) is a small Japanese
speech model that runs inside the browser through WebAssembly. It needs no
server or API key, and the text is not sent anywhere.

Install the optional `chibi-runtime` package and pass a function that imports
it. `@aituber-onair/voice` does not depend on `chibi-runtime`, so other engines
are unaffected.

```bash
npm install @aituber-onair/voice chibi-runtime
```

```typescript
const voiceService = new VoiceEngineAdapter({
  engineType: 'chibiTts',
  speaker: 'mio', // or 'yamato'
  chibiTtsLoader: () => import('chibi-runtime/tts'),
  chibiTtsSpeed: 1.1, // Optional: 0.5-2.0
});

await voiceService.speak({ text: 'こんにちは' });
```

- The first request downloads about 10 MB of model files from Hugging Face.
  Browsers keep them in Cache Storage, so later visits do not download them
  again. Node.js (22 or later) has no such cache and downloads them in each
  process.
- Pages must be served over https or from localhost, because `chibi-runtime`
  verifies each file with `crypto.subtle`.
- With Vite, add `optimizeDeps: { exclude: ['chibi-runtime'] }` so that the dev
  server can find the `.wasm` files.
- To host the model files yourself, set `chibiTtsBaseUrl` to a folder laid out
  as described in the
  [chibi-runtime README](https://github.com/simulacra-inc/chibi-runtime#quick-start).
- `chibiTtsModel` accepts `chibi-tts:int8` or a Hugging Face repository with
  your own converted voice, such as `you/your-chibi-tts`. `chibiTtsBaseUrl`
  cannot be combined with a Hugging Face repository.
- Output is 24 kHz mono WAV. The engine reads Japanese only: English words are
  pronounced as katakana, and fractions such as `1/4` are misread. Emotion tags
  do not change the voice.
- Synthesis runs on the calling thread, so a long text can briefly block the
  page. Send it sentence by sentence.
- Text without letters or numbers, such as an emoji-only reply, completes
  without audio.

The code and model weights are licensed under Apache-2.0. This integration was
verified with `chibi-runtime` 0.1.0.

### Web Speech API
Browser-native speech synthesis through `window.speechSynthesis`. This engine
does not return audio bytes; the browser plays speech directly.

```typescript
const voiceService = new VoiceEngineAdapter({
  engineType: 'webSpeech',
  speaker: '', // Optional: SpeechSynthesisVoice name or voiceURI
  webSpeechLanguage: 'ja-JP',
  webSpeechRate: 1.1,
  webSpeechPitch: 1.0,
  webSpeechVolume: 1.0,
});

await voiceService.speak({ text: 'こんにちは' });
```

Use `getVoiceEngineVoiceList('webSpeech')` in a browser to list available
`SpeechSynthesisVoice` entries. Some browsers populate voices asynchronously,
so the helper waits briefly for `voiceschanged`. Because no `ArrayBuffer` is
available, `onPlay(audioBuffer)` is skipped for this engine; `onComplete` still
runs when the utterance ends. Runtime support is browser-only.

### None (Silent Mode)
No audio output - useful for testing or text-only scenarios.

```typescript
const voiceService = new VoiceService({
  engineType: 'none'
});
```

## Emotion-Aware Speech

The library supports emotion tags in text for more expressive speech:

```typescript
// Emotion tags are automatically detected and processed
await voiceService.speak({ 
  text: '[happy] Great to see you today!' 
});

await voiceService.speak({ 
  text: '[sad] I will miss you...' 
});

await voiceService.speak({ 
  text: '[angry] This is unacceptable!' 
});

// Supported emotions vary by engine
// Common emotions: happy, sad, angry, surprised, neutral
```

The emotion system works by:
1. Extracting emotion tags from the text
2. Converting text to screenplay format with emotion metadata
3. Passing emotion information to engines that support it
4. Falling back gracefully for engines without emotion support

## Browser Compatibility

The library includes built-in browser audio playback support:

```typescript
// Option 1: Default browser playback
const voiceService = new VoiceService({
  engineType: 'openai',
  speaker: 'alloy',
  apiKey: 'your-api-key'
  // Audio will play automatically in the browser
});

// Option 2: Custom audio handling
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1',
  onPlay: async (audioBuffer: ArrayBuffer) => {
    // Custom audio playback logic
    const audioContext = new AudioContext();
    const audioBufferSource = audioContext.createBufferSource();
    // ... handle audio playback
  }
});

// Option 3: Specify HTML audio element
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1',
  voicevoxApiUrl: 'http://localhost:50021',
  audioElementId: 'my-audio-player' // ID of <audio> element
});
```

## Advanced Configuration

### Dynamic Engine Switching

```typescript
const voiceAdapter = new VoiceEngineAdapter({
  engineType: 'voicevox',
  speaker: '1'
});

// Update options within the same engine
voiceAdapter.updateOptions({
  speaker: '3',
  voicevoxSpeedScale: 1.1,
});

// Switch to a different engine at runtime
voiceAdapter.switchEngine({
  engineType: 'openai',
  speaker: 'nova',
  apiKey: 'your-openai-api-key'
});

// Backward compatibility:
// updateOptions with engineType is still accepted.
voiceAdapter.updateOptions({
  engineType: 'openai',
  speaker: 'nova',
  apiKey: 'your-openai-api-key'
});
```

### Custom Endpoints

```typescript
// For self-hosted or custom TTS servers
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1',
  voicevoxApiUrl: 'https://my-custom-voicevox-server.com'
});
```

### Engine Parameter Overrides

`VoiceServiceOptions` (see [API Reference](#voiceserviceoptions)) now covers a consistent set of overrides for each engine. Below is a field-by-field summary to help you discover the right property without scanning the entire interface.

```typescript
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1',
  openAiSpeed: 1.15,
  openAiCompatibleModel: 'your-model-id',
  openAiCompatibleSpeed: 1.1,
  openAiCompatibleTimeoutMs: 300_000, // Optional; default: 30_000 ms; 0 disables the timeout
  unrealSpeechBitrate: '192k',
  unrealSpeechSpeed: 0,
  unrealSpeechPitch: 1,
  elevenLabsModel: 'eleven_flash_v2_5',
  elevenLabsStability: 0.5,
  elevenLabsSimilarityBoost: 0.75,
  inworldModel: 'inworld-tts-2',
  inworldAudioEncoding: 'MP3',
  inworldSampleRateHertz: 48000,
  gradiumOutputFormat: 'wav',
  gradiumTemperature: 0.7,
  voicevoxSpeedScale: 1.1,
  voicevoxPitchScale: 0.05,
  voicevoxIntonationScale: 1.2,
  voicevoxQueryParameters: { pauseLength: 0.3, outputSamplingRate: 44100 },
  minimaxVoiceSettings: { speed: 1.05, vol: 1.1, pitch: 2 },
  minimaxAudioSettings: { sampleRate: 44100, format: 'mp3' },
  aivisSpeechSpeedScale: 1.05,
  aivisCloudSpeakingRate: 1.1,
  aivisCloudVolume: 1.05,
});
```

> Tip: the React example in `packages/voice/examples/react-basic` exposes the same controls with collapsible cards + sliders, making it easy to try values before applying them in code.

#### Engine parameter reference

- **OpenAI TTS**
  - `openAiModel`
  - `openAiSpeed`

- **OpenAI-Compatible TTS**
  - Endpoint: `openAiCompatibleApiUrl`
  - Optional voice: `speaker`
  - `openAiCompatibleModel`
  - `openAiCompatibleSpeed`
  - `openAiCompatibleTimeoutMs`
  - `openAiCompatibleInstructions`
  - `openAiCompatibleResponseFormat`

- **OpenRouter TTS (explicit opt-in)**
  - Required model: `openRouterModel` (no default)
  - Voice: `speaker`, the voice ID or slug for the selected model
  - Speech endpoint: `openRouterApiUrl`. MAI returns 24 kHz mono PCM wrapped as WAV. ElevenLabs, Qwen3 TTS, and Voxtral TTS 3 return MP3.
  - Voice-list options: `openRouterModel`, optional `openRouterModelsApiUrl`

- **xAI TTS**
  - `xaiLanguage`
  - `xaiCodec`
  - `xaiSampleRate`
  - `xaiBitRate`

- **Unreal Speech**
  - Endpoint: `unrealSpeechApiUrl`
  - Output: `unrealSpeechBitrate`, `unrealSpeechCodec`
  - Voice controls: `unrealSpeechSpeed`, `unrealSpeechPitch`, `unrealSpeechTemperature`

- **ElevenLabs**
  - Endpoint: `elevenLabsApiUrl`
  - Identity/output: `speaker`, `elevenLabsModel`, `elevenLabsOutputFormat`, `elevenLabsLanguageCode`
  - Voice settings: `elevenLabsVoiceSettings`, `elevenLabsStability`, `elevenLabsSimilarityBoost`, `elevenLabsStyle`, `elevenLabsUseSpeakerBoost`, `elevenLabsSpeed`
  - Context/normalization: `elevenLabsSeed`, `elevenLabsPreviousText`, `elevenLabsNextText`, `elevenLabsApplyTextNormalization`, `elevenLabsApplyLanguageTextNormalization`, `elevenLabsEnableLogging`

- **Fish Audio**
  - Endpoint: `fishAudioApiUrl`
  - Identity/output: `speaker`, `fishAudioModel`, `fishAudioFormat`, `fishAudioSampleRate`, `fishAudioMp3Bitrate`
  - Voice controls: `fishAudioLatency`, `fishAudioSpeed`

- **Deepgram Flux**
  - Endpoint: `deepgramApiUrl`
  - Voice/model: `speaker` (Flux English or Japanese ID), optional `deepgramSpeed`
  - Output: MP3

- **Cartesia**
  - Endpoint: `cartesiaApiUrl`
  - Identity/output: `speaker`, `cartesiaModel`, `cartesiaLanguage`, `cartesiaOutputContainer`, `cartesiaSampleRate`, `cartesiaMp3Bitrate`

- **Inworld**
  - Endpoint: `inworldApiUrl`
  - Identity/output: `speaker`, `inworldModel`, `inworldAudioEncoding`, `inworldSampleRateHertz`, `inworldBitRate`
  - Voice controls: `inworldSpeakingRate`, `inworldLanguage`, `inworldDeliveryMode`, `inworldTemperature`

- **Gradium**
  - Endpoint: `gradiumApiUrl`
  - Identity/output: `speaker`, `gradiumModel`, `gradiumOutputFormat`
  - Voice controls: `gradiumTemperature`, `gradiumPaddingBonus`, `gradiumRewriteRules`
  - Deprecated compatibility option: `gradiumVoiceSimilarity` (`cfg_coef`); ignored by the current TTS model

- **Aniwaffle**
  - Endpoint: `aniwaffleApiUrl`
  - Identity/model: `speaker`, `aniwaffleModel`
  - Output: 48 kHz WAV (mono or stereo, set by the model)

- **VOICEVOX**
  - Endpoint: `voicevoxApiUrl`
  - Scalars: `voicevoxSpeedScale`, `voicevoxPitchScale`, `voicevoxIntonationScale`, `voicevoxVolumeScale`
  - Timing: `voicevoxPrePhonemeLength`, `voicevoxPostPhonemeLength`, `voicevoxPauseLength`, `voicevoxPauseLengthScale`
  - Output: `voicevoxOutputSamplingRate`, `voicevoxOutputStereo`
  - Flags: `voicevoxEnableKatakanaEnglish`, `voicevoxEnableInterrogativeUpspeak`
  - Version: `voicevoxCoreVersion`
  - Low-level overrides: `voicevoxQueryParameters`

- **AivisSpeech**
  - Endpoint: `aivisSpeechApiUrl`
  - Scalars: `aivisSpeechSpeedScale`, `aivisSpeechPitchScale`, `aivisSpeechIntonationScale`, `aivisSpeechTempoDynamicsScale`, `aivisSpeechVolumeScale`
  - Timing: `aivisSpeechPrePhonemeLength`, `aivisSpeechPostPhonemeLength`, `aivisSpeechPauseLength`, `aivisSpeechPauseLengthScale`
  - Output: `aivisSpeechOutputSamplingRate`, `aivisSpeechOutputStereo`
  - Low-level overrides: `aivisSpeechQueryParameters`

- **Aivis Cloud**
  - Identity: `aivisCloudModelUuid`, `aivisCloudSpeakerUuid`, `aivisCloudStyleId`, `aivisCloudStyleName`, `aivisCloudUserDictionaryUuid`
  - Behaviour: `aivisCloudUseSSML`, `aivisCloudLanguage`, `aivisCloudSpeakingRate`, `aivisCloudEmotionalIntensity`, `aivisCloudTempoDynamics`, `aivisCloudPitch`, `aivisCloudVolume`
  - Silence: `aivisCloudLeadingSilence`, `aivisCloudTrailingSilence`, `aivisCloudLineBreakSilence`
  - Output: `aivisCloudOutputFormat`, `aivisCloudOutputBitrate`, `aivisCloudOutputSamplingRate`, `aivisCloudOutputChannels`
  - Logging: `aivisCloudEnableBillingLogs`

- **VoicePeak**
  - Endpoint: `voicepeakApiUrl`
  - Emotion: `voicepeakEmotion` (single tag or weighted map)
  - Scalars: `voicepeakSpeed`, `voicepeakPitch`

- **MiniMax**
  - Identity: `groupId`, `endpoint`, `minimaxModel`, `minimaxLanguageBoost`
  - Voice overrides: `minimaxVoiceSettings` or individual `minimaxSpeed`, `minimaxVolume`, `minimaxPitch`
  - Audio overrides: `minimaxAudioSettings` or individual `minimaxSampleRate`, `minimaxBitrate`, `minimaxAudioFormat`, `minimaxAudioChannel`

- **mame-tts**
  - `speaker`, `mameTtsLoader`, `mameTtsSpeed`, `mameTtsPitch`, `mameTtsIntonation`
- **tsubu-tts**
  - `speaker`, `tsubuTtsSpeed`, `tsubuTtsPitch`, `tsubuTtsReaderBaseUrl`
- **kome-tts**
  - `speaker`, `komeTtsLoader`, `komeTtsSpeed`
- **awa-tts**
  - `speaker`, `awaTtsBaseUrl`
- **chibi-tts**
  - Runtime: `chibiTtsLoader` (required)
  - Identity/model: `speaker`, `chibiTtsModel`, `chibiTtsBaseUrl`
  - Voice controls: `chibiTtsSpeed`

### Error Handling

```typescript
try {
  await voiceService.speak({ text: 'Hello!' });
} catch (error) {
  if (error.message.includes('API key')) {
    console.error('Invalid API key');
  } else if (error.message.includes('network')) {
    console.error('Network error - check your connection');
  } else {
    console.error('TTS error:', error);
  }
}
```

## Engine-Specific Features

### VOICEVOX Features
- Multiple character voices with unique personalities
- Adjustable speech parameters (speed, pitch, intonation)
- Local server support for privacy

### OpenAI TTS Features
- High-quality multilingual support
- Multiple voice personalities
- Optimized for conversational AI

### xAI TTS Features
- Cloud TTS endpoint with Bearer token authentication
- Passes `speaker` through to `voice_id` as provided
- Configurable codec, sample rate, and MP3 bitrate

### Unreal Speech Features
- Cloud TTS endpoint with Bearer token authentication
- Passes `speaker` through to `VoiceId` as provided
- Configurable bitrate, codec, speed, pitch, and temperature
- Uses the v8 `/stream` API, which returns audio bytes directly

### ElevenLabs Features
- Cloud TTS endpoint with `xi-api-key` authentication
- Passes `speaker` through to `voice_id` as provided
- Configurable model, output format, language code, and voice settings
- Supports optional text context, seed, text normalization, and logging flags

### Fish Audio Features

- Bearer-authenticated one-shot TTS with direct audio-byte responses
- Configurable S2/S1 model, format, sample rate, MP3 bitrate, latency, and speed
- Paginated model/voice-list lookup through the normalized helper

### Cartesia Features

- Bearer-authenticated synchronous `/tts/bytes` requests
- Sonic 3.6 alias/snapshot as explicit options; Sonic 3.5 remains the default
- Japanese and other documented language codes
- Paginated voice-list lookup and WAV/MP3 output controls

### Deepgram Flux Features

- Token-authenticated one-shot `/v2/speak` requests with binary MP3 output
- English and Japanese Flux voices from the public v2 model catalog
- Optional speech speed and custom endpoint; no emotion/style mapping

### Inworld Features
- Cloud TTS endpoint with Basic authentication
- Passes `speaker` through to `voiceId` as provided
- Configurable model, audio encoding, sample rate, bit rate, speaking rate, language, delivery mode, and temperature
- Uses the non-streaming REST API and decodes the returned `audioContent`

### Gradium Features
- Cloud TTS endpoint with `x-api-key` authentication
- Passes `speaker` through to `voice_id` as provided
- Configurable output format and `json_config` controls for temperature, speed, and rewrite rules
- Flagship voice presets provide readable names for browser speaker selectors
- Dynamic voice-list lookups may require a backend proxy in browser apps if the provider blocks direct CORS access

### Aniwaffle Features
- Cloud TTS endpoint with Bearer API key authentication
- Maps `happy`, `sad`, `angry` and `surprised` to Waffle emotion tags
- Waffle Mono or Waffle Stereo through `aniwaffleModel`
- Voice list includes built-in and workspace voices; works from the browser

### MiniMax Features
- 24 language support with automatic detection
- HD quality audio output
- Dual-region endpoints (global/china)
- Advanced emotion synthesis
- Uses documented system voice IDs instead of dynamic voice-list fetching

### Gemini TTS Features
- Gemini API-based high-quality voice synthesis
- 30+ voice options (star/moon themed names)
- Prompt-based style/tone control
- Simple API key authentication with `x-goog-api-key`
- Configurable Gemini API base URL
- 24+ language support including Japanese

### chibi-tts Features
- Japanese speech generated in the browser with no server or API key
- Two voices, `yamato` and `mio` (exported as `CHIBI_TTS_VOICES`)
- Adjustable speed, self-hosted model files, and custom models

### Web Speech API Features
- Browser-native `speechSynthesis` playback with no API key
- Browser-only runtime; no Node.js or server audio byte output
- Supports voice selection by `SpeechSynthesisVoice.name` or `voiceURI`
- Supports rate, pitch, volume, and language options where the browser voice honors them

## Integration with AITuber OnAir Core

While this package can be used independently, it integrates seamlessly with [@aituber-onair/core](https://www.npmjs.com/package/@aituber-onair/core):

```typescript
import { AITuberOnAirCore } from '@aituber-onair/core';

const core = new AITuberOnAirCore({
  apiKey: 'your-openai-key',
  voiceOptions: {
    engineType: 'voicevox',
    speaker: '1',
    voicevoxApiUrl: 'http://localhost:50021'
  }
});

// Voice synthesis is handled automatically
await core.processChat('Hello!');
```

## API Reference

### VoiceServiceOptions

```typescript
type VoiceServiceOptions =
  | VoiceVoxVoiceServiceOptions
  | VoicePeakVoiceServiceOptions
  | OpenAiVoiceServiceOptions
  | XaiVoiceServiceOptions
  | UnrealSpeechVoiceServiceOptions
  | ElevenLabsVoiceServiceOptions
  | FishAudioVoiceServiceOptions
  | DeepgramVoiceServiceOptions
  | CartesiaVoiceServiceOptions
  | InworldVoiceServiceOptions
  | GradiumVoiceServiceOptions
  | GeminiTtsVoiceServiceOptions
  | OpenAiCompatibleVoiceServiceOptions
  | AivisSpeechVoiceServiceOptions
  | AivisCloudVoiceServiceOptions
  | MinimaxVoiceServiceOptions
  | PiperPlusVoiceServiceOptions
  | ChibiTtsVoiceServiceOptions
  | WebSpeechVoiceServiceOptions
  | NoneVoiceServiceOptions;
```

`VoiceServiceOptions` is a discriminated union keyed by `engineType`.
Use `updateOptions(...)` for same-engine updates and `switchEngine(...)`
for cross-engine changes.
For backward compatibility, cross-engine fields in `updateOptions(...)`
are still accepted.

### Engine Capabilities

```typescript
import {
  getAllVoiceEngineCapabilities,
  getVoiceEngineCapabilities,
} from '@aituber-onair/voice';

const gradium = getVoiceEngineCapabilities('gradium');
console.log(gradium.supportsVoiceList); // true

const allEngines = getAllVoiceEngineCapabilities();
```

Capabilities are static metadata only. They do not include API keys,
endpoints, user configuration, or other sensitive values.

### Voice Lists

```typescript
import { getVoiceEngineVoiceList } from '@aituber-onair/voice';

const voices = await getVoiceEngineVoiceList('elevenLabs', {
  apiKey: process.env.ELEVENLABS_API_KEY,
});

// [{ id: '...', label: 'Rachel (premade)' }, ...]
```

`getVoiceEngineVoiceList()` returns normalized `{ id, label }` items for
engines that expose list APIs: VOICEVOX, AivisSpeech, Aivis Cloud, xAI,
ElevenLabs, Fish Audio, Cartesia, Deepgram Flux, Inworld, Gradium, Aniwaffle, and Web Speech API. Pass
local `apiUrl` for VOICEVOX-compatible servers, `apiKey` for cloud engines that
require it, and `language` for Fish Audio, Cartesia, or Inworld filtering.

For browser apps, cloud provider voice-list endpoints must allow CORS. If a
provider blocks direct browser requests, call `getVoiceEngineVoiceList()` from
your backend or expose a small backend relay/proxy for the list endpoint.

Aivis Cloud voice-list support is package-level support for the model search
endpoint. Browser requests to Aivis Cloud model/list endpoints can be blocked
by CORS; call the helper from Node.js/backend or expose a backend proxy before
wiring dynamic Aivis Cloud model selection into a production UI.

MiniMax is also excluded from this helper. Use the documented system voice IDs
directly because the linked dynamic Get Voice API is currently unavailable.

### VoiceService Methods

```typescript
interface VoiceService {
  speak(screenplay: ChatScreenplay, options?: AudioPlayOptions): Promise<void>;
  speakText(text: string, options?: AudioPlayOptions): Promise<void>;
  isPlaying(): boolean;
  stop(): void;
  updateOptions(
    options: VoiceServiceOptionsUpdate | Partial<VoiceServiceOptions>
  ): void;
  switchEngine?(options: VoiceServiceOptions): void;
}
```

### Screenplay Format

```typescript
interface Screenplay {
  emotion?: string;
  text: string;
  speechText?: string;
}
```

## Examples

### React Integration

See the [React example](./examples/react-basic) for a complete implementation:

```typescript
import { useState } from 'react';
import { VoiceService } from '@aituber-onair/voice';

function VoiceDemo() {
  const [voiceService] = useState(
    () => new VoiceService({
      engineType: 'openai',
      speaker: 'alloy',
      apiKey: 'your-api-key'
    })
  );

  const handleSpeak = async (text: string) => {
    await voiceService.speak({ text });
  };

  return (
    <button onClick={() => handleSpeak('[happy] Hello!')}>
      Speak with emotion
    </button>
  );
}
```

### Node.js Usage

The voice package now fully supports Node.js environments with automatic environment detection:

```typescript
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const voiceService = new VoiceEngineAdapter({
  engineType: 'openai',
  speaker: 'nova',
  apiKey: process.env.OPENAI_API_KEY
});

// Audio will be played using available Node.js audio libraries
await voiceService.speak({ text: 'Hello from Node.js!' });
```

#### Audio Playback in Node.js

For audio playback in Node.js, install one of these optional dependencies:

```bash
# Option 1: speaker (native bindings, better quality)
npm install speaker

# Option 2: play-sound (uses system audio player, easier to install)
npm install play-sound
```

If neither is installed, the package will still work but won't play audio. You can still use the `onPlay` callback to handle audio data:

```typescript
const voiceService = new VoiceEngineAdapter({
  engineType: 'voicevox',
  speaker: '1',
  voicevoxApiUrl: 'http://localhost:50021',
  onPlay: async (audioBuffer) => {
    // Save to file or process audio data
    writeFileSync('output.wav', Buffer.from(audioBuffer));
  }
});
```

The package automatically detects the environment and uses the appropriate audio player:
- **Browser**: Uses HTMLAudioElement
- **Node.js**: Uses speaker or play-sound if available, otherwise silent

## Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
