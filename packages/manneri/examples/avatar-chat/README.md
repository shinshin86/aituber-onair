# Manneri Chat

[日本語](README.ja.md)

Chat with Miko and watch the meter rise as her replies start to repeat.
From the repository root, run the following commands and open the local URL
printed by Vite.

```sh
npm ci
npm -w @aituber-onair/manneri run example:avatar-chat
```

- Choose **Same topic** five times. Each question is different, but Miko
  keeps coming back to ramen. Her expression changes as the meter rises.
- Choose **New topic** three times to bring her back. Reset, then try
  **Same question again** three times to compare identical replies.
- **Play demo** starts a new conversation and plays the first sequence in
  about 30 seconds. Stop to take over. Reset or switch languages to start over.

The replies are scripted. Free text selects a reply by keyword or cycles
through fallback lines. Repeating the same input gets the same answer.
Everything runs locally with no API key, external requests or audio.
The sample uses `getStaleness()` on the transcript with `minMessageLength: 0`.
At 70 or above it displays the actual `generateDiversificationPrompt()`
output. No model receives that instruction.

Build with `npm -w @aituber-onair/manneri run example:avatar-chat:build`.

## Miko

Vite serves the [Core sample's avatar](../../../core/examples/react-mesh-avatar-app/public/avatar/)
from this checkout and includes it in the build. Chat and scoring still work
if WebGL 2 or the avatar is unavailable.

Miko © Yuki Shindo (AITuber OnAir). See the [asset terms](../../../core/examples/react-mesh-avatar-app/MIKO_ASSET_TERMS.md)
and [Miko Character Usage Guidelines](https://miko.aituberonair.com/#terms).
