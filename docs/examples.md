# Examples

[日本語版はこちら](./examples.ja.md)

<p align="center">
  <img src="./images/examples-cover-miko.png" alt="AITuber OnAir Examples" width="840" />
</p>

AITuber OnAir includes full app examples and smaller package examples. If you
are new to the project, start with one full AI VTuber app first, then move down
to the package examples when you need lower-level integration.

## Recommended Path

- Start with
  [`packages/core/examples/react-pngtuber-app`](../packages/core/examples/react-pngtuber-app)
  if this is your first AITuber OnAir project.
- Use
  [`packages/core/examples/react-vrm-app`](../packages/core/examples/react-vrm-app)
  if you want a 3D avatar with VRM assets.
- Use
  [`packages/core/examples/react-pet-app`](../packages/core/examples/react-pet-app)
  if you want a small animated pet that reacts to chat state.
- Use
  [`packages/core/examples/react-live2d-app`](../packages/core/examples/react-live2d-app)
  if you already have Live2D model assets.
- Use
  [`packages/core/examples/react-purupuru-app`](../packages/core/examples/react-purupuru-app)
  if you want a 2D avatar with hair physics and rich idle motion out of the box.
- Use
  [`packages/core/examples/react-inochi2d-app`](../packages/core/examples/react-inochi2d-app)
  if you want an experimental Inochi2D avatar with a prebuilt runtime.
- Use
  [`packages/core/examples/react-psd-app`](../packages/core/examples/react-psd-app)
  if you want a PSDTool-style or Anime2.5DRig-compatible 2D tachie avatar from
  a single PSD file.
- Use
  [`packages/core/examples/react-single-image-avatar-app`](../packages/core/examples/react-single-image-avatar-app)
  if you want one image to move with TTS audio instead of swapping mouth
  states.
- Use
  [`packages/core/examples/react-media-avatar-app`](../packages/core/examples/react-media-avatar-app)
  to switch images, GIFs or videos with response emotions.
- Use
  [`packages/core/examples/react-mesh-avatar-app`](../packages/core/examples/react-mesh-avatar-app)
  if you want one illustration to move Live2D-style with mesh deformation.
- Use package examples when you want to embed chat, voice, memory, or streaming
  behavior into an existing application.

## Full AI VTuber Apps

### PNGTuber App

<p align="center">
  <img src="../packages/core/examples/react-pngtuber-app/images/react-pngtuber-app.png" alt="PNGTuber example app" width="720" />
</p>

Path:
[`packages/core/examples/react-pngtuber-app`](../packages/core/examples/react-pngtuber-app)

Best for a first local setup. It uses 2D PNG avatar states and drives lip sync
from actual audio output volume.

```bash
cd packages/core/examples/react-pngtuber-app
npm install
npm run dev
```

### PuruPuru PNGTuber App

<p align="center">
  <img src="../packages/core/examples/react-purupuru-app/images/react-purupuru-app.png" alt="PuruPuru PNGTuber example app" width="720" />
</p>

Path:
[`packages/core/examples/react-purupuru-app`](../packages/core/examples/react-purupuru-app)

