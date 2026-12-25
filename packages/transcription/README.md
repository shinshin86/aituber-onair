# @aituber-onair/transcription

![@aituber-onair/transcription logo](https://raw.githubusercontent.com/shinshin86/aituber-onair/main/packages/transcription/images/aituber-onair-transcription.png)

[日本語版はこちら](./README.ja.md)

Microphone and PCM transcription for AITuber OnAir.

> This package is an alpha release. Its public API may change before a stable
> release.

Provider names identify the model or
service. A qualifier distinguishes a model from a cloud API with the same
name. Currently only `local-whisper` needs one, to distinguish it from
OpenAI's Whisper API.

The package supports Web Speech, OpenAI Realtime transcription over browser
WebRTC, Gemini Live transcription over browser WebSocket, local Whisper
Tiny, Base, and Small inference through WebGPU, Japanese recognition with Haas
(WebGPU or WASM) and chibi-asr (WASM), and OpenAI-compatible batch transcription servers.
All microphone sessions emit the same per-utterance snapshot events. The public session
API excludes file transcription, server WebSocket input, automatic chat
submission and provider fallback.

## createTranscriber

| Provider | Browser microphone (`createRealtimeTranscriptionSession`) | Browser PCM (`createTranscriber`) | Node.js PCM (`createTranscriber`) |
| --- | --- | --- | --- |
| `local-whisper` | WebGPU | WebGPU | Node.js 18+ with `@huggingface/transformers` |
| `haas` | Yes | Yes | Node.js 18+ with `onnxruntime-node` |
| `chibi-asr` | Yes | Yes | Node.js 22+ |
| `openai-compatible` | Yes | Yes | Yes |
| `web-speech`, `openai-realtime`, `gemini-live` | Yes | No | No |

Pass one utterance of mono PCM as a `Float32Array` or `Int16Array`.
You can reuse the buffer as soon as `transcribe()` returns its promise.
The transcriber clamps finite float samples to −1 through 1 in its own copy
before resampling. NaN and infinity reject the promise.
Supply the actual sample rate in Hz. This example uses 48 kHz audio.

```ts
import { createTranscriber } from '@aituber-onair/transcription';

const transcriber = createTranscriber({ provider: 'chibi-asr' });
transcriber.onProgress(({ phase }) => console.log(phase));
try {
  const { text } = await transcriber.transcribe(pcm, { sampleRate: 48000 });
  console.log(text);
} finally {
  await transcriber.dispose();
}
```

The transcriber resamples to 16 kHz without changing the input buffer.
It needs no microphone and performs no turn detection. Calls run in order
and return final text only, with an empty string for empty or unrecognized
audio. Call `await transcriber.load()` to preload the model or let the first
nonempty call load it. See the [WAV CLI](./examples/node-basic/README.md).

- **Local Whisper** supports multiple languages. Use
  `createTranscriber({ provider: 'local-whisper', language: 'en-US' })`
  and always set `language` for other languages: the runtime has no language
  detection and assumes English when it is omitted. Set `model` to `tiny` (default),
  `base` or `small` (about 117, 199 or 561 MiB). Inputs over 30 seconds
  use overlapping 20-second windows. Browsers require WebGPU and use the
  same worker as microphone sessions. Node.js uses the CPU only. Install
  the runtime with `npm install @huggingface/transformers`. Use Node.js 22
  for compatibility with recent native dependencies.
  With cached models on Node.js 22 (macOS arm64), 4–5 seconds of speech
  took about 1.0, 1.5 and 2.2 GiB peak RSS respectively. During inference,
  event loop delays reached about 65, 145 and 420 ms. On one Japanese sample,
  `tiny` wrote “点記” for “天気”. Haas and chibi-asr recognized “天気”.
- **Haas and Local Whisper together** need the same `onnxruntime-node`
  version in one Node.js process. Install matching versions with
  `npm install @huggingface/transformers@4.3.2 onnxruntime-node@1.30.0`
  or `npm install @huggingface/transformers@4.2.0 onnxruntime-node@1.24.3`.
  Restart Node.js after changing versions.
- **Haas** recognizes Japanese. Use `createTranscriber({ provider: 'haas' })`
  for verbatim output or add `mode: 'intended'` to reduce fillers and false
  starts. Browsers use the same worker and `device` settings as microphone
  sessions. Node.js always uses the CPU and ignores `device` and `workerUrl`.
  Install the optional native runtime with `npm install onnxruntime-node`.
  Versions 1.24.3 and 1.31.1 took about 211 and 293 MiB of disk space,
  respectively, on macOS arm64. The first run downloads a 168 MiB model.
  On Node.js 22 on that system, a seven-second clip took about 635–650 MiB
  peak RSS with cached weights and up to 700 MiB on first use. Feature
  extraction and decoding run synchronously and blocked the event loop for
  about 30 ms and 150 ms respectively. Weight conversion also runs on the
  main thread during loading. Timings vary with hardware and audio.
- **chibi-asr** recognizes Japanese with int8 (default) or int4. Browsers
  use the packaged worker (override with `workerUrl`). In Node.js 22 or newer,
  inference runs synchronously and blocks the event loop.
- **Node.js cache** for all three local providers. Models are cached
  under `aituber-onair/transcription` inside `~/Library/Caches` on
  macOS, `%LOCALAPPDATA%` on Windows, or `$XDG_CACHE_HOME` (default
  `~/.cache`) elsewhere. Set `cacheDir` to a directory or `false` to disable
  persistent caching. Haas and chibi-asr verify file hashes. Transformers.js
  stores Whisper files by pinned revision and uses temporary storage if
  caching is disabled or the cache cannot be loaded. It reports downloads
  even on cache hits, so Node.js Whisper emits only `initialize` and `ready`.
- **openai-compatible** sends the audio to `baseUrl` using fetch and FormData.
  Use the session options except `silenceDurationMs`. In Node.js you can use
  `auth: { type: 'api-key', getApiKey }` with an async key getter. Browser
  keys require `type: 'browser-api-key'` and `acknowledgeBrowserKeyRisk: true`.
  The browser also needs permission from the server via CORS.

## Browser example

The package includes a framework-free browser example that exercises all seven
providers without depending on AITuber OnAir Core:

```sh
cd packages/transcription/examples/browser-basic
npm run dev
```

After installing dependencies from the repository root, you can also start the
example with a workspace command:

```sh
npm -w @aituber-onair/transcription run example:dev
```

Open the displayed localhost URL and grant microphone permission when starting
a session. Web Speech, Local Whisper, Haas and chibi-asr need no key. For OpenAI or Gemini,
enter an end-user-owned API key in the page. The sample connects to the selected
service directly from the browser, so avoid using it on a shared device. Local
Whisper requires WebGPU; its first start downloads model/runtime assets and
caches them in the browser. The interface supports English and Japanese and
selects the initial display from the browser language. See the
[example README](https://github.com/shinshin86/aituber-onair/blob/main/packages/transcription/examples/browser-basic/README.md)
for details. OpenAI-compatible servers use a configurable URL and an optional
API key; a local speech.cpp server needs no key.

Build the example without starting a server:

```sh
npm -w @aituber-onair/transcription run example:build
```

## Usage

```ts
import { createRealtimeTranscriptionSession } from '@aituber-onair/transcription';

const session = createRealtimeTranscriptionSession({
  provider: 'web-speech',
  language: 'ja-JP',
});

session.onTranscript(({ utteranceId, text, isFinal }) => {
  console.log({ utteranceId, text, isFinal });
});

await session.start();
// Later:
await session.stop();
await session.dispose();
```

The on-device models (`local-whisper`, `haas` and `chibi-asr`) report
initialization progress through `onProgress`.

### chibi-asr (Japanese only, experimental)

A Web Worker recognizes each utterance after a pause and returns only final
text. Audio stays on the device. English words often appear in katakana.
The first run downloads the selected weights (int8 by default, 30.0 MB, or
int4, 18.0 MB). The runtime verifies the weights and uses Cache Storage
when available. WebGPU is not required.

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'chibi-asr',
  precision: 'int8', // or 'int4'
  silenceDurationMs: 500,
});
session.onTranscript(({ text }) => console.log(text));
await session.start();
```

If you serve worker assets separately, copy `dist/chibi-asr.worker.js` and
both `dist/chibi_asr_bg-*.wasm` files into the same public directory without
renaming them. Set `workerUrl` to the worker URL on your origin and serve
WASM as `application/wasm`. The worker chooses the SIMD build at runtime.
Include the [third-party notices](./THIRD_PARTY_NOTICES.md) and licenses.

### Haas (Japanese, experimental)

Use `haas` and `HaasTranscriptionOptions` for new code. The deprecated
`local-haas` and `LocalHaasTranscriptionOptions` remain available.
Sessions, errors and utterance ID prefixes preserve the provider name you
pass. Both names use `local-haas.worker.js`.

Haas runs [Haas-ja v1.5 Ternary](https://huggingface.co/StudioYebisu-ship-it/Haas-ja-v1.5-Ternary-4bit)
in a browser worker. StudioYebisu created this unofficial ternary conversion
of Third Intelligence's [Haas-ja-v1.5](https://huggingface.co/third-intelligence/Haas-ja-v1.5).
Both models and their upstream inference scripts are distributed under the
[Apache License 2.0](./licenses/Apache-2.0.txt). The worker
downloads the 168.05 MiB checkpoint from Hugging Face on first use,
verifies its SHA-256 and caches it when Cache Storage is available. The worker
repacks ternary encoder weights into 2-bit blocks for ONNX Runtime Web. The
package ships the worker and WASM runtime (about 23 MiB), without the model.
Audio stays on the device. No API key or transcription server is needed.
After verification, the worker removes the old v1.0 model cache for this origin.

Omit `mode` or use `verbatim` to preserve fillers and false starts. Set
`mode: 'intended'` to reduce them. The model may produce the same text
in both modes depending on the recording.

```ts
import { createRealtimeTranscriptionSession } from '@aituber-onair/transcription';

