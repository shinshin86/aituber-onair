import type {
  MemoryItem,
  ProfileFact,
  RecallOptions,
  RecallResult,
  ScopeFilter,
  ScoredMemoryItem,
} from '../types/layered.js';
import { termWeight } from './lexicalTerms.js';

// Limit the penalty for unmatched terms so one full match clears the
// default threshold even after recency has decayed to zero.
const MAX_UNMATCHED_WEIGHT = 5;

export const DEFAULT_HALF_LIFE_MS = 7 * 24 * 60 * 60 * 1000;

export function unit(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

export function matchesScope(
  record: ProfileFact | MemoryItem,
  filter: ScopeFilter,
): boolean {
  const { scope, entityId } = record;
  if (filter.scopes && !filter.scopes.includes(scope)) return false;
  if (scope === 'self' && filter.includeSelf === false) return false;
  if (scope === 'session' && filter.includeSession === false) return false;
  if (filter.entityId === undefined) return true;
  if (entityId) return entityId === filter.entityId;
  return scope !== 'viewer';
}

export function isCurrent(
  record: ProfileFact | MemoryItem,
  now: number,
): boolean {
  return (
    record.active &&
    record.supersededBy === undefined &&
    (record.validFrom === undefined || record.validFrom <= now) &&
    (!('validUntil' in record) ||
      record.validUntil === undefined ||
      record.validUntil > now)
  );
}

function normalize(text: string): string {
  return text.normalize('NFKC').toLowerCase().trim();
}

// Split mixed scripts without relying on platform-specific word segmentation.
function tokens(text: string): Set<string> {
  const result = new Set<string>();
  for (const part of text.match(
    /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}ー]+|[a-z0-9]+/gu,
  ) ?? []) {
    const chars = Array.from(part);
    if (chars.length === 1 || /^[a-z0-9]/.test(part)) {
      result.add(part);
    } else {
      for (let i = 1; i < chars.length; i++)
        result.add(chars[i - 1] + chars[i]);
    }
  }
  return result;
}

function lexicalScore(
  item: MemoryItem,
  query: string,
  weights: Map<string, number>,
  total: number,
): number {
  if (!query) return 0;
  const fields = [item.subject, item.content, ...item.tags].map(normalize);
  const words = tokens(fields.join(' '));
  let hits = 0;
  for (const [term, weight] of weights) if (words.has(term)) hits += weight;
  const score = hits
    ? (0.7 * hits) / Math.min(total, hits + MAX_UNMATCHED_WEIGHT)
    : 0;
  const exact = fields.some((field) => field.includes(query));
  return score + (exact ? 0.3 : 0);
}

function cosine(a?: number[], b?: number[]): number {
  if (!a?.length || a.length !== b?.length) return 0;
  let dot = 0;
  let left = 0;
  let right = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    left += a[i] ** 2;
    right += b[i] ** 2;
  }
  return unit(dot / Math.sqrt(left * right));
}

export function rankMemories(
  items: MemoryItem[],
  options: RecallOptions,
  now: number,
): ScoredMemoryItem[] {
  const query = normalize(options.query ?? '');
  const weights = new Map<string, number>();
  let total = 0;
  for (const term of tokens(query)) {
    const weight = termWeight(term);
    if (weight) weights.set(term, weight);
    total += weight;
  }
  const halfLife = Math.max(1, options.halfLifeMs ?? DEFAULT_HALF_LIFE_MS);
  const ranked: ScoredMemoryItem[] = [];
  for (const item of items) {
    if (
      !matchesScope(item, options) ||
      !isCurrent(item, now) ||
      (options.kinds && !options.kinds.includes(item.kind))
    )
      continue;
    const lexical = lexicalScore(item, query, weights, total);
    const vector = cosine(options.queryEmbedding, item.embedding);
    const age = Math.max(0, now - (item.lastAccessedAt ?? item.createdAt));
    const recency = 2 ** (-age / halfLife);
    const importance = unit(item.importance);
    const reinforcement = unit(
      Math.log1p(Math.max(0, item.accessCount)) / Math.log(101),
    );
    // A match in either channel is useful. Agreement adds a smaller bonus.
    const relevance =
      0.75 * Math.max(lexical, vector) + 0.25 * Math.min(lexical, vector);
    const prior = 0.5 * recency + 0.35 * importance + 0.15 * reinforcement;
    const score =
      query || options.queryEmbedding?.length
        ? relevance * (0.7 + 0.3 * prior)
        : prior;
    if (score >= (options.minScore ?? 0.05)) {
      ranked.push({
        item,
        score,
        breakdown: { lexical, vector, recency, importance, reinforcement },
      });
    }
  }
  return ranked.sort(
    (a, b) => b.score - a.score || b.item.updatedAt - a.item.updatedAt,
  );
}

// Keep whole entries and count headings and separators against the same budget.
export function fitPrompt(
  profiles: ProfileFact[],
  items: ScoredMemoryItem[],
  maxChars = 1500,
  maxItems = 8,
): RecallResult {
  const result: RecallResult = { profiles: [], items: [], promptText: '' };
  function append(heading: string, line: string, first: boolean) {
    const prefix = first
      ? `${result.promptText ? '\n\n' : ''}[${heading}]\n`
      : '\n';
    const addition = `${prefix}- ${line}`;
    if (result.promptText.length + addition.length > maxChars) return false;
    result.promptText += addition;
    return true;
  }
  for (const fact of profiles) {
    if (
      append(
        'Profile Memory',
        `${fact.key}: ${fact.value}`,
        !result.profiles.length,
      )
    )
      result.profiles.push(fact);
  }
  for (const entry of items) {
    if (result.items.length >= Math.floor(maxItems)) break;
    if (
      append(
        'Recalled Memories',
        `${entry.item.subject}: ${entry.item.content}`,
        !result.items.length,
      )
    )
      result.items.push(entry);
  }
  return result;
}
