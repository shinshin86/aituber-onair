import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  ManneriDetector,
  SimilarityAnalyzer,
  tokenize,
  type Message,
  DEFAULT_MANNERI_CONFIG,
  CACHE_TTL_MS,
  calculateTextSimilarity,
} from '../src/index.js';
import { fixtures } from './stalenessFixtures.js';

const replies = (lines: string[]): Message[] =>
  lines.map((content) => ({ role: 'assistant', content }));
const repeated = (text: string, n = 4) => replies(Array(n).fill(text));
const topic = replies(fixtures[0].turns);

describe.each([0, 10])('minimum length %i', (minMessageLength) => {
  it.each(fixtures)('$name', ({ turns, expected }) => {
    const detector = new ManneriDetector({ minMessageLength });
    const analysis = detector.analyzeConversation(replies(turns));
    expect(analysis.shouldIntervene, JSON.stringify(analysis.staleness)).toBe(
      Boolean(expected)
    );
    if (expected)
      expect(analysis.staleness.signals).toContainEqual(
        expect.objectContaining({ type: expected, triggered: true })
      );
  });
});

describe('staleness', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it('qualifies long runs even below the pair threshold', () => {
    const lines = fixtures.find((f) => f.name === 'ja sustained')?.turns;
    if (!lines) throw new Error('Missing long reply fixture');
    for (let i = 1; i < lines.length; i++) {
      const score = calculateTextSimilarity(lines[i - 1], lines[i]);
      expect(score).toBeLessThan(0.75);
      expect(score).toBeGreaterThan(0.7);
    }
  });
  it('counts turns and recovers without deleting the cluster', () => {
    const detector = new ManneriDetector();
    const scores = topic.map(
      (_, i) => detector.getStaleness(topic.slice(0, i + 1)).score
    );
    expect(scores).toEqual([0, 28, 54, 72, 90]);
    const stock = 'Let us take a break.';
    const turns = repeated(stock);
    const recovery = [detector.getStaleness(turns).score];
    for (const line of [
      'Dogs enjoy walks.',
      'Sunshine in June.',
      'Trains move quickly.',
    ]) {
      turns.push(...replies([line]));
      recovery.push(detector.getStaleness(turns).score);
    }
    expect(recovery).toEqual([...recovery].sort((a, b) => b - a));
    const result = detector.analyzeConversation(turns);
    expect(result.staleness.level).toBe('fresh');
    expect(
      result.patterns.some(
        (p) => p.pattern === 'Repeated assistant message' && p.frequency === 4
      )
    ).toBe(true);
    expect(
      detector.getStaleness([...turns, ...replies([stock])]).primarySignal
        ?.count
    ).toBe(5);
  });
  it.each([0, 0.2, 0.74, 0.95, 1])(
    'aligns score and triggers at threshold %s',
    (similarityThreshold) => {
      const detector = new ManneriDetector({ similarityThreshold });
      for (const { turns } of fixtures) {
        const { staleness, shouldIntervene } = detector.analyzeConversation(
          replies(turns)
        );
        expect(shouldIntervene).toBe(staleness.score >= 70);
        expect(shouldIntervene).toBe(
          staleness.signals.some((s) => s.triggered)
        );
        expect(Number.isInteger(staleness.score)).toBe(true);
        expect(staleness.score).toBeLessThanOrEqual(100);
      }
    }
  );
  it('segments by script without Intl.Segmenter', () => {
    vi.stubGlobal('Intl', {});
    expect(tokenize('[happy] 東京でラーメンを食べる')).toContain('ラーメン');
    expect(new ManneriDetector().detectManneri(topic)).toBe(true);
  });
  it('keeps short genuine repeats', () => {
    const detector = new ManneriDetector({ minMessageLength: 0 });
    for (const pair of [
      ['次へ進もう', 'うん、次へ進もう'],
      ['かわいい', 'かわいいね'],
    ])
      expect(detector.detectManneri(replies(pair))).toBe(true);
  });
  it('respects intended topics, keyword settings and lookback', () => {
    const d = new ManneriDetector({ allowedTopics: ['ラーメン'] });
    expect(d.detectManneri(topic)).toBe(false);
    d.updateConfig({ allowedTopics: [], enableKeywordAnalysis: false });
    expect(d.analyzeConversation(topic).topics).toEqual([]);
    d.updateConfig({ enableKeywordAnalysis: true, lookbackWindow: 3 });
    expect(d.detectManneri(topic)).toBe(false);
    d.updateConfig({ lookbackWindow: 5 });
    expect(d.detectManneri(topic)).toBe(true);
  });
  it('limits user-only repetition and never quotes user evidence', () => {
    const d = new ManneriDetector({ minMessageLength: 0 });
    const viewers: Message[] = Array(9).fill({
      role: 'user',
      content: 'かわいい',
    });
    const score = d.getStaleness(viewers);
    expect(score.level).toBe('stale');
    expect(score.primarySignal?.type).toBe('repeated_user_message');
    expect(d.generateDiversificationPrompt(viewers).content).not.toContain(
      'かわいい'
    );
    d.updateConfig({ repetitionRoles: ['assistant'] });
    expect(d.getStaleness(viewers).score).toBe(0);
  });
  it('keeps evidence bounded and only quotes assistant text in both prompts', () => {
    const d = new ManneriDetector({ language: 'en' });
    const text = `[happy] Test “words”\n<test>「quote」${'z'.repeat(90)}`;
    const turns: Message[] = [
      { role: 'user', content: 'PRIVATE REQUEST' },
      ...repeated(text, 2),
    ];
    const evidence = d.getStaleness(turns).primarySignal?.evidence;
    expect(evidence).toHaveLength(40);
    for (const prompt of [
      d.generateDiversificationPrompt(turns),
      d.reviewDraft(turns, text).suggestion,
    ]) {
      expect(prompt?.content).toContain(evidence);
      expect(prompt?.content).not.toMatch(/PRIVATE|happy|\n|<|>|「|」|“words”/);
    }
    d.updateConfig({ language: 'ja' });
    expect(d.generateDiversificationPrompt(topic).content).toContain(
      '「ラーメン」'
    );
  });
  it('keeps custom interventions verbatim unless a signal template is supplied', () => {
    const d = new ManneriDetector({
      language: 'fr',
      customPrompts: { fr: { intervention: ['Variez.'] } },
    });
    expect(
      d.reviewDraft(topic, 'このラーメンはおいしいです。').suggestion?.content
    ).toBe('Variez.');
    d.updateConfig({
      customPrompts: {
        fr: {
          intervention: ['Variez.'],
          signalTemplates: { topic_bias: 'Sujet {evidence}.' },
        },
      },
    });
    expect(d.generateDiversificationPrompt(topic).content).toBe(
      'Sujet ラーメン. Variez.'
    );
  });
  it('reads legacy data, measures silently, and expires cache entries without timers', () => {
    vi.useFakeTimers();
    const detector = new ManneriDetector();
    detector.importData({
      patterns: [],
      interventions: [123],
      settings: { ...DEFAULT_MANNERI_CONFIG, lookbackWindow: 20 },
      lastCleanup: 456,
    });
    expect(detector.getConfig().lookbackWindow).toBe(20);
    const listener = vi.fn();
    detector.on('pattern_detected', listener);
    detector.on('similarity_calculated', listener);
    detector.on('intervention_triggered', listener);
    const first = detector.getStaleness(topic);
    const cache = new SimilarityAnalyzer();
    cache.calculateSimilarity('hello', 'world');
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(CACHE_TTL_MS + 1);
    cache.calculateSimilarity('hello', 'world');
    expect(cache.getCacheStats().misses).toBe(2);
    expect(detector.getStaleness(topic)).toEqual(first);
    expect(listener).not.toHaveBeenCalled();
    expect(detector.exportData().interventions).toEqual([123]);
  });
});
