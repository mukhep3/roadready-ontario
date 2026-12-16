import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ALL_QUESTIONS, CENTRES, FIXED_CENTRES, QUESTION_SETS, SIGNS, allCentreRoutes, RULES_META } from '@/lib/data';
import { isValidYoutubeId } from '@/lib/routes';

const OFFICIAL = /^https:\/\/(www\.)?(ontario\.ca|drivetest\.ca)\//;

describe('question bank', () => {
  it('has hundreds of questions', () => {
    expect(ALL_QUESTIONS.length).toBeGreaterThanOrEqual(400);
  });

  it.each(ALL_QUESTIONS.map((q) => [q.id, q] as const))('%s has exactly one correct answer and an explanation', (_id, q) => {
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options.map((o) => o.trim().toLowerCase())).size).toBe(4);
    expect(Number.isInteger(q.answer)).toBe(true);
    expect(q.answer).toBeGreaterThanOrEqual(0);
    expect(q.answer).toBeLessThan(q.options.length);
    expect(q.question.trim().length).toBeGreaterThan(10);
    expect(q.explanation.trim().length).toBeGreaterThan(20);
    expect(q.sourceUrl).toMatch(OFFICIAL);
    expect(['rules', 'signs']).toContain(q.section);
    for (const o of q.options) expect(o).not.toMatch(/\b(all|none) of the above\b/i);
  });

  it('ids and question texts are unique', () => {
    const ids = ALL_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    const texts = ALL_QUESTIONS.filter((q) => !q.sign).map((q) => q.question.trim().toLowerCase());
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('correct answers are spread across positions', () => {
    const counts = [0, 0, 0, 0];
    ALL_QUESTIONS.forEach((q) => counts[q.answer]++);
    for (const c of counts) expect(c / ALL_QUESTIONS.length).toBeGreaterThan(0.18);
  });

  it('every sign question points to an existing sign drawing', () => {
    const ids = new Set(SIGNS.map((s) => s.id));
    for (const q of ALL_QUESTIONS.filter((x) => x.sign)) {
      expect(ids.has(q.sign!), q.id).toBe(true);
      expect(fs.existsSync(path.join('public/signs', `${q.sign}.svg`)), q.sign).toBe(true);
    }
  });

  it('every sign in the catalogue has an SVG file with no scripts', () => {
    for (const s of SIGNS) {
      const f = path.join('public/signs', `${s.id}.svg`);
      expect(fs.existsSync(f), s.id).toBe(true);
      const svg = fs.readFileSync(f, 'utf8');
      expect(svg).toMatch(/<svg[\s>]/);
      expect(svg).not.toMatch(/<script|\son\w+\s*=|xlink:href="http/i);
    }
  });

  it('question sets have unique slugs', () => {
    expect(new Set(QUESTION_SETS.map((s) => s.slug)).size).toBe(QUESTION_SETS.length);
  });
});

describe('centres and routes', () => {
  it('has the official centre list with coordinates in Ontario', () => {
    expect(CENTRES.length).toBe(92);
    expect(FIXED_CENTRES.length).toBe(56);
    for (const c of CENTRES) {
      expect(c.lat).toBeGreaterThan(41.6);
      expect(c.lat).toBeLessThan(57);
      expect(c.lng).toBeGreaterThan(-95.2);
      expect(c.lng).toBeLessThan(-74.3);
      if (c.type === 'travel') expect(CENTRES.some((p) => p.slug === c.parentSlug && p.type === 'fixed'), c.slug).toBe(true);
    }
  });

  const research = allCentreRoutes();
  const routes = research.flatMap((r) => r.routes.map((x) => ({ ...x, centre: r.centreSlug })));

  it('route research only refers to real fixed centres', () => {
    for (const r of research) expect(FIXED_CENTRES.some((c) => c.slug === r.centreSlug), r.centreSlug).toBe(true);
  });

  it('route ids are unique', () => {
    const ids = routes.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(routes.map((r) => [r.id, r] as const))('%s is consistent', (_id, r) => {
    expect(['G2', 'G', 'unknown']).toContain(r.test);
    if (r.traced) {
      expect(r.steps.length).toBeGreaterThanOrEqual(2);
      expect(r.routeSourceUrl).toMatch(/^https?:\/\//);
      for (const s of r.steps) expect(s.street || s.turn === 'park').toBeTruthy();
    } else {
      expect(r.steps).toHaveLength(0);
    }
    if (r.video) {
      expect(isValidYoutubeId(r.video.youtubeId)).toBe(true);
      expect(r.video.url).toBe(`https://www.youtube.com/watch?v=${r.video.youtubeId}`);
      expect(r.video.title.length).toBeGreaterThan(3);
      expect(r.video.channel.length).toBeGreaterThan(1);
    }
    // every route has something to show: a video, traced streets, or a linked written report
    expect(r.video || r.traced || r.routeSourceUrl).toBeTruthy();
  });

  it('official facts all cite official sources', () => {
    for (const f of RULES_META.facts) expect(f.sourceUrl).toMatch(OFFICIAL);
  });
});
