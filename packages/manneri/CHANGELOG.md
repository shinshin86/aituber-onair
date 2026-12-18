# @aituber-onair/manneri

## Unreleased

### Changed

- Manneri Chat now compares the same questions with intervention off and on.
  It shows the generated instruction before Miko’s scripted change of subject
  and compares peak and final scores for both conversations.

## 0.5.0

### Minor Changes

- Added a staleness score for UIs and intervention logic. Read it from
  `analysis.staleness` or `detector.getStaleness(messages)`. It has a 0-100
  `score`, a `level` (`fresh`, `warming`, `stale`, `critical`) and the `signals`
  behind it. `getStaleness()` emits no events and starts no cooldown.
- Detects topic bias, repeated openings and endings, and sustained
  near-identical long replies. Many of these were missed before, so
  interventions can trigger more often.
- Splits Japanese text into words, including single-kanji nouns and mixed-script
  compounds, and ignores English punctuation. Topic scores and confidence now
  reflect how many recent replies contain a word, not elapsed time.
- Added `allowedTopics` for intended stream themes that must not count as topic
  bias, and `repetitionRoles` to ignore repetition by viewers.
- Built-in Japanese and English prompts now say what is repeating, quoting up to
  40 characters from assistant replies only. Custom prompts can opt in with
  `signalTemplates` and `draftInstruction`. Japanese draft suggestions no longer
  contain an English sentence.
- Replaced the basic browser example with Manneri Chat, where Miko looks more
  bored as the meter rises. Replies are scripted and need no API key.

### Patch Changes

- A repeated pattern stops counting after three different turns by the same
  role. It stays in `analysis.patterns` and counts again if it returns.
- Short Japanese messages that share only grammar or a single subject word no
  longer count as the same message.
- `enableKeywordAnalysis: false` now disables topic detection.
- Cached similarities expire on read, so analysis no longer keeps a Node.js
  process running for up to five minutes.

## 0.4.0

### Minor Changes

- Added `ManneriDetector.reviewDraft(messages, draft)`: run a repetition check
  on a specific candidate reply right before sending. Returns `shouldRewrite`,
  the analysis, and -- only when repetitive -- a `suggestion` (a diversification
  prompt to pass to your LLM, not a rewritten reply). Detection is deterministic
  and similarity/pattern based; Manneri does not send, stop, or rewrite -- your
  agent or app decides what to do with the result.
- Added provider-agnostic agent tool definitions
  `REVIEW_DRAFT_REPETITION_TOOL` and `MANNERI_AGENT_TOOLS`, so an AI agent can
  invoke this check itself as a `review_draft_repetition` tool.

## 0.3.3

### Patch Changes

- Improved content-based repeated message detection so short similar messages
  from the same role are aggregated into a single repeated pattern.
- Added Japanese character n-gram similarity for short phrase overlap such as
  repeated wording with conversational prefixes.
- Ignored leading bracket metadata such as emotion tags when comparing repeated
  message content.

## 0.3.2

### Patch Changes

- Reduced false positives from structural role sequence patterns.
- Applied `minMessageLength` and `excludeKeywords` settings during
  conversation analysis.
- Added contextual `type`, `priority`, and `context` metadata to generated
  diversification prompts.
- Tracked analyzer statistics including total analyses and average analysis
  time.
- Added a browser-based example for trying the package locally.
- Documented the current intervention triggers, contextual prompt metadata, and
  analyzer statistics behavior.
- Added a global 90% coverage threshold for the manneri package test suite.

## 0.3.1

### Patch Changes

- **Export missing prompt types from public API**
  - Added `PromptTemplates`, `LocalizedPrompts`, `LocalizedPromptOverrides` to main entry point exports
  - These types were available in `types/index.ts` but not re-exported from `index.ts`, requiring consumers to use fragile deep imports

## 0.3.0

### Minor Changes

- **Extract magic numbers into centralized constants**
  - Created `config/constants.ts` with all hardcoded values grouped by module
  - All analyzers, detectors, and utilities now import from constants
  - Constants are exported for optional consumer use

- **Localize intervention reason strings**
  - Added `interventionReasons` to `PromptTemplates` type (optional, backward-compatible)
  - `ConversationAnalyzer` now respects language configuration for reason strings
  - Built-in Japanese and English reason templates with per-key fallback chain

- **Implement cache statistics in SimilarityAnalyzer**
  - `getCacheStats()` now returns actual `hitRate`, `hits`, and `misses`
  - Fixed cache key generation to use `JSON.stringify()` to prevent collisions

### Breaking Changes

- **Removed unused AI prompt generation config fields** from `ManneriConfig`:
  - `enableAiPromptGeneration`
  - `aiPromptGenerationProvider`
  - `aiPromptGenerationModel`
  - Migration: Remove these fields from your config objects if present
- **Removed `AiProviderConfig` type export**
- **Removed `generateAiDiversificationPrompt()` method** from `ManneriDetector`
  - Migration: Use `generateDiversificationPrompt()` instead (synchronous)

### Removals

- Removed unused `createWorkerFunction()` from browser utilities
- Removed unused `createTfIdfVector()` from text utilities

### Deprecations

- `repetitionLimit` config field is deprecated and will be removed in a future major version (it was never used in detection logic)

## 0.2.0

### Major Changes

- **BREAKING**: Removed unused `category` field from `TopicInfo` interface
  - The `category` field was not being used in intervention logic
  - Intervention decisions are based solely on `confidence` scores
  - This simplifies the API and reduces unnecessary code complexity
  - Migration: Remove any references to `topic.category` from your code

### Improvements

- Cleaner and more maintainable codebase
- Reduced bundle size by removing unused categorization logic

## 0.1.0

### Minor Changes

- Initial release of conversation pattern detection library

  - Lightweight pattern detection for preventing repetitive AI responses
  - Real-time conversation analysis with similarity scoring
  - Configurable repetition limits and intervention cooldowns
  - Topic diversification prompt generation
  - Multi-language support (English, Japanese)
  - Browser-compatible with LocalStorage persistence support
  - Event-driven architecture for pattern detection notifications
  - Customizable prompts and intervention messages
  - Zero external dependencies
  - TypeScript support with comprehensive type definitions

  This package can be used standalone for conversation pattern detection or integrated with other chat applications to maintain engaging conversations.
