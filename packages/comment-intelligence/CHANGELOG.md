# @aituber-onair/comment-intelligence

## 0.0.10

### Patch Changes

- Changes the default Google Gemini Decisions model from `gemini-decision-1` to
  `gemini-decision-2`. The endpoint and request/response shape are unchanged.
  Decision 2 calibrates probabilities differently, so retune `minConfidence`,
  `moderatorThreshold` and `signalThreshold`, or pass
  `model: 'gemini-decision-1'` to keep the previous behavior. Docs-verified and
  tested with mocks, not live-verified.
- Updates the live comment filter browser sample's default Google model to
  `gemini-decision-2`.
- Adds the avatar chat browser sample. Send a comment, or tap a good, warning
  or bad example, and see the verdict, its reason and how the Miko mesh avatar
  reacts with an expression, an emotion effect and a short line. It runs with
  local rules and no API key; Decisions API engines are optional. The sample
  reuses the Miko avatar asset from the Core mesh avatar example and adds
  `mesh-avatar` as a dev dependency only.
- Adds Liquid AI `d1.2` as an opt-in choice in the live comment filter browser
  sample. The default and legacy choices are unchanged.

## 0.0.9

### Patch Changes

- Adds `createDecisionsCommentAnalysisProvider()` as the generic Decisions API
  entry point. `createJevCommentAnalysisProvider` remains a compatible alias;
  existing TypeSafe AI and OpenRouter settings and `Jev*` exports remain available.
- Adds Microsoft Foundry, Liquid AI, Google Gemini Decisions, OpenAI Decisions,
  and Cloudflare Workers AI transports without provider SDK dependencies.
  Cloudflare supports REST and a supplied Workers AI binding. These transports
  are docs-verified and tested with mocks, not live-verified.
- Skips refusal answers per question and treats omitted allowed probability keys
  as zero, while retaining validation of ranges, keys and probability totals.
- Applies per-transport question budgets to `maxComments`, reserving 3 questions
  per comment or 7 with `responsePlan`. Oversized explicit values throw at provider
  creation; defaults use the smaller of 20 and the transport/mode ceiling.
- Extends the browser sample with connection-specific in-memory credentials,
  model choices and Cloudflare account IDs. Adds restricted fixed-host Vite dev
  proxies for OpenAI, Google, Liquid and Cloudflare; Microsoft Foundry is marked
  unavailable in this static sample. Direct CORS for the new APIs is unverified.
- Documents transport authentication, limits, availability and verification
  status, Workers AI binding usage, and Jev 1.14 aliases in English and Japanese.

## 0.0.8

### Patch Changes

- Adds an opt-in `responsePlan` option to the Jev provider. The same request
  also suggests a reply depth (`one_liner`, `quick`, `thoughtful`) with a
  reasoning effort for the host's reply model, and flags rude comments
  (`needsAttention`), reports that the stream got something wrong
  (`pointsOutError`), and real-world safety risks (`notifyModerator`).
  Ranking and selection are unchanged, and nothing changes unless the option
  is set.
- Only safety risks set `notifyModerator`; rudeness alone never escalates.
  Error reports always suggest high reasoning effort so the reply can check
  and correct the claim.
- Switches `instructionForLLM` to match the selected comment's plan, and adds
  the plan, `moderatorAlertCommentIds`, and `errorReportCommentIds` to
  `toAgentCommentDecision()` output.
- Adds a reply-style and moderator-alert preset to the browser sample, with a
  processing-flow summary, rule-exclusion reasons, per-comment plan badges,
  and a moderator notification panel backed by a stand-in webhook.
- Updates English/Japanese guides and regression tests.

## 0.0.7

### Patch Changes

- Adds `transport: 'typesafe'` to the optional Jev provider for the official
  TypeSafe AI System One API, with `jev-latest` as its default model.
- Keeps existing OpenRouter settings and shared semantic ranking behavior.
- Adds an OpenRouter/TypeSafe AI selector with separate in-memory keys to the
  browser sample, defaulting to TypeSafe AI, and a local Vite proxy for its
  browser CORS restrictions. Documents the observed CORS behavior and that it
  may change as the API evolves.
- Updates English/Japanese setup guides and transport/browser regression tests.

