# Repository Guidelines

## Project Structure & Modules
- Monorepo via npm workspaces under `packages/*` with `src`, `tests`, `images`, `dist`, and `examples` per package.
- Key packages: `core` (integration/orchestration), `chat` (LLM providers), `voice` (TTS engines), `manneri` (conversation pattern detection), `bushitsu-client` (WebSocket + React hooks), `kizuna` (relationship/points).
- Each package is usable independently; import from package entry points, not `dist`.

## Architecture Overview (from CLAUDE.md)
- Event‑driven core with strong typing: AITuberOnAirCore (orchestrator), ChatProcessor (LLM flow), MemoryManager (auto‑summarization to avoid token bloat).
- Chat abstracts OpenAI/Claude/Gemini under a unified interface; Voice supports multiple TTS engines with emotion cues; packages avoid tight coupling.
- Cross‑runtime focus (browser/Node/Bun/Deno). Optional Node audio: `speaker` or `play-sound`.

## Build, Test, and Development
- Install: `npm ci`
- Build all: `npm run build --workspaces` (CI builds in dependency order on Node 20)
- Build one: `npm -w @aituber-onair/chat run build`
- Test all: `npm run test --workspaces` (watch: `npm -w @aituber-onair/core run test:watch`)
- Lint/Format: `npm run lint --workspaces` • `npm run fmt --workspaces` (check: `fmt:check`)
- Type check (per pkg): `npm -w <name> run typecheck`
- After any code fix/change, always run `fmt`, `build`, then `test` for the affected scope before completing the task.

## Definition of Done (DoD)
- Before push/PR, always run the following repository-wide commands in this order and ensure all pass:
  - `npm run fmt`
  - `npm run lint`
  - `npm run test`
  - `npm run build`

## Coding Style & Naming
- TypeScript + Biome (2‑space indent, single quotes, 80‑char width). Code/comments in English.
- Use barrel exports (`index.ts`) to define public API; minimize external deps.
- Tests live in `tests` with `*.test.ts` naming.
- Docs: when naming a specific model/provider as an exception, state the
  general rule first (which group and why), then the current instances.

## Testing Guidelines
- Framework: Vitest (jsdom where browser APIs are needed).
- Prefer AAA pattern and focused unit tests; include environment differences (browser vs Node).
- Coverage: `npm -w <name> run test:coverage`.

## Visual Verification
- For UI, animation, image, video, or audio changes, verify the result in the
  rendered or played output and report the observed evidence.
- For avatar motion or physics changes, reload the app without touching its
  settings at least three times and observe at least 10 seconds of motion after
  each reload. Capture consecutive frames that include the first three seconds
  and confirm there are no startup-only motion spikes before reporting
  completion.

## Starter / CLI Smoke Testing
- When smoke testing generated starter projects, create the project outside the
  repository or in a package-local ignored `tmp/` directory. Prefer an
  OS-managed temporary directory for dependency-isolation checks.
- Use a dedicated npm cache for each starter smoke test via `npm_config_cache`.
  Avoid reusing the repository npm cache or a cache nested inside an existing npm
  workspace when validating fresh installs.
- Keep generated starter paths and cache paths generic in notes and commits; do
  not record machine-specific absolute paths, user names, or other local
  environment details.
- For `create-aituber-onair` template validation, test the packaged CLI flow
  from a local tarball, then run the generated app's normal user-facing steps:
  `npm install`, `npm run build`, and `npm run dev` when applicable.
- If a fresh starter install fails with native or optional dependency version
  mismatches, first retry in an isolated temporary directory with a fresh npm
  cache before changing template dependencies. Monorepo/workspace context and
  stale caches can affect GitHub dependencies and optional binary packages.

## Commit & Pull Requests
- Conventional Commits: `feat(core): ...`, `fix(manneri): ...`, `test(voice): ...`.
- PRs: clear description, linked issues, screenshots for example/UI changes.
- Must pass CI, lint/format, tests. Keep per-package CHANGELOG and version bumps in sync; do not add files under `.changeset/`. Do not publish locally—CI handles releases; never commit `dist` or secrets.
- **Version bump commits must include `package-lock.json` and dependent `package.json` range updates.** All packages use `0.x` versioning, so `^0.x.y` does NOT span minor bumps (e.g. `^0.22.0` excludes `0.23.0`). Omitting these causes `npm ci` to fail in CI. Always run `npm install --package-lock-only` then `npm ci` before committing.

