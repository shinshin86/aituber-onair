# @aituber-onair/memory

[日本語](./README.ja.md)

Keep short-, mid- and long-term conversation summaries for use in a prompt.
The package has no runtime dependencies. Supply your own summarizer.

```sh
npm install @aituber-onair/memory
```

```ts
import { MemoryManager, InMemoryStorage } from '@aituber-onair/memory';

const manager = new MemoryManager(
  {
    enableSummarization: true,
    shortTermDuration: 60_000,
    midTermDuration: 240_000,
    longTermDuration: 540_000,
    maxMessagesBeforeSummarization: 20,
  },
  { async summarize(messages) { return messages.map(m => m.content).join(' '); } },
  new InMemoryStorage()
);

await manager.createMemoryIfNeeded(
  [{ role: 'user', content: 'I like jazz.' }],
  Date.now() - 60_000
);
console.log(manager.getMemoryForPrompt());
```

The example joins messages to demonstrate the interface. Each call checks
elapsed time since the supplied start time and replaces the summary for
each duration reached. The message count setting does not trigger a summary.

For persistence, replace the third argument with one of these stores.

- Browser — import `LocalStorageMemoryStorage` from `@aituber-onair/memory/web` and pass a storage key to its constructor.
- Node.js — import `JsonFileMemoryStorage` from `@aituber-onair/memory/node` and pass a file path such as `./data/memories.json`.

The manager starts loading saved records asynchronously on construction.
Listen for `MemoryEvent.MEMORY_LOADED` to receive nonempty results and
`MemoryEvent.ERROR` for reported errors. IndexedDB is a placeholder.