const session = createRealtimeTranscriptionSession({
  provider: 'haas',
  mode: 'verbatim',
  device: 'auto',
  silenceDurationMs: 500,
});

session.onTranscript(({ text }) => console.log(text));
session.onProgress(({ phase, progress }) => console.log(phase, progress));
await session.start();
// Later:
await session.stop();
await session.dispose();
```

Use HTTPS or localhost with WebAssembly SIMD, Web Crypto and AudioWorklet.
The default (`auto`) prefers WebGPU and retries on WASM if GPU setup or execution
fails. Select `wasm` to reserve GPU resources for your avatar. The microphone
opens after initialization. Wait for `listening` before speaking. Only final
results are emitted, after silence (minimum 150 ms) or a 30-second turn.
Stopping keeps the loaded model available for the next start. Dispose the
session to free the worker.

If your bundler moves worker assets, copy `dist/local-haas.worker.js` and
the matching `dist/ort-wasm-simd-threaded.asyncify-*.wasm` to the same public
directory and set `workerUrl` to the worker URL. The worker loads the WASM
file relative to itself. The example also accepts short files for testing.

When distributing the worker and WASM, include the package's [MIT license](./LICENSE),
[third-party notices](./THIRD_PARTY_NOTICES.md) and `licenses/` directory.
The notices identify the upstream models and Python scripts, describe the
browser port and explain what to include if you host the checkpoint yourself.

### Local Whisper

Local Whisper runs the selected Whisper model in a module worker and emits
final transcripts only:

```ts
import { createRealtimeTranscriptionSession } from '@aituber-onair/transcription';

