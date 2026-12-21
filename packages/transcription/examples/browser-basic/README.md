# Browser basic example

This minimal browser example exercises `@aituber-onair/transcription` without
AITuber OnAir Core or a UI framework. The interface automatically starts in
Japanese for Japanese browser preferences and otherwise starts in English. Use
the language selector in the page to switch at any time.

Install the repository dependencies from the repository root first. Then start
the example from this directory:

```sh
cd packages/transcription/examples/browser-basic
npm run dev
```

You can also start it from the repository root:

```sh
npm -w @aituber-onair/transcription run example:dev
```

Web Speech, Local Whisper, Haas and chibi-asr require no API key. To use OpenAI or Gemini, select
the provider and enter an API key from your own account. The example connects
to the selected service directly from the browser, so avoid using it on a
shared device. Production Gemini integrations should use a backend-issued
ephemeral token instead of a standard API key in the browser.

Use localhost or HTTPS and grant microphone access when prompted. Local Whisper
requires WebGPU. Select Tiny (about 122 MB), Base (about 209 MB), or Small
(about 589 MB); larger models take longer to download and infer. The default is
Tiny. Assets are cached in the browser. The example aggregates known per-file
totals to show overall download progress, then shows model initialization and
hides the progress row when listening starts. Microphone audio stays in the
browser. OpenAI and Gemini usage may incur charges while a session is
listening. Gemini Live Transcribe connections are limited to 10 minutes.

## chibi-asr (Japanese, experimental)

Open the example with `?provider=chibi-asr`. Select **int8** (default, 30.0 MB)
or **int4** (18.0 MB). The browser downloads the selected model on first use.
Audio stays on the device. English words often appear in katakana.
Start the microphone and pause after speaking to see the final transcript,
or use **Transcribe file** with a recording up to 30 seconds and 20 MiB.
WebGPU is optional for Haas and unnecessary for chibi-asr.

## Haas (Japanese)

Open `http://127.0.0.1:5174/?provider=haas`. Select **Auto** to prefer
WebGPU or **CPU (WASM)** to avoid GPU use. Click **Start transcription** and
wait for microphone access and the listening indicator before speaking.
Pause to finalize a turn. The first run downloads 168.05 MiB of Haas-ja v1.5 Ternary model
data from Hugging Face and a 23 MiB WASM runtime. Audio stays in the browser.

Choose **Verbatim** (default) to keep fillers or **Intended** to reduce fillers
and false starts. The mode applies to both the microphone and audio files.

The production build copies `LICENSE`, [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md)
and `licenses/` into `dist/`. Keep them with the worker and WASM when deploying
the example. The build does not include the model weights.

To test without a microphone, select a browser-decodable recording (up to
30 seconds and 20 MiB) and click **Transcribe file**. This sample uses the
same worker directly for files. The public session API accepts microphone
input only.

![Haas showing the Japanese transcript of a short recording](./local-haas.png)

## Local Whisper worker URL

This example aliases the package entry to `src/index.ts`, so the published
`dist/local-whisper.worker.js` asset is not available during local development.
It therefore imports the source worker with Vite's `?worker&url` query and
passes that URL to the Local Whisper session through `workerUrl`. The session
creates the module worker only when Local Whisper is started; loading the page
or selecting another provider does not initialize Transformers.js. Vite handles
the same import during development and emits a dedicated worker chunk in
production builds. The Vite worker output format is set to `es`; no dependency
optimization exclusion is required.

## OpenAI-compatible servers

Select **OpenAI-compatible server**, then enter an origin, `/v1` API base, or
full `/audio/transcriptions` endpoint. The **Preset** menu fills in the default
URL of servers verified with this sample (currently speech.cpp). If you would
like a preset added, please send a pull request. The sample displays the resolved request
URL and the page origin that the server must allow through CORS. Model and API
key are optional when the server does not require them; a local speech.cpp
server needs neither. Audio and any key are sent to this URL.

Language, prompt, and end silence can be configured before starting. Results
appear only after an utterance ends. No WebGPU is needed. Stop waits for queued
requests; changing providers aborts the session. See the
[local STT guide](../../../../docs/local-stt.md) / [日本語](../../../../docs/local-stt.ja.md)
for server setup, model IDs, CORS, mixed content, and error handling.
