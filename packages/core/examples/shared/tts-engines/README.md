# Sample TTS engines

This registry supplies the menu, voices, numeric settings and option mapping
for in-browser speech engines across all Core React examples. Edit only the
TypeScript files here, then sync from the repository root. Each target sample
ships a standalone copy in `src/ttsEngines`. Keep this directory flat. The sync script copies only
`.ts` and `.tsx` files and removes stale entries inside the generated directory.

1. Follow `chibiTts.ts` and call `defineTtsEngine`. Use a unique engine ID,
   DOM prefix and storage keys. The first voice is the default. Numeric inputs
   store strings and start empty. Use `numericOption` in `toVoiceOptions` to
   omit invalid values and preserve zero. Pass through the speaker and include
   `onPlay` only when the caller supplies it. Use an engine `note` for download
   sizes, trust requirements or limitations that apply to every voice.
2. Import the definition in `index.ts` and append it to `ttsEngines` in menu
   order. Keep imports local or use dependencies available in each sample.
3. If a runtime is needed and it is on npm, add its package to each target
   sample, load it lazily, and configure Vite's `optimizeDeps` if required.
   Otherwise, import it from a URL pinned to a commit and disclose that in the
   `note`. Do not add Git or tarball URLs to `dependencies`: npm 12 refuses them
   by default, which breaks installation for everyone.
4. From the repository root, sync and verify the copies.

```sh
node scripts/sync-sample-tts-engines.mjs
node scripts/sync-sample-tts-engines.mjs --check
```

The shared behavior and settings UI are tested in `react-pngtuber-app`.
Update the expected menu order, field and voice checks there. Test each
sample's wiring and build every target. Include the generated copies in Git so
the starter template generator can pick them up.