const session = createRealtimeTranscriptionSession({
  provider: 'local-whisper',
  model: 'tiny',
  language: 'ja-JP',
  silenceDurationMs: 500,
});

session.onTranscript(({ text, isFinal }) => {
  if (isFinal) {
    console.log(text);
  }
});

session.onProgress(({ phase, progress }) => {
  updateLoadingIndicator(phase, progress);
});

session.onError((error) => {
  console.error(error.code, error.message);
});

await session.start();

// Later:
await session.stop();
await session.dispose();
```

Local Whisper is less accurate than Web Speech or OpenAI Realtime. It is
intended for use cases that prioritize requiring no API key and not sending
microphone audio to a remote service. Choose `small` when recognition quality
is important.

| Model | First download reported by progress | Quality guide | Inference (Japanese / English) |
| --- | ---: | --- | ---: |
| `tiny` (default) | About 122 MB | Lower | 237.3 ms / 203.0 ms |
| `base` | About 209 MB | Middle | 255.9 ms / 311.2 ms |
| `small` | About 589 MB | Practical | 574.7 ms / 551.6 ms |

These measurements were taken in Chrome with WebGPU using the same short
Japanese and English microphone clips. Inference excludes capture/VAD time and
varies by GPU. First-use download time depends on network speed and can take
several minutes for hundreds of MB. After caching, initialization measured
about 0.9 s for Tiny, 1.2 s for Base, and 2.5 s for Small. Download sizes are
the sum of the latest `totalBytes` reported for each model file and do not
include assets that do not report progress.

Requirements and behavior:

- A secure browser context (HTTPS or localhost), microphone access, Web Audio,
  AudioWorklet, module workers, and WebGPU are required.
- No API key is required. There is no automatic fallback to a remote provider
  or WASM inference when WebGPU initialization fails.
- On first use, the selected model assets are downloaded from the Hugging Face
  Hub and ONNX Runtime WebAssembly files are downloaded from jsDelivr. These
  assets are cached by the browser. Larger models take longer to download and
  infer.
- Microphone audio is processed in the browser and never leaves the browser.
  The package does not persist audio or transcripts.
- `language` accepts a BCP 47-style hint. English is assumed when it is omitted. The default 500 ms
  `silenceDurationMs` can be reduced to a minimum of 150 ms for faster turn
  completion.
- `model` accepts `tiny`, `base`, or `small` and defaults to `tiny`. Model dtype
  is fixed to an fp32 encoder and q4 merged decoder for every size.
- Download progress can include `file`, `loadedBytes`, `totalBytes`, and a
  normalized `progress` value from 0 to 1. Initialization and ready phases do
  not require byte totals.

The package normally resolves `dist/local-whisper.worker.js` relative to its
ESM entry. If a bundler pre-bundles the package and cannot resolve that asset,
set the advanced `workerUrl` option to the same module worker asset or an
equivalent build. This browser example uses Vite's `?worker&url` import for that
reason.

### OpenAI-compatible servers

For servers that accept multipart audio transcription requests and return
`{ text: string }`, use `openai-compatible`. It captures microphone utterances,
sends mono 16 kHz PCM16 WAV to `/v1/audio/transcriptions`, and emits final results
only. No WebGPU or WebSocket streaming is required.

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'openai-compatible',
  baseUrl: 'http://127.0.0.1:8080',
  language: 'ja-JP',
  silenceDurationMs: 500,
  timeoutMs: 30000,
});
```

