# Changelog

## 0.0.2

- Fix recall missing a relevant memory when the utterance is long or the memory has not been accessed for several days. The penalty for unmatched terms is now capped.
- Stop common grammatical terms such as `the` and `って` from retrieving unrelated memories. They still count when the whole query matches exactly.
- `score` and `breakdown.lexical` values change. If you pass your own `minScore`, check that it still suits your app. The public API, storage format and default `minScore` (`0.05`) are unchanged.

## 0.0.1

- Add `PersonalMemoryEngine` with profile updates and supersession history, episodic and semantic memories, reflections, and per-viewer filtering by entity ID.
- Combine multilingual keyword matches with optional embeddings, time decay, importance and reinforcement from prior recalls.
- Add `ConversationCompactor` for message and character budgets, and `AsyncMemoryPipeline` for background consolidation and reflection.
- Expose agent tools through `createMemoryTools` with an optional `lockedEntityId`, and connect to AITuber OnAir Core through `createCoreMemoryProvider`.
- Store snapshots in memory, browser localStorage or IndexedDB, or Node.js JSON and human-editable Markdown files.
- Include the original `MemoryManager` for time-based short-, mid- and long-term conversation summaries.
