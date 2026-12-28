# Sample TTS engines

Edit the TypeScript files here. Each target sample ships a standalone copy in
`src/ttsEngines`. Keep this directory flat. The sync script copies only
`.ts` and `.tsx` files and removes stale entries inside the generated directory.

1. Follow `chibiTts.ts` and call `defineTtsEngine`. Use a unique engine ID,
   DOM prefix and storage keys. The first voice is the default. Numeric inputs
   store strings and start empty. Convert them in `toVoiceOptions` and pass
   through the speaker and playback callback.
2. Import the definition in `index.ts` and append it to `ttsEngines` in menu
   order. Keep imports local or use dependencies available in each sample.
3. If a runtime is needed, add its package to each target sample. Load it
   lazily and configure Vite's `optimizeDeps` if the runtime requires it.
4. From the repository root, sync and verify the copies.

```sh
node scripts/sync-sample-tts-engines.mjs
node scripts/sync-sample-tts-engines.mjs --check
```

Run the sample tests and build. Include the generated copies in Git so the
starter template generator can pick them up.