## 0.0.6

### Patch Changes

- Adds optional `createJevCommentAnalysisProvider()` with topic relevance,
  answer requests, and recently answered content assessments. Currently connects
  through OpenRouter's alpha Decisions API. Rules remain the default.
- Re-ranks semantic assessments using existing ranking weights and exclusions,
  with a non-persistent penalty for answered paraphrases and rule fallback for
  uncertain results or provider failures.
- Adds request cancellation, bounded inputs, response validation, and
  English/Japanese setup and evaluation guidance.
- Adds Jev to the browser sample with an OpenRouter key field, optional recent
  reply context, a semantic comparison preset, and visible fallback notices.
- Shows analysis progress and per-candidate selection, ranking scores, Jev
  judgments, confidence, and retained rule signals in the browser sample.

## 0.0.5

### Patch Changes

- Adds `toAgentCommentDecision()` for compact agent-facing decisions that avoid
  returning the full ranked comment list by default.
- Adds SDK-independent agent tool definitions through
  `ANALYZE_LIVE_COMMENTS_TOOL` and `COMMENT_INTELLIGENCE_AGENT_TOOLS`.
- Exports `DEFAULT_COMMENT_INTELLIGENCE_CONFIG` for agent and UI introspection.
- Adds a small Node.js agent decision sample that demonstrates compact output,
  full detail output, and the tool definition summary.
- Adds answered comment memory so apps can mark comments as answered and have
  later rules-based ranking deterministically deprioritize or exclude those
  comments, with TTL and optional viewer-level dedupe.

## 0.0.4

### Patch Changes

- Adds `topicFilter` ranking options (`off`, `prefer`, and `require`) for
  prioritizing or requiring comments related to the current stream topic.
- Adds the `topic_unrelated` ranking reason for comments that do not match a
  configured stream topic.
- Passes stream topic and title context into LLM analysis prompts and supports
  `topicRelatedCommentIds` so LLM-assisted analysis can mark semantically
  related comments as topic-related.
- Strengthens the LLM topic-matching prompt to include synonyms, paraphrases,
  and related subtopics.
- Reflects LLM-provided `topicRelatedCommentIds` in selected comments for
  `prefer` and `require` topic filtering.
- Fixes LLM-mode selection to honor `maxSelectedComments`.
- Exposes unmatched LLM-returned comment IDs in debug metadata.
- Improves OpenAI sample diagnostics and uses short comment IDs that LLMs can
  echo reliably.
- Adds stream topic, stream title, and topic priority settings to the React
  examples and starter pet template.

## 0.0.3

### Patch Changes

- Fixes the published ESM package so it can be imported directly by Node.js by
  emitting Node-compatible relative module specifiers.
- Adds a package exports map and a built package smoke test that imports
  `dist/index.js` with plain Node.js.

## 0.0.2

### Patch Changes

- Adds `hostile_feedback` safety classification for non-constructive negative
  comments about the stream, speaker, voice, or content. Constructive feedback
  and issue reports remain usable comments.
- Adds `baiting` and `demoralizing` safety categories for comments that are
  likely to stir conflict or only discourage the streamer.
- Aligns LLM-assisted analysis prompts and the live comment filter sample with
  the expanded hostile feedback categories.

## 0.0.1

### Patch Changes

- Initial experimental release of the live comment intelligence package.
  - Adds rule-based safety checks for prompt injection, URLs, spam-like input,
    repetition, harassment, sexual content, violence, and personal information
    requests.
  - Adds comment ranking, ignored-comment summarization, and LLM context
    formatting for AI VTuber live streams.
  - Adds optional LLM-assisted analysis through an injected provider, with
    rules-mode fallback.
  - Adds YouTube, Twitch, and web comment normalizers.
  - Adds viewer safety memory so unsafe viewers can be temporarily skipped
    across batches.
  - Adds a live comment filter sample for trying the package in a browser.

### Experimental Notes

- This package is still experimental and its public API may be refined before a
  stable release.
- Some generated messages and built-in instructions are currently Japanese-first
  or hardcoded. More flexible localization and message override hooks are still
  under consideration.
- The rule-based moderation logic is intentionally lightweight. Production
  streams should combine it with platform moderation tools and human moderators.
