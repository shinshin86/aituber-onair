import { describe, it, expect } from 'vitest';
import { conversation, demo } from '../examples/avatar-chat/src/chat';
import { ManneriDetector } from '../src/index';

describe.each(['en', 'ja'] as const)('Miko chat in %s', (lang) => {
  it.each(['same', 'repeat'] as const)(
    'reaches critical with %s and recovers',
    (group) => {
      const chat = conversation(lang);
      const steps = Array.from({ length: 5 }, () =>
        chat.send(chat.chip(group))
      );
      expect(steps[4].state.level, JSON.stringify(steps)).toBe('critical');
      expect(steps[4].state.primarySignal?.type).toBe(
        group === 'repeat' ? 'repeated_reply' : 'topic_bias'
      );
      expect(steps[4].instruction).toBeTruthy();
      const recovery = Array.from({ length: 3 }, () =>
        chat.send(chat.chip('fresh'))
      );
      expect(['warming', 'fresh']).toContain(recovery[2].state.level);
      expect(recovery[2].instruction).toBe('');
    }
  );
  it('uses the real transcript throughout the demo', () => {
    const chat = conversation(lang);
    const detector = new ManneriDetector({ minMessageLength: 0 });
    const levels = demo.map((group) => {
      const { state } = chat.send(chat.chip(group));
      expect(state).toEqual(detector.getStaleness(chat.messages));
      return state.level;
    });
    expect([...new Set(levels)]).toEqual([
      'fresh',
      'warming',
      'stale',
      'critical',
    ]);
    expect(levels.at(-1)).toBe('fresh');
  });
  it('rotates unknown answers and remembers repeated input', () => {
    const chat = conversation(lang);
    for (const text of ['one', 'two', 'one']) chat.send(text);
    expect(chat.messages[1].content).not.toBe(chat.messages[3].content);
    expect(chat.messages[1].content).toBe(chat.messages[5].content);
  });
  it('raises the meter step by step for new questions on one topic', () => {
    const chat = conversation(lang);
    const questions =
      lang === 'ja'
        ? ['ラーメン好き？', 'ラーメンの具は？', '有名なラーメンは？']
        : ['Like ramen?', 'Is ramen healthy?', 'Who makes the best ramen?'];
    const scores = questions.map((text) => chat.send(text).state.score);
    expect(scores).toEqual([0, 28, 54]);
  });
});

it.each([
  ['ja', '色々あって疲れた', '好きな色はラベンダーだよ。'],
  ['en', 'Education is hard', 'Cats! Mine sleeps on my keyboard.'],
  ['en', 'I already ate', 'A mystery set on a night train!'],
] as const)('does not match part of a word in %s: %s', (lang, text, reply) => {
  const chat = conversation(lang);
  chat.send(text);
  expect(chat.messages[1].content).not.toBe(reply);
});
