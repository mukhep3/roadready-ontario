import { describe, expect, it } from 'vitest';
import { traceRoute, haversine, type StreetLine } from '../lib/trace/tracer';
import { crossStreet, matchScore } from '../lib/trace/names';
import type { RouteStep } from '../lib/types';

const centre = { lat: 43.7, lng: -79.7 };
const k = Math.cos((centre.lat * Math.PI) / 180);
const ll = (x: number, y: number): [number, number] => [centre.lng + x / (111320 * k), centre.lat + y / 111320];
const line = (name: string, pts: [number, number][], cls = 'secondary'): StreetLine => ({ name, ref: null, cls, coords: pts.map(([x, y]) => ll(x, y)) });

// A small grid, split into several pieces like map tiles do.
const lines: StreetLine[] = [
  line('Main Street', [[0, -2000], [0, 0]]),
  line('Main Street', [[0, 0], [0, 2000]]),
  line('Queen Street East', [[-500, 1000], [800, 1000]]),
  line('Queen Street East', [[805, 1000], [2000, 1000]]), // small gap at a tile edge
  line('King Street', [[-500, -1000], [2000, -1000]]),
  line('Elm Avenue', [[1500, -2000], [1500, 2000]]),
  line('Elm Court', [[1700, 0], [1900, 0]], 'minor'),
];

const step = (turn: RouteStep['turn'], street: string, at: string): RouteStep => ({ turn, street, at, note: null } as RouteStep);

describe('route tracer', () => {
  const steps = [
    step('start', 'Main St', 'DriveTest centre'),
    step('right', 'Queen St E', 'Main St'),
    step('right', 'Elm Ave', 'Queen St E'),
    step('right', 'King St', 'Elm Ave'),
    step('right', 'Main St', 'King St'),
    step('end', 'Main St', 'DriveTest centre'),
  ];

  it('places every turn at the right junction', () => {
    const r = traceRoute({ steps, centre, former: false }, lines);
    expect(r.unplaced).toEqual([]);
    const at = (i: number) => r.points.find((p) => p.step === i)!;
    expect(haversine([at(1).lat, at(1).lng], [ll(0, 1000)[1], ll(0, 1000)[0]])).toBeLessThan(5);
    expect(haversine([at(3).lat, at(3).lng], [ll(1500, -1000)[1], ll(1500, -1000)[0]])).toBeLessThan(5);
  });

  it('draws the loop along the streets and back to the centre', () => {
    const r = traceRoute({ steps, centre, former: false }, lines);
    expect(r.approximate).toBe(0);
    const first = r.coordinates[0], last = r.coordinates[r.coordinates.length - 1];
    expect(haversine(first, [centre.lat, centre.lng])).toBeLessThan(1);
    expect(haversine(last, [centre.lat, centre.lng])).toBeLessThan(1);
    let len = 0;
    for (let i = 1; i < r.coordinates.length; i++) len += haversine(r.coordinates[i - 1], r.coordinates[i]);
    // 1000 up + 1500 across + 2000 down + 1500 back + 1000 up = 7000 m
    expect(len).toBeGreaterThan(6900);
    expect(len).toBeLessThan(7100);
  });

  it('uses the previous street when the turn is at a landmark', () => {
    const s = [...steps];
    s[2] = step('right', 'Elm Ave', 'second set of lights');
    const r = traceRoute({ steps: s, centre, former: false }, lines);
    expect(r.unplaced).not.toContain(2);
  });

  it('reports streets it cannot find', () => {
    const s = [...steps];
    s[2] = step('right', 'Nowhere Blvd', 'Queen St E');
    const r = traceRoute({ steps: s, centre, former: false }, lines);
    expect(r.unplaced).toContain(2);
  });
});

