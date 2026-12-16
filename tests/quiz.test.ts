import { describe, expect, it } from 'vitest';
import { buildMockSeries, buildMockTest, formatTime, isCorrect, PASS_RATIO, scoreTest, shuffle } from '@/lib/quiz';
import type { Question } from '@/lib/types';
import { ALL_QUESTIONS } from '@/lib/data';

function q(id: string, section: 'rules' | 'signs', answer = 0): Question {
  return { id, section, topic: 't', question: id, options: ['a', 'b', 'c', 'd'], answer, explanation: 'x', sourceUrl: 'https://www.ontario.ca/' };
}

describe('scoreTest', () => {
  const qs = [...Array.from({ length: 5 }, (_, i) => q(`s${i}`, 'signs', i % 4)), ...Array.from({ length: 5 }, (_, i) => q(`r${i}`, 'rules', (i + 1) % 4))];

  it('counts all correct as a pass', () => {
    const answers = Object.fromEntries(qs.map((x) => [x.id, x.answer]));
    const r = scoreTest(qs, answers);
    expect(r.correct).toBe(10);
    expect(r.percent).toBe(100);
    expect(r.passed).toBe(true);
    expect(r.wrong).toHaveLength(0);
    expect(r.sections.every((s) => s.passed)).toBe(true);
  });

  it('treats unanswered questions as wrong', () => {
    const r = scoreTest(qs, {});
    expect(r.correct).toBe(0);
    expect(r.answered).toBe(0);
    expect(r.wrong).toHaveLength(10);
    expect(r.passed).toBe(false);
  });

  it('requires 80% in every section, not just overall', () => {
    // 5/5 signs, 3/5 rules = 80% overall but rules section at 60%
    const answers: Record<string, number> = {};
    qs.forEach((x, i) => (answers[x.id] = x.section === 'signs' || i < 8 ? x.answer : (x.answer + 1) % 4));
    const r = scoreTest(qs, answers);
    expect(r.percent).toBe(80);
    expect(r.sections.find((s) => s.section === 'rules')!.passed).toBe(false);
    expect(r.passed).toBe(false);
  });

  it('passes exactly at the 80% line (16 of 20)', () => {
    const twenty = Array.from({ length: 20 }, (_, i) => q(`x${i}`, 'rules', 2));
    const answers = Object.fromEntries(twenty.map((x, i) => [x.id, i < 16 ? 2 : 0]));
    const r = scoreTest(twenty, answers);
    expect(r.correct).toBe(16);
    expect(r.passed).toBe(true);
    const answers15 = Object.fromEntries(twenty.map((x, i) => [x.id, i < 15 ? 2 : 0]));
    expect(scoreTest(twenty, answers15).passed).toBe(false);
    expect(PASS_RATIO).toBe(0.8);
  });

  it('handles an empty test', () => {
    const r = scoreTest([], {});
    expect(r.total).toBe(0);
    expect(r.passed).toBe(false);
  });

  it('isCorrect compares against the answer index', () => {
    expect(isCorrect(q('a', 'rules', 3), 3)).toBe(true);
    expect(isCorrect(q('a', 'rules', 3), 0)).toBe(false);
  });
});

describe('shuffle and mock tests', () => {
  it('shuffle is deterministic for a seed and keeps every item', () => {
    const items = Array.from({ length: 50 }, (_, i) => i);
    const a = shuffle(items, 42);
    expect(shuffle(items, 42)).toEqual(a);
    expect([...a].sort((x, y) => x - y)).toEqual(items);
    expect(shuffle(items, 43)).not.toEqual(a);
  });

  it('buildMockTest gives 20 signs then 20 rules', () => {
    const t = buildMockTest(ALL_QUESTIONS, 1);
    expect(t).toHaveLength(40);
    expect(t.slice(0, 20).every((x) => x.section === 'signs')).toBe(true);
    expect(t.slice(20).every((x) => x.section === 'rules')).toBe(true);
  });

  it('the five mock tests never repeat a question', () => {
    const series = buildMockSeries(ALL_QUESTIONS);
    expect(series).toHaveLength(5);
    const ids = series.flat().map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    series.forEach((t) => expect(t).toHaveLength(40));
  });

  it('formatTime pads seconds', () => {
    expect(formatTime(1800)).toBe('30:00');
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(-5)).toBe('0:00');
  });
});
