import type {
  ConversationPattern,
  Message,
  SimilarityResult,
  Staleness,
  StalenessSignal,
  TopicInfo,
} from '../types/index.js';
import {
  normalizeText,
  containsJapanese,
  tokenize,
  isTopicWord,
} from '../utils/textUtils.js';
import type { SimilarityAnalyzer } from '../analyzers/SimilarityAnalyzer.js';
import { PATTERN_FREQUENCY_TRIGGER } from '../config/constants.js';

// Topic counts refer to distinct replies out of the last five. The fourth
// occurrence crosses the intervention threshold, the fifth reinforces it.
const TOPIC_POINTS = [0, 0, 28, 54, 72, 90];
export const RECENT_REPLIES = TOPIC_POINTS.length - 1;
const INTERVENTION_SCORE = 70;

function clean(text: string) {
  return text
    .trim()
    .replace(/^(?:\[[^\]\r\n]{1,32}\]\s*)+/, '')
    .replace(/[\p{C}\p{Z}\p{Ps}\p{Pe}\p{Pi}\p{Pf}"'`<>]+/gu, ' ')
    .trim();
}

// Compare whole English words and Japanese characters, preserving boundaries
// at punctuation. Only consider phrases still present in the newest turn.
function edge(turns: Message[], ending: boolean) {
  const texts = turns.map(({ content }) =>
    normalizeText(clean(content), { language: 'en' })
  );
  const parts = texts.map((text) => {
    const tokens = containsJapanese(text)
      ? Array.from(text.replace(/^[\p{P}\s]+|[\p{P}\s]+$/gu, ''))
      : text.split(/\s+/);
    return ending ? tokens.reverse() : tokens;
  });
  const latest = parts.pop();
  if (!latest) return;
  const ja = containsJapanese(latest.join(''));
  const lengthsByTurn = parts.map((tokens) => {
    let n = 0;
    while (n < latest.length && tokens[n] === latest[n]) n++;
    return n;
  });
  const lengths = [...new Set(lengthsByTurn)].sort((a, b) => a - b);
  // Prefer the qualifying phrase shared by the most turns.
  for (const length of lengths) {
    if (!length) continue;
    const common = latest.slice(0, length);
    if (ending) common.reverse();
    // Drop incidental words shared beyond the sentence boundary.
    if (ja) {
      const stop = common.findIndex((token) => /[、。！？]/.test(token));
      if (stop >= 0) {
        if (ending && common.length - stop > 4) common.splice(0, stop);
        if (!ending && stop >= 4) common.splice(stop + 1);
      }
    } else if (!ending) {
      const stop = common.findIndex((token) => /[.!?,:;]$/.test(token));
      if (stop >= 1) common.splice(stop + 1);
    }
    const raw = common.join(ja ? '' : ' ').trim();
    const phrase = raw.replace(/^[\p{P}\s]+|[\p{P}\s]+$/gu, '');
    if (!phrase) continue;
    if (ja) {
      const boundary = /[、。！？]/.test(raw);
      if (phrase.length < (boundary ? 4 : 5)) continue;
      if (
        ending &&
        !boundary &&
        !/[、。！？]/.test(latest[length] ?? '') &&
        !tokenize(phrase).some(isTopicWord)
      )
        continue;
    } else if (
      common.length < 3 &&
      !(common.length === 2 && /[.!?,:;]$/.test(raw))
    )
      continue;
    const matched = texts.filter(
      (_, i) => i === texts.length - 1 || lengthsByTurn[i] >= common.length
    );
    // Whole repeated messages are stronger evidence than their own edges.
    if (new Set(matched.map((text) => normalizeText(text))).size < 2) continue;
    return { count: matched.length, phrase };
  }
}

export function measureStaleness(
  messages: Message[],
  similarity: SimilarityResult,
  patterns: ConversationPattern[],
  topics: TopicInfo[],
  analyzer: SimilarityAnalyzer | undefined,
  threshold: number,
  checksEdges: boolean
): Staleness {
  const signals = new Map<StalenessSignal['type'], StalenessSignal>();
  function add(
    type: StalenessSignal['type'],
    count: number,
    points: number,
    text?: string
  ) {
    const score = Math.min(type === 'repeated_user_message' ? 89 : 100, points);
    const evidence = text && Array.from(clean(text)).slice(0, 40).join('');
    const strength = score / 100;
    if ((signals.get(type)?.strength ?? 0) >= strength) return;
    signals.set(type, {
      type,
      count,
      strength,
      triggered: score >= INTERVENTION_SCORE,
      ...(evidence ? { evidence } : {}),
    });
  }
  const replies = messages.filter((m) => m.role === 'assistant');
  const recent = replies.slice(-RECENT_REPLIES);
  const last = messages[messages.length - 1];
  const newest = replies[replies.length - 1];
  const replyCounts = new Map<string, number>();
  for (const reply of replies) {
    const key = normalizeText(reply.content);
    replyCounts.set(key, (replyCounts.get(key) ?? 0) + 1);
  }
  function repeated(message: Message, count: number, age = 0) {
    const exact =
      message.role === 'assistant' &&
      count >= 3 &&
      (replyCounts.get(normalizeText(message.content)) ?? 0) >= 3;
    const points = exact ? 90 + 5 * (count - 3) : 72 + (count - 2) * 10;
    const user = message.role === 'user';
    add(
      user ? 'repeated_user_message' : 'repeated_reply',
      count,
      age === 0 ? points : age === 1 ? 70 : 40,
      message.role === 'assistant' ? message.content : undefined
    );
  }
  if (last && similarity.isRepeated && similarity.matchedMessages.length)
    repeated(last, similarity.matchedMessages.length + 1);
  for (const pattern of patterns) {
    if (
      pattern.frequency < PATTERN_FREQUENCY_TRIGGER ||
      pattern.pattern.startsWith('Role sequence:')
    )
      continue;
    const member = pattern.messages[pattern.messages.length - 1];
    const age = messages
      .slice(messages.lastIndexOf(member) + 1)
      .filter((m) => m.role === member.role).length;
    if (age < 3) repeated(member, pattern.frequency, age);
  }
  if (newest && analyzer) {
    if (last !== newest) {
      const match = analyzer.analyzeSimilarity(
        newest,
        replies.slice(0, -1),
        threshold
      );
      if (match.matchedMessages.length)
        repeated(newest, match.matchedMessages.length + 1);
    }
    // A run of long near-matches is stronger than a single borderline pair.
    let run = 1;
    for (let i = recent.length - 1; i > 0; i--) {
      const a = recent[i].content;
      const b = recent[i - 1].content;
      if (
        Math.min(clean(a).length, clean(b).length) < 30 ||
        analyzer.calculateSimilarity(a, b) < threshold * 0.9
      )
        break;
      run++;
    }
    if (run >= 3) repeated(newest, run);
    else if (run === 2) add('repeated_reply', 2, 45, newest.content);
  }
  const top = topics[0];
  if (top && top.score >= 2)
    add('topic_bias', top.score, TOPIC_POINTS[top.score], top.keywords[0]);

  // Attribute a match to a common phrase when it explains the overlap.
  // Keep the score, but quote the shared part instead of an entire reply.
  if (checksEdges) {
    for (const ending of [false, true]) {
      const match = edge(recent, ending);
      if (!match) continue;
      let points = match.count === 2 ? 40 : 75 + 10 * (match.count - 3);
      if (match.count >= 3) {
        const reply = signals.get('repeated_reply');
        if (reply && reply.count <= match.count)
          points = Math.max(points, Math.round(reply.strength * 100));
        if (
          top &&
          top.score <= match.count &&
          match.phrase.includes(top.keywords[0])
        )
          points = Math.max(points, TOPIC_POINTS[top.score]);
      }
      add(
        ending ? 'repeated_ending' : 'repeated_opening',
        match.count,
        points,
        match.phrase
      );
    }
  }
  const isEdge = (signal: StalenessSignal) =>
    Number(
      signal.type === 'repeated_opening' || signal.type === 'repeated_ending'
    );
  const ranked = [...signals.values()].sort(
    (a, b) => b.strength - a.strength || isEdge(b) - isEdge(a)
  );
  const primarySignal = ranked[0] ?? null;
  const score = Math.round((primarySignal?.strength ?? 0) * 100);
  return {
    score,
    level:
      score >= 90
        ? 'critical'
        : score >= INTERVENTION_SCORE
          ? 'stale'
          : score >= 30
            ? 'warming'
            : 'fresh',
    primarySignal,
    signals: ranked,
  };
}
