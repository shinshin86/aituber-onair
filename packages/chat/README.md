# @aituber-onair/chat

![@aituber-onair/chat logo](https://github.com/shinshin86/aituber-onair/raw/main/packages/chat/images/aituber-onair-chat.png)

Chat and LLM API integration library for AITuber OnAir. This package provides a unified interface for interacting with various AI chat providers including OpenAI, OpenAI-compatible, Claude, Gemini, Gemini Nano (Chrome built-in AI), OpenRouter, Z.ai, xAI, Kimi, DeepSeek, Mistral, Sakana AI, Sarashina, PLaMo, Voight, and Agent SDK providers.

## Features

- 🤖 **Multiple AI Provider Support**: OpenAI, OpenAI-compatible, Claude (Anthropic), Google Gemini, Gemini Nano (Chrome built-in AI), OpenRouter, Z.ai, xAI, Kimi, DeepSeek, Mistral, Sakana AI, Sarashina, PLaMo, Voight, and Agent SDK providers
- 🔄 **Unified Interface**: Consistent API across different providers
- 🛠️ **Tool/Function Calling**: Support for AI function calling with automatic iteration
- 💬 **Streaming Responses**: Real-time streaming chat responses
- 🖼️ **Vision Support**: Process images with vision-enabled models
- 📝 **Emotion Detection**: Extract emotions from AI responses
- 🎯 **Response Length Control**: Configure response lengths with presets or custom token limits
- 🔌 **Model Context Protocol (MCP)**: Support for MCP servers
- 🧩 **Agent SDK Providers**: Optional `@aituber-onair/chat/agent` entry for agent SDK providers without adding agent SDK packages to the default install

## Installation

```bash
npm install @aituber-onair/chat
```

## UMD Build (Browser/GAS)

This package ships ESM/CJS by default. For environments without bundlers (browsers via script tag, Google Apps Script), a UMD/IIFE bundle is available.

- Global name: `AITuberOnAirChat`
- Files: `dist/umd/aituber-onair-chat.js`, `dist/umd/aituber-onair-chat.min.js`

Build UMD locally (in the monorepo):

```bash
# Install deps at repo root
npm ci

# Build for chat only
npm -w @aituber-onair/chat run build
```

### Browser via UMD

```html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <script src="/dist/umd/aituber-onair-chat.min.js"></script>
  </head>
  <body>
    <script>
      const chat = AITuberOnAirChat.ChatServiceFactory.createChatService('openai', {
        apiKey: 'your-api-key'
      });
      // Streaming is available in browsers
    </script>
  </body>
  </html>
```

### Google Apps Script (GAS)

GAS does not support streaming or the Fetch API natively. Use the provided adapter and the non‑streaming helper.

Steps:
- Build UMD and copy `dist/umd/aituber-onair-chat.min.js` into your GAS project as a script file (e.g., `lib.gs`). With clasp, place it under the project folder and push.
- Create another file (e.g., `main.js`) and use the following snippet:

```javascript
async function testChat() {
  // Install fetch backed by UrlFetchApp
  AITuberOnAirChat.installGASFetch();

  const chat = AITuberOnAirChat.ChatServiceFactory.createChatService('openai', {
    apiKey: PropertiesService.getScriptProperties().getProperty('OPENAI_API_KEY')
  });

  const text = await AITuberOnAirChat.runOnceText(chat, [
    { role: 'user', content: 'Hello!' }
  ]);

  Logger.log(text);
}
```

Notes:
- GAS runtime: V8. No streaming; prefer `chatOnce(..., false)` or `runOnceText`.
- Set your API key in Script Properties: `OPENAI_API_KEY`.
- See `packages/chat/examples/gas-basic` for a working example. The Apps Script manifest (`appsscript.json`) is optional; modern projects default to V8. Add one only if you need custom settings (e.g., time zone).

## Agent SDK Providers

For agent SDKs such as Codex SDK, Claude Agent SDK, Copilot SDK, and Cursor SDK,
use the separate `@aituber-onair/chat/agent` entry point:

```typescript
import { createAgentChatService } from '@aituber-onair/chat/agent';
```

This entry is not part of the browser/GAS UMD build. It loads agent SDK packages
dynamically, so install only the agent SDK package used by your JavaScript runtime application:

```bash
npm install @aituber-onair/chat @openai/codex-sdk
# or
npm install @aituber-onair/chat @anthropic-ai/claude-agent-sdk
# or
npm install @aituber-onair/chat @github/copilot-sdk
# or (requires Node.js 22.13+)
npm install @aituber-onair/chat @cursor/sdk
```

Minimal Codex SDK example:

```typescript
import { createAgentChatService } from '@aituber-onair/chat/agent';

const chatService = createAgentChatService('codex-sdk', {
  workingDirectory: process.cwd(),
  skipGitRepoCheck: true,
});

const messages = [
  {
    role: 'system',
    content:
      'You are a friendly AI avatar for a live chat. Reply warmly and concisely.',
  },
  { role: 'user', content: 'I am working on a TypeScript library tonight.' },
  {
    role: 'assistant',
    content: 'Nice. I can keep the conversation light while you work.',
  },
  {
    role: 'user',
    content: 'What drink would you recommend for a late-night coding session?',
  },
];

const response = await chatService.chatOnce(messages, false);

console.log(response);
```

For Claude Agent SDK:

```typescript
import { createAgentChatService } from '@aituber-onair/chat/agent';

const chatService = createAgentChatService('claude-agent-sdk', {
  workingDirectory: process.cwd(),
  maxTurns: 1,
});

const messages = [
  {
    role: 'system',
    content:
      'You are a friendly AI avatar for a live chat. Reply warmly and concisely.',
  },
  { role: 'user', content: 'I am working on a TypeScript library tonight.' },
  {
    role: 'assistant',
    content: 'Nice. I can keep the conversation light while you work.',
  },
  {
    role: 'user',
    content: 'What drink would you recommend for a late-night coding session?',
  },
];

const response = await chatService.chatOnce(messages, false);

console.log(response);
```

Claude Agent SDK is run as a text-chat provider with built-in tools disabled by
default. Eligible Claude subscription plans can use Agent SDK monthly credits
starting June 15, 2026; API-key based Developer Platform usage remains
pay-as-you-go.

For Copilot SDK:

```typescript
import { createAgentChatService } from '@aituber-onair/chat/agent';

const chatService = createAgentChatService('copilot-sdk', {
  model: 'gpt-4.1',
});

const messages = [
  {
    role: 'system',
    content:
      'You are a friendly AI avatar for a live chat. Reply warmly and concisely.',
  },
  { role: 'user', content: 'I am working on a TypeScript library tonight.' },
  {
    role: 'assistant',
    content: 'Nice. I can keep the conversation light while you work.',
  },
  {
    role: 'user',
    content: 'What drink would you recommend for a late-night coding session?',
  },
];

const response = await chatService.chatOnce(messages, false);

console.log(response);
```

Copilot SDK requires a permission request handler when creating a session. This
package defaults to denying SDK-managed tool execution for safety. If your
application wants to allow it, pass `onPermissionRequest` explicitly.

```typescript
const chatService = createAgentChatService('copilot-sdk', {
  model: 'gpt-4.1',
  onPermissionRequest: () => ({ kind: 'approve-once' }),
});
```

For Cursor SDK (Node.js 22.13+):

```typescript
import { createAgentChatService } from '@aituber-onair/chat/agent';

const chatService = createAgentChatService('cursor-sdk', {
  apiKey: process.env.CURSOR_API_KEY,
  workingDirectory: process.cwd(),
});

const response = await chatService.chatOnce(
  [{ role: 'user', content: 'Say hello in one sentence.' }],
  false,
);

console.log(response);
```

Authenticate once during setup with `Cursor.auth.login()`, set
`CURSOR_API_KEY`, or pass `apiKey` as shown above. Cursor CLI `agent login` does
not populate the SDK authentication store. Cursor SDK usage is billed to the
Cursor plan. This provider passes `tools: []` and `settingSources: []`, and does
not support tools, vision, or MCP. The default model id is `default`, which
`Cursor.models.list()` returns as Cursor's Auto option. To use another model,
set `model` to an id returned by `Cursor.models.list()`.

Authenticate the corresponding SDK locally before using these providers. If the
SDK package is missing or authentication is not ready, the provider throws an
error at runtime with the original SDK error details.

## Usage

### Basic Chat

```typescript
import { ChatServiceFactory, ChatServiceOptions } from '@aituber-onair/chat';

// Create a chat service
const options: ChatServiceOptions = {
  apiKey: 'your-api-key',
  model: 'gpt-4' // optional, uses provider default if not specified
};

const chatService = ChatServiceFactory.createChatService('openai', options);

// Process a simple chat
const messages = [
  { role: 'system', content: 'You are a helpful assistant.' },
  { role: 'user', content: 'Hello! How are you?' }
];

await chatService.processChat(
  messages,
  (partialText) => {
    // Handle streaming response
    console.log('Partial:', partialText);
  },
  async (completeText) => {
    // Handle complete response
    console.log('Complete:', completeText);
  }
);
```

### Provider-Specific Usage

#### OpenAI

Models that require Responses for tool calling use that endpoint when tools are
configured. `gpt-6.1-sol` (`MODEL_GPT_6_1_SOL`) is an explicit option with
image input and streaming. The factory defaults to Responses; select
`gpt5EndpointPreference: 'chat'` for tool-free Chat Completions. Function tools
and MCP always use Responses at the standard OpenAI endpoint, including direct
`OpenAIChatService` use. Custom endpoints retain the Chat Completions contract
and reject tool requests for this model instead of redirecting credentials.
Supported reasoning levels are `low`, `medium`, `high`, `xhigh`, and `max`;
`none`/`minimal` normalize to `low`. The package uses `low` for responsive chat
rather than the API's `medium` default. The provider's default model is unchanged.
[Model API reference](https://developers.openai.com/api/docs/models/gpt-6.1-sol),
[API guide](https://developers.openai.com/api/docs/guides/latest-model).

GPT-6.3 Astra (`gpt-6.3-astra`, `MODEL_GPT_6_3_ASTRA`) is an opt-in model
for the direct OpenAI provider. It supports text and image input, streaming,
and function calling. Use an OpenAI API key with model access. Responses is
the package default, and this package sends tools and MCP through Responses,
as it does for GPT-6.2; tool-free requests can use Chat Completions. Custom
endpoints with tools are rejected before sending. Reasoning supports `low`, `medium`, `high`, `xhigh`, and `max`;
`none` and `minimal` map to `low`, the package default. This integration does
not expose audio input, video understanding, or persistent reasoning.
See the [OpenAI model documentation](https://developers.openai.com/api/docs/models/gpt-6.3-astra).

Models that require Responses for tools use it by default. Native GPT-6.2 Sol
(`gpt-6.2-sol`, `MODEL_GPT_6_2_SOL`) and Astra (`gpt-6.2-astra`,
`MODEL_GPT_6_2_ASTRA`) are explicit text/image options with streaming and function
calling. Use an OpenAI API key; the provider default model is unchanged.
The package exposes the migration guide's documented `low` and `medium` effort
settings, defaulting to `low` for conversational latency. `none`/`minimal` map
to `low`; higher settings map to `medium` pending model-specific confirmation.
Tool-free requests may use Chat Completions. Tools/MCP require Responses;
custom endpoints with tools fail before sending rather than redirecting keys.
Sampling parameters are omitted. Tests use mocked transports, not live inference.
See the [Sol model](https://developers.openai.com/api/docs/models/gpt-6.2-sol),
[Astra model](https://developers.openai.com/api/docs/models/gpt-6.2-astra), and
[migration guide](https://developers.openai.com/api/docs/guides/latest-model).

Models with image input and streaming whose tools require Responses use Responses by default. `gpt-6.1-terra` (`MODEL_GPT_6_1_TERRA`) is an explicit option in this group. It supports `none`, `low`, `medium`, `high`, `xhigh`, and `max` reasoning effort. The API default is `medium`; the package default is `none`. Tool-free requests may use Chat Completions. Tools and MCP at the standard endpoint always use Responses, while custom endpoints with tools are rejected before sending.

This package does not send sampling fields such as `temperature`, `top_p`, or `logprobs`. The OpenRouter variant, `openai/gpt-6.1-terra`, uses Chat Completions with package-default reasoning effort `none`. Provider default models are unchanged.

See the [official Terra model specification](https://developers.openai.com/api/docs/models/gpt-6.1-terra), [API parameter migration guide](https://developers.openai.com/api/docs/guides/latest-model#gpt-6-astra-update-api-and-model-parameters), and [OpenRouter model catalog](https://openrouter.ai/api/v1/models).

`gpt-6-astra` (`MODEL_GPT_6_ASTRA`) is an explicit option with image input and streaming. The package routes it to Responses, which is required for tool calling. Reasoning supports `low` (package default), `medium`, `high`, `xhigh`, and `max`; `none`/`minimal` normalize to `low`. Existing `gpt5Preset` and `gpt5EndpointPreference` option names remain for compatibility, but Astra uses Responses at the standard endpoint. [API guide](https://developers.openai.com/api/docs/guides/latest-model).

`gpt-6-sol` (`MODEL_GPT_6_SOL`) is also available with image input and
streaming. It uses Responses by default and supports `none`, `low`, `medium`,
`high`, `xhigh`, and `max` reasoning effort. The package default is `none`;
select `gpt5EndpointPreference: 'chat'` to use Chat Completions with this default.
Explicit reasoning levels above `none` use Responses.

`gpt-6-luna` (`MODEL_GPT_6_LUNA`) supports image input, streaming, and
function calling. It uses Responses by default and supports `none`, `low`,
`medium`, `high`, `xhigh`, and `max`; the package defaults to `none` for
responsive chat. Select `gpt5EndpointPreference: 'chat'` to use Chat Completions,
including function calling, with this default. Explicit reasoning levels above
`none` use Responses. [Model API reference](https://developers.openai.com/api/docs/models/gpt-6-luna).

```typescript
const openaiService = ChatServiceFactory.createChatService('openai', {
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-5.4-pro',
  gpt5EndpointPreference: 'responses', // Required for GPT-5.4 Pro
  reasoning_effort: 'medium',
  verbosity: 'medium'
});
```

For Chat Completions, use:

```typescript
endpoint: 'https://api.openai.com/v1/chat/completions';
```

##### OpenAI-Compatible Local LLM Quick Start

```typescript
const localCompatibleService = ChatServiceFactory.createChatService(
  'openai-compatible',
  {
    apiKey: process.env.OPENAI_COMPAT_API_KEY || 'dummy-key',
    model: process.env.OPENAI_COMPAT_MODEL || 'your-local-model',
    endpoint:
      process.env.OPENAI_COMPAT_ENDPOINT ||
      'http://127.0.0.1:18080/v1/chat/completions',
  },
);
```

Notes:
- The `endpoint` must be a full URL (not shorthand like `'responses'`).
- The target server must satisfy the OpenAI-compatible API contract.
- This package does not depend on any specific local LLM product.

#### Agent SDK Providers

`@aituber-onair/chat/agent` exposes experimental providers for agent SDKs such
as Codex SDK, Claude Agent SDK, Copilot SDK, and Cursor SDK. These providers are
not included in the browser/GAS UMD entry point. Cursor SDK accepts an optional
API key; the other agent providers use their local authentication flows.

Install only the agent SDK package you actually use in your JavaScript runtime application:

```bash
npm install @aituber-onair/chat @openai/codex-sdk
# or
npm install @aituber-onair/chat @anthropic-ai/claude-agent-sdk
# or
npm install @aituber-onair/chat @github/copilot-sdk
# or (requires Node.js 22.13+)
npm install @aituber-onair/chat @cursor/sdk
```

The packages `@openai/codex-sdk`, `@anthropic-ai/claude-agent-sdk`,
`@github/copilot-sdk`, and `@cursor/sdk` are not dependencies of
`@aituber-onair/chat`. They are loaded dynamically, so users who only use the
normal API providers do not install these agent SDK packages.

```typescript
import { createAgentChatService } from '@aituber-onair/chat/agent';

const codexService = createAgentChatService('codex-sdk', {
  workingDirectory: process.cwd(),
  skipGitRepoCheck: true,
});

const messages = [
  {
    role: 'system',
    content:
      'You are a friendly AI avatar for a live chat. Keep a natural conversation going.',
  },
  {
    role: 'user',
    content: 'I am thinking about how to keep a side project moving.',
  },
  {
    role: 'assistant',
    content: 'Let us make it feel manageable and easy to restart.',
  },
  { role: 'user', content: 'What should I work on first today?' },
];

const result = await codexService.chatOnce(messages, false, (text) =>
  process.stdout.write(text),
);
```

For Claude Agent SDK, use `claude-agent-sdk`.

```typescript
import { createAgentChatService } from '@aituber-onair/chat/agent';

const claudeService = createAgentChatService('claude-agent-sdk', {
  workingDirectory: process.cwd(),
  maxTurns: 1,
});

const messages = [
  {
    role: 'system',
    content:
      'You are a friendly AI avatar for a live chat. Keep a natural conversation going.',
  },
  {
    role: 'user',
    content: 'I am thinking about how to keep a side project moving.',
  },
  {
    role: 'assistant',
    content: 'Let us make it feel manageable and easy to restart.',
  },
  { role: 'user', content: 'What should I work on first today?' },
];

const result = await claudeService.chatOnce(messages, false, (text) =>
  process.stdout.write(text),
);
```

Claude Agent SDK is configured with `tools: []`, `permissionMode: 'dontAsk'`,
and `settingSources: []` by default so this provider behaves as text chat and
does not load Claude Code project/user settings unless the implementation is
expanded later.

For Copilot SDK, use `copilot-sdk`.

```typescript
import { createAgentChatService } from '@aituber-onair/chat/agent';

const copilotService = createAgentChatService('copilot-sdk', {
  model: 'gpt-4.1',
});

const messages = [
  {
    role: 'system',
    content:
      'You are a friendly AI avatar for a live chat. Keep a natural conversation going.',
  },
  {
    role: 'user',
    content: 'I am thinking about how to keep a side project moving.',
  },
  {
    role: 'assistant',
    content: 'Let us make it feel manageable and easy to restart.',
  },
  { role: 'user', content: 'What should I work on first today?' },
];

const result = await copilotService.chatOnce(messages, false, (text) =>
  process.stdout.write(text),
);
```

Copilot SDK requires a permission request handler when creating a session. This
package defaults to denying SDK-managed tool execution for safety. If you want
to allow it, pass `onPermissionRequest` from your application. For example, to
allow all requests:

```typescript
const copilotService = createAgentChatService('copilot-sdk', {
  model: 'gpt-4.1',
  onPermissionRequest: () => ({ kind: 'approve-once' }),
});
```

For Cursor SDK, use `cursor-sdk` on Node.js 22.13 or later.

```typescript
import { createAgentChatService } from '@aituber-onair/chat/agent';

const cursorService = createAgentChatService('cursor-sdk', {
  apiKey: process.env.CURSOR_API_KEY,
  workingDirectory: process.cwd(),
});

const result = await cursorService.chatOnce(messages, false, (text) =>
  process.stdout.write(text),
);
```

Authenticate once during setup with `Cursor.auth.login()`, set
`CURSOR_API_KEY`, or pass `apiKey`. Cursor CLI `agent login` does not populate
the SDK authentication store. Usage is billed to the Cursor plan. This provider
uses a local agent with `tools: []` and `settingSources: []`; tools, vision, and
MCP are unavailable. `DEFAULT_CURSOR_SDK_MODEL` is `default`, which
`Cursor.models.list()` returns as Cursor's Auto option. To use another model,
set `model` to an id returned by `Cursor.models.list()`.

Available providers:
- `codex-sdk`: requires `@openai/codex-sdk` and Codex authentication.
- `claude-agent-sdk`: requires `@anthropic-ai/claude-agent-sdk` and Claude Agent SDK authentication.
- `copilot-sdk`: requires `@github/copilot-sdk` and GitHub Copilot authentication.
- `cursor-sdk`: requires `@cursor/sdk`, Node.js 22.13+, and Cursor SDK authentication or an API key.

Current limitations:
- Text chat only.
- Vision chat, tools, and MCP servers are intentionally unsupported for now.
- If an agent SDK package is missing or local authentication is not ready, the
  provider throws an error at runtime with the original SDK error details.

#### OpenAI-Compatible (Local/Self-Hosted)

Use `openai-compatible` when you want to clearly separate official OpenAI
usage from compatible endpoint usage.

```typescript
const compatibleService = ChatServiceFactory.createChatService(
  'openai-compatible',
  {
    apiKey: process.env.OPENAI_COMPAT_API_KEY || 'dummy-key',
    endpoint: 'http://127.0.0.1:18080/v1/chat/completions',
    model: 'your-local-model',
  },
);
```

Notes:
- `openai-compatible` requires both `endpoint` and `model`.
- `apiKey` is optional for `openai-compatible`.
- `openai-compatible` does not support `mcpServers`.
- Vision support for `openai-compatible` is treated as `unknown`.
  Image requests are allowed, but unsupported endpoints or models will fail
  at runtime.
- Existing `openai` provider behavior is unchanged.

The endpoint helpers accept a server origin, API base URL, or full Chat
Completions URL. They reject URLs with queries or fragments. The provider
itself still requires the full endpoint URL.

```typescript
import {
  listOpenAICompatibleModels,
  resolveOpenAICompatibleEndpoint,
  testOpenAICompatibleConnection,
} from '@aituber-onair/chat';

const endpoint = resolveOpenAICompatibleEndpoint('http://localhost:11434/v1');
const models = await listOpenAICompatibleModels({ endpoint: endpoint.baseUrl });
const connection = await testOpenAICompatibleConnection({
  endpoint: endpoint.baseUrl,
  model: models[0],
});
// Pass endpoint.chatCompletionsUrl to the openai-compatible provider.
```

`OPENAI_COMPATIBLE_LOCAL_PRESETS` contains default URLs for Ollama, LM Studio,
llama.cpp, vLLM, Strata, and Muse Inference. Strata and llama.cpp both default to
`http://127.0.0.1:8080/v1`. Model discovery uses `GET /models` without generating
tokens. See the [local LLM guide](../../docs/local-llm.md) for setup and CORS.

In the Chat React example, use **Reasoning effort** only if the server supports it. **Not set** omits `reasoning_effort` from chat requests. The Muse Inference preset selects `low` for faster replies from Muse Glimmer 1.5. Editing the URL preserves the setting. Choosing another preset resets it to **Not set**.

The Muse Inference docs do not describe CORS settings, so for browser access, use a reverse proxy that adds CORS headers.

`reasoning_effort` options differ per model:
- `gpt-5.6` / `gpt-5.6-sol` / `gpt-5.6-terra` / `gpt-5.6-luna`:
  `'none' | 'low' | 'medium' | 'high' | 'xhigh' | 'max'`
- `gpt-5.4-pro`: `'medium' | 'high' | 'xhigh'` (Responses API only)
- `gpt-5.5`: `'none' | 'low' | 'medium' | 'high' | 'xhigh'`
- `gpt-5.4`: `'none' | 'low' | 'medium' | 'high' | 'xhigh'`
- `gpt-5.4-mini` / `gpt-5.4-nano`: `'none' | 'low' | 'medium' | 'high' | 'xhigh'`
- `gpt-5.1`: `'none' | 'low' | 'medium' | 'high'`
- `gpt-5` / `gpt-5-mini` / `gpt-5-nano`: `'minimal' | 'low' | 'medium' | 'high'`

Defaults and normalization in this package:
- Models that support `'none'` (`gpt-5.1`, `gpt-5.4`, `gpt-5.4-mini`,
  `gpt-5.4-nano`, `gpt-5.5`, and the GPT-5.6 family) default to `'none'`
  for fast chat responses.
  Note that OpenAI's own default for some of these models is `'medium'`;
  this package intentionally prioritizes low latency.
- Earlier GPT-5 models (`gpt-5`, `gpt-5-mini`, `gpt-5-nano`) use
  `'minimal'` as the default reasoning effort for fast chat responses.
- `gpt-5.4-pro` defaults to `'medium'`, which is its lowest supported
  reasoning effort.
- Values a model does not support are rounded to the nearest supported
  level instead of being reset (e.g. `'minimal'` on `gpt-5.4-nano`
  resolves to `'none'`, `'none'` on `gpt-5-nano` resolves to `'minimal'`,
  and `'xhigh'` on `gpt-5.1` resolves to `'high'`).

##### GPT-5 Presets and Low-Latency Chat (AITuber-style)

Instead of tuning `reasoning_effort` and `verbosity` per model, you can set
`gpt5Preset`:

- `casual` – fastest responses (`reasoning_effort: 'minimal'`,
  `verbosity: 'low'`). On models without `'minimal'` this resolves to the
  lowest supported effort (`'none'` on the GPT-5.1/5.4/5.5/5.6 family,
  `'medium'` on `gpt-5.4-pro`).
- `balanced` – `reasoning_effort: 'medium'`, `verbosity: 'medium'`.
- `expert` – `reasoning_effort: 'high'`, `verbosity: 'high'`.

Recommended settings for real-time character chat (AITuber-style), where
time-to-first-token matters more than deep reasoning:

```typescript
const aituberChatService = ChatServiceFactory.createChatService('openai', {
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-5.6-luna',
  gpt5Preset: 'casual', // resolves to reasoning_effort 'none' on this model
  responseLength: 'veryShort', // or 'short' for slightly longer replies
});
```

Caveats:
- Low reasoning effort trades answer quality on complex questions for
  speed. For tool/function calling or MCP-heavy flows, prefer `balanced`
  or higher.
- OpenAI does not support function tools combined with `reasoning_effort`
  on the Chat Completions API for some GPT-5.4 models. When you use tools
  with reasoning settings, set `gpt5EndpointPreference: 'responses'`.

**Meet the GPT-5 family**

- `gpt-5.6` / `gpt-5.6-sol` – The GPT-5.6 flagship tier for complex professional work. `gpt-5.6` is an alias that routes to Sol.
- `gpt-5.6-terra` – Balances GPT-5.6 intelligence and cost.
- `gpt-5.6-luna` – GPT-5.6 tier for cost-sensitive, high-volume workloads.
- `gpt-5.5` – Previous frontier model for complex professional work, with text and image input support and both Chat Completions and Responses API support.
- `gpt-5.4-pro` – Highest-tier GPT-5.4 model. Use with Responses API only.
- `gpt-5.4` – Previous GPT-5 generation model optimized for stronger coding, instruction following, and long-context agentic work.
- `gpt-5.4-mini` – Faster GPT-5.4-class small model for coding, tool use, and multimodal workloads.

The provider default is `gpt-5.6-luna`.
It defaults to `reasoning_effort: 'none'` for responsive chat.

Models that OpenAI has deprecated or shut down remain exported for source
compatibility (`OPENAI_DEPRECATED_MODELS`), but are no longer in the supported
model list. Requests to shut-down models fail at the OpenAI API.

| Model | Status | Replacement |
| --- | --- | --- |
| `o1`, `o3-mini` | Shut down on 2026-10-23 | `gpt-5.6-sol` |
| `gpt-4.1-nano` | Shut down on 2026-10-23 | `gpt-5.6-luna` |
| `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini` | Dated snapshots deprecated on 2026-10-14; scheduled shutdown on 2027-01-14 | `gpt-6-luna` |
| `o1-mini` | Shut down in 2025 | `gpt-5.6-sol` |
| `gpt-5` | Scheduled shutdown on 2026-12-11 | `gpt-6.2-sol` |
| `gpt-5-mini` | Scheduled shutdown on 2026-12-11 | `gpt-6.1-terra` |
| `gpt-5-nano` | Scheduled shutdown on 2026-12-11 | `gpt-6-luna` |
| `gpt-5.1` | Scheduled shutdown on 2027-04-01 | `gpt-6.2-sol` |
| `gpt-5.4-nano` | Scheduled shutdown on 2027-04-01 | `gpt-6-luna` |

See [OpenAI deprecations](https://developers.openai.com/api/docs/deprecations).

`gpt-5.5-pro` is not included in the supported model list because OpenAI
documents it as non-streaming, while this package's standard chat flow expects
streaming support.

### OpenAI-Compatible Support Scope

Required:
- Non-stream responses (`stream: false`)
- Stream responses (`stream: true`, SSE)
- Conversation history continuity (`messages`)
- Error handling (especially 4xx and timeout surfaces)

Best effort:
- tools/function calling
- vision input support (runtime-validated for `openai-compatible`)
- strict JSON mode compatibility across implementations

### OpenAI-Compatible Troubleshooting

- CORS: In browser environments, ensure the compatible server returns
  `Access-Control-Allow-Origin` and `Access-Control-Allow-Headers`.
- Authorization: This package sends `Authorization: Bearer <apiKey>` when
  `apiKey` is provided. If omitted, no Authorization header is sent.
  Confirm the expected token format on the server side.
- Model name: Compatible servers often expose different model IDs.
  Confirm the exact model name accepted by your endpoint.
- Vision: `openai-compatible` does not pre-validate vision capability.
  If an image request fails, confirm that both the endpoint and selected model
  actually support image input.
- Stream compatibility: `stream: true` assumes OpenAI-compatible SSE chunks
  (`data: { ... }` + `data: [DONE]`). If the format differs, streaming parse
  may fail.

### Compatibility Probe (Automated)

Use `examples/compat-probe` to validate compatibility automatically:

```bash
npm -w @aituber-onair/chat run openai-compatible:probe
```

For CI/local deterministic runs, pair it with `examples/mock-openai-server`.

#### Claude (Anthropic)

`claude-fable-5-1` (`MODEL_CLAUDE_5_1_FABLE`) is an explicit Messages API option with images, streaming, and automatic tool selection. Adaptive thinking is always on; effort supports `low`, `medium`, `high`, `xhigh`, and `max`. Forced tool selection is not used. Preserve the returned `assistant_message` in continuation history; changing the system prompt, tools, or history preceding signed thinking can cause API rejection. This model requires 30-day data retention. [Migration guide](https://platform.claude.com/docs/en/models/fable-5-1/migration-guide).

`claude-fable-5-2` (`MODEL_CLAUDE_5_2_FABLE`) is also an explicit Messages API option; Fable 5.1 remains supported. It accepts text and images with a 1M-token context and up to 128K output tokens. The package starts at `low` effort for responsive conversation, while the API defaults to `high`; all five effort levels above are supported. The request omits `thinking`, `temperature`, `top_p`, and `top_k`, and uses automatic tool selection. Preserve signed thinking and keep its preceding system prompt, tools, and history unchanged on every account. It requires 30-day data retention. Standard input/output pricing is $8/$40 per million tokens. OpenRouter exposes the same explicit option as `anthropic/claude-fable-5.2`, with `low` effort and omitted `tool_choice`, matching the existing Fable 5.1 route. [Fable 5.2 overview](https://platform.claude.com/docs/en/models/fable-5-2/overview), [Messages API requirements](https://platform.claude.com/docs/en/models/fable-5-2/whats-new-fable-5-2).

```typescript
const claudeService = ChatServiceFactory.createChatService('claude', {
  apiKey: process.env.ANTHROPIC_API_KEY,
  model: 'claude-opus-5',
  reasoning_effort: 'low'
});
```

When replaying signed thinking, keep the block even if its text is empty.
Preserve the system prompt, tools, and all preceding messages. By default,
these explicit Messages API options reject changed history with HTTP 400:

- [Claude Opus 5.6](https://platform.claude.com/docs/en/models/opus-5-6/whats-new-opus-5-6) (`claude-opus-5-6`, `MODEL_CLAUDE_5_6_OPUS`)
- [Claude Sonnet 5.6](https://platform.claude.com/docs/en/models/sonnet-5-6/whats-new-sonnet-5-6) (`claude-sonnet-5-6`, `MODEL_CLAUDE_5_6_SONNET`)

Both support images, streaming, and automatic tool selection. Adaptive thinking
stays on and counts toward `max_tokens`. Append the returned `assistant_message`
unchanged before sending tool results. Opus 5.6 requires 30-day data retention
unless your organization qualifies for zero data retention (ZDR).

`claude-opus-5` and `claude-opus-5-5` are available as explicit high-capability
options and are not the package default. Opus 5.5 supports image input and
all five effort levels. The package sends `low` when effort is omitted,
while the API defaults to `medium`. Adaptive thinking is always on for Opus 5.5;
this integration does not send a thinking-mode override.
[Effort reference](https://platform.claude.com/docs/en/build-with-claude/effort).
Claude Opus 5 has adaptive thinking enabled by default.
`claude-sonnet-5-5` (`MODEL_CLAUDE_5_5_SONNET`) is an explicit Messages API
option with images, streaming, and automatic tool selection. It runs adaptive
thinking by default, supports all five effort levels, and rejects forced tool
selection, which this package does not send. Preserve the returned
`assistant_message` in continuation history. [Migration guide](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide).
`claude-haiku-5-5` (`MODEL_CLAUDE_5_5_HAIKU`) is an explicit option on
`https://api.anthropic.com/v1/messages` for text, images, streaming, and
ordinary automatic tool calls. The provider default remains Haiku 4.5.
For latency-sensitive chat, the package and React selector start Haiku 5.5 at
`low` effort; the API itself defaults to `medium`. All five effort levels are
available and explicit settings are retained. Adaptive thinking stays enabled
implicitly; this integration does not expose a thinking-mode switch or send
manual thinking budgets or sampling parameters. Haiku 5.5 does not require
Sonnet 5.5's `between_tools` setting.
[Effort guidance](https://platform.claude.com/docs/en/build-with-claude/effort#recommended-effort-levels-for-claude-haiku-55).

For models that preserve signed thinking, keep the system prompt, tool
schemas, and earlier messages unchanged, and append the returned
`assistant_message` and tool results. Haiku 5.5 may return empty thinking text
with a signature before its visible answer. Use the same account for replay,
and end requests with a user turn rather than an assistant prefill. Thinking
counts toward `max_tokens`, including the package's small `responseLength`
budgets; a short budget can end before any visible answer. Use a larger budget
via `chatOnce(..., maxTokens)` when needed, especially at higher efforts.
[Migration guide](https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide).

Supported Claude models accept `reasoning_effort`, which maps to Anthropic's
`output_config.effort`. For real-time chat, the package defaults every
configurable model to `low` and sends it when no effort is set; the Claude API
itself defaults to `high` (`medium` on Opus 5.6, Sonnet 5.6, Opus 5.5 and Haiku 5.5). Set `reasoning_effort`
explicitly to use another level. Requests for an unsupported `xhigh` or `max`
fall back to `high`:

- Claude Opus 5.6, Sonnet 5.6, Haiku 5.5, Opus 5.5, Fable 5, Opus 5, Sonnet 5.5, Sonnet 5, Opus 4.8, and Opus 4.7:
  `low`, `medium`, `high`, `xhigh`, or `max`.
- Claude Opus 4.6 and Sonnet 4.6:
  `low`, `medium`, `high`, or `max`.
- Claude Opus 4.5: `low`, `medium`, or `high`.

Lower effort prioritizes latency and token efficiency, but does not guarantee
a shorter visible response. Use response-length prompting as well when concise
output is required.
For multi-turn tool calls, append the returned
`completion.assistant_message` to history so its provider-native thinking and
tool-use blocks are preserved.
Claude refusals are terminal completions rather than tool errors. The returned
completion preserves `finish_reason: 'refusal'` and Anthropic `stop_details`
when supplied, including in streaming `processChat` callbacks.

`claude-sonnet-4-5-20250929` is deprecated by Anthropic and retires on
2026-11-30. It remains exported in `CLAUDE_DEPRECATED_MODELS`, but is no longer
in the supported model list; use `claude-sonnet-5-5` instead.
[Model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations).

#### Google Gemini

[Gemini Helium](https://aistudio.google.com/docs/changelog) (`gemini-helium`,
`MODEL_GEMINI_HELIUM`) is an opt-in chat model with streaming, image input and
function calling on the Gemini API. It defaults to `minimal` thinking for chat.
When continuing a turn manually with `chatOnce` or `visionChatOnce`, reuse the
returned `assistant_message` in memory with the same model and provider. This
preserves Google's signatures on their original parts. Do not log raw provider
data or JSON-persist the signed history.

Gemini 4 models (currently Carbon, Hydrogen, and Neon) are explicit stable
options with text/image input, streaming, and function calling through
`v1beta` GenerateContent REST. Thinking is mandatory; this package exposes
`low` (default for chat latency), `medium`, and `high`. The provider default
remains `gemini-3.1-flash-lite`.

- Gemini 4 Carbon (`gemini-4-carbon`, `MODEL_GEMINI_4_CARBON`) requires the paid tier.
  Google defaults to `medium` thinking.
- The package retains `gemini-4-argon` (`MODEL_GEMINI_4_ARGON`) for compatibility.
  From December 15, 2026, [Google routes Argon requests to Carbon at Carbon rates](https://aistudio.google.com/docs/deprecations).
- Gemini 4 Neon (`gemini-4-neon`, `MODEL_GEMINI_4_NEON`) is an explicit paid
  option with `low` (package default), `medium`, and `high` thinking. As with
  other Gemini 4 models whose GenerateContent REST enum for `xhigh` is not
  documented, `xhigh` is not exposed on this native route.
  Google defaults to `high`; the package sends `LOW` explicitly. Its implicit
  output budget and per-request cap are 65,536 in both modes, including thinking.
  Append the returned `assistant_message` unchanged to subsequent `chatOnce` /
  `visionChatOnce` history to preserve all original model parts and signatures,
  including hidden thoughts and text signatures. Reconstructing plain assistant
  text loses that metadata. Tool calls rebuilt from `blocks` keep their
  function-call signatures within the same service instance. This applies to
  Chat and the React example, not Core.
  Keep this metadata only within the same provider and model. SDK callers must
  rebuild visible-text-only history when switching routes. Neon metadata is
  stored under a symbol and only the matching Neon route puts it on the wire;
  JSON serialization intentionally drops it. Keep the returned messages in
  memory: JSON persistence/reloading of signed Neon history is not supported.
  The React example also enforces this route boundary. Do not log raw messages.
  See the [Neon migration guide](https://aistudio.google.com/docs/whats-new-gemini-4-neon).
- Gemini 4 Hydrogen (`gemini-4-hydrogen`, `MODEL_GEMINI_4_HYDROGEN`) is also
  available on the rate-limited free tier. Google defaults to `high`; its
  additional `xhigh` level is not exposed because the GenerateContent REST
  enum spelling is not documented. Paid pricing is $1.50 input / $7.50 output
  per million tokens, including thinking in output billing.

Thinking counts toward the output budget. Even short `responseLength` presets
use an implicit cap of at least 32,768 tokens. Request short answers in the
prompt. Explicit `chatOnce` / `visionChatOnce` limits are preserved up to the
per-request caps below; smaller limits can exhaust the budget before an answer.

| Direct Gemini model | Non-streaming cap | Streaming cap |
| --- | --- | --- |
| Argon, Carbon | 32,768 | 65,536 |
| Hydrogen, Neon | 65,536 | 65,536 |

Function-call thought signatures are preserved. Sampling parameters and explicit
cache fields are omitted. Long decode and automatic continuation are not
implemented. See Google's [GenerateContent migration guide](https://aistudio.google.com/docs/latest-model?generate-content=true),
[Hydrogen migration guide](https://aistudio.google.com/docs/whats-new-gemini-4-hydrogen),
[thinking guide](https://aistudio.google.com/docs/thinking?generate-content=true),
and [pricing](https://aistudio.google.com/docs/pricing).

```typescript
const geminiService = ChatServiceFactory.createChatService('gemini', {
  apiKey: process.env.GOOGLE_API_KEY,
  model: 'gemini-3.1-flash-lite',
  reasoning_effort: 'minimal'
});
```

`gemini-3.1-flash-lite` remains the default Flash-Lite model.
`gemini-3.5-flash-lite` is available as the latest stable, low-latency
Flash-Lite option. `gemini-3.8-flash` is available as the newest explicit stable
Flash option for low-latency coding, agentic, and multimodal tasks.
`gemini-3.6-flash` remains available. Google deprecated `gemini-3.7-flash` and
`gemini-3.5-flash` on 2026-10-08 and routes their requests to
`gemini-3.8-flash` and `gemini-3.6-flash`, respectively.
Deprecated
preview and shutdown-scheduled models such as `gemini-3.7-flash`,
`gemini-3.5-flash`, `gemini-3.1-flash-lite-preview`,
`gemini-3-pro-preview`, and `gemini-2.5-flash-lite-preview-06-17` remain usable
by explicit model string for backward compatibility, but are no longer
advertised in the standard supported-model list for production use.

Gemini 3 models accept `reasoning_effort`, which maps to Gemini
`thinkingConfig.thinkingLevel` while keeping `includeThoughts: false`:

- Gemini 3 models default to their lowest supported effort for low-latency chat.
- Flash / Flash-Lite models that support `minimal` expose `minimal`, `low`,
  `medium`, and `high`, and default to `minimal`.
- Models that do not support `minimal` expose `low`, `medium`, and `high`, and
  default to `low`. Current instances are Gemini 3.8 Flash, Gemini 3.7 Flash,
  and Gemini 3 Pro.

This uses the lowest supported thinking level for chat and reduces the risk of
hidden thinking exhausting short output limits. Gemini 2.5 uses
`thinkingBudget` instead, so `reasoning_effort` is intentionally not sent for
those models. The generateContent
[ThinkingConfig reference](https://ai.google.dev/api/generate-content#ThinkingConfig)
limits `thinkingLevel` to Gemini 3 and later; the Interactions API's 2.5
thinking-level table does not apply to this provider path.

Gemini 2.5 Pro and Flash were deprecated on 2026-11-02 and are exported in
`GEMINI_DEPRECATED_MODELS`, outside recommended lists and selectors. From
2026-12-01, Google routes them to `gemini-3.8-flash` and
`gemini-3.5-flash-lite`, respectively. Gemini 2.5 Flash-Lite remains supported.
See [Google changelog](https://aistudio.google.com/docs/changelog).

#### OpenRouter

[Gemini Helium](https://openrouter.ai/google/gemini-helium/)
(`google/gemini-helium`, `MODEL_GOOGLE_GEMINI_HELIUM`) is also available as an
opt-in model, with streaming, image input and tool calls.

Qwen4 35B A3B (`qwen/qwen4-35b-a3b`) and MiniMax M4
(`minimax/minimax-m4`) are explicit paid Chat Completions choices for text,
images, streaming, and tools. Qwen supports `none` (SDK default), `low`,
`high`, and `xhigh`. M4 requires reasoning and supports `low` (SDK default),
`medium`, `high`, `xhigh`, and `max`. Neither exposes a reasoning token
budget. The provider default model is unchanged.

**MiniMax M4:** OpenRouter currently marks its only provider as provisional,
meaning OpenRouter has not finished reviewing that provider's security
practices. The account must allow provisional providers before this route can
be used. Review the provider's data handling before opting in; AITuber OnAir
does not change privacy settings. Keep returned `assistant_message` objects in
memory for M4 tool and chat continuation; reasoning details are replayed only
by the service instance that produced them, for the same model and endpoint.
They are not shown as reply text and do not survive JSON serialization.
A new service instance starts without that reasoning history.

See [Qwen endpoint metadata](https://openrouter.ai/api/v1/models/qwen/qwen4-35b-a3b/endpoints)
and the [MiniMax M4 listing](https://openrouter.ai/minimax/minimax-m4).
Video input and live inference are outside this integration's validation.

Gemini 4 Neon is also available through OpenRouter as `google/gemini-4-neon`
(`MODEL_GOOGLE_GEMINI_4_NEON`). It supports image input, streaming and tools;
reasoning is mandatory with `xhigh`/`high`/`medium`/`low` and package default `low`.
No reasoning token budget is sent. The implicit output budget is 65,536;
explicit lower limits remain supported. Preserve returned `assistant_message` in memory for tool continuation. Its
symbol-keyed metadata is restored as `reasoning_details` only on this route;
JSON serialization drops that metadata and is not supported for persistence. Existing provider/model
and saved effort defaults are unchanged. See [OpenRouter Neon](https://openrouter.ai/google/gemini-4-neon).


These additional curated options are paid, image-capable Chat Completions models
with tools and streaming. They are explicit choices; the provider default stays
`google/gemma-4-31b-it:free`. Only catalog-documented effort values are exposed;
models without an effort list retain reasoning visibility controls but do not
receive an effort or reasoning-token budget.

| Model ID | Reasoning efforts (package default) |
| --- | --- |
| `~openai/gpt-luna-latest` | none, low, medium, high, xhigh, max (none) |
| `~openai/gpt-terra-latest` | none, low, medium, high, xhigh, max (none) |
| `~deepseek/deepseek-flash-latest` | none, low, high, max (none) |
| `~z-ai/glm-flash-latest` | low, high, max (low) |
| `xiaomi/mimo-v2.6-pro` | Visibility only; no effort or token-budget control |
| `tencent/hy4` | none, low, high (none) |
| `tencent/hy4-flash` | Visibility only; no effort or token-budget control |
| `tencent/hy4.1-flash` | none, high (none); no token-budget control |
| `qwen/qwen4-max` | xhigh, high, low, none (none) |
| `openai/gpt-6.2-sol` | max, xhigh, high, medium, low (low) |
| `openai/gpt-6.2-astra` | max, xhigh, high, medium, low (low) |
| `openai/gpt-6.3-astra` | max, xhigh, high, medium, low (low) |
| `thinkingmachines/inkling-2-mini` | max, high, medium, low, minimal, none (none) |
| `cohere/command-a-plus` | Visibility only; no effort or token-budget control |
| `bytedance-seed/seed-2-1-turbo` | Visibility only; no effort or token-budget control |
| `nvidia/nemotron-3.5-super-vl` | Visibility only; no effort or token-budget control |
| `sakana/sakana-namazu` | none, high (none) |
| `z-ai/glm-5.4` | max, high, low (low) |
| `stepfun/step-5` | max, xhigh, high, medium, low (low) |

GLM-5.4 (`MODEL_ZAI_GLM_5_4`, `z-ai/glm-5.4`) is a paid option for text and image input, streaming, and tool calls. Reasoning is mandatory. OpenRouter defaults to `max`, and the SDK selects `low` for responsive chat. The SDK accepts an output limit through `max_tokens` and omits the separate reasoning token budget. [OpenRouter model details](https://openrouter.ai/z-ai/glm-5.4)

Step 5 (`MODEL_STEPFUN_STEP_5`) has a 1,000,000-token context window. Reasoning is mandatory. OpenRouter defaults to `max`. The SDK starts at `low` for responsive chat and omits the reasoning token budget. [OpenRouter model details](https://openrouter.ai/stepfun/step-5).

This group uses the existing OpenRouter API key and Chat Completions endpoint.
GPT-6.2 Sol and Astra require reasoning; the package starts at `low` instead
of the catalog's `medium` default. Qwen4 Max and Inkling 2 Mini start at
`none` instead of the catalog's `high` default to favor responsive chat.
Hy4 Flash follows the provider's reasoning default because its exact catalog
entry does not publish effort levels. Hy4.1 Flash is an explicit paid text and
image option with streaming and function tools. It starts at `none` rather
than the catalog's `high` to favor responsive chat. [Model details](https://openrouter.ai/tencent/hy4.1-flash).
For these six routes, undocumented
reasoning-token budgets are omitted. Choose an explicit effort to trade
latency for deeper reasoning where supported. Additional vendor input types
such as video and files are not exposed.

The `~` IDs follow their latest upstream family model and can change over time.
The removed `~openai/gpt-latest` constant remains a deprecated compatibility
export; use `~openai/gpt-luna-latest` or `~openai/gpt-terra-latest` for a tier alias.
`~z-ai/glm-flash-latest` requires reasoning; its package default is `low`, versus
the catalog default of `max`. In this table, routes that accept `none` default
to `none` for responsive chat, and routes with mandatory reasoning default to
`low`; supported explicit settings are preserved.

The paid `nvidia/nemotron-3.5-super-vl` is separate from the existing `:free`
option. Only text/image input is exposed, even when the catalog lists file,
audio or video input. Namazu omits unsupported `max_tokens`, including explicit
caller limits; response-length presets cannot impose an output token cap for
this route. Request short replies in your prompt. It also omits reasoning-token
budgets. This matches [OpenRouter's parameter routing policy](https://openrouter.ai/docs/guides/routing/provider-selection#requiring-providers-to-support-all-parameters),
which ignores unsupported parameters by default. Availability, modalities,
parameters and pricing were checked against the [live model catalog](https://openrouter.ai/api/v1/models).

`google/gemini-4-argon` (`MODEL_GOOGLE_GEMINI_4_ARGON`) is an explicit paid option
through OpenRouter Chat Completions, with image input, tools, streaming, and
mandatory reasoning (`low` by default; `medium` and `high` are also selectable).
The default provider model is unchanged. Argon's implicit `max_tokens` is at
least 32,768, including thinking; explicit caller limits remain available.
Reasoning token budgets are not exposed for this model. This package supports
text/image input only, despite broader modalities in the upstream catalog.
`google/gemini-4-carbon` (`MODEL_GOOGLE_GEMINI_4_CARBON`) is an explicit paid
option with the same reasoning controls, token floor, and input support as
Argon.
`google/gemini-4-hydrogen` (`MODEL_GOOGLE_GEMINI_4_HYDROGEN`) is also an
explicit paid OpenRouter route with the same controls and 32,768 token floor.
Google's direct-API free tier does not make this OpenRouter ID free.

Removed OpenRouter IDs `inception/mercury-2.5` and `inception/mercury-3`, and
`moonshotai/kimi-k2.5` (expires 2026-11-18), are compatibility exports in
`OPENROUTER_DEPRECATED_MODELS`, excluded from supported lists and selectors.
Use `google/gemma-4-31b-it:free` or `moonshotai/kimi-k3.1-pro` respectively.
OpenRouter GPT-4 IDs remain listed because they are still in its live catalog.

The following explicit options use OpenRouter Chat Completions without changing the provider default. Text-only options include Nemotron 3.5 Lightning, Solar Mini 4.5, Solar Pro 4, and Ling 3.1 Flash; the others support image input. This does not add file, audio, or video input support.

| Model ID | Reasoning efforts (package default) |
| --- | --- |
| `mistralai/mistral-large-4-0` | `none` (package default), `high` (upstream default); no reasoning token budget |
| `anthropic/claude-haiku-5.5` | none, low, medium, high, xhigh, max (none) |
| `deepseek/deepseek-v4.1-flash-1017` | none, low, high, max (none) |
| `deepseek/deepseek-v4.1-flash-1214` | none, low, high, max (none) |
| `moonshotai/kimi-k3.1-pro` | none, low, high, max (none) |
| `minimax/minimax-m3.1-flash` | low, medium, high, xhigh, max (low) |
| `inclusionai/ling-3.2-flash` | No effort selector or reasoning token budget |
| `openai/gpt-6.1-sol` | max, xhigh, high, medium, low (low) |
| `openai/gpt-6.1-terra` | none, low, medium, high, xhigh, max (none) |
| `openai/gpt-6-sol` | max, xhigh, high, medium, low, none (none) |
| `openai/gpt-6-luna` | max, xhigh, high, medium, low, none (none) |
| `anthropic/claude-sonnet-5.6` | low, medium, high, xhigh, max (low) |
| `anthropic/claude-opus-5.6` | low, medium, high, xhigh, max (low) |
| `anthropic/claude-sonnet-5.5` | max, xhigh, high, medium, low (low) |
| `anthropic/claude-opus-5.5` | max, xhigh, high, medium, low (low) |
| `x-ai/grok-4.7` | xhigh, high, medium, low (low) |
| `z-ai/glm-5.3-flashx` | max, high, low (low) |
| `openai/gpt-6-astra` | max, xhigh, high, medium, low (low) |
| `openai/gpt-6-astra-pro` | max, xhigh, high, medium, low (low) |
| `anthropic/claude-fable-5.1` | max, xhigh, high, medium, low (low) |
| `anthropic/claude-fable-5.2` | max, xhigh, high, medium, low (low) |
| `deepseek/deepseek-v4.1-flash` | max, high, low, none (none) |
| `google/gemini-3.8-flash` | high, medium, low (low) |
| `google/gemini-4-argon` | high, medium, low (low); thinking required, no reasoning token budget |
| `google/gemini-4-carbon` | high, medium, low (low); thinking required, no reasoning token budget |
| `google/gemini-4-hydrogen` | high, medium, low (low); thinking required, no reasoning token budget |
| `meta/muse-ember` | max, xhigh, high, medium, low, minimal (minimal); thinking required, no reasoning token budget |
| `meta/muse-ember-1.1:free` | max, xhigh, high, medium, low, minimal (minimal); thinking required, no reasoning token budget |
| `thinkingmachines/inkling-2-small` | max, high, medium, low, minimal (minimal); thinking required, no reasoning token budget |
| `qwen/qwen3.8-max-0902` | xhigh, high, medium, low, minimal (minimal) |
| `meta/muse-spark-1.3` | max, xhigh, high, medium, low, minimal (minimal) |
| `inclusionai/ling-3.1-flash` | No effort selector (provider default) |
| `upstage/solar-pro4` | none, minimal, low, medium, high, xhigh, max (none) |
| `upstage/solar-mini-4-5` | none, low, medium, high, xhigh, max (none) |
| `xiaomi/mimo-v2.6-flash` | No effort selector (provider default) |
| `xiaomi/mimo-v2.6-flash-mopd` | No effort selector (provider default) |
| `nvidia/nemotron-3.5-lightning` | No effort selector (provider default) |
| `qwen/qwen3.8-27b` | No effort selector (provider default) |
| `qwen/qwen3.8-omni-flash` | No effort selector (provider default) |
| `google/gemma-4-31b-it:free` | No effort selector (provider default) |
| `nvidia/nemotron-3.5-super-vl:free` | No effort selector (provider default) |

The additional explicit options in the table support tools and streaming. MiniMax M3.1 Flash requires reasoning and normalizes unsupported settings to `low`. The paid Ling 3.2 Flash route supports reasoning visibility without an effort selector or token budget.

OpenRouter lists December 15, 2026 as the expiration date for `inclusionai/ling-3.0-flash-vl`. Its constant remains exported. The paid `inclusionai/ling-3.2-flash` ID is distinct from the retired `:free` variant.

These capabilities follow the [OpenRouter model catalog](https://openrouter.ai/api/v1/models) and [Chat Completions schema](https://openrouter.ai/docs/api-reference/overview).

Muse Ember 1.1 Free (`meta/muse-ember-1.1:free`) is an explicit, rate-limited option for text and image input, streaming, and tools. Choose **Muse Ember 1.1 (Free, OpenRouter)** in the Chat React example or pass `MODEL_META_MUSE_EMBER_1_1_FREE` as the OpenRouter model. The existing provider default is unchanged. [Model details](https://openrouter.ai/meta/muse-ember-1.1%3Afree/) · [Free model rate limits](https://openrouter.ai/docs/api/reference/limits).

Muse Ember and Inkling 2 Small support image input. Both require reasoning and default to their lowest effort, `minimal`. [Muse Ember](https://openrouter.ai/meta/muse-ember?view=api), [Inkling 2 Small](https://openrouter.ai/thinkingmachines/inkling-2-small?view=api).

For models without documented effort levels or reasoning token budgets, those controls are omitted. Current explicit options in this group are `nvidia/nemotron-3.5-lightning`, `qwen/qwen3.8-27b`, `qwen/qwen3.8-omni-flash`, `xiaomi/mimo-v2.6-flash`, `xiaomi/mimo-v2.6-flash-mopd`, `inclusionai/ling-3.1-flash`, `google/gemma-4-31b-it:free`, and `nvidia/nemotron-3.5-super-vl:free`. Existing `reasoning_effort` and `reasoningMaxTokens` settings are not sent for these models; `includeReasoning` still controls whether reasoning output is included. See the [reasoning configuration documentation](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens).

Solar Pro 4 (`upstage/solar-pro4`) is an explicit text-only option via
`POST https://openrouter.ai/api/v1/chat/completions`. Select **OpenRouter → Solar Pro 4**
and enter your OpenRouter API key. Reasoning defaults to `none` for responsive
conversation; all documented efforts, including `minimal`, are preserved.
Undocumented reasoning token budgets are omitted. Text streaming and ordinary
(non-reasoning) tool calls use the existing parser; reasoning-state preservation
across tool calls is not provided. The React sample calls OpenRouter directly in
development, preview, and deployed builds. Authenticated browser CORS has not been
live-verified; mocked transport/DOM tests do not establish upstream CORS support.
Production apps should protect API keys in an application backend; the sample
does not supply one. See the [model endpoint metadata](https://openrouter.ai/api/v1/models/upstage/solar-pro4/endpoints)
and [OpenRouter API reference](https://openrouter.ai/docs/api_reference/overview).

Select **OpenRouter → Solar Mini 4.5** (`upstage/solar-mini-4-5`) for text chat with streaming and tool calls. Reasoning defaults to `none` for responsive conversation. An explicit `minimal` falls back to `none`. The package omits reasoning token budgets. [OpenRouter endpoint metadata](https://openrouter.ai/api/v1/models/upstage/solar-mini-4-5/endpoints).

MiMo V2.6 Flash supports text and image
input here; audio and video inputs are outside this package's supported surface.
MiMo uses provider-default reasoning without an effort or budget field;
`includeReasoning` controls whether the upstream response includes reasoning; it
does not disable reasoning computation or add reasoning display to this package.
See [MiMo V2.6 Flash](https://openrouter.ai/xiaomi/mimo-v2.6-flash).

Select `xiaomi/mimo-v2.6-flash-mopd` (`MODEL_XIAOMI_MIMO_V2_6_FLASH_MOPD`) for the higher-priced MOPD variant. It accepts text and images, supports streaming and tools, and has a 1,048,576-token context window. As with regular Flash, reasoning is optional and the SDK omits effort and reasoning token budgets. [OpenRouter model details](https://openrouter.ai/xiaomi/mimo-v2.6-flash-mopd).

The provider default is `google/gemma-4-31b-it:free`, a free model with text and
image input and tool calling. It replaced `openai/gpt-oss-20b:free` after that
free route was removed from the OpenRouter catalog. `getFreeModels()` returns
`google/gemma-4-31b-it:free` and `nvidia/nemotron-3.5-super-vl:free`. Free
routes change often, so use `refreshOpenRouterFreeModels` below to find the
currently available `:free` models.

Mistral Large 4 (`mistralai/mistral-large-4-0`) is a supported, explicit public
preview for text and image input, text output, streaming, and tool calls with a
512K context window. Preview behavior may change; existing model defaults and
selection order are preserved. Select **OpenRouter → Mistral Large 4** with your
OpenRouter API key, or configure `provider: 'openrouter'` and
`model: MODEL_OPENROUTER_MISTRAL_LARGE_4_0` through `ChatServiceFactory`.
Requests go directly to `https://openrouter.ai/api/v1/chat/completions` with
Bearer authentication and JSON messages; one-shot responses use
`choices[].message`, streams use SSE `choices[].delta`, and images/tools use
OpenAI-compatible content and function-call shapes.
Reasoning supports `none` and `high`. The upstream default is `high`; this
package defaults to `none` for responsive real-time conversation and preserves
an explicit `high`. Unsupported inherited effort values normalize to `none`.
Ordinary tool continuations are supported with reasoning disabled; the parser
does not preserve `reasoning_details` across reasoning-enabled tool turns.
The undocumented reasoning-token budget is hidden in the sample and omitted
from requests. File/audio/video input and structured-output enforcement are
outside this integration. OpenRouter's [browser authentication guide](https://openrouter.ai/docs/guides/overview/auth/oauth)
documents browser key storage and direct fetch usage. Mock transport and DOM
tests verify package routing and behavior, not upstream authenticated CORS or
live inference; no live generation test was run. See the [model catalog](https://openrouter.ai/api/v1/models),
[model page](https://openrouter.ai/mistralai/mistral-large-4-0), and
[Chat Completions reference](https://openrouter.ai/docs/api/reference/overview).

Ling 3.1 Flash (`inclusionai/ling-3.1-flash`) is an explicit text-only option.
Choose the `openrouter` provider and this model ID with your OpenRouter API key, or
select **OpenRouter → Ling 3.1 Flash** in the React example. Requests use
`POST https://openrouter.ai/api/v1/chat/completions`, Bearer authentication,
JSON messages, and `choices[].delta.content` streaming. Tool definitions and
returned tool calls use the OpenAI-compatible format. The model has no `:free`
suffix and is not classified as a free-tier model by this package.
Reasoning is enabled by the provider by default, but model-specific effort
values and a reasoning token budget are not documented; both are omitted,
including stale settings from another model. `includeReasoning` only controls
upstream reasoning output, not computation. The current OpenRouter parser does
not retain `reasoning_details`, so reasoning-state-preserving multi-turn tool
continuations are outside this support claim. Mocked transport and rendered-DOM
tests cover selection, settings, streaming, tools, and errors; live inference
and browser CORS have not been verified. See the
[model API example](https://openrouter.ai/inclusionai/ling-3.1-flash?view=api),
[endpoint metadata](https://openrouter.ai/api/v1/models/inclusionai/ling-3.1-flash/endpoints),
[Chat Completions reference](https://openrouter.ai/docs/api/api-reference/chat/create-a-chat-completion),
and [reasoning replay requirements](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens).

For catalog-verified effort controls, omitted options send the lightest accepted
value; heavier efforts remain explicit choices. The following additional
OpenRouter routes use these package defaults (including aliases as currently
resolved by the catalog):

| Package effort | Model IDs |
| --- | --- |
| `none` | `upstage/solar-mini-4-5`, `~openai/gpt-mini-latest`, `openai/gpt-5.6-sol`, `openai/gpt-5.6-terra`, `openai/gpt-5.6-luna`, `openai/gpt-5.5`, `~anthropic/claude-haiku-latest`, `anthropic/claude-opus-5`, `anthropic/claude-opus-4.8`, `~moonshotai/kimi-latest`, `moonshotai/kimi-k3` |
| `minimal` | `google/gemini-3.6-flash`, `google/gemini-3.5-flash-lite` |
| `low` | `openai/gpt-5.1-codex`, `~anthropic/claude-sonnet-latest`, `anthropic/claude-fable-5`, `~google/gemini-pro-latest`, `~google/gemini-flash-latest`, `google/gemini-3.7-flash`, `~x-ai/grok-latest`, `x-ai/grok-4.6`, `x-ai/grok-4.5` |
| `medium` | `openai/gpt-5.5-pro` |

Models whose minimum effort is `medium` or higher are explicit options, not
provider defaults; currently `openai/gpt-5.5-pro` requires at least `medium`.
Dynamic routers, non-reasoning models, and models without documented effort
selection do not gain an automatic effort setting. In particular, OpenRouter's
Claude Haiku 4.5, GLM-4.x, and Kimi K2.7 Code routes do not
publish effort levels in the catalog; their upstream thinking defaults remain
in effect. [Model catalog](https://openrouter.ai/api/v1/models),
[reasoning controls](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens#discovering-per-model-reasoning-options).

For models that require reasoning, `none` falls back to the package default.
On OpenRouter, Claude Opus 5.6 and Sonnet 5.6 use `low` for omitted or `none`
effort, with automatic tool selection. The API defaults to `medium`.

The package favors the lowest supported reasoning level for responsive chat
with GPT-6.1 Sol, GPT-6 Sol/Luna, Claude 5.5, Grok 4.7, and GLM-5.3 FlashX.
The OpenRouter catalog defaults to `medium` for those GPT models, `high` for
Claude 5.5/Grok 4.7, and `max` for GLM-5.3 FlashX; explicit supported efforts
are preserved. These OpenRouter IDs use `/api/v1/chat/completions`, including tools,
and do not inherit direct OpenAI endpoint restrictions. Claude 5.5 routes
support automatic or disabled tool selection, not forced tool calls; this
package uses automatic tool selection.

Always-thinking models never receive `none`; invalid settings normalize to the defaults above. `openai/gpt-6-astra-pro` is an OpenRouter ID that selects Pro mode, not a native OpenAI model ID. Fable 5.1/5.2 omit `tool_choice`. Models ending in `:free` are subject to free-tier rate limits. [Catalog](https://openrouter.ai/api/v1/models), [API schema](https://openrouter.ai/docs/api_reference/overview).

```typescript
const openRouterService = ChatServiceFactory.createChatService('openrouter', {
  apiKey: process.env.OPENROUTER_API_KEY,
  model: 'deepseek/deepseek-v4-flash-0731',
  reasoning_effort: 'none', // Fastest chat-oriented setting
  // Optional: Add app information for analytics
  appName: 'Your App Name',
  appUrl: 'https://your-app-url.com'
});
```

**Important Notes for OpenRouter:**
- Automatic token limits from `responseLength` are disabled for `openrouter/auto` and `openrouter/auto-beta` because a routed reasoning model can spend the entire output budget before emitting visible content. An explicitly supplied `maxTokens` is still honored.
- All token limits remain disabled for `gpt-oss-20b:free`, `z-ai/glm-5.2`, `z-ai/glm-5.3`, and `z-ai/glm-5.3-flash`. For these models and the dynamic routers, control response length with prompt instructions (e.g., "Please respond in 40 characters or less").
- Free tier has rate limits (20 requests/minute)
- Free tier detection is based on the model ID suffix `:free` (dynamic `:free` IDs are also rate-limited)
- `openrouter/auto-beta` is a Beta task-aware router. It chooses a model for each request and charges that routed model's rate; inspect the response `model` field or OpenRouter Activity to see the selection.
- `openrouter/fusion` runs a multi-model panel plus a judge model; OpenRouter bills the sum of the underlying model calls and any enabled web search/fetch usage, not a single fixed model rate.
- For `z-ai/glm-5.2`, OpenRouter reasoning also defaults to `none`.
- `z-ai/glm-5.3` and `z-ai/glm-5.3-flash` require reasoning. The package selects the minimum supported `low` effort and excludes reasoning text for responsive chat.
- Optional reasoning defaults to `none` for the newly curated `qwen/qwen3.8-flash`, `moonshotai/kimi-k2.6`, `anthropic/claude-sonnet-5`, and `deepseek/deepseek-v4-flash-vision-exp` models.
- OpenRouter reasoning uses `reasoning.effort: 'none'` to disable reasoning. `exclude: true` only controls whether reasoning content is returned; it does not disable reasoning by itself.
- DeepSeek V4 models are explicit options rather than the OpenRouter default so applications can choose a reproducible version. All default to `none` for responsive chat:
  - `deepseek/deepseek-v4-flash-0731`: current fixed 0731 snapshot; supports `none`, `low`, `high`, and `max`.
  - `deepseek/deepseek-v4-flash`: older unversioned 0423 snapshot; supports `none`, `high`, and `xhigh`.
  - `deepseek/deepseek-v4-pro-0813`: fixed Pro snapshot; supports `none`, `high`, and `xhigh`.
  - `deepseek/deepseek-v4-flash-vision-exp`: experimental image-capable model; supports `none`, `low`, `high`, and `max`.
- `moonshotai/kimi-k3` availability depends on upstream capacity; OpenRouter may return 429 responses when capacity is constrained.
- `x-ai/grok-4.5` has region-specific availability, including a current EU limitation. `~x-ai/grok-latest` inherits those limits when it resolves to Grok 4.5.
- Supported models (curated list):
  - `openrouter/auto`, `openrouter/auto-beta`
  - `openrouter/fusion`
  - `upstage/solar-mini-4-5`
  - `google/gemma-4-31b-it:free`, `nvidia/nemotron-3.5-super-vl:free`
  - `~openai/gpt-mini-latest`
  - `openai/gpt-5.6-sol`, `openai/gpt-5.6-terra`, `openai/gpt-5.6-luna`
  - `openai/gpt-5.5-pro`, `openai/gpt-5.5`
  - `openai/gpt-5.1-codex`
  - `openai/gpt-4o`, `openai/gpt-4.1-mini`, `openai/gpt-4.1-nano`
  - `~anthropic/claude-sonnet-latest`, `~anthropic/claude-haiku-latest`
  - `anthropic/claude-fable-5`, `anthropic/claude-sonnet-5`, `anthropic/claude-opus-5`, `anthropic/claude-opus-4.8`
  - `anthropic/claude-haiku-4.5`
  - `~google/gemini-pro-latest`, `~google/gemini-flash-latest`
  - `google/gemini-3.7-flash`, `google/gemini-3.6-flash`, `google/gemini-3.5-flash-lite`
  - `z-ai/glm-5.4`, `z-ai/glm-5.3`, `z-ai/glm-5.3-flash`, `z-ai/glm-5.2`, `z-ai/glm-4.7-flash`, `z-ai/glm-4.5-air`
  - `~x-ai/grok-latest`, `x-ai/grok-4.6`, `x-ai/grok-4.5`
  - `deepseek/deepseek-v4-flash-0731`, `deepseek/deepseek-v4-flash`, `deepseek/deepseek-v4-pro-0813`, `deepseek/deepseek-v4-flash-vision-exp`
  - `qwen/qwen3.8-flash`
  - `~moonshotai/kimi-latest`, `moonshotai/kimi-k3`, `moonshotai/kimi-k2.7-code`, `moonshotai/kimi-k2.6`

**Dynamic OpenRouter free model refresh**

You can fetch currently available `:free` models and probe them before use:

```typescript
import { refreshOpenRouterFreeModels } from '@aituber-onair/chat';

const result = await refreshOpenRouterFreeModels({
  apiKey: process.env.OPENROUTER_API_KEY || '',
  concurrency: 2, // default: 2
  timeoutMs: 12000, // default: 12000
  maxCandidates: 1, // default: 1
  maxWorking: 10, // default: 10
});

console.log(result.working); // e.g. ['google/gemma-4-31b-it:free']
console.log(result.failed); // [{ id, reason }, ...]
console.log(result.fetchedAt); // Date.now() timestamp
```

Notes:
- Models are fetched from `https://openrouter.ai/api/v1/models`
- Candidates are filtered by model ID suffix `:free`
- `maxCandidates` means "maximum number of candidates to probe" (e.g., `10` probes up to 10 candidates, not until 10 working models are found)
- Probe uses OpenRouter chat completions with a minimal one-shot request (`stream: false`)
- Works in both browser and Node runtimes (uses `fetch`)

##### Retired OpenRouter models

The SDK continues to export retired IDs and sends the configured ID unchanged. Choose a replacement explicitly when updating saved settings. The expiration dates and endpoint status below reflect the [OpenRouter catalog](https://openrouter.ai/api/v1/models) on December 2, 2026.

| Retired ID | OpenRouter status | Suggested replacement |
| --- | --- | --- |
| `upstage/solar-mini4` | Expires 2026-12-03 | `upstage/solar-mini-4-5` |
| `openai/gpt-5-mini` | Expires 2026-12-11 | `openai/gpt-6.1-terra` |
| `openai/gpt-5-nano` | Expires 2026-12-11 | `openai/gpt-6-luna` |
| `google/gemini-2.5-pro` | No endpoint | `google/gemini-3.8-flash` |
| `google/gemini-2.5-flash` | No endpoint | `google/gemini-3.5-flash-lite` |

OpenRouter also listed no endpoints for `unbiased/pareto-26.9`, `unbiased/pareto-26.10`, `nex-agi/nex-n2.5-pro`, `nex-agi/nex-n2.6`, `inclusionai/ling-3.2-flash:free` on that date.

IDs that the OpenRouter catalog no longer returns remain exported in
`OPENROUTER_DEPRECATED_MODELS`, but are no longer in the supported model list:
`openai/gpt-oss-20b:free`, `~openai/gpt-latest`, `anthropic/claude-opus-4`,
`anthropic/claude-sonnet-4`, `google/gemini-2.5-flash-lite-preview-09-2025`,
`kwaipilot/kat-coder-air-v2.5`, `kwaipilot/kat-coder-pro-v2.5`,
`unbiased/pareto-26.10-preview`, `apodex/apodex-1.1-mini:free`,
`inclusionai/ling-3.0-flash-vl:free`, `nex-agi/nex-n2.5-mini:free`, and
`nex-agi/nex-n2.5-pro:free`.

#### Z.ai (GLM)

```typescript
const zaiService = ChatServiceFactory.createChatService('zai', {
  apiKey: process.env.ZAI_API_KEY,
  model: 'glm-5.3',
  reasoning_effort: 'low', // Package default: minimum supported thinking
  responseLength: 'short',
  visionModel: 'glm-5.3-flash', // Optional: vision-capable model
  responseFormat: { type: 'json_object' } // Optional JSON mode
});
```

Notes:
- Z.ai uses OpenAI-compatible Chat Completions.
- Supported text models include `glm-5.4`, `glm-5.3`, `glm-5.2`, `glm-5.1`, `glm-5`, `glm-5-turbo`, `glm-4.7`, `glm-4.7-FlashX`, `glm-4.7-Flash`, and `glm-4.6`.
- Select `glm-5.4` (`MODEL_GLM_5_4`) with a general Model API key for image input, streaming, and tool calls. Thinking is mandatory and accepts `low`, `high`, or `max`. Z.ai defaults to `max` and retains prior thinking. For interactive chat the SDK selects `low` and clears prior thinking by default. To preserve thinking across turns, set `thinking.clear_thinking` to `false` and replay the returned `assistant_message` in the next request. [Model guide](https://docs.z.ai/guides/llm/glm-5.4) · [Migration guide](https://docs.z.ai/guides/overview/migrate-to-glm-new)
- `glm-5.3-flashx` (`MODEL_GLM_5_3_FLASHX`) is an explicit vision/streaming/tool option on the public Model API (`https://api.z.ai/api/paas/v4/chat/completions`), not the Coding Plan endpoint. Use a Model API key. [Model guide](https://docs.z.ai/guides/vlm/glm-5.3-flash).
- Supported vision models: `glm-5.4`, `glm-5.3-flashx`, `glm-5.3-flash`, `glm-5v-turbo`, `glm-4.6V`, `glm-4.6V-FlashX`, `glm-4.6V-Flash`.
- Models in the GLM-5.3 family (GLM-5.3, GLM-5.3 Flash, and GLM-5.3 FlashX) always use thinking and accept only `low`, `high`, or `max`. The package defaults to `low`, keeps thinking enabled even if `thinking.type: 'disabled'` is requested, and clears prior-turn thinking by default for chat latency and cost.
- GLM-5.2 exposes `reasoning_effort: 'none' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max'`. The package defaults to `none` and disables thinking for low-latency chat.
- Z.ai currently applies only three effective tiers: `none`/`minimal` become `none`, `low`/`medium`/`high` become `high`, and `xhigh`/`max` become `max`. The package normalizes these values before sending them.
- Explicit legacy `thinking` remains available when `reasoning_effort` is omitted. `reasoning_effort` takes precedence when both are supplied.

#### xAI (Grok)

```typescript
const xaiService = ChatServiceFactory.createChatService('xai', {
  apiKey: process.env.XAI_API_KEY,
  model: 'grok-4.6',
  reasoning_effort: 'low', // Optional: low, medium, high, xhigh
  visionModel: 'grok-4.6', // Optional: use a vision-capable xAI model
});
```

Notes:
- xAI uses OpenAI-compatible Chat Completions.
- Supported models: `grok-4.7`, `grok-4.6`, `grok-4.5`, `grok-4.3`, `grok-4.20-0309-reasoning`, `grok-4.20-0309-non-reasoning`.
- `grok-4.3` is the package default with `reasoning_effort: 'none'`. Retired Grok 4.1 Fast constants remain exported for source compatibility but are no longer advertised.
- `reasoning_effort` is sent only for models that support it. Grok 4.7 and 4.6 support `low`, `medium`, `high`, and `xhigh`; Grok 4.5 supports `low`, `medium`, and `high`. The package defaults all three to `low` for faster chat responses. `grok-4.3` supports `none`, `low`, `medium`, and `high` and defaults to `none`.
- Supported xAI models can be used with vision and tool/function calling. Grok 4.6 vision support is enabled so image chat can be validated directly in the React basic sample.

#### Kimi (Moonshot)

The [official K3.1 Pro quickstart](https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart.md) and [model list](https://platform.kimi.ai/docs/models.md) document both K3.1 variants. Both support image input, tools, and streaming.

```typescript
const kimiService = ChatServiceFactory.createChatService('kimi', {
  apiKey: process.env.MOONSHOT_API_KEY,
  model: 'kimi-k3',
  // Optional: override endpoint or baseUrl
  // endpoint: 'https://api.moonshot.ai/v1/chat/completions',
  // baseUrl: 'https://api.moonshot.ai/v1',
  reasoning_effort: 'low'
});
```

Notes:
- Kimi uses OpenAI-compatible Chat Completions.
- Supported models: `kimi-k3.1-pro` (default), `kimi-k3.1-pro-highspeed`, `kimi-k3`
- The default model is `kimi-k3.1-pro`, the migration target named in Kimi's K2 series retirement notice. It always reasons and cannot disable reasoning, so this package sends `reasoning_effort: 'low'` by default to keep chat replies responsive (Kimi's API default is `max`). `high` and `max` remain explicit options. K3-family models reject the K2.x `thinking` option; set `model: 'kimi-k2.6'` explicitly while your account can still use K2 models.
- Kimi stopped offering K2 series models to newly registered users on 2026-10-31 and plans to retire all K2 series models by the end of December 2026. `kimi-k2.6`, `kimi-k2.7-code`, and `kimi-k2.7-code-highspeed` remain exported in `KIMI_DEPRECATED_MODELS`, but are no longer in the supported model list.
- `kimi-k2.5` was discontinued by Kimi on 2026-08-31. It remains exported in `KIMI_DEPRECATED_MODELS`, but is no longer in the supported model list.
- Kimi K3 and K3.1 Pro (including Highspeed) are explicit reasoning models. It accepts `reasoning_effort: 'low' | 'high' | 'max'`, defaults to `low` in this package (the Kimi API default is `max`), always reasons, and does not accept the K2.x `thinking` option. `none`, `minimal`, and `medium` are not supported.
- Kimi K3-family models use `max_completion_tokens` for configured response limits.
- For Kimi K3-family multi-turn and tool-call flows, append the returned `completion.assistant_message` to history so `reasoning_content` and `tool_calls` are preserved.
- Kimi K2.7 Code models are coding-oriented and require thinking mode, so they keep `thinking` enabled even when tools are used.
- Explicitly setting `thinking: { type: 'disabled' }` with Kimi K2.7 Code models throws before sending the request.
- K2 models that allow thinking to be disabled default to `thinking: { type: 'disabled' }` for responsive chat, including direct `KimiChatService` construction. Set `thinking: { type: 'enabled' }` to opt in. When tools are enabled, these models still force thinking off.

Self-hosted example:

```typescript
const kimiService = ChatServiceFactory.createChatService('kimi', {
  apiKey: process.env.MOONSHOT_API_KEY,
  model: 'kimi-k2.6', // Explicit legacy model with optional thinking
  baseUrl: 'http://localhost:8000/v1',
  thinking: { type: 'disabled' }
});
```

Notes for self-hosted:
- Self-hosted endpoints use `chat_template_kwargs` for thinking controls.

#### DeepSeek

Rolling model IDs follow provider updates. As of December 14, 2026,
`deepseek-flash` (`MODEL_DEEPSEEK_FLASH`) serves
[DeepSeek-V4.1-Flash-1214](https://api-docs.deepseek.com/updates)
through the existing Chat Completions endpoint. Continue sending
`deepseek-flash` as the API model ID; future provider updates can change the
model behind this ID. It supports text/image input and streaming. See the
[API guide](https://api-docs.deepseek.com/).

```typescript
const deepSeekService = ChatServiceFactory.createChatService('deepseek', {
  apiKey: process.env.DEEPSEEK_API_KEY,
  model: 'deepseek-flash',
  reasoning_effort: 'none', // Default: disable thinking for responsive chat
});
```

Notes:
- DeepSeek uses OpenAI-compatible Chat Completions at `https://api.deepseek.com/chat/completions`.
- Select `deepseek-flash` for the current text/image model, or `deepseek-v4-pro` for text-only Pro. The default for text and vision is `deepseek-flash`.
- Legacy Flash IDs `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp` are exported in `DEEPSEEK_DEPRECATED_MODELS` and excluded from selectors. They remain accepted by DeepSeek and are routed to DeepSeek-V4.1-Flash-1214. Their original models have been retired; these aliases do not pin an older model.
- Legacy aliases `deepseek-chat` and `deepseek-reasoner` remain exported for explicit compatibility, but DeepSeek marks them deprecated and scheduled for removal on 2026-07-24.
- You can still use DeepSeek through `openai-compatible` by providing the full endpoint and model manually, but the first-class `deepseek` provider supplies the endpoint and default model for you.
- `deepseek-flash` accepts `reasoning_effort: 'none' | 'low' | 'high' | 'max'`. DeepSeek defaults to enabled thinking with `high` effort. The package defaults to `none`, mapped to `thinking: { type: 'disabled' }`, for responsive chat. Other levels enable thinking and are sent as DeepSeek `reasoning_effort`.
- `deepseek-v4-pro` exposes `none`, `high`, and `max`. DeepSeek currently maps a requested `low` to `high`, so the package normalizes it explicitly.
- `deepseek-flash` accepts the OpenAI-compatible `image_url` message format. The legacy `deepseek-v4-flash-vision-exp` alias remains available for existing vision configurations.
- Thinking with tool calling is intentionally rejected for now because DeepSeek requires `reasoning_content` replay across tool turns and does not accept the normal `tool_choice` request shape in thinking mode. Tool calling works with the default `none` setting.
- DeepSeek's Search/Fetch endpoints are separate APIs and are not exposed by this chat integration.

#### Mistral

```typescript
const mistralService = ChatServiceFactory.createChatService('mistral', {
  apiKey: process.env.MISTRAL_API_KEY,
  model: 'mistral-small-latest',
});

await mistralService.processChat(
  [{ role: 'user', content: 'Give me one concise streaming reply.' }],
  (partial) => process.stdout.write(partial),
  async (complete) => console.log('\nDone:', complete),
);
```

Notes:
- Mistral uses Chat Completions at `https://api.mistral.ai/v1/chat/completions`.
- Default model: `mistral-small-latest`, chosen for the sample-friendly balance of low cost, strong general chat quality, vision support, and adjustable reasoning support.
- `mistral-medium-3-5` was deprecated on 2026-10-31 and retires on 2027-04-30. It is exported in `MISTRAL_DEPRECATED_MODELS` but excluded from selectors and supported lists. Use `mistral-large-4-0` instead. See [Mistral models](https://docs.mistral.ai/models).
- Supported models: `mistral-small-latest`, `ministral-3b-2512`, `ministral-8b-2512`, `ministral-14b-2512`, `mistral-large-latest`, `mistral-large-4-0`, `mistral-small-2603`, `zai-glm-5-3`, `zai-glm-5-3-flash`, `deepseek-v4-1-flash-1017`.
- Mistral Large 4 (`mistral-large-4-0`) is an explicit generally available option with text and image input, documented on Mistral's [model page](https://docs.mistral.ai/models/mistral-large-4-0.md). It accepts only `low`, `medium`, and `high` reasoning levels, which this package does not expose yet, so `reasoning_effort` is not sent for it. Thinking chunks in the response are skipped and only the answer text is returned.
- `mistral-large-2512` (Mistral Large 3) was deprecated by Mistral on 2026-10-31 and retires on 2027-04-30. It remains exported in `MISTRAL_DEPRECATED_MODELS` for source compatibility, but is no longer advertised.
- Model capabilities and reasoning controls are enabled only when documented for Mistral's Chat Completions route. `zai-glm-5-3-flash` (`MODEL_MISTRAL_ZAI_GLM_5_3_FLASH`, GLM-5.3 Flash) is an explicit option with text/image input, streaming, and function calling. Its documented efforts are `low`, `high`, and `max`; `none` is not supported. The package defaults to `low` for responsive chat, preserves supported explicit values, and does not send an undocumented thinking control. Thinking chunks are hidden from the visible answer. The provider default remains `mistral-small-latest`. See the [Mistral model page](https://docs.mistral.ai/models/zai-glm-5-3-flash.md), [vision format](https://docs.mistral.ai/inference/conversations/vision), and [reasoning guide](https://docs.mistral.ai/inference/conversations/reasoning).
- DeepSeek V4.1 Flash 1017 (`deepseek-v4-1-flash-1017`, `MODEL_MISTRAL_DEEPSEEK_V4_1_FLASH_1017`) is a **public preview**, explicit option hosted by Mistral, with text/image input, streaming, and function calling through the same Chat Completions endpoint. Select **Mistral → DeepSeek V4.1 Flash 1017 (Mistral Preview)** in the Chat React example, or use `ChatServiceFactory.createChatService('mistral', { apiKey, model: MODEL_MISTRAL_DEEPSEEK_V4_1_FLASH_1017 })` with a Mistral API key. Mistral does not document model-specific reasoning controls or a reasoning default for this route, so the package omits `reasoning_effort` and does not send direct-DeepSeek `thinking` settings. This is not the direct DeepSeek or OpenRouter route. The provider default is unchanged. See the [Mistral model card](https://docs.mistral.ai/models/deepseek-v4-flash-1017), [Chat Completions contract](https://docs.mistral.ai/api/endpoint/chat), and [function-calling guide](https://docs.mistral.ai/inference/conversations/function-calling). Support is docs-verified and covered by mocked transport tests; no live inference is claimed.
- Text-only explicit options include `zai-glm-5-3` (GLM-5.3), with streaming and function calling. Vision and adjustable reasoning are not enabled for this model. Availability depends on your Mistral subscription tier; accounts without access receive HTTP 403 with `tier_not_allowed`.
- Retired `mistral-medium-2508` remains exported only for source compatibility.
- Ministral 3 models support text, vision, streaming, and function calling through the same Chat Completions endpoint.
- `reasoning_effort` is model-specific: `mistral-small-latest` and the compatibility ID `mistral-medium-3-5` accept `none` (package default) or `high`; `zai-glm-5-3-flash` accepts `low` (package default), `high`, or `max`. Unsupported values normalize to each model's package default. The field is omitted for other models, including Mistral Large 4 and the existing `zai-glm-5-3` integration.

Reasoning example:

```typescript
const mistralReasoningService = ChatServiceFactory.createChatService(
  'mistral',
  {
    apiKey: process.env.MISTRAL_API_KEY,
    model: 'mistral-small-latest',
    reasoning_effort: 'high',
  },
);
```

#### Sakana AI

```typescript
const sakanaService = ChatServiceFactory.createChatService('sakana', {
  apiKey: process.env.SAKANA_API_KEY,
  model: 'sakana-namazu',
  thinking: { type: 'disabled' }, // Package default for Namazu
});
```

Notes:
- Sakana AI Fugu uses OpenAI-compatible Chat Completions at `https://api.sakana.ai/v1/chat/completions`.
- Supported models: `fugu` (default), `fugu-ultra-v1.1`, and the Japanese-focused `sakana-namazu`. The `fugu-ultra` alias and former dated ID remain exported for compatibility.
- Sakana Namazu supports image input through the same Chat Completions endpoint. Its thinking is disabled by default through `chat_template_kwargs` for responsive chat and can be enabled with `thinking: { type: 'enabled' }`.
- Sakana recommends `max_completion_tokens` for new Chat Completions integrations, but also accepts legacy `max_tokens`. This provider keeps `max_tokens` to match existing OpenAI-compatible provider behavior.
- Sakana recommends the Responses API for best performance, but this provider uses Chat Completions because it matches the package's OpenAI-compatible chat path.
- Direct browser usage may fail with CORS unless Sakana enables CORS for your origin. Use Node.js, a backend/serverless proxy, or `examples/node-basic/sakana-example.js` instead of calling Sakana directly from browser-only apps.

#### Sarashina (beta, backend only)

Providers that cannot be called directly by this browser example are shown
disabled; currently Sakana AI and Sarashina. Sarashina requires a protected
backend and must not expose API keys in browser or mobile clients.
[Authentication and security](https://docs.sarashina.ai/introduction).

```typescript
const service = ChatServiceFactory.createChatService('sarashina', {
  apiKey: process.env.SARASHINA_API_KEY,
  model: 'sarashina3.2-mini-thinking', // Explicit; default is sarashina3-nano
  reasoning_effort: 'low', // Thinking model only; package default
});
const history: Message[] = [{ role: 'user', content: 'Say hello in Japanese.' }];
const completion = await service.chatOnce(history, true, (text) => console.log(text));
if (completion.assistant_message) history.push(completion.assistant_message);
history.push({ role: 'user', content: 'Continue.' });
// Keep assistant_message.reasoning unchanged; never display or decode it.
await service.chatOnce(history, false, () => {});
```

The text-only chat models are `sarashina3-nano` (lightweight conversational
default), `sarashina3-mini`, and `sarashina3.2-mini-thinking` (explicit).
All have 128k context; moderation-only `sarashina3-guard` is excluded.
[Models](https://docs.sarashina.ai/models).

Requests use Bearer-authenticated Chat Completions at
`https://api.sarashina.ai/v1/chat/completions`. Streaming and automatic function
tools are supported. `responseLength` maps to `max_completion_tokens`;
explicit `chatOnce(..., maxTokens)` values are clamped to 1–8000. The shared
unspecified-length default is 5000. Only the thinking model accepts
`reasoning_effort: 'low' | 'medium' | 'high'`; omitted effort becomes `low`.
Passing effort to other models is rejected before sending. Append the returned
`assistant_message` to preserve encrypted `reasoning` across text and tool turns.
Incomplete SSE without `[DONE]` throws. Short output budgets can finish during
thinking without visible text. Vision and structured-output configuration are
not exposed. [API reference](https://docs.sarashina.ai/api-reference/chat-completions).

The [service](https://sarashina.ai/) is a free beta. The
[terms](https://sarashina.ai/terms) restrict eligibility to Japan residents or
companies headquartered in Japan and allow input/output use for training and
service development; training opt-out is described for paid plans only.
Check the current terms before sending data. No live inference or account/region
access test was run. See `examples/node-basic/sarashina-example.js` for a Node
sample, including optional state-preserving continuation.

#### PLaMo

```typescript
const plamoService = ChatServiceFactory.createChatService('plamo', {
  apiKey: process.env.PLAMO_API_KEY,
  model: 'plamo-3.1-prime',
});
```

Notes:
- PLaMo uses OpenAI-compatible Chat Completions at `https://api.platform.preferredai.jp/v1/chat/completions`.
- The default is `plamo-3.1-prime`. You can still select `plamo-3.0-prime` explicitly. The PLaMo API will discontinue 3.0 Prime on January 31, 2027 and route subsequent requests for that ID to 3.1 Prime. The SDK sends the selected ID unchanged to both official and custom endpoints. [PLaMo API reference](https://docs.plamo.preferredai.jp/en/api).
- Both models use the same endpoint and reasoning levels, with a 262,144-token context window and a 20,480-token output limit. PLaMo's web search option (`web_search_options`) and the separate Deep Research model on the Responses API are not wired into this provider.
- `plamo-2.2-prime` remains exported for source compatibility, but is no longer advertised because PLaMo documents its 2026-09-30 retirement and replacement by `plamo-3.0-prime`.
- `reasoning_effort` can be set to `none` or `medium` for reasoning-capable PLaMo models. The package explicitly sends `none` by default for responsive chat, including direct `PlamoChatService` construction. Set `medium` to opt into reasoning.
- Vision is not advertised as supported by this provider.
- PLaMo can also be used through `openai-compatible` by manually providing the full endpoint and model.

#### Voight

```typescript
const voightService = ChatServiceFactory.createChatService('voight', {
  apiKey: process.env.VOIGHT_API_KEY,
  model: 'qwen/qwen3.8-27b',
  reasoning_effort: 'none', // Optional: faster replies on Qwen models
});
```

Notes:
- [Voight](https://voight.xyz) serves models from several makers with one key, through OpenAI-compatible Chat Completions at `https://gateway.voight.xyz/v1/chat/completions`.
- Exported models: `qwen/qwen3.8-27b` (default), `qwen/qwen4-35b-a3b`, `z-ai/glm-5.4`, and `z-ai/glm-5.3-flash`. All four accept images. Any other ID from the [model catalog](https://voight.xyz/models) can be passed as `model`; its vision support is reported as `unknown`.
- `reasoning_effort` is sent only when you set it. These models reason by default, and reasoning counts toward the output limit set by `responseLength`, so a short length can cut the reply. On Qwen models, `reasoning_effort: 'none'` avoids it.
- The API allows browser requests (CORS), but do not ship an API key in a public app. Use a backend proxy there.

#### Gemini Nano (Chrome Built-in AI)

```typescript
const geminiNanoService = ChatServiceFactory.createChatService('gemini-nano', {
  responseLength: 'short',
  sessionMode: 'persistent',
  initialPrompts: [
    {
      role: 'system',
      content: 'You are a cheerful character who speaks naturally.'
    },
    { role: 'user', content: 'How are you feeling today?' },
    { role: 'assistant', content: 'I feel great and ready to chat!' },
    { role: 'user', content: 'Are you ready?' },
    { role: 'assistant', content: 'Yes, we can start anytime!' }
  ]
});
```

Notes:
- No API key required — uses Chrome's built-in LanguageModel API (Prompt API).
- System instructions, configured examples, and the most recent conversation
  history are passed through `initialPrompts` with their roles preserved.
- If configured `initialPrompts` contain a system message, it is normalized to
  the first entry. Keep few-shot examples short because they consume the
  on-device model's context window.
- Gemini Nano uses concrete sentence-count guidance in addition to the soft
  token budget: `veryShort` up to 1 sentence, `short` up to 2, `medium` up to
  3, `long` up to 5, and `veryLong` up to 10. `deep` keeps its approximately
  5000-token guidance without a sentence-count limit. Output length is still
  best effort.
- Up to the most recent 20 user/assistant messages are included as structured
  history.
- Web pages require **Chrome 148+** on a supported desktop device. The Prompt
  API is enabled by default, so no Chrome flags are required. Chrome extensions
  have supported the Prompt API since Chrome 138.
- The model runs entirely on-device; no network requests are made for inference.
- Streaming uses Chrome's `promptStreaming()` when available and falls back to
  `prompt()`; the service always completes with the full response.
- `sessionMode` defaults to `'stateless'`. Use `'persistent'` to reuse an
  on-device session across turns; call `dispose()` when the service is no
  longer needed because the persistent session retains memory while alive.
- In persistent mode, trimming old history to a suffix preserves reuse; editing
  or clearing the history rebuilds the live session.
- Vision is not supported.
- See the
  [browser-only Gemini Nano customer-support example](./examples/gemini-nano-customer-support-bot/)
  for EN/JA language selection and frontend-only model preparation.
- The initial model download requires a user action and may take a few minutes.

##### Tip: improve response-length consistency with examples

Setting `responseLength` automatically adds Gemini Nano-specific sentence-count,
formatting, and soft token-budget instructions. You can reinforce those
instructions by also passing two or three short user/assistant examples through
`initialPrompts`:

```typescript
import {
  ChatServiceFactory,
  type GeminiNanoInitialPrompt
} from '@aituber-onair/chat';

const veryShortExamples: GeminiNanoInitialPrompt[] = [
  { role: 'user', content: 'How are you feeling today?' },
  { role: 'assistant', content: 'I feel great and ready to chat!' },
  { role: 'user', content: 'What food do you like?' },
  { role: 'assistant', content: 'Salmon sushi is my favorite!' }
];

const service = ChatServiceFactory.createChatService('gemini-nano', {
  responseLength: 'veryShort',
  initialPrompts: veryShortExamples
});
```

The examples are optional; the package applies the length instruction even
when `initialPrompts` is omitted. Examples help the on-device model learn the
desired response size, speaking style, reaction level, and tempo more
consistently.

- Match every assistant example to the selected preset. For `veryShort`, use
  one sentence; for `short`, use no more than two.
- Write examples in the target character's voice. Hardcoded generic examples
  are not added by the package because they could change the character's
  personality.
- Do not reuse one-sentence examples for `medium` or longer responses when you
  want visibly longer answers; those examples can bias the model toward short
  output.
- Keep the set small because examples share the on-device context window with
  the system prompt and conversation history.
- Recreate the chat service when `responseLength` or `initialPrompts` changes.
  The React basic example does this automatically and applies its short
  examples only to `veryShort` and `short`.
- These controls improve consistency but do not provide a strict output limit.
  Chrome's LanguageModel API currently has no max-output-token option, so
  Gemini Nano may occasionally exceed the requested sentence count.


### Vision Chat

For built-in providers with curated model lists, the library pre-validates
vision support. For `openai-compatible`, vision support is reported as
`'unknown'` unless your application adds its own endpoint-specific knowledge.
In that case, image requests are still allowed and any incompatibility is
surfaced as a runtime error from the target endpoint.

```typescript
const visionMessage = {
  role: 'user',
  content: [
    { type: 'text', text: 'What do you see in this image?' },
    {
      type: 'image_url',
      image_url: {
        url: 'data:image/jpeg;base64,...', // or https:// URL
        detail: 'low' // 'low', 'high', or 'auto'
      }
    }
  ]
};

await chatService.processVisionChat(
  [visionMessage],
  (partial) => console.log(partial),
  async (complete) => console.log(complete)
);
```

You can inspect the pre-validation status from `ChatServiceFactory`:

```typescript
const level = ChatServiceFactory.getVisionSupportLevelForModel(
  'openai-compatible',
  'your-local-model',
);

console.log(level); // 'unknown'
```

### Tool/Function Calling

```typescript
import { ToolDefinition } from '@aituber-onair/chat';

const tools: ToolDefinition[] = [{
  name: 'get_weather',
  description: 'Get the current weather for a location',
  parameters: {
    type: 'object',
    properties: {
      location: { type: 'string', description: 'City name' }
    },
    required: ['location']
  }
}];

// Tool calling is handled automatically by the chat service
// Configure tool handlers when creating the service
```

If your application executes Tools outside ChatService, use the backend helper
to append provider-compatible assistant and Tool-result messages. It preserves
provider-native continuation data for providers such as OpenAI and Claude.

```typescript
import { buildToolContinuationMessages } from '@aituber-onair/chat/backend';

const nextMessages = buildToolContinuationMessages({
  provider: chatService.provider,
  messages,
  completion,
  toolResults,
});
```

### Response Length Control

Base preset token targets are:
- `veryShort`: 40
- `short`: 100
- `medium`: 200
- `long`: 300
- `veryLong`: 1000
- `deep`: 5000

For the OpenAI GPT-5 family (`gpt-5`, `gpt-5-mini`, `gpt-5-nano`,
`gpt-5.1`, `gpt-5.4`, `gpt-5.5`, `gpt-5.6`, `gpt-5.6-sol`,
`gpt-5.6-terra`, `gpt-5.6-luna`, `gpt-5.4-mini`, `gpt-5.4-nano`,
`gpt-5.4-pro`),
these values are treated as base presets. The library may raise the actual
`max_completion_tokens` or `max_output_tokens` to reduce premature truncation,
depending on the selected model and `reasoning_effort`.

If you need an exact token limit, use `maxTokens`.

```typescript
// Using preset response lengths
const service = ChatServiceFactory.createChatService('openai', {
  apiKey: 'your-key',
  responseLength: 'medium' // 'veryShort', 'short', 'medium', 'long', 'veryLong', 'deep'
});

// Using custom token limits
const service = ChatServiceFactory.createChatService('openai', {
  apiKey: 'your-key',
  maxTokens: 500 // Direct token limit
});
```

### Model Context Protocol (MCP)

The chat package supports MCP (Model Context Protocol) servers across all providers, with different implementation approaches:

#### Provider-Specific MCP Implementation

**OpenAI & Claude**: Direct MCP Integration
- Uses provider's native MCP support (Responses API for OpenAI)
- Server-to-server communication (no CORS issues)
- Direct connection to MCP servers

**Gemini**: Function Calling Integration
- MCP tools are registered as Gemini function declarations
- ToolExecutor handles MCP server communication
- Requires CORS configuration in browser environments

#### Basic Usage

```typescript
// MCP servers work with all providers (OpenAI, Claude, Gemini)
const mcpServers = [{
  type: 'url',
  url: 'http://localhost:3000',
  name: 'local-server',
  authorization_token: 'optional-token'
}];

// OpenAI/Claude - direct MCP integration
const openaiService = ChatServiceFactory.createChatService('openai', {
  apiKey: 'your-key',
  mcpServers // Direct integration via Responses API
});

// Gemini - MCP via function calling
const geminiService = ChatServiceFactory.createChatService('gemini', {
  apiKey: 'your-key',
  mcpServers // Integrated as function declarations
});

// MCP tools are automatically available and handled by ToolExecutor
```

#### Gemini-Specific CORS Configuration

When using Gemini with MCP in browser environments, you need to configure a proxy to avoid CORS issues:

**Vite Development Setup** (`vite.config.ts`):
```typescript
export default defineConfig({
  server: {
    proxy: {
      '/api/mcp': {
        target: 'https://mcp.deepwiki.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/mcp/, ''),
      }
    }
  }
})
```

**Dynamic MCP URL Configuration**:
```typescript
// Provider-specific MCP server configuration
const getMcpServers = (provider: string): MCPServerConfig[] => {
  const baseUrl = provider === 'gemini' 
    ? '/api/mcp/sse'  // Proxy URL for Gemini (browser)
    : 'https://mcp.deepwiki.com/sse';  // Direct URL for OpenAI/Claude

  return [{
    type: 'url',
    url: baseUrl,
    name: 'deepwiki',
  }];
};

// Use in chat service creation
const mcpServers = getMcpServers(chatProvider);
const chatService = ChatServiceFactory.createChatService(chatProvider, {
  apiKey: 'your-api-key',
  mcpServers
});
```

#### Error Handling & Timeouts

The Gemini MCP implementation includes robust error handling:
- 5-second timeout for MCP schema fetching
- Automatic fallback to basic search tools if MCP servers are unavailable
- Graceful degradation when MCP initialization fails

### Emotion Detection

```typescript
import { textToScreenplay } from '@aituber-onair/chat';

const text = "[happy] I'm so glad to see you!";
const screenplay = textToScreenplay(text);
console.log(screenplay); // { emotion: 'happy', text: "I'm so glad to see you!" }
```

## API Reference

### ChatService Interface

```typescript
interface ChatService {
  getModel(): string;
  getVisionModel(): string;
  
  processChat(
    messages: Message[],
    onPartialResponse: (text: string) => void,
    onCompleteResponse: (text: string) => Promise<void>
  ): Promise<void>;
  
  processVisionChat(
    messages: MessageWithVision[],
    onPartialResponse: (text: string) => void,
    onCompleteResponse: (text: string) => Promise<void>
  ): Promise<void>;
  
  chatOnce(
    messages: Message[],
    stream: boolean,
    onPartialResponse: (text: string) => void,
    maxTokens?: number
  ): Promise<ToolChatCompletion>;
  
  visionChatOnce(
    messages: MessageWithVision[],
    stream: boolean,
    onPartialResponse: (text: string) => void,
    maxTokens?: number
  ): Promise<ToolChatCompletion>;
}
```

### Types

```typescript
interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  timestamp?: number;
}

interface MessageWithVision {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | VisionBlock[];
}

type ChatResponseLength = 'veryShort' | 'short' | 'medium' | 'long' | 'veryLong' | 'deep';
type VisionSupportLevel = 'supported' | 'unsupported' | 'unknown';
```

### Vision Support Discovery

```typescript
const providerLevel = ChatServiceFactory.getVisionSupportLevel(
  'openai-compatible',
);
const modelLevel = ChatServiceFactory.getVisionSupportLevelForModel(
  'openai-compatible',
  'your-local-model',
);

console.log(providerLevel); // 'unknown'
console.log(modelLevel); // 'unknown'
```

Semantics:
- `supported`: Known to support vision before sending the request
- `unsupported`: Known to reject vision before sending the request
- `unknown`: Cannot be pre-validated, but vision requests may still succeed

### Provider Capability Discovery

UI and agent runtimes can inspect provider features before creating a chat
service:

```typescript
const capabilities = ChatServiceFactory.getProviderCapabilities(
  'openai',
  'gpt-5.4-mini',
);

if (capabilities?.jsonMode) {
  // Show a JSON mode toggle or pass responseFormat safely.
}

if (!capabilities?.mcp) {
  // Disable MCP server settings for this provider.
}
```

`getProviderCapabilities(provider, model?)` returns machine-readable metadata
such as `models`, `defaultModel`, `vision`, `tools`, `mcp`, `jsonMode`,
`responseLength`, and supported `reasoningEffort` values. Use
`getAllProviderCapabilities()` to populate provider pickers or dashboards.

The capability object is static planning metadata. It does not include API keys,
endpoints, base URLs, MCP server definitions, or other user configuration. This
helps UI surfaces hide unsupported controls before execution, and lets agents
choose whether to use tools, MCP, vision, JSON mode, or reasoning settings
without hard-coding provider-specific rules.

## Available Providers

Currently, the following AI providers are built-in:

- **OpenAI**: GPT-6.3 Astra (`gpt-6.3-astra`, explicit), GPT-6.2 Sol (`gpt-6.2-sol`) and GPT-6.2 Astra (`gpt-6.2-astra`, explicit, low reasoning by default, tools via Responses), GPT-6.1 Terra (`gpt-6.1-terra`, explicit, tools via Responses), GPT-6.1 Sol (`gpt-6.1-sol`, tools via Responses), GPT-6 Astra (`gpt-6-astra`), GPT-6 Sol (`gpt-6-sol`), and GPT-6 Luna (`gpt-6-luna`, Responses API by default); Supports models like GPT-5.6 (Sol/Terra/Luna), GPT-5.5, GPT-5.4 Pro, GPT-5.4, GPT-5.4 Mini
- **OpenAI-Compatible**: Supports arbitrary local/self-hosted model IDs via OpenAI-compatible endpoints. Vision capability is treated as `unknown` unless your app knows the endpoint-specific model catalog.
- **Gemini**: Gemini 4 Neon (`gemini-4-neon`, explicit paid option with low default), Gemini 4 Hydrogen (`gemini-4-hydrogen`, explicit option with a rate-limited free tier), Gemini 4 Carbon (`gemini-4-carbon`) (paid). All three require thinking and default to `low`; Supports recommended models like Gemini 3.8 Flash, Gemini 3.6 Flash, Gemini 3.5 Flash-Lite, Gemini 3.1 Flash-Lite, Gemini 3.1 Pro Preview, Gemini 3 Flash Preview, Gemini 2.5 Flash Lite, Gemma 4 31B IT, and Gemma 4 26B A4B IT. Gemini 3 models default to their lowest supported thinking level for chat-style responses. Gemini 3.8 Flash, Gemini 3.7 Flash, and Gemini 3 Pro use low because they do not support minimal; other Gemini 3 Flash models use minimal. Deprecated lifecycle models such as Gemini 3.7 Flash, Gemini 3.5 Flash, Gemini 3.1 Flash-Lite Preview, Gemini 3 Pro Preview, and Gemini 2.5 Flash Lite Preview remain exported for explicit use.
- **Claude**: Claude Opus 5.6 (`claude-opus-5-6`), Claude Sonnet 5.6 (`claude-sonnet-5-6`), Claude Haiku 5.5 (`claude-haiku-5-5`, explicit), Claude Opus 5.5 (`claude-opus-5-5`), Claude Sonnet 5.5 (`claude-sonnet-5-5`), Claude Fable 5.1 (`claude-fable-5-1`), and Claude Fable 5.2 (`claude-fable-5-2`, explicit); Supports current Claude API model IDs including Claude Fable 5, Claude Opus 5, Claude Sonnet 5, Claude Opus 4.8, Claude Opus 4.7, Claude Opus 4.6, Claude Opus 4.5, Claude Sonnet 4.6, and Claude Haiku 4.5. Adjustable `reasoning_effort` is sent as `output_config.effort` only for models that support it; refusal metadata is preserved as a terminal completion.
- **OpenRouter**: Claude Opus 5.6 (`anthropic/claude-opus-5.6`), Claude Sonnet 5.6 (`anthropic/claude-sonnet-5.6`), GPT-6.3 Astra (`openai/gpt-6.3-astra`, explicit paid option with image input, streaming, and tool calls; see the [OpenRouter API](https://openrouter.ai/openai/gpt-6.3-astra#api)), GLM-5.4 (`z-ai/glm-5.4`), Gemini 4 Neon (`google/gemini-4-neon`, explicit paid option), Gemini 4 Hydrogen (`google/gemini-4-hydrogen`), Step 5, Muse Ember, Muse Ember 1.1 Free, Inkling 2 Small, Hy4 Flash, Hy4.1 Flash, Qwen4 Max, GPT-6.2 Sol/Astra, Inkling 2 Mini, Qwen4 35B A3B, and MiniMax M4 (provisional provider) are explicit image-capable options. Additional explicit options: GPT Luna/Terra tier aliases, DeepSeek/GLM Flash aliases, MiMo V2.6 Pro, Hy4, Command A+, Seed 2.1 Turbo, Nemotron 3.5 Super VL (paid), and Sakana Namazu; Gemini 4 Carbon (`google/gemini-4-carbon`) and Gemini 4 Argon (`google/gemini-4-argon`), explicit paid options with mandatory reasoning and package default `low`, Mistral Large 4 (`mistralai/mistral-large-4-0`, explicit public preview), Ling 3.1 Flash (text-only, explicit), Solar Mini 4.5, Solar Pro 4, MiMo V2.6 Flash, MiMo V2.6 Flash MOPD, GPT-6.1 Sol, GPT-6 Sol/Luna/Astra/Pro, Claude Sonnet 5.5/Opus 5.5, Grok 4.7, Claude Fable 5.1/5.2, DeepSeek V4.1 Flash, Gemini 3.8 Flash, Qwen3.8 Max, Muse Spark 1.3; Supports a curated OpenRouter model list (OpenAI/Claude/Gemini/Z.ai/xAI/Kimi/DeepSeek/Qwen), including GLM-5.3/FlashX, Qwen3.8 Flash, DeepSeek V4 Flash Vision Exp, Claude Sonnet 5/Opus 4.8, and Kimi K2.6. See the OpenRouter section for model IDs. Explicit options also include `nvidia/nemotron-3.5-lightning` (text-only), `qwen/qwen3.8-27b`, and `qwen/qwen3.8-omni-flash` (image input). The default is `google/gemma-4-31b-it:free`; `nvidia/nemotron-3.5-super-vl:free` and `meta/muse-ember-1.1:free` are also listed as free models. Additional models: `anthropic/claude-haiku-5.5`, `deepseek/deepseek-v4.1-flash-1017`, `deepseek/deepseek-v4.1-flash-1214`, `moonshotai/kimi-k3.1-pro`, `minimax/minimax-m3.1-flash`, `inclusionai/ling-3.2-flash`. `openai/gpt-6.1-terra` is also an explicit option.
- **Z.ai**: Supports GLM-5.3/GLM-5.2/GLM-5.1/GLM-5/GLM-5-Turbo and GLM-4.7/4.6 text models, plus GLM-5.4/GLM-5.3-FlashX/GLM-5.3-Flash/GLM-5V-Turbo/GLM-4.6V vision models. GLM-5.3 always thinks and defaults to `low`; GLM-5.2 defaults to `none`.
- **xAI**: Supports Grok 4.7, Grok 4.6, Grok 4.5, Grok 4.3, and Grok 4.20 Reasoning/Non-Reasoning with vision. Grok 4.7/4.6/4.5 use package-default `reasoning_effort: 'low'`; Grok 4.3 defaults to `none`.
- **Kimi**: Kimi K3.1 Pro (`kimi-k3.1-pro`, default) and Highspeed (`kimi-k3.1-pro-highspeed`) support image input, tools, streaming, and the same reasoning controls as K3. Also supports Kimi K3 (`kimi-k3`, `low` / `high` / `max` reasoning with `low` as the package default), all with vision support. K2 series models (`kimi-k2.6`, `kimi-k2.7-code`, `kimi-k2.7-code-highspeed`) are deprecated ahead of Kimi's December 2026 retirement
- **DeepSeek**: DeepSeek V4.1 Flash 1214 via the rolling `deepseek-flash` ID, plus text-only V4 Pro (`deepseek-v4-pro`), through OpenAI-compatible Chat Completions. Legacy Flash aliases remain available for compatibility. Thinking defaults to disabled for low-latency chat.
- **Mistral**: Supports the Ministral 3 family (`ministral-3b-2512`, `ministral-8b-2512`, `ministral-14b-2512`) and current Mistral generalist models, with streaming and vision support. Adjustable `reasoning_effort` is only sent for supported models. GLM-5.3 (`zai-glm-5-3`) is an explicit text-only option; GLM-5.3 Flash (`zai-glm-5-3-flash`) is an explicit image-capable option with `low`/`high`/`max` reasoning and package default `low`. Mistral Large 4 (`mistral-large-4-0`) is an explicit generally available option; deprecated `mistral-large-2512` is no longer advertised.
- **Sakana AI**: Supports Fugu (`fugu`), Fugu Ultra (`fugu-ultra-v1.1`), and vision-capable Sakana Namazu (`sakana-namazu`) via OpenAI-compatible Chat Completions. Namazu thinking defaults to disabled for responsive chat.
- **Sarashina**: Beta backend-only text, streaming, tools and encrypted reasoning replay. Nano is the lightweight chat default; Mini and Mini Thinking are explicit choices. See the Sarashina section for credentials, data-use terms and output limits.
- **PLaMo**: Supports PLaMo 3.1 Prime (`plamo-3.1-prime`, default) and PLaMo 3.0 Prime (`plamo-3.0-prime`) via OpenAI-compatible Chat Completions. The retired 2.2 constant remains exported for compatibility.
- **Voight**: Supports Qwen 3.8 27B (`qwen/qwen3.8-27b`, default), Qwen4 35B A3B (`qwen/qwen4-35b-a3b`), GLM-5.4 (`z-ai/glm-5.4`), and GLM-5.3 Flash (`z-ai/glm-5.3-flash`) via OpenAI-compatible Chat Completions, with text and image input.
- **Gemini Nano**: Chrome built-in AI (LanguageModel API). Runs on-device with no API key required. Web pages require Chrome 148+ on a supported desktop device; no Chrome flags are required. Streams when Chrome exposes `promptStreaming()`; no vision support.

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
