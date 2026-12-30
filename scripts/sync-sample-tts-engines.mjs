import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const examples = join(root, 'packages/core/examples');
const source = join(examples, 'shared/tts-engines');
const targets = [
  'react-basic',
  'react-inochi2d-app',
  'react-live2d-app',
  'react-media-avatar-app',
  'react-mesh-avatar-app',
  'react-pet-app',
  'react-pngtuber-app',
  'react-psd-app',
  'react-purupuru-app',
  'react-single-image-avatar-app',
  'react-vrm-app',
];
const args = process.argv.slice(2);
for (const arg of args) {
  if (arg !== '--check') throw new Error(`Unknown argument: ${arg}`);
}
const check = args.includes('--check');
const files = readdirSync(source).filter((name) => /\.tsx?$/.test(name));
if (!files.length) throw new Error('No canonical TTS engine files found.');

function report(reason, path) {
  console.error(`${reason}: ${relative(root, path)}`);
  process.exitCode = 1;
}

for (const sample of targets) {
  const target = join(examples, sample, 'src/ttsEngines');
  if (lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink()) {
    throw new Error(`Refusing to sync a linked directory: ${sample}`);
  }
  if (!check) mkdirSync(target, { recursive: true });
  const entries = existsSync(target)
    ? readdirSync(target, { withFileTypes: true })
    : [];
  for (const entry of entries) {
    if (entry.isFile() && files.includes(entry.name)) continue;
    const path = join(target, entry.name);
    if (check) {
      if (entry.isDirectory()) {
        for (const name of readdirSync(path, { recursive: true }))
          report('extra', join(path, name));
      }
      report('extra', path);
    } else rmSync(path, { recursive: true });
  }
  for (const name of files) {
    const from = join(source, name);
    const to = join(target, name);
    const present = entries.some(
      (entry) => entry.isFile() && entry.name === name,
    );
    if (present && readFileSync(from).equals(readFileSync(to))) continue;
    if (check) report(present ? 'drifted' : 'missing', to);
    else copyFileSync(from, to);
  }
}
if (!process.exitCode)
  console.log(
    `Sample TTS engines ${check ? 'verified' : 'synced'}: ${targets.join(', ')}`,
  );
