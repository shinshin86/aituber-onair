import { describe, it, expect, vi } from 'vitest';
import { conversation, demoQuestions } from '../examples/avatar-chat/src/chat';
import { ManneriDetector } from '../src/index';

describe.each(['en', 'ja'] as const)('Miko chat in %s', (lang) => {
  it.each(['same', 'repeat'] as const)(
    'compares identical %s questions',
    (group) => {
      const off = conversation(lang);
      const on = conversation(lang);
      const detector = new ManneriDetector({
        minMessageLength: 0,
        language: lang,
        repetitionRoles: ['assistant'],
      });
      const prompt = vi.spyOn(
        ManneriDetector.prototype,
        'generateDiversificationPrompt'
      );
      const check = vi.spyOn(ManneriDetector.prototype, 'shouldIntervene');
      try {
        const questions = demoQuestions(lang).map((q) =>
          group === 'same' ? q : off.chip(group)
        );
        const baseline = questions.map((q) => off.send(q, false));
        expect(check).not.toHaveBeenCalled();
        expect(prompt).not.toHaveBeenCalled();
        expect(baseline.at(-1)?.state.level).toBe('critical');
        const steps = questions.map((q) => {
          const step = on.send(q);
          expect(step.state).toEqual(detector.getStaleness(on.messages));
          return step;
        });
        expect(steps.some((s) => s.instruction)).toBe(true);
        if (group === 'same') {
          expect(steps[4].recovering).toBe(true);
          expect(steps[4].instruction).toMatch(/ramen|ラーメン/i);
          expect(steps[6].state.score).toBeLessThan(steps[4].state.score);
        } else {
          expect(on.messages[5].content).toMatch(/shoes|靴/);
        }
        expect(steps.some((s) => s.state.level === 'critical')).toBe(false);
        expect(['fresh', 'warming']).toContain(steps.at(-1)?.state.level);
        expect(on.messages.filter((m) => m.role === 'user')).toEqual(
          off.messages.filter((m) => m.role === 'user')
        );
        for (let i = 0; i < 14; i++) steps.push(on.send(on.chip(group)));
        expect(
          steps
            .flatMap((s) => s.state.signals)
            .filter((s) => s.type === 'repeated_opening')
        ).toEqual([]);
        expect(
          on.messages
            .slice(8)
            .filter((m) => m.role === 'assistant')
            .some((m) => /ramen|ラーメン/i.test(m.content))
        ).toBe(false);
      } finally {
        prompt.mockRestore();
        check.mockRestore();
      }
    }
  );
  it('applies a switch to the next reply without clearing history', () => {
    const chat = conversation(lang);
    for (const q of demoQuestions(lang)) chat.send(q, false);
    const before = chat.messages.slice();
    const step = chat.send(chat.chip('same'));
    expect(step.instruction).toBeTruthy();
    expect(chat.messages.slice(0, -2)).toEqual(before);
    expect(chat.send(chat.chip('same'), false).instruction).toBe('');
    expect(chat.messages.at(-1)?.content).toMatch(/ramen|ラーメン/i);
  });
  it.each([true, false])(
    'handles free text with intervention enabled=%s',
    (enabled) => {
      const chat = conversation(lang);
      for (const text of ['one', 'two', 'one']) chat.send(text, enabled);
      expect(chat.messages[1].content).not.toBe(chat.messages[3].content);
      expect(chat.messages[1].content).toBe(chat.messages[5].content);
    }
  );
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