## Release Notes / Process
- Applies to all packages: do not use the Changeset CLI or create `.changeset/*` files.
- For releases, update each package’s `CHANGELOG.md` and `package.json` manually (align dependent version ranges as needed).
- Refer to `README.md` for the current release flow; when in doubt, re-read it before acting.
- Never bump a package and its workspace dependency in the same PR (currently `chat`/`voice` with `core`, and `chat` with `agent`/`noise`), even for patches. Parallel publishing makes the dependent's `prepublishOnly` build fail while the dependency rebuilds. Release the dependency first, confirm it on npm, then bump the dependent in a separate PR. CI enforces this via `npm run check:release-order`, and a repository ruleset makes it a required status check on `main` (no bypass), so a failing PR cannot be merged.
### Release Flow & Failure Recovery
- `release.yml` runs `changesets/action@v1` with `createGithubReleases: true`.
- On merge to `main`, it publishes updated packages to npm, creates tags like `@aituber-onair/<pkg>@x.y.z`, and creates GitHub Releases **only for packages published in that run**.
- `prerelease-next.yml` only updates the `next` prerelease; it does not create stable releases.
- If the release CI fails after some packages were published, re-running will skip already-published packages and only publish the remaining ones; missing GitHub Releases must be created manually.
- Manual recovery (when a Release is missing): ensure the tag exists, then create the Release with changelog notes (e.g., `gh release create "@aituber-onair/chat@0.10.0" -t "@aituber-onair/chat v0.10.0" -F /tmp/chat-0.10.0.md`).

## Security & Configuration
- Never hardcode API keys (OpenAI/Gemini/etc). Use environment variables; `.env*` stays untracked.
- Preserve backwards‑compatible exports; treat `dist` as build output only.
- For `@aituber-onair/chat` Agent SDK providers exposed through
  `@aituber-onair/chat/agent`, keep provider SDK packages such as
  `@openai/codex-sdk`, `@anthropic-ai/claude-agent-sdk`, and
  `@github/copilot-sdk` out of repository/package dependencies. Load them
  dynamically and require consuming runtime apps to install only the SDK they
  use.

## Agent Skills Usage
- Use the shared skill guide in `docs/agent-skills.md`.
- For any LLM/TTS model or provider addition/update, first read
  `docs/agent-model-provider-guidelines.md`. Do not add a model/provider to
  supported lists unless the exact endpoint family, request shape, response
  shape, capabilities, and user configuration path are documented or
  live-verified.
- Skills:
  - `research-chat-models`
  - `add-chat-model`
  - `add-tts-provider`
  - `sync-core-after-chat-upgrade`
  - `wrap-tts-as-openai-compatible`
  - `connect-colab-local-tts`
  - `connect-colab-local-llm`
  - `create-pngtuber-avatar-states`
- Canonical skill sources:
  - `skills/research-chat-models/SKILL.md`
  - `skills/add-chat-model/SKILL.md`
  - `skills/add-tts-provider/SKILL.md`
  - `skills/sync-core-after-chat-upgrade/SKILL.md`
  - `skills/wrap-tts-as-openai-compatible/SKILL.md`
  - `skills/connect-colab-local-tts/SKILL.md`
  - `skills/connect-colab-local-llm/SKILL.md`
  - `skills/create-pngtuber-avatar-states/SKILL.md`
- Claude Code mirror paths:
  - `.claude/skills/research-chat-models/SKILL.md`
  - `.claude/skills/add-chat-model/SKILL.md`
  - `.claude/skills/add-tts-provider/SKILL.md`
  - `.claude/skills/sync-core-after-chat-upgrade/SKILL.md`
  - `.claude/skills/wrap-tts-as-openai-compatible/SKILL.md`
  - `.claude/skills/connect-colab-local-tts/SKILL.md`
  - `.claude/skills/connect-colab-local-llm/SKILL.md`
  - `.claude/skills/create-pngtuber-avatar-states/SKILL.md`
- When asked to find recently released or newly API-available models for existing providers, first follow `skills/research-chat-models/SKILL.md`, then use `skills/add-chat-model/SKILL.md` for any selected models the user wants implemented.
- When a model ID is already specified and the request is to add/support that model, follow `skills/add-chat-model/SKILL.md` and the hard gates in `docs/agent-model-provider-guidelines.md`; do not run a broad provider discovery sweep.
- When requests match "add a TTS provider", "support <provider> TTS", "add voice provider", or "update supported voice providers", follow `skills/add-tts-provider/SKILL.md` and the hard gates in `docs/agent-model-provider-guidelines.md`.
- When Core propagation is requested, verify that the target
  `@aituber-onair/chat` version is published to npm first. If the Chat change
  is still in progress, complete its separate release before handling Core
  exports/examples in another PR. A chat-model request alone includes chat's
  own examples, not Core examples. This order also applies when both packages
  were requested together.