describe('street names', () => {
  it('matches common abbreviations and directions', () => {
    expect(matchScore('Queen St E', { name: 'Queen Street East', ref: null, cls: 'secondary' })).toBe(3);
    expect(matchScore('Queen St', { name: 'Queen Street East', ref: null, cls: 'secondary' })).toBe(2);
    expect(matchScore('Elm Ave', { name: 'Elm Court', ref: null, cls: 'minor' })).toBe(0);
    expect(matchScore('Hwy 410', { name: null, ref: '410', cls: 'motorway' })).toBe(3);
  });
  it('finds the cross street in the "at" text', () => {
    expect(crossStreet('Main St & King St', 'King St')).toBe('Main St');
    expect(crossStreet('former DriveTest centre', 'Main St')).toBeNull();
    expect(crossStreet('Hurontario St becomes Main St S', 'Main St S')).toBe('Hurontario St');
  });
});

import { announcement, distanceWords, playerSteps, pointAt, speakable, upcoming } from '../lib/player';
describe('route player helpers', () => {
  it('reads street names out in full', () => {
    expect(speakable('Turn right onto Queen St E at Main St')).toBe('Turn right onto Queen Street East at Main Street');
    expect(speakable('Merge onto Hwy 410')).toBe('Merge onto Highway 410');
  });
  it('rounds distances the way a sat nav does', () => {
    expect(distanceWords(30)).toBe('Now');
    expect(distanceWords(240)).toBe('In 250 metres');
    expect(distanceWords(1240)).toBe('In 1.2 kilometres');
  });
  it('orders turns along the line', () => {
    const steps = [
      { turn: 'start', street: 'Main St', at: 'DriveTest centre', note: null },
      { turn: 'right', street: 'Queen St E', at: 'Main St', note: null },
      { turn: 'right', street: 'Elm Ave', at: 'Queen St E', note: 'school zone' },
      { turn: 'right', street: 'King St', at: 'Elm Ave', note: null },
      { turn: 'right', street: 'Main St', at: 'King St', note: null },
      { turn: 'end', street: 'Main St', at: 'DriveTest centre', note: null },
    ] as RouteStep[];
    const r = traceRoute({ steps, centre, former: false }, lines);
    const { items, total, cum } = playerSteps(steps, r);
    const ats = items.map((x) => x.at!);
    expect(ats).toEqual([...ats].sort((a, b) => a - b));
    expect(Math.abs(ats[1] - 1000)).toBeLessThan(5);
    expect(Math.abs(total - 7000)).toBeLessThan(10);
    const mid = pointAt(r.coordinates, cum, 500);
    expect(haversine([mid.lat, mid.lng], [centre.lat + 500 / 111320, centre.lng])).toBeLessThan(2);
    expect(Math.round(mid.bearing)).toBe(0);
    expect(upcoming(items, 2, 1000)).toBe('In 1.5 kilometres, turn right onto Elm Avenue at Queen Street East.');
    expect(announcement(items, 2)).toBe('Turn right onto Elm Avenue at Queen Street East. School zone.');
  });
});

import { buildRouteQuiz } from '../lib/routeQuiz';
import { allCentreRoutes, RULES_QUESTIONS } from '../lib/data';
describe('route quizzes', () => {
  it('builds valid questions for every centre with routes', () => {
    for (const cr of allCentreRoutes()) {
      const qs = buildRouteQuiz(cr.routes, RULES_QUESTIONS, cr.centreSlug, '/x/');
      for (const q of qs) {
        expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
        expect(q.answer, q.id).toBeLessThan(q.options.length);
        expect(new Set(q.options).size, q.id).toBe(q.options.length);
      }
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    }
  });
});

describe('instruction wording', () => {
  it('does not put "at" before a direction phrase', async () => {
    const { instruction } = await import('@/lib/player');
    expect(instruction({ turn: 'straight', street: 'Grainer Ct', at: 'toward Blacksmith Ln' } as never)).toBe('Continue straight on Grainer Ct toward Blacksmith Ln');
    expect(instruction({ turn: 'right', street: 'Main St', at: 'test centre (per blog)' } as never)).toBe('Turn right onto Main St');
    expect(instruction({ turn: 'left', street: 'King St', at: 'Queen St' } as never)).toBe('Turn left onto King St at Queen St');
  });
});
