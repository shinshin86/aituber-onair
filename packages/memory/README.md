# @aituber-onair/memory

![@aituber-onair/memory logo](https://raw.githubusercontent.com/shinshin86/aituber-onair/main/packages/memory/images/aituber-onair-memory.png)

[日本語](./README.ja.md)

Remember a viewer's preferred name, find a concert they mentioned last week,
and pass both to the next reply. Runs in browsers and Node.js with **zero
runtime dependencies**. Local recall works without a model or an API key.

```sh
npm install @aituber-onair/memory
```

## Try it offline

Run this command from the repository root after installing workspace dependencies.

```sh
npm -w @aituber-onair/memory run example:personal-memory
```

The [CLI example](./examples/personal-memory-cli/run.mjs) reloads a temporary
Markdown file, prints Japanese and English matches, and shows why viewer A
cannot delete viewer B's record. It uses two topic flags for embeddings and
fixed JSON for extraction and reflection. It makes no network requests and
removes its temporary directory on exit.

## What to store

| Layer | Example | API |
| --- | --- | --- |
| Core profile | “Call me Ali.” | `upsertProfile` keeps the current value and its history. |
| Episodic | “I went to a concert on Friday.” | `remember` with `kind: 'episodic'` |
| Semantic | “I like jazz.” | `remember` with `kind: 'semantic'` |
| Reflection | “Live music is a recurring interest.” | `pipeline.reflect()` or `kind: 'reflection'` |
| Working context | The last few messages plus a short summary | `ConversationCompactor` returns a new context without writing to long-term memory. |

## Quick start

The following examples use TypeScript with top-level `await`. Later examples
reuse `engine` and `viewer` from this one.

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

Only Ali appears in the prompt. Alice stays in the history with `active: false`
and a `supersededBy` link. Use `updateMemory` to edit an item or `supersedeMemory`
to keep the original in history. `forgetMemory` and `forgetProfile` mark records
inactive by default. Pass `{ hard: true }` to remove a record.

**Set `entityId` from your application for every viewer request.** Omitting it
searches across identities. Use `viewer` for an individual viewer, `user` for
the app user, `self` for the character and `session` for the current conversation.
With an ID, recall can also include unowned `user`, `self` and `session` records.
Use `scopes: ['viewer']` for viewer records alone. A scope label does not
automatically expire a record. Set `validUntil` or clear session data explicitly.

### How recall ranks results

English words, adjacent pairs of CJK characters and exact matches in the
subject, content or tags contribute to the lexical score. To add cosine
similarity, supply an `embeddingProvider` with `embed(text): Promise<number[]>`
or pass matching-length `embedding` and `queryEmbedding` vectors. Only the
provider you supply can make a remote embedding request.

Ranking also considers importance, time since last access (seven-day half-life)
and a diminishing bonus for repeated access. Inspect `items[i].breakdown` for
each component. Recall includes active profile facts first, then up to eight
items within a shared 1,500-character prompt budget. Use `maxItems` and
`maxChars` to adjust it. Set `touchOnRecall: false` for previews that should
not change access counts or timestamps.

## Compact a conversation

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

Exceeding either limit triggers compaction when older messages are available.
The defaults are 20 messages, 8,000 characters and six recent messages kept
verbatim. Pass a `Summarizer` as the second argument for a generated summary.
Otherwise the compactor truncates older text to `maxSummaryLength` (default 400)
and prepends it as a system message.

## Consolidate turns and reflect

This offline generator returns one fixed extraction and one fixed insight.
Replace it with a `MemoryTextGenerator` that receives `systemPrompt`, `userPrompt`
and optional `maxTokens` and returns a JSON string. A remote generator receives
conversation text and relevant memory, so choose what to send accordingly.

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

`enqueueTurn` returns immediately. Use `await pipeline.ingestTurn(turn)` to get
the extraction result or `flush()` to wait for queued work. Extraction can add,
supersede or forget memories by ID. Background failures emit `INGEST_ERROR`
and the queue continues. Call `reflect` explicitly. By default it needs at
least three active episodic or semantic items and considers up to 20.
The two quick-start items and the new turn meet that threshold.

## Give an agent memory tools

```ts
import { createMemoryTools } from '@aituber-onair/memory';

const tools = createMemoryTools(engine, {
  defaultScope: 'viewer',
  lockedEntityId: viewer.entityId,
  allowForget: false,
});
```

Each entry has a `definition` and an async `handler`. The tools are
`memory_search`, `memory_save`, `memory_upsert_profile` and, unless disabled,
`memory_forget`. Set `lockedEntityId` from the authenticated viewer. It overrides
the ID supplied by a tool call and permits deletion only for records owned by
that ID. `defaultEntityId` is merely a fallback. Shared records can still appear
in searches. The lock applies to these tools, not to direct engine calls.

## Persist a snapshot

Pass one store to the engine constructor. Await `ready()` before synchronous
reads. Writes save automatically unless you set `autoSave: false` and call
`await engine.save()` yourself. Without a store, memory lasts for one engine
instance. `InMemoryLayeredStore` can share snapshots between instances.

**Browser**

```ts
import { IndexedDBLayeredStore, LocalStorageLayeredStore } from '@aituber-onair/memory/web';

const browserStore = new IndexedDBLayeredStore({ key: 'my-channel' });
const browserEngine = new PersonalMemoryEngine({ store: browserStore });
await browserEngine.ready();
```

For small snapshots, substitute `new LocalStorageLayeredStore('my-channel')`.
Missing or malformed localStorage JSON yields an empty snapshot.

**Node.js**

```ts
import { JsonFileLayeredStore, MarkdownMemoryStore } from '@aituber-onair/memory/node';

const fileStore = new MarkdownMemoryStore('./data/memories.md');
const fileEngine = new PersonalMemoryEngine({ store: fileStore });
await fileEngine.ready();
```

For JSON, substitute `new JsonFileLayeredStore('./data/memories.json')`.
Both file stores create parent directories and replace files atomically.
A missing file starts empty. Invalid JSON files raise an error.

In Markdown, edit a value, remove a bullet to deactivate it, or add a line
such as `- [viewer:A] Music: Jazz` under `## Memories`. Under `## Profiles`,
use `- [user] nickname: Ali`. Reload with `await fileEngine.load()` before
saving again. Keep the footer to preserve IDs, inactive history, timestamps
and embeddings. **The Base64 footer is not encrypted.** It can contain data
absent from the visible text. `engine.exportMarkdown()` produces a readable
summary for inspection, separate from the round-trip file.

## Connect to AITuber OnAir Core

With a Core version that exposes `memoryProvider`, pass the adapter in the
constructor. The packages share a TypeScript interface and have no runtime
dependency on one another. This example assumes a Core instance for viewer A.

```ts
import { AITuberOnAirCore } from '@aituber-onair/core';
import { createCoreMemoryProvider } from '@aituber-onair/memory';

const core = new AITuberOnAirCore({
  chatOptions: { systemPrompt: 'You host a music show.' },
  tools,
  memoryProvider: createCoreMemoryProvider({
    engine, pipeline,
    defaultScope: 'viewer',
    defaultEntityId: viewer.entityId,
    recallOptions: { scopes: ['viewer'], maxItems: 4 },
  }),
});
```

Supply your usual chat provider configuration before sending a message.
Core recalls context before a reply and queues the completed turn when a
pipeline is attached. Set `nonBlockingIngest: false` to wait for ingestion.
**`core.clearChatHistory()` also clears the entire attached engine**, including
other viewers in the same store. Use separate stores for independent resets.

## Legacy time-based summaries

Use `MemoryManager` with a `Summarizer` for short-, mid- and long-term
summaries. `createMemoryIfNeeded(messages, startTime)` checks elapsed time
on each call. The usual durations are one, four and nine minutes. The
message count setting alone does not trigger a summary.

Pass `InMemoryStorage`, `LocalStorageMemoryStorage` (`/web`) or
`JsonFileMemoryStorage` (`/node`) as the third constructor argument. These
stores hold `MemoryRecord[]`. The layered stores above use versioned snapshots
and are for `PersonalMemoryEngine`.