`baseUrl` accepts an origin, an API base such as `/v1`, or the complete
`/audio/transcriptions` endpoint. The exported
`resolveOpenAICompatibleTranscriptionEndpoint()` returns the actual request URL.
Optional `model`, `language`, and `prompt` values are sent only when nonempty;
language hints are normalized from `ja-JP` to `ja`. Leave Model blank for a
server that uses its loaded model; other servers require an explicit model ID.

Authentication is optional. If needed, provide `auth` with
`type: 'browser-api-key'`, `getApiKey`, and `acknowledgeBrowserKeyRisk: true`.
The callback runs per request. Audio and any key are sent directly to the chosen
server. Use trusted endpoints and keep application-owned keys on a backend.

`stop()` flushes the final utterance and drains queued requests. `dispose()`
aborts the current request and discards pending turns. Requests run in order;
network errors and timeouts report `connection-failed` and allow later turns.
401/403 report `authentication-failed` and stop capture. Other HTTP failures
report `provider-error`. Empty text and Local Whisper's known hallucination
phrases are filtered. The timeout defaults to 30 seconds; end silence defaults
to 500 ms (minimum 150 ms).

See the [local STT guide](../../docs/local-stt.md) for the speech.cpp example,
CORS configuration, optional authentication, and troubleshooting.

### OpenAI Realtime

