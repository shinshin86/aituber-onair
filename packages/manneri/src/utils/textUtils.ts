/// <reference lib="es2022.intl" />
import type { TextAnalysisOptions } from '../types/index.js';
import {
  JAPANESE_SHORT_REPEATED_MAX_LENGTH,
  DEFAULT_TOP_KEYWORDS,
  HIGH_JACCARD_THRESHOLD,
  SHORT_TEXT_TOKEN_LIMIT,
} from '../config/constants.js';

export function normalizeText(
  text: string,
  options: Partial<TextAnalysisOptions> = {}
): string {
  const opts = {
    caseSensitive: false,
    language: 'auto' as const,
    ...options,
  };

  let normalized = stripLeadingBracketMetadata(text.trim());

  if (!opts.caseSensitive) {
    normalized = normalized.toLowerCase();
  }

  normalized = normalized.replace(/\s+/g, ' ');

  if (
    opts.language === 'ja' ||
    (opts.language === 'auto' && containsJapanese(text))
  ) {
    normalized = normalized.replace(/[、。！？]/g, '');
  }

  return normalized;
}

export function containsJapanese(text: string): boolean {
  return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(text);
}

function stripLeadingBracketMetadata(text: string): string {
  return text.replace(/^(?:\[[^\]\r\n]{1,32}\]\s*)+/, '');
}

export function tokenize(
  text: string,
  options: Partial<TextAnalysisOptions> = {}
): string[] {
  const opts = {
    minWordLength: 2,
    includeStopWords: false,
    language: 'auto' as const,
    ...options,
  };

  const clean = stripLeadingBracketMetadata(text.trim());
  const normalized = opts.caseSensitive ? clean : clean.toLowerCase();
  const isJapanese =
    opts.language === 'ja' ||
    (opts.language === 'auto' && containsJapanese(clean));

  let tokens = isJapanese
    ? tokenizeJapanese(normalized)
    : (normalized.match(/[\p{L}\p{N}]+/gu) ?? []);

  tokens = tokens.filter((token) => token.length >= opts.minWordLength);

  if (!opts.includeStopWords) {
    tokens = tokens.filter((token) => !isStopWord(token, isJapanese));
  }

  return tokens;
}

let segmenter: Intl.Segmenter | undefined;
function tokenizeJapanese(text: string): string[] {
  return japaneseSegments(text).map((part) => part.segment);
}
function japaneseSegments(text: string) {
  if (typeof Intl === 'undefined' || typeof Intl.Segmenter !== 'function') {
    return Array.from(
      text.matchAll(
        /[\p{Script=Katakana}ー]+|\p{Script=Han}+|\p{Script=Hiragana}+|[a-zA-Z0-9]+/gu
      ),
      (match) => ({ segment: match[0], index: match.index ?? 0 })
    );
  }
  segmenter ??= new Intl.Segmenter('ja', { granularity: 'word' });
  return Array.from(segmenter.segment(text)).filter((part) => part.isWordLike);
}

// Keep the public tokenizer's word-length rules separate from topic analysis.
export function topicWords(
  text: string,
  options: TextAnalysisOptions
): string[] {
  const clean = stripLeadingBracketMetadata(text.trim());
  if (options.language === 'en' || !containsJapanese(clean))
    return tokenize(clean, options).filter(isTopicWord);
  const source = options.caseSensitive ? clean : clean.toLowerCase();
  const parts = japaneseSegments(source);
  const words: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const { index, segment } = parts[i];
    let word = segment;
    // Some dictionaries split a mixed-script noun into individual syllables.
    if (/^\p{Script=Han}[\p{Script=Katakana}ー]*$/u.test(word)) {
      while (
        i + 1 < parts.length &&
        parts[i + 1].index === index + word.length &&
        /^[\p{Script=Katakana}ー]+$/u.test(parts[i + 1].segment)
      ) {
        word += parts[++i].segment;
      }
    }
    if (/^[\p{N}〇一二三四五六七八九十百千万億]+\p{Script=Han}?$/u.test(word))
      continue;
    if (!isTopicWord(word) || /^\p{Script=Hiragana}/u.test(word)) continue;
    if (/^\p{Script=Han}$/u.test(word)) {
      const before = source[index - 1] ?? '';
      const after = source[index + 1] ?? '';
      // Noun boundaries, excluding numerical classifiers, time and affixes.
      if (
        /[\p{N}〇一二三四五六七八九十百千万億]/u.test(before) ||
        /[年月日時分秒週朝昼夜今昨来前後中上下午毎頃私方的性化用目第大小新旧各全最未再不無御感事物者達等]/u.test(
          word
        ) ||
        (after && !/[\p{P}\sはがをにでとのもへやかだ]/u.test(after))
      )
        continue;
    } else if (word.length < options.minWordLength) continue;
    words.push(word);
  }
  return words;
}

