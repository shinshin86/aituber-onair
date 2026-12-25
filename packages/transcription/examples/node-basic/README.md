# Transcribe a WAV file

Use Node.js 22 or newer for chibi-asr, or Node.js 18 or newer for Haas or Local Whisper. From the repository root, run `npm ci` and
`npm -w @aituber-onair/transcription run build:package`. Then run a
command from this directory with a mono 16-bit PCM WAV file containing one utterance.

```sh
node index.mjs /path/to/utterance.wav
node index.mjs /path/to/utterance.wav int4
node index.mjs /path/to/utterance.wav haas
node index.mjs /path/to/utterance.wav haas intended
node index.mjs /path/to/utterance.wav whisper
node index.mjs /path/to/utterance.wav whisper base ja-JP
```

The CLI prints the final text. Haas requires `npm install onnxruntime-node` in
standalone projects. For multilingual audio, use Local Whisper with
`npm install @huggingface/transformers`. Choose `tiny` (default), `base` or
`small` and add the language (English if omitted, so use `ja-JP` for Japanese). The workspace includes both runtimes.
The first run downloads the selected model (chibi-asr int8 by default). Subsequent runs reuse the model in the
[Node cache](../../README.md#createtranscriber). The CLI reads the whole file
into memory and runs inference on the main thread.
