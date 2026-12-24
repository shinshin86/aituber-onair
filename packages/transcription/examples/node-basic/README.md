# Transcribe a Japanese WAV file

Use Node.js 22 or newer. From the repository root, run `npm ci` and
`npm -w @aituber-onair/transcription run build:package`. Then run either
command from this directory with a mono 16-bit PCM WAV file containing one utterance.

```sh
node index.mjs /path/to/utterance.wav
node index.mjs /path/to/utterance.wav int4
```

The CLI prints the final text. The first run downloads the selected chibi-asr
model (int8 by default). Subsequent runs reuse the verified model in the
[Node cache](../../README.md#createtranscriber). The CLI reads the whole file
into memory and runs inference on the main thread.
