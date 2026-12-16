import type { Question, Section } from './types';

/** Small deterministic PRNG so a seed always gives the same order (testable, SSR-safe). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const rand = mulberry32(seed);
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const MOCK_PER_SECTION = 20;
/** DriveTest's published standard is 80%; we apply it to each section so a pass here is a pass either way. */
export const PASS_RATIO = 0.8;

export function buildMockTest(all: readonly Question[], seed: number, perSection = MOCK_PER_SECTION): Question[] {
  const signs = shuffle(all.filter((q) => q.section === 'signs'), seed).slice(0, perSection);
  const rules = shuffle(all.filter((q) => q.section === 'rules'), seed + 1).slice(0, perSection);
  return [...signs, ...rules];
}

export interface SectionScore {
  section: Section;
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
}

export interface TestResult {
  correct: number;
  answered: number;
  total: number;
  percent: number;
  sections: SectionScore[];
  passed: boolean;
  wrong: Question[];
}

/** answers maps question id -> chosen option index. Unanswered questions count as wrong. */
export function scoreTest(questions: readonly Question[], answers: Record<string, number | undefined>): TestResult {
  const bySection = new Map<Section, { correct: number; total: number }>();
  let correct = 0;
  let answered = 0;
  const wrong: Question[] = [];
  for (const q of questions) {
    const s = bySection.get(q.section) ?? { correct: 0, total: 0 };
    s.total += 1;
    const a = answers[q.id];
    if (a !== undefined && a !== null) answered += 1;
    if (a === q.answer) {
      s.correct += 1;
      correct += 1;
    } else {
      wrong.push(q);
    }
    bySection.set(q.section, s);
  }
  const total = questions.length;
  const sections: SectionScore[] = [...bySection.entries()].map(([section, s]) => ({
    section,
    correct: s.correct,
    total: s.total,
    percent: s.total ? Math.round((s.correct / s.total) * 100) : 0,
    passed: s.total > 0 && s.correct / s.total >= PASS_RATIO,
  }));
  return {
    correct,
    answered,
    total,
    percent: total ? Math.round((correct / total) * 100) : 0,
    sections,
    passed: total > 0 && sections.every((s) => s.passed),
    wrong,
  };
}

export function isCorrect(q: Question, choice: number): boolean {
  return q.answer === choice;
}

export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export const MOCK_TEST_COUNT = 5;

/**
 * A fixed series of mock tests with no repeated questions between tests:
 * every test gets 20 sign and 20 rules questions from one shuffled order.
 */
export function buildMockSeries(all: readonly Question[], count = MOCK_TEST_COUNT, seed = 2026, perSection = MOCK_PER_SECTION): Question[][] {
  const signs = shuffle(all.filter((q) => q.section === 'signs'), seed);
  const rules = shuffle(all.filter((q) => q.section === 'rules'), seed + 7);
  if (signs.length < count * perSection || rules.length < count * perSection) {
    throw new Error('Not enough questions for the mock test series');
  }
  return Array.from({ length: count }, (_, i) => [
    ...signs.slice(i * perSection, (i + 1) * perSection),
    ...rules.slice(i * perSection, (i + 1) * perSection),
  ]);
}
