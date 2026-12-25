import { readFile } from 'node:fs/promises';
import { createTranscriber } from '@aituber-onair/transcription';

function readWav(bytes) {
  const tag = (offset) => bytes.toString('ascii', offset, offset + 4);
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE')
    throw new Error('Expected a WAV file.');
  let sampleRate;
  for (let offset = 12; offset + 8 <= bytes.length; ) {
    const size = bytes.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (start + size > bytes.length) throw new Error('Truncated WAV chunk.');
    if (tag(offset) === 'fmt ') {
      if (
        size < 16 ||
        bytes.readUInt16LE(start) !== 1 ||
        bytes.readUInt16LE(start + 2) !== 1 ||
        bytes.readUInt16LE(start + 14) !== 16
      )
        throw new Error('Expected mono 16-bit PCM.');
      sampleRate = bytes.readUInt32LE(start + 4);
    }
    if (tag(offset) === 'data' && sampleRate && size % 2 === 0) {
      const pcm = new Int16Array(size / 2);
      for (let i = 0; i < pcm.length; i++)
        pcm[i] = bytes.readInt16LE(start + i * 2);
      return { pcm, sampleRate };
    }
    offset = start + size + (size % 2);
  }
  throw new Error('Missing or invalid WAV data.');
}

const [, , path, model = 'int8', option, language] = process.argv;
if (!path)
  throw new Error(
    'Usage: node index.mjs <file.wav> [int8|int4|haas [verbatim|intended]|whisper [tiny|base|small] [language]]'
  );
const { pcm, sampleRate } = readWav(await readFile(path));
const transcriber = createTranscriber(
  model === 'haas'
    ? { provider: 'haas', mode: option ?? 'verbatim' }
    : model === 'whisper'
      ? { provider: 'local-whisper', model: option, language }
      : { provider: 'chibi-asr', precision: model }
);
try {
  const { text } = await transcriber.transcribe(pcm, { sampleRate });
  console.log(text);
} finally {
  await transcriber.dispose();
}
