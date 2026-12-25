import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  findRepositoryRoot,
  listTrackedFiles,
  readTemplateManifest,
} from '../scripts/generate-templates.mjs';

const packageRoot = path.resolve('.');
const templateRoot = path.join(packageRoot, 'templates');
const maximumPackedBytes = 38 * 1024 * 1024;
const maximumUnpackedBytes = 68 * 1024 * 1024;

test('manifest defines the ten generated templates', async () => {
  const manifest = await readTemplateManifest();
  assert.deepEqual(
    manifest.templates.map((template) => template.id),
    [
      'pngtuber',
      'vrm',
      'live2d',
      'pet',
      'purupuru',
      'psd',
      'inochi2d',
      'media-avatar',
      'mesh-avatar',
      'single-image-avatar',
    ],
  );
});

test('tracked-only source listing excludes local Live2D licensed assets', () => {
  const tracked = listTrackedFiles(
    findRepositoryRoot(),
    'packages/core/examples/react-live2d-app',
  );
  assert.equal(
    tracked.some((file) => file.includes('models/hiyori_pro_jp')),
    false,
  );
  assert.equal(
    tracked.some((file) => file.endsWith('live2dcubismcore.min.js')),
    false,
  );
});

test('generated templates use published dependency ranges', async () => {
  for (const template of [
    'pngtuber',
    'vrm',
    'live2d',
    'pet',
    'purupuru',
    'psd',
    'inochi2d',
    'media-avatar',
    'mesh-avatar',
    'single-image-avatar',
  ]) {
    const packageJson = JSON.parse(
      await readFile(path.join(templateRoot, template, 'package.json'), 'utf8'),
    );
    assert.equal(packageJson.dependencies['@aituber-onair/core'], '^0.26.46');
    assert.equal(
      packageJson.dependencies['@aituber-onair/comment-intelligence'],
      '^0.0.10',
    );
    assert.equal(packageJson.dependencies['@aituber-onair/manneri'], '^0.5.0');
    assert.equal(packageJson.dependencies['@aituber-onair/kizuna'], '^0.0.4');
    assert.equal(
      packageJson.dependencies['@aituber-onair/transcription'],
      '^0.0.10',
    );
  }
});

test('npm pack includes generated templates without ignored assets', async () => {
  const npmCache = await mkdtemp(path.join(tmpdir(), 'create-pack-cache-'));
  const output = execFileSync(
    'npm',
    ['pack', '--dry-run', '--json', '--ignore-scripts'],
    {
      cwd: packageRoot,
      encoding: 'utf8',
      env: { ...process.env, npm_config_cache: npmCache },
    },
  );
  const [packResult] = JSON.parse(output);
  const packedFiles = packResult.files.map((file) => file.path);

  for (const file of [
    'media-avatar/public/avatar/media/neutral.gif',
    'media-avatar/public/avatar/media/happy.gif',
    'media-avatar/public/avatar/media/angry.gif',
    'media-avatar/public/avatar/media/sad.gif',
    'mesh-avatar/public/avatar/miko-qipao.mavatar',
    'mesh-avatar/MIKO_ASSET_TERMS.md',
    'single-image-avatar/public/avatar/miko-avatar.png',
    'single-image-avatar/public/avatar/miko-puppet-avatar.png',
    'single-image-avatar/MIKO_ASSET_TERMS.md',
  ]) {
    assert.ok(packedFiles.includes(`templates/${file}`), file);
  }
  assert.equal(
    packedFiles.includes('templates/media-avatar/MIKO_ASSET_TERMS.md'),
    false,
  );

  assert.equal(
    packedFiles.includes(
      'templates/psd/public/avatar/miko-anime25drig-cheer.psd',
    ),
    true,
  );
  assert.equal(
    packedFiles.includes('templates/psd/public/avatar/sample-static.psd'),
    false,
  );
  assert.equal(
    packedFiles.includes('templates/psd/tests/fixtures/sample-static.psd'),
    false,
  );
  assert.equal(
    packedFiles.includes(
      'templates/psd/tests/fixtures/generate-sample-static-psd.mjs',
    ),
    false,
  );
  assert.equal(packedFiles.includes('templates/psd/MIKO_ASSET_TERMS.md'), true);
  assert.equal(
    packedFiles.includes(
      'templates/inochi2d/scripts/download-inochi2d-sample-model.mjs',
    ),
    true,
  );
  assert.equal(
    packedFiles.some((file) => file.endsWith('/.gitignore')),
    false,
  );
  assert.equal(
    packedFiles.some((file) => file.includes('hiyori_pro_jp')),
    false,
  );
  for (const model of [
    'Aka.original-rig.inx',
    'Aka.original.motion.json',
    'Aka.inx',
  ]) {
    assert.equal(
      packedFiles.some((file) => file.endsWith(model)),
      false,
    );
  }
  assert.ok(packResult.size <= maximumPackedBytes);
  assert.ok(packResult.unpackedSize <= maximumUnpackedBytes);
});

test('generated Live2D and Inochi2D asset directories are safe', async () => {
  assert.deepEqual(await readdir(path.join(templateRoot, 'live2d', 'models')), [
    '.gitkeep',
  ]);
  assert.deepEqual(
    await readdir(path.join(templateRoot, 'live2d', 'public', 'scripts')),
    ['.gitkeep'],
  );
  assert.deepEqual(
    (
      await readdir(
        path.join(templateRoot, 'inochi2d', 'public', 'inochi2d', 'models'),
      )
    ).sort(),
    ['.gitkeep', 'Aka.ATTRIBUTION.md'].sort(),
  );
});

test('generated VRM resolves Three.js from the standalone project', async () => {
  const viteConfig = await readFile(
    path.join(templateRoot, 'vrm', 'vite.config.ts'),
    'utf8',
  );
  assert.equal(viteConfig.includes('../../../../node_modules/three'), false);
  assert.equal(viteConfig.includes("'node_modules/three'"), true);
});

test('generated Mesh Avatar readmes use standalone setup steps', async () => {
  for (const name of ['README.md', 'README.ja.md']) {
    const readme = await readFile(
      path.join(templateRoot, 'mesh-avatar', name),
      'utf8',
    );
    assert.ok(
      readme.includes('cd <project-directory>\nnpm install\nnpm run dev'),
    );
    assert.equal(readme.includes('npm run build'), false);
    assert.equal(
      readme.includes('packages/core/examples/react-mesh-avatar-app'),
      false,
    );
  }
});