OpenAI Realtime uses `gpt-live-transcribe` and browser WebRTC. Because this
transcription model does not accept server turn detection, the package detects
sustained silence through the browser Web Audio API and explicitly commits each
audio turn. The recommended authentication mode obtains a short-lived client
secret from an application backend:

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'openai-realtime',
  auth: {
    type: 'client-secret',
    getClientSecret: async () => {
      const response = await fetch('/api/openai/realtime/client-secret', {
        method: 'POST',
      });
      const data = await response.json();
      return data.value;
    },
  },
  languages: ['ja', 'en'],
  keywords: ['AITuber OnAir'],
  prompt: 'An AITuber livestream.',
  delay: 'low',
});
```

Frontend-only, self-hosted applications may explicitly use an end-user-owned
standard API key to mint a client secret in the browser:

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'openai-realtime',
  auth: {
    type: 'browser-api-key',
    getApiKey: async () => readEndUserKeyAtRuntime(),
    acknowledgeBrowserKeyRisk: true,
  },
  languages: ['ja'],
});
```

### Gemini Live

Gemini Live uses `gemini-3.5-transcribe-live` and streams raw 16-bit PCM audio
over a browser WebSocket. It emits low-latency interim snapshots and a final
snapshot for each detected utterance. The model supports automatic language
detection, language hints, custom vocabulary, and verbatim or smart
transcription modes.

The recommended browser authentication mode obtains a short-lived ephemeral
token from an application backend:

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'gemini-live',
  auth: {
    type: 'ephemeral-token',
    getEphemeralToken: async () => {
      const response = await fetch('/api/gemini/ephemeral-token', {
        method: 'POST',
      });
      const data = await response.json();
      return data.name;
    },
  },
  languages: ['ja-JP', 'en-US'],
  keywords: ['AITuber OnAir'],
  mode: 'smart',
});
```

Frontend-only, self-hosted applications may explicitly connect with an
end-user-owned API key:

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'gemini-live',
  auth: {
    type: 'browser-api-key',
    getApiKey: async () => readEndUserKeyAtRuntime(),
    acknowledgeBrowserKeyRisk: true,
  },
  languages: [], // Automatic language detection
  mode: 'verbatim',
});
```

Gemini Live Transcribe currently has a 10-minute connection limit. This
provider reports an unexpected server disconnect as a typed connection error;
applications that need longer listening periods should start a new session.
Live streaming does not provide speaker diarization or word-level timestamps.
See the
[Gemini Live transcription documentation](https://ai.google.dev/gemini-api/docs/live-api/live-transcribe)
for current preview status, supported languages, limits, and pricing links.

## Security

OpenAI and Google recommend keeping standard API keys on a server and minting
short-lived browser credentials. The browser-BYOK modes exist for trusted
frontend-only or self-hosted use. They must use a key owned and supplied by the
end user; never bundle an application-owner key in source code or built assets.

The package requests credentials through `getApiKey()`, `getClientSecret()`, or
`getEphemeralToken()` for each `start()` for the realtime providers, or each
utterance request for OpenAI-compatible servers. It does not persist, cache,
return, or log keys. A consuming application still controls its own storage. Browser
persistence can expose a key to XSS, extensions, local device access, or
compromised dependencies. Credential failures are returned as typed errors and
never trigger an authentication fallback.

## Microphone session differences

| Capability | Web Speech | OpenAI Realtime | Gemini Live | Local Whisper | Haas / chibi-asr | OpenAI-compatible |
| --- | --- | --- | --- | --- | --- | --- |
| Interim snapshots | Yes | Yes | Yes | No | No | No |
| Multiple expected languages | No | Yes | Yes | No | No | No |
| Keywords / custom vocabulary | No | Yes | Yes | No | No | No |
| Smart transcription | No | No | Yes | No | No | No |
| Configurable delay | No | Yes | No | Yes | Yes | No |
| Utterance boundary | Browser implementation | Browser audio-level detection | Gemini server VAD | Browser PCM/VAD | Browser PCM/VAD | Browser PCM/VAD |

All microphone sessions require a supported browser and microphone permission. OpenAI
WebRTC, Gemini Live, Local Whisper, Haas, chibi-asr, and OpenAI-compatible servers also require
the Web Audio API and HTTPS or localhost; Gemini Live additionally requires WebSocket and Local Whisper
requires WebGPU. OpenAI-compatible servers need AudioWorklet, fetch,
FormData, and server CORS access; their browser capture does not need WebGPU.
Web Speech availability and behavior vary by browser. Remote
providers can incur usage charges while listening, so applications should
expose state clearly and stop sessions when unused.