Best when you want a lively 2D avatar without preparing tracking or 3D assets.
It loads a single-file `.purupuru` avatar package and drives idle motion,
blinking, audio lip-sync, hair spring physics, idle gaze turns, and
emotion-driven reactions. Miko, the official AITuber OnAir character, is
bundled as the default avatar. The `.purupuru` avatar format was created by
rotejin in [PuruPuruPNGTuber](https://github.com/rotejin/PuruPuruPNGTuber);
this example is an AITuber-oriented reimplementation.

```bash
cd packages/core/examples/react-purupuru-app
npm install
npm run dev
```

### Inochi2D App (experimental)

<p align="center">
  <img src="../packages/core/examples/react-inochi2d-app/images/react-inochi2d-app.png" alt="Inochi2D example app" width="720" />
</p>

Path:
[`packages/core/examples/react-inochi2d-app`](../packages/core/examples/react-inochi2d-app)

Best for trying Inochi2D avatars. It renders an Inochi2D model on a WebGL stage
using a prebuilt Inochi2D runtime and drives mouth movement from audio output
volume. It bundles the Aka Inochi2D model for first-run display, and you can
also load a local `.inx` / `.inp` file or register another model in
`public/inochi2d/manifest.json`.

```bash
cd packages/core/examples/react-inochi2d-app
npm install
npm run dev
```

### Pet App

<p align="center">
  <img src="../packages/core/examples/react-pet-app/images/react-pet-app.jpg" alt="Pet example app" width="720" />
</p>

Path:
[`packages/core/examples/react-pet-app`](../packages/core/examples/react-pet-app)

Best for a lightweight animated companion. It renders a Codex Pet-compatible
spritesheet, moves the pet around the stage, and switches animations from chat
state, reply mood, and real-time audio volume.

```bash
cd packages/core/examples/react-pet-app
npm install
npm run dev
```

### VRM App

<p align="center">
  <img src="../packages/core/examples/react-vrm-app/images/react-vrm-app.png" alt="VRM example app" width="720" />
</p>

Path:
[`packages/core/examples/react-vrm-app`](../packages/core/examples/react-vrm-app)

Best for 3D avatar projects. It renders a VRM model, supports optional idle
VRMA animation, and includes camera controls.

```bash
cd packages/core/examples/react-vrm-app
npm install
npm run dev
```

### Live2D App

<p align="center">
  <img src="../packages/core/examples/react-live2d-app/images/react-live2d-app-hiyori.png" alt="Live2D example app with Hiyori Momose" width="720" />
</p>

<p align="center">
  <small>
    Live2D sample model: Hiyori Momose. Illustration: Kani Biimu;
    Modeling: Live2D Inc. This content uses sample data owned and copyrighted
    by Live2D Inc. See
    <a href="https://www.live2d.com/en/learn/sample/">Live2D Sample Data</a>.
  </small>
</p>

Path:
[`packages/core/examples/react-live2d-app`](../packages/core/examples/react-live2d-app)

Best when you already have Live2D assets. The example loads a local Live2D model
folder and drives mouth movement from audio output volume. Live2D model assets
are not bundled.

```bash
cd packages/core/examples/react-live2d-app
npm install
npm run dev
```

### PSD Tachie App

<p align="center">
  <img src="../packages/core/examples/react-psd-app/images/react-psd-app.webp" alt="PSD Tachie example app" width="720" />
</p>

Path:
[`packages/core/examples/react-psd-app`](../packages/core/examples/react-psd-app)

Best when you want to load a PSDTool-style or Anime2.5DRig-compatible 2D tachie
avatar from one PSD file. It composites PSD layers on canvas, drives mouth and
eye layers with lip-sync and blinking, and includes a bundled Miko motion
sample that works with zero setup.

```bash
cd packages/core/examples/react-psd-app
npm install
npm run dev
```

### Single Image Avatar App

<p align="center">
  <img src="../packages/core/examples/react-single-image-avatar-app/images/react-single-image-avatar-app.png" alt="Single Image Avatar example app" width="720" />
</p>

Path:
[`packages/core/examples/react-single-image-avatar-app`](../packages/core/examples/react-single-image-avatar-app)

Uses one PNG or JPG and maps real TTS output volume to whole-image motion.
Choose Bounce for jumps and landing squash, or Puppet Wobble for a gentler
side-to-side spring motion. The example includes illustration and felt-puppet
Miko images. A built-in preview works without an API key or configured TTS
engine.

```bash
cd packages/core/examples/react-single-image-avatar-app
npm install
npm run dev
```

### Media Avatar App

<p align="center">
  <img src="../packages/core/examples/react-media-avatar-app/images/react-media-avatar-app.png" alt="Media Avatar example app" width="720" />
</p>

Display images, animated GIFs or looping muted videos for six response emotions.
The example includes four GIFs and saves uploads in IndexedDB. See
[`packages/core/examples/react-media-avatar-app`](../packages/core/examples/react-media-avatar-app).

```bash
cd packages/core/examples/react-media-avatar-app
npm install
npm run dev
```

### Mesh Avatar App

<p align="center">
  <img src="../packages/core/examples/react-mesh-avatar-app/images/react-mesh-avatar-app.png" alt="Mesh Avatar example app" width="720" />
</p>

Path:
[`packages/core/examples/react-mesh-avatar-app`](../packages/core/examples/react-mesh-avatar-app)

Animates one illustration Live2D-style with WebGL2 mesh deformation: head
turns, breathing, blinking, gaze, hair sway, idle and reaction motions, lip
sync from TTS audio, and emotion-driven expressions. Miko in a qipao is
bundled, and you can load a `.mavatar` exported from
[Mesh Avatar Studio](https://github.com/shinshin86/mesh-avatar-studio). A
speech preview works without an API key.

```bash
cd packages/core/examples/react-mesh-avatar-app
npm install
npm run dev
```

## Core Examples

- [`packages/core/examples/react-basic`](../packages/core/examples/react-basic):
  full React chat integration with multi-provider LLMs, TTS engines, tool
  calling, MCP, and image chat.
- [`packages/core/examples/coding-agent`](../packages/core/examples/coding-agent):
  example of using AITuber OnAir Core with a coding-agent style workflow.
- [`packages/core/examples/node-newsdesk`](../packages/core/examples/node-newsdesk):
  Node.js pipeline from source text through Core chat and voice to a chaptered
  vertical news video. One folder supports seven avatar types via `--avatar`:
  PNGTuber, Purupuru, Mesh, VRM, Live2D, Inochi2D, and PSD (static or motion).
- [`packages/core/examples/node-biim-explainer`](../packages/core/examples/node-biim-explainer):
  Generates biim-style MP4 explainers from a JSON timeline, with one or two characters,
  timed video/image slots, information panels, and paged subtitles. Includes schema
  validation, timeline planning, PNG previews, and a server-free sine sample.
- [`packages/core/examples/node-yukkuri-explainer`](../packages/core/examples/node-yukkuri-explainer):
  Node.js pipeline that renders a two-character "yukkuri" explainer video
  (1920x1080) from a JSON dialogue script. Each speaker has its own voice
  through Core, subtitle color, blinking, and mouth flaps; the sample works
  with sine tones or AquesTalkPlayer through aqtpserver.

## Chat Examples

- [`packages/chat/examples/node-basic`](../packages/chat/examples/node-basic):
  Node.js examples for basic chat, provider-specific calls, vision, tool
  calling, and streaming. Providers whose APIs cannot be called directly from
  the browser are also tried here — currently that is only Sakana AI Fugu
  (`sakana-example.js`), whose API does not allow browser CORS requests.
- [`packages/chat/examples/react-basic`](../packages/chat/examples/react-basic):
  browser-based React chat usage. Providers whose APIs cannot be called
  directly from the browser are shown disabled in this example — currently
  that is only Sakana AI — and can be tried from node-basic or through your
  own backend proxy instead.
- [`packages/chat/examples/local-llm-cli`](../packages/chat/examples/local-llm-cli):
  interactive CLI for local or self-hosted OpenAI-compatible LLM servers.
  See the [local LLM guide](local-llm.md) for server and browser setup.
- [`packages/chat/examples/agent-providers`](../packages/chat/examples/agent-providers):
  examples for Agent SDK backed providers such as Codex, Claude, and Copilot,
  including an experimental Codex character chat CLI.
- [`packages/chat/examples/character-agent`](../packages/chat/examples/character-agent):
  secretary-style character agent with tools, JSON storage, and tests.
- [`packages/chat/examples/compat-probe`](../packages/chat/examples/compat-probe):
  compatibility probe for OpenAI-compatible chat endpoints.
- [`packages/chat/examples/mock-openai-server`](../packages/chat/examples/mock-openai-server):
  mock OpenAI-compatible server for local testing.
- [`packages/chat/examples/discord-bot`](../packages/chat/examples/discord-bot):
  Discord bot example.
- [`packages/chat/examples/slack-bot`](../packages/chat/examples/slack-bot):
  Slack bot example.
- [`packages/chat/examples/gas-basic`](../packages/chat/examples/gas-basic):
  Google Apps Script chat example, including a Google Forms → Gmail draft
  recipe with OpenAI.

## Voice Examples

- [`packages/voice/examples/node-basic`](../packages/voice/examples/node-basic):
  Node.js TTS examples for OpenAI-compatible speech, VOICEVOX, Aivis Speech,
  Aivis Cloud, VoicePeak, and audio playback checks.
- [`packages/voice/examples/react-basic`](../packages/voice/examples/react-basic):
  browser-based React TTS app with engine switching and provider-specific
  settings.
- [`packages/voice/examples/bun-basic`](../packages/voice/examples/bun-basic):
  Bun runtime TTS examples.
- [`packages/voice/examples/deno-basic`](../packages/voice/examples/deno-basic):
  Deno runtime TTS examples.

## Bushitsu Client Examples

- [`packages/bushitsu-client/examples/react-basic`](../packages/bushitsu-client/examples/react-basic):
  React WebSocket chat client usage.
- [`packages/bushitsu-client/examples/node-basic`](../packages/bushitsu-client/examples/node-basic):
  Node.js WebSocket chat client usage.
- [`packages/bushitsu-client/examples/gas-send-only`](../packages/bushitsu-client/examples/gas-send-only):
  Google Apps Script send-only example.

## Manneri Examples

- [`packages/manneri/examples/avatar-chat`](../packages/manneri/examples/avatar-chat):
  compare scripted replies to the same questions with Manneri off and on. Watch Miko notice repetition and change the subject.
- [`packages/manneri/examples/draft-review-basic`](../packages/manneri/examples/draft-review-basic):
  check a draft reply for repetition before sending.

## Kizuna Examples

- [`packages/kizuna/examples/kizuna-sample`](../packages/kizuna/examples/kizuna-sample):
  browser lab that explains points, warmth, continuity, bond stages, simulated
  time, and LLM context output for each viewer. Relationship bars and change
  notifications make each interaction visible.
- [`packages/kizuna/examples/chat-bond-sample`](../packages/kizuna/examples/chat-bond-sample):
  one-to-one browser chat with scripted replies and no LLM or TTS. Each exchange
  updates points, warmth, the relationship stage, an animated intimacy bar, and
  an SVG history graph.
- [`packages/core/examples/react-pngtuber-app`](../packages/core/examples/react-pngtuber-app):
  optional Kizuna integration for form, YouTube, and Twitch conversations. It
  records messages and response emotions, adds the current relationship context
  to the system prompt, and shows top-right relationship notifications.
- [`packages/noise/examples/noise-session-sample`](../packages/noise/examples/noise-session-sample):
  uses Kizuna's normalized relationship value to control Noise relationship
  gates, with a manual override for diagnostics.

## Comment Intelligence Examples

- [`packages/comment-intelligence/examples/avatar-chat-sample`](../packages/comment-intelligence/examples/avatar-chat-sample):
  send a comment and see the verdict, reason and avatar reaction in the browser.
- [`packages/comment-intelligence/examples/live-comment-filter-sample`](../packages/comment-intelligence/examples/live-comment-filter-sample):
  browser example for filtering live comments before sending selected comments
  to an LLM.

## Starter Templates

<p align="center">
  <img src="../packages/create-aituber-onair/images/create-aituber-onair.png" alt="create-aituber-onair" width="520" />
</p>

Use `create-aituber-onair` when you want a clean project outside this monorepo:

```bash
npm create aituber-onair@latest my-aituber
```

The CLI includes ten templates: PNGTuber, VRM, Live2D, Pet, PuruPuru, PSD,
Inochi2D, Media Avatar, Mesh Avatar, and Single Image Avatar. See
[Quickstart](./quickstart.md) for the recommended first run.