const generic = new Set(
  '今日 明日 昨日 今回 最近 自分 皆さん 大事 本当 今度 時間 話題 場合 感じ 質問 思う 思い 好き 良い いい 私達 配信 about after again all also any back because before but by for from get good great here how if in into just know let like more much new now of or really right so some than then there think time to today too very want what when where who why with well would'.split(
    ' '
  )
);
export function isTopicWord(word: string): boolean {
  return (
    /[\p{L}]/u.test(word) &&
    !/^[\p{Script=Hiragana}ー]+$/u.test(word) &&
    !generic.has(word.toLowerCase()) &&
    !isStopWord(word, true) &&
    !isStopWord(word, false)
  );
}

function isStopWord(word: string, isJapanese: boolean): boolean {
  const japaneseStopWords = [
    'は',
    'が',
    'を',
    'に',
    'で',
    'と',
    'から',
    'まで',
    'より',
    'の',
    'や',
    'か',
    'な',
    'だ',
    'である',
    'です',
    'ます',
    'した',
    'します',
    'する',
    'されて',
    'いる',
    'いた',
    'ある',
    'あり',
    'あった',
    'この',
    'その',
    'あの',
    'どの',
    'ここ',
    'そこ',
    'あそこ',
    'どこ',
    'こと',
    'もの',
    'はい',
    'いいえ',
    'そうです',
    'そうですね',
  ];

  const englishStopWords = [
    'the',
    'is',
    'at',
    'which',
    'on',
    'and',
    'a',
    'an',
    'as',
    'are',
    'was',
    'were',
    'been',
    'be',
    'have',
    'has',
    'had',
    'do',
    'does',
    'did',
    'will',
    'would',
    'could',
    'should',
    'may',
    'might',
    'must',
    'can',
    'i',
    'you',
    'he',
    'she',
    'it',
    'we',
    'they',
    'me',
    'him',
    'her',
    'us',
    'them',
    'my',
    'your',
    'his',
    'her',
    'its',
    'our',
    'their',
    'this',
    'that',
    'these',
    'those',
    'yes',
    'no',
    'ok',
    'okay',
  ];

  const stopWords = isJapanese ? japaneseStopWords : englishStopWords;
  return stopWords.includes(word.toLowerCase());
}

export function generateNgrams(tokens: string[], n: number): string[] {
  if (n <= 0 || n > tokens.length) return [];

  const ngrams: string[] = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    ngrams.push(tokens.slice(i, i + n).join(' '));
  }

  return ngrams;
}

