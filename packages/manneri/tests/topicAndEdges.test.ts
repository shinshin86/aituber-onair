import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  KeywordExtractor,
  ManneriDetector,
  type Message,
  tokenize,
} from '../src/index.js';

const replies = (...lines: string[]): Message[] =>
  lines.map((content) => ({ role: 'assistant', content }));
const detector = () => new ManneriDetector({ minMessageLength: 0 });

describe.each([true, false])(
  'Japanese topics with Segmenter %s',
  (available) => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });
    it.each(['猫', '犬', '海', '歌', '筋トレ', '朝ドラ', '脱サラ'])(
      'recognizes %s without changing public tokenization',
      (word) => {
        if (!available) vi.stubGlobal('Intl', {});
        const messages = replies(
          `[happy] ${word}の写真が届きました。`,
          `弟は${word}が気になるようだ。`,
          `庭で${word}を思い出した。`,
          `遠くの${word}も懐かしい。`,
          `先週の特集は${word}。`
        );
        const d = detector();
        const four = d.getStaleness([
          ...messages.slice(0, 4),
          ...replies('庭園へ行きましょう。'),
        ]);
        expect(four.level).toBe('stale');
        expect(d.getStaleness(messages)).toMatchObject({
          score: 90,
          level: 'critical',
          primarySignal: { type: 'topic_bias', evidence: word, count: 5 },
        });
        d.updateConfig({ allowedTopics: [word] });
        expect(d.detectManneri(messages)).toBe(false);
        expect(tokenize('猫は')).not.toContain('猫');
      }
    );
    it('rejects stem, counter, time and affix fragments', () => {
      if (!available) vi.stubGlobal('Intl', {});
      const extractor = new KeywordExtractor();
      for (const content of [
        '絵を見た',
        'ご飯を食べた',
        '外へ行こう',
        '3枚の紙',
        '七時に集合',
        '空の上',
        'から元気',
      ]) {
        const words = extractor
          .getTopicInfo(replies(content))
          .map((t) => t.keywords[0]);
        expect(words).not.toEqual(expect.arrayContaining(['から元気']));
        for (const fragment of ['見', '食', '行', 'べた', '枚', '時', '上'])
          expect(words).not.toContain(fragment);
      }
      for (const turns of [
        replies(
          '庭で花を見たよ',
          '空に虹が見える',
          '遠くの山も見たい',
          '映画館で見よう',
          '雑誌を見ている'
        ),
        replies(
          '地図は3枚だよ',
          '紙を5枚だけ',
          '切手が8枚ある',
          '写真を2枚選んだ',
          '絵が7枚届いた'
        ),
      ])
        expect(detector().detectManneri(turns)).toBe(false);
    });
  }
);

describe('phrase attribution', () => {
  it.each([false, true])(
    'prefers a two-word sentence at the edge, ending %s',
    (ending) => {
      const messages = replies(
        ...[
          'I started drawing.',
          'I love horses.',
          'I bought a camera.',
          'I chose Italy.',
          'I eat mangoes.',
        ].map((line) =>
          ending ? `${line} Great question!` : `Great question! ${line}`
        )
      );
      for (const count of [4, 5]) {
        const result = detector().getStaleness(messages.slice(0, count));
        expect(result.primarySignal).toMatchObject({
          type: ending ? 'repeated_ending' : 'repeated_opening',
          evidence: 'great question',
          count,
        });
      }
      const ordinary = replies(
        'We can swim here.',
        'We can order pizza.',
        'We can leave tomorrow.'
      );
      expect(detector().detectManneri(ordinary)).toBe(false);
    }
  );
  it('quotes only the shared ending and uses Japanese draft guidance', () => {
    const messages = replies(
      '昨日は京都の話も、また教えてね',
      '次は大阪の味も、また教えてね',
      '今晩の予定を、また教えてね',
      '鳥取の景色も、また教えてね'
    );
    const d = detector();
    const review = d.reviewDraft(messages.slice(0, -1), messages[3].content);
    expect(review.analysis.staleness.primarySignal).toMatchObject({
      type: 'repeated_ending',
      evidence: 'また教えてね',
      count: 4,
    });
    expect(review.suggestion?.content).toContain('「また教えてね」');
    expect(review.suggestion?.content).not.toMatch(/鳥取|[a-z]/i);
    expect(d.generateDiversificationPrompt(messages).content).toContain(
      '「また教えてね」'
    );
    expect(d.getStaleness(Array(4).fill(messages[0])).primarySignal?.type).toBe(
      'repeated_reply'
    );
  });
});

describe('short Japanese viewer messages', () => {
  const viewer = (lines: string[]): Message[] =>
    lines.map((content) => ({ role: 'user', content }));
  it.each([
    [['ラーメン好き？', 'ラーメンの具は？', '有名なラーメンは？']],
    [['京都は寒い？', '京都のおすすめは？', '次は京都に行くの？']],
  ])('keeps different questions about one subject apart: %s', (lines) => {
    expect(detector().detectManneri(viewer(lines))).toBe(false);
  });
  it.each([
    [['かわいい', 'かわいいね', 'かわいい！']],
    [['次へ進もう', 'うん、次へ進もう', '次へ進もうよ']],
    [['ラーメン食べたい', 'ラーメン食べたいな', 'ラーメンが食べたい']],
  ])('still groups repeated requests: %s', (lines) => {
    expect(detector().detectManneri(viewer(lines))).toBe(true);
  });
});
