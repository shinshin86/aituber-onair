# Manneri Chat

[日本語](README.ja.md)

With Manneri off, Miko keeps talking about ramen. Turn it on and she changes the subject herself.
From the repository root, run the following commands and open the local URL
printed by Vite.

```sh
npm ci
npm -w @aituber-onair/manneri run example:avatar-chat
```

Play the 40-second demo to compare peak and final scores for the same seven
questions. Stop at any point to take over. Switching modes keeps the transcript
and affects the next reply. Reset or change languages to clear the conversation.

Try the ramen questions with Manneri on. The chat shows the generated instruction
just before Miko changes the subject. Repeat the color question to hear a different
angle. Free text matches keywords or cycles through fallback lines. Scripted
replies simulate an LLM locally with no API key, external requests or audio.

Both modes score only Miko’s replies with `getStaleness(messages)`. Earlier
replies still count, so the score falls over several turns. The demo includes
short replies and sets the cooldown to zero for back-to-back interventions.
With Manneri on, check after adding the question and before choosing a reply.
For a real LLM, pass the instruction to your model like this.

```ts
import { ManneriDetector, type Message } from '@aituber-onair/manneri';

const detector = new ManneriDetector({
  language: 'en',
  repetitionRoles: ['assistant'],
  minMessageLength: 0,
  interventionCooldown: 0,
});

async function reply(messages: Message[], askLLM: (input: Message[]) => Promise<string>) {
  const input = [...messages];
  if (detector.shouldIntervene(messages)) {
    const { content } = detector.generateDiversificationPrompt(messages);
    input.unshift({ role: 'system', content });
  }
  return askLLM(input);
}
```

Build with `npm -w @aituber-onair/manneri run example:avatar-chat:build`.

## Miko

Vite serves the [Core sample's avatar](../../../core/examples/react-mesh-avatar-app/public/avatar/)
from this checkout and includes it in the build. Chat and scoring still work
if WebGL 2 or the avatar is unavailable.

Miko © Yuki Shindo (AITuber OnAir). See the [asset terms](../../../core/examples/react-mesh-avatar-app/MIKO_ASSET_TERMS.md)
and [Miko Character Usage Guidelines](https://miko.aituberonair.com/#terms).