export function calculateJaccardSimilarity(
  set1: Set<string>,
  set2: Set<string>
): number {
  if (set1.size === 0 && set2.size === 0) return 1.0;

  const intersection = new Set([...set1].filter((x) => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  return intersection.size / union.size;
}

export function calculateCosineSimilarity(
  vector1: number[],
  vector2: number[]
): number {
  if (vector1.length !== vector2.length) return 0;

  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  for (let i = 0; i < vector1.length; i++) {
    dotProduct += vector1[i] * vector2[i];
    norm1 += vector1[i] * vector1[i];
    norm2 += vector2[i] * vector2[i];
  }

  if (norm1 === 0 || norm2 === 0) return 0;

  return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
}

export function extractKeywords(
  text: string,
  options: Partial<TextAnalysisOptions> = {}
): string[] {
  const tokens = tokenize(text, options);
  const tokenCounts = new Map<string, number>();

  for (const token of tokens) {
    tokenCounts.set(token, (tokenCounts.get(token) || 0) + 1);
  }

  const sortedTokens = Array.from(tokenCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([token]) => token);

  return sortedTokens.slice(
    0,
    Math.min(DEFAULT_TOP_KEYWORDS, sortedTokens.length)
  );
}

export function calculateTextSimilarity(
  text1: string,
  text2: string,
  options: Partial<TextAnalysisOptions> = {}
): number {
  return compareTexts(prepareText(text1, options), prepareText(text2, options));
}

function characterGrams(text: string, n: number): Set<string> {
  const set = new Set<string>();
  for (let i = 0; i <= text.length - n; i++) set.add(text.slice(i, i + n));
  return set;
}

// Two short questions can name the same subject and still ask different things.
function sharesOnlySubject(a: PreparedText, b: PreparedText): boolean {
  const shared = a.contentWords.filter((word) => b.contentWords.includes(word));
  if (new Set(shared).size !== 1) return false;
  const [restA, restB] = [a, b].map((text) =>
    characterGrams(text.compact.split(shared[0]).join(' '), 2)
  );
  return restA.size > 0 && restB.size > 0 && overlap(restA, restB) === 0;
}

// A pattern scan can compare each turn to every other turn. Build each
// vocabulary and character index once per scan, not once per pair.
export function prepareText(
  text: string,
  options: Partial<TextAnalysisOptions> = {}
) {
  const normalized = normalizeText(text, options);
  const compact = normalized.replace(/\s+/g, '');
  const japanese = containsJapanese(normalized);
  // Single kanji can carry the verb or subject of a short reply.
  const words = japanese
    ? tokenize(text, { ...options, minWordLength: 1 })
    : tokenize(text, options);
  const tokens = japanese
    ? words.filter((word) => word.length >= (options.minWordLength ?? 2))
    : words;
  const terms = new Map<string, number>();
  for (const word of tokens) terms.set(word, (terms.get(word) ?? 0) + 1);
  const norm = Math.sqrt([...terms.values()].reduce((n, v) => n + v * v, 0));
  const grams = (n: number) => characterGrams(compact, n);
  return {
    normalized,
    compact,
    japanese,
    terms,
    contentWords: japanese ? words.filter(isTopicWord) : [],
    norm,
    length: tokens.length,
    bigrams: japanese ? grams(2) : undefined,
    trigrams: japanese ? grams(3) : undefined,
  };
}

type PreparedText = ReturnType<typeof prepareText>;

function overlap(a: Set<string>, b: Set<string>, containment = true): number {
  if (a.size > b.size) return overlap(b, a, containment);
  if (!a.size) return 0;
  let shared = 0;
  for (const gram of a) if (b.has(gram)) shared++;
  return (
    shared / (containment && a.size >= 3 ? a.size : a.size + b.size - shared)
  );
}

export function compareTexts(a: PreparedText, b: PreparedText): number {
  if (a.normalized === b.normalized) return 1;
  if (
    a.japanese &&
    b.japanese &&
    a.bigrams &&
    b.bigrams &&
    a.trigrams &&
    b.trigrams
  ) {
    const chars = Math.max(
      overlap(a.bigrams, b.bigrams),
      overlap(a.trigrams, b.trigrams)
    );
    // A shared grammatical ending alone is weak evidence for short replies.
    const short =
      Math.max(a.compact.length, b.compact.length) <=
      JAPANESE_SHORT_REPEATED_MAX_LENGTH;
    if (
      short &&
      !a.compact.includes(b.compact) &&
      !b.compact.includes(a.compact) &&
      !a.contentWords.some((word) => b.contentWords.includes(word)) &&
      !(
        chars >= 0.7 &&
        /^[\p{Script=Hiragana}]{3}/u.test(a.compact) &&
        a.compact.slice(0, 3) === b.compact.slice(0, 3)
      )
    )
      return 0;
    if (short && sharesOnlySubject(a, b))
      return Math.max(
        overlap(a.bigrams, b.bigrams, false),
        overlap(a.trigrams, b.trigrams, false)
      );
    // A single segmented word in common does not make whole replies equal.
    if (Math.min(a.length, b.length) < SHORT_TEXT_TOKEN_LIMIT) return chars;
    return Math.max(chars, wordSimilarity(a, b));
  }
  return wordSimilarity(a, b);
}

function wordSimilarity(a: PreparedText, b: PreparedText): number {
  if (!a.norm || !b.norm) return 0;
  let shared = 0;
  let dot = 0;
  for (const [term, count] of a.terms) {
    const other = b.terms.get(term);
    if (other) {
      shared++;
      dot += count * other;
    }
  }
  const jaccard = shared / (a.terms.size + b.terms.size - shared);
  if (
    Math.min(a.length, b.length) < SHORT_TEXT_TOKEN_LIMIT ||
    jaccard > HIGH_JACCARD_THRESHOLD
  )
    return jaccard;
  return (jaccard + dot / (a.norm * b.norm)) / 2;
}
