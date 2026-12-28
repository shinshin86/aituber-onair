# @aituber-onair/memory

![@aituber-onair/memory logo](https://raw.githubusercontent.com/shinshin86/aituber-onair/main/packages/memory/images/aituber-onair-memory.png)

**`@aituber-onair/memory`** is a **long-term memory and conversation context management library** for AI characters, AITubers, and personal AI agents.

Plain chat APIs forget past sessions as soon as history resets, grow expensive as logs expand, and mix up facts when multiple viewers talk to the same character. This package separates **user/viewer profiles, episodic & semantic memories, reflections, and working-context compaction**, then retrieves only the relevant context to inject into the next LLM prompt.

It runs in both browsers and Node.js with **zero runtime dependencies**. Use it standalone with any LLM client, or attach it loosely to `@aituber-onair/core`.

[日本語版 README](./README.ja.md)

## What this package provides

- **Layered memory architecture**: Separate core profiles (`ProfileFact`), episodic & semantic memories (`MemoryItem`), high-level insights (`reflection`), and working-context compaction (`ConversationCompactor`).
- **Scoped & per-viewer isolation**: Four scopes (`user`, `viewer`, `self`, `session`) plus `entityId` filtering prevent one viewer's private memories from leaking into another viewer's prompt.
- **Fast local-first hybrid recall (no model or API key required)**: Combines English word tokens, CJK character bigrams, exact matches, importance, half-life recency decay, and access-count reinforcement. Optionally plug in an `EmbeddingProvider` for cosine similarity.
- **Non-blocking consolidation & reflection**: `AsyncMemoryPipeline` runs background fact extraction, deduplication, supersession, and session reflection (`reflect()`) without delaying live replies.
- **Agentic memory tools**: `createMemoryTools` generates provider-agnostic tools (`memory_search`, `memory_save`, `memory_upsert_profile`, `memory_forget`) with `lockedEntityId` access control.
- **Cross-runtime persistence**: Save snapshots to browser `IndexedDB` or `localStorage`, or to Node.js atomic JSON files and **human-editable Markdown files**.

## How it fits together

`@aituber-onair/memory` sits around each LLM turn in your application:

```text
User / viewer message
        |
        v
1. Recall (before reply — fast local lookup, no LLM call)
   - Call engine.recall({ query, entityId })
   - Fetches active profile facts + top relevant past memories
   - Injects the returned promptText into your system prompt
        |
        v
2. Generate reply (your LLM / chat layer)
   - The character replies with memory context
   - Optionally lets the model call createMemoryTools() to search, save, or forget
        |
        v
3. Update memory (after reply — non-blocking background queue)
   - Call pipeline.enqueueTurn({ messages, entityId })
   - Upserts profiles, adds or supersedes memories, and persists to your store
```

You can start with **Step 1 alone** (`PersonalMemoryEngine` for storing and recalling facts), then add `ConversationCompactor`, `AsyncMemoryPipeline`, or `createMemoryTools` as your app grows.

## Installation

```sh
npm install @aituber-onair/memory
```

## Memory layers at a glance

| Layer | Purpose & example | Primary API |
| --- | --- | --- |
| Core profile | Durable attributes & preferences (“Call me Ali.”) | `engine.upsertProfile()` (tracks current value + history) |
| Episodic | Specific past events (“I went to a concert on Friday.”) | `engine.remember({ kind: 'episodic', ... })` |
| Semantic | Ongoing tastes & facts (“I like jazz.”) | `engine.remember({ kind: 'semantic', ... })` |
| Reflection | Higher-level patterns synthesized across memories (“Live music is a recurring interest.”) | `pipeline.reflect()` or `kind: 'reflection'` |
| Working context | Short-term trimming of the current conversation | `ConversationCompactor` (never writes to long-term memory) |

## Quick start

Start with `PersonalMemoryEngine` to manage profile history, store memories, recall across Japanese and English queries, and isolate viewers.
*(Examples below use TypeScript with top-level `await` and reuse `engine` and `viewer` from this snippet.)*

```ts
import { PersonalMemoryEngine } from '@aituber-onair/memory';

const engine = new PersonalMemoryEngine();
await engine.ready();
const viewer = { scope: 'viewer', entityId: 'A' } as const;

await engine.upsertProfile({ ...viewer, key: 'name', value: 'Alice' });
await engine.upsertProfile({ ...viewer, key: 'name', value: 'Ali' });
const history = engine.getProfileHistory('viewer', 'name', 'A');
console.log(history.map(f => [f.value, f.active]));

await engine.remember({
  ...viewer, kind: 'semantic', subject: '好きな音楽',
  content: 'ジャズが好きです。', tags: ['jazz'],
});
await engine.remember({
  ...viewer, kind: 'episodic', subject: 'Concert',
  content: 'Went to a jazz club on Friday.',
});

for (const query of ['ジャズ', 'jazz club']) {
  const result = await engine.recall({ query, entityId: 'A' });
  console.log(result.promptText);
}
console.log((await engine.recall({ entityId: 'B' })).promptText === '');
```

Only `Ali` appears in `promptText`. `Alice` stays in history with `active: false` and a `supersededBy` link. Use `updateMemory` for in-place edits or `supersedeMemory` to preserve the previous record in history. `forgetMemory` and `forgetProfile` soft-delete (`active: false`) by default; pass `{ hard: true }` to remove permanently.

**Always pass `entityId` from your application for per-viewer requests.** Omitting `entityId` searches across all identities. Use `viewer` for an individual viewer, `user` for the app user, `self` for the character, and `session` for the current conversation.

When `entityId` is set, recall can still include unowned `user`, `self`, and `session` records. Pass `scopes: ['viewer']` to restrict results to viewer-owned records alone. Scope labels do not auto-expire; set `validUntil` or clear session records explicitly when a conversation ends.

### How recall ranks results

English words, adjacent pairs of CJK characters (bigrams), and exact matches in subject, content, or tags contribute to the lexical score. Common grammatical terms such as `the` and `って` contribute only through exact matches. The penalty for unmatched terms is capped so a single full-weight match can still qualify in a long utterance. For stricter filtering, raise `minScore` above its default of `0.05`.

Lexical matching compares text and can miss synonyms, alternate spellings such as 猫 and ねこ, or a single kanji followed by a different particle (妹が vs. 妹から). An `EmbeddingProvider` can help with these cases. To add vector cosine similarity, supply an `embeddingProvider` implementing `embed(text): Promise<number[]>` or pass matching-length `embedding` and `queryEmbedding` vectors.

Final ranking also incorporates importance, time since last access (seven-day half-life), and a diminishing reinforcement bonus for repeated recalls. Inspect `items[i].breakdown` for every score component.

By default, recall includes active profile facts first and then up to eight memories within a shared 1,500-character prompt budget (`maxItems` and `maxChars`). Set `touchOnRecall: false` for read-only previews that should not update access counts or timestamps.

## Compact a conversation (`ConversationCompactor`)

Keep working context bounded independently of long-term memory. Compaction triggers on message count or total character budget rather than elapsed wall-clock time.

```ts
import { ConversationCompactor } from '@aituber-onair/memory';

const compactor = new ConversationCompactor({
  maxMessages: 3, maxChars: 8000, keepRecentMessages: 2,
});
const context = await compactor.compact([
  { role: 'user', content: 'I like jazz.' },
  { role: 'assistant', content: 'Any favorite venues?' },
  { role: 'user', content: 'Small clubs.' },
  { role: 'assistant', content: 'Do you play too?' },
]);
console.log(context.compactedCount, context.messages);
```

Defaults are 20 messages, 8,000 characters, and 6 recent messages preserved verbatim. Pass a `Summarizer` as the second argument to generate an LLM summary; otherwise older messages are truncated to `maxSummaryLength` (default 400) and prepended as a system message.

## Consolidate turns and reflect (`AsyncMemoryPipeline`)

Extract durable profiles and experiences from finished turns and synthesize periodic reflections without coupling to a specific LLM SDK. Provide any `MemoryTextGenerator` callback that accepts `systemPrompt`, `userPrompt`, and optional `maxTokens` and returns JSON.

*(The example below returns fixed JSON so it runs offline; replace `generator` with your LLM call in production.)*

```ts
import { AsyncMemoryPipeline, PipelineEvent } from '@aituber-onair/memory';

const pipeline = new AsyncMemoryPipeline({
  engine,
  generator: async ({ userPrompt }) => {
    const { messages } = JSON.parse(userPrompt);
    return JSON.stringify(messages
      ? {
          profiles: [{ action: 'upsert', key: 'instrument', value: 'Piano' }],
          memories: [{ action: 'add', subject: 'Weekend', content: 'Played piano.' }],
        }
      : {
          profiles: [],
          reflections: [{ subject: 'Interest', content: 'Enjoys playing and hearing music.' }],
        });
  },
});
pipeline.on(PipelineEvent.INGEST_ERROR, console.error);
pipeline.enqueueTurn({
  ...viewer,
  messages: [{ role: 'user', content: 'I played piano this weekend.' }],
});
await pipeline.flush();
const result = await pipeline.reflect(viewer);
console.log(result.analyzedCount, result.reflections);
```

`enqueueTurn` queues work and returns immediately so live responses are never blocked. Use `await pipeline.ingestTurn(turn)` to inspect the extraction summary or `await pipeline.flush()` to wait for background tasks. Extraction supports add, ID-targeted `supersede`/`forget`, and deduplication; failures emit `INGEST_ERROR` without stalling subsequent turns.

Call `reflect()` explicitly (for example at session end). By default it requires at least 3 active episodic/semantic items and analyzes up to 20.

## Give an agent memory tools (`createMemoryTools`)

Expose memory operations to LLM tool-calling / function-calling flows with provider-agnostic tool definitions and handlers.

```ts
import { createMemoryTools } from '@aituber-onair/memory';

const tools = createMemoryTools(engine, {
  defaultScope: 'viewer',
  lockedEntityId: viewer.entityId,
  allowForget: false,
});
```

Each entry exposes a JSON-Schema `definition` and an async `handler` for `memory_search`, `memory_save`, `memory_upsert_profile`, and (unless disabled) `memory_forget`.

In multi-viewer apps, set **`lockedEntityId`** from your authenticated viewer identity. It overrides any ID passed by the model and restricts deletions to records owned by that ID (`defaultEntityId` is only a fallback). The lock applies to tool calls, not direct engine calls.

## Persist snapshots (Browser & Node.js)

Pass a `store` to `PersonalMemoryEngine` to enable persistence, and await `engine.ready()` before calling synchronous read methods. Mutations auto-save by default (set `autoSave: false` to control persistence via `await engine.save()`). Without a store, memory stays in process; `InMemoryLayeredStore` can share snapshots across engine instances.

**Browser (`@aituber-onair/memory/web`)**

```ts
import { IndexedDBLayeredStore, LocalStorageLayeredStore } from '@aituber-onair/memory/web';

const browserStore = new IndexedDBLayeredStore({ key: 'my-channel' });
const browserEngine = new PersonalMemoryEngine({ store: browserStore });
await browserEngine.ready();
```

For small snapshots, substitute `new LocalStorageLayeredStore('my-channel')`. Missing or malformed localStorage JSON safely falls back to an empty snapshot.

**Node.js (`@aituber-onair/memory/node`)**

```ts
import { JsonFileLayeredStore, MarkdownMemoryStore } from '@aituber-onair/memory/node';

const fileStore = new MarkdownMemoryStore('./data/memories.md');
const fileEngine = new PersonalMemoryEngine({ store: fileStore });
await fileEngine.ready();
```

For JSON files, substitute `new JsonFileLayeredStore('./data/memories.json')`. Both file stores create parent directories automatically and write atomically via a temporary file rename.

`MarkdownMemoryStore` produces a human-editable Markdown document: you can edit values directly, delete a bullet to deactivate that record, or add lines like `- [viewer:A] Music: Jazz` under `## Memories` and `- [user] nickname: Ali` under `## Profiles`, then reload with `await fileEngine.load()`.

Keep the Base64 comment footer intact to preserve IDs, inactive history, timestamps, and embeddings. **The Base64 footer is not encrypted** and may retain deactivated history not shown in the visible bullets. Use `engine.exportMarkdown()` for a clean, read-only human summary.

## Connect to AITuber OnAir Core

Use a release of `@aituber-onair/core` with `memoryProvider` support. Set `nonBlockingIngest: false` in `createCoreMemoryProvider` to wait for extraction after each reply.

Pass a `CoreMemoryProvider` to recall context before each reply and receive the completed turn after `assistantResponse`. This also works with Agent SDK providers. Core has no runtime dependency on `@aituber-onair/memory`. To use its adapter, install both packages in your app. This Node.js example uses a configured `PersonalMemoryEngine` and an optional `AsyncMemoryPipeline` for background ingestion. Omit `pipeline` for recall only.

```ts
import { AITuberOnAirCore } from '@aituber-onair/core';
import { createCoreMemoryProvider } from '@aituber-onair/memory';

const core = new AITuberOnAirCore({
  apiKey: process.env.OPENAI_API_KEY,
  chatOptions: { systemPrompt: 'You host a music show.' },
  memoryProvider: createCoreMemoryProvider({
    engine, pipeline,
    defaultScope: 'viewer',
    recallOptions: { scopes: ['viewer'], maxItems: 4 },
  }),
});

await core.processChat('Any jazz recommendations?', { entityId: 'A' });
core.clearChatHistory();
await core.processChat('What did we discuss?', { entityId: 'B' });
```

Supply a trusted `entityId` on **every turn**, including `processVisionChat(imageDataUrl, prompt, { entityId: 'A' })`. Without an ID or a configured fallback, the adapter can search across viewers. The ID scopes external memory only. A Core instance shares its chat log and built-in summaries, so use separate instances for concurrent private conversations.

`clearChatHistory()` clears the chat log and built-in `MemoryManager` summaries and retains external memory by default. `clearChatHistory({ clearMemoryProvider: true })` also calls the provider's optional `clear()`. **This adapter clears the entire engine for all viewers.** Set `clearMemoryProviderOnReset: true` in the constructor to opt in by default. Pass `{ clearMemoryProvider: false }` to override it for one reset. The method returns immediately and reports provider failures via `AITuberOnAirCoreEvent.ERROR`.

## Legacy time-based summaries (`MemoryManager`)

`MemoryManager` preserves compatibility with the original time-based summary model from `@aituber-onair/core`. Supply a `Summarizer` and call `createMemoryIfNeeded(messages, startTime)` to refresh short-, mid-, and long-term summaries as elapsed durations (1, 4, and 9 minutes by default) are reached.

Pass `InMemoryStorage`, `LocalStorageMemoryStorage` (`/web`), or `JsonFileMemoryStorage` (`/node`) as the third constructor argument. These store `MemoryRecord[]` and are separate from the versioned snapshot stores used by `PersonalMemoryEngine`.

## Try it offline (CLI example)

From the repository root after installing workspace dependencies, run the offline example with no API keys or network access:

```sh
npm -w @aituber-onair/memory run example:personal-memory
```

The [CLI example](./examples/personal-memory-cli/run.mjs) demonstrates Markdown persistence & reload, Japanese and English hybrid recall, viewer A/B isolation, background extraction & reflection, and `lockedEntityId` enforcement, cleaning up its temporary directory automatically on exit.