- When requests ask to apply a published chat upgrade to core/examples, follow
  `skills/sync-core-after-chat-upgrade/SKILL.md`.
- For Core React samples, add in-browser TTS engines to
  `packages/core/examples/shared/tts-engines` and register them in its `index.ts`.
  Run `node scripts/sync-sample-tts-engines.mjs` from the repository root, then
  verify with `node scripts/sync-sample-tts-engines.mjs --check`.
- When propagating `@aituber-onair/voice` upgrades into `@aituber-onair/core`,
  do not stop at core exports or the React basic example. Check and update all
  core React examples that expose TTS settings:
  `packages/core/examples/react-basic`,
  `packages/core/examples/react-pngtuber-app`,
  `packages/core/examples/react-media-avatar-app`,
  `packages/core/examples/react-mesh-avatar-app`,
  `packages/core/examples/react-single-image-avatar-app`,
  `packages/core/examples/react-pet-app`,
  `packages/core/examples/react-vrm-app`,
  `packages/core/examples/react-live2d-app`,
  `packages/core/examples/react-purupuru-app`,
  `packages/core/examples/react-inochi2d-app`, and
  `packages/core/examples/react-psd-app`. For each provider, verify the
  engine selector, persisted settings type/defaults, settings UI,
  `VoiceServiceOptions` wiring, README mention, lockfile metadata, and example
  build. Cloud voice providers that expose voice-list APIs should provide a
  selectable voice list instead of requiring users to type opaque voice IDs. The
  Node newsdesk example (`packages/core/examples/node-newsdesk`) passes
  `VoiceServiceOptions` through unchanged and has no engine selector or
  persisted settings, so a voice upgrade only needs the embedded-core lockfile
  refresh, plus a README touch-up when a sample or doc names a specific engine.
- When requests match "wrap a TTS engine as OpenAI-compatible", "build an OpenAI-compatible speech server", "expose <provider> as `/v1/audio/speech`", or "set up a Colab TTS compatibility server", follow `skills/wrap-tts-as-openai-compatible/SKILL.md`.
- For `wrap-tts-as-openai-compatible`, first classify the upstream TTS as direct Python API, CLI/file-output, or internal runtime plus save helper, then validate the wrapper from `@aituber-onair/voice` when applicable.
- Prefer this skill for practical local TTS engines that cleanly support one-shot WAV generation. Do not force research-first or streaming-first systems into this workflow.
- When requests match "connect Colab local TTS", "launch local-tts-on-google-colab", "use Colab MCP Go for TTS", or "try a Colab OpenAI-compatible TTS URL from `@aituber-onair/voice`", follow `skills/connect-colab-local-tts/SKILL.md`.
- When requests match "connect Colab local LLM", "launch vLLM on Colab",
  "serve GGUF with llama.cpp on Colab", "use Colab MCP Go for a local LLM", or
  "validate a Colab OpenAI-compatible chat endpoint from a Core sample", follow
  `skills/connect-colab-local-llm/SKILL.md`.
- For `connect-colab-local-llm`, collect `backend` (default `vllm`; infer
  `llama.cpp` for GGUF), required `model_id`, and optional
  `served_model_name`, `model_revision`, `vllm_version`, `cuda_variant`,
  `llama_cpp_revision`, `gguf_filename`, `cloudflared_version`,
  `core_example`, `test_prompt`, `exposure`, and backend runtime settings. A
  loopback-only diagnostic may omit API authentication. Before opening a
  cloudflared Quick Tunnel, generate a random per-session API key automatically
  so the user only needs to paste the endpoint, model, and key into Core. Quick
  Tunnel streaming must pass the live compatibility probe in every session; do
  not fall back to ngrok.
- When requests ask to create PNGTuber avatar state images, generate mouth/eye open-close variants, split a 2x2 avatar sheet, remove avatar backgrounds, or align avatar state images, follow `skills/create-pngtuber-avatar-states/SKILL.md`.
- If required inputs are missing, collect: `provider`, `model_id`, `model_const_name`, `display_name`, `supports_vision`, and optional `bump_version` (default `false`; set `true` only when release/version work is explicitly requested).
- For `add-tts-provider`, collect missing inputs: `engine_type`, `engine_class_name`, `display_name`, `provider_kind`, `default_speaker`, `requires_api_key`, `supports_emotion`, and `option_fields`, plus optional `default_api_url`, `examples_scope`, and `bump_version` (default `false`; set `true` only when release/version work is explicitly requested).
- After finishing `add-chat-model`, report the Chat result. If relevant,
  mention that Core propagation is separate work after the Chat release; do
  not offer to start `sync-core-after-chat-upgrade` immediately.
- Keep skill copies synchronized when updating procedures.
