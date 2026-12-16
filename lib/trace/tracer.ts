// Turns a reported route (an ordered list of "turn onto street X at street Y" steps) into a line
// on the map, using street geometry from OpenStreetMap vector tiles. Pure functions, no network:
// the browser loader (tiles.ts) feeds it lines, and tests feed it small made-up street grids.
import type { RouteStep } from '../types';
import { crossStreet, matchScore } from './names';

export type LngLat = [number, number];

export interface StreetLine {
  name: string | null;
  ref: string | null;
  cls: string;
  coords: LngLat[];
}

export interface TraceInput {
  steps: RouteStep[];
  centre: { lat: number; lng: number };
  /** Route starts at an older centre location: don't tie the start and finish to today's centre. */
  former: boolean;
}

export interface TracedPoint {
  step: number;
  lat: number;
  lng: number;
  label: string;
}

export interface TraceResult {
  /** [lat, lng] pairs along the streets */
  coordinates: [number, number][];
  /** one per step that could be placed */
  points: TracedPoint[];
  /** step indexes that could not be placed on the map */
  unplaced: number[];
  /** segments drawn as straight connectors because no street path was found */
  approximate: number;
}

// ---------- local metric projection ----------
interface XY { x: number; y: number }
function projector(lat0: number, lng0: number) {
  const k = Math.cos((lat0 * Math.PI) / 180);
  const M = 111320;
  return {
    to: ([lng, lat]: LngLat): XY => ({ x: (lng - lng0) * M * k, y: (lat - lat0) * M }),
    from: ({ x, y }: XY): LngLat => [lng0 + x / (M * k), lat0 + y / M],
  };
}
const dist = (a: XY, b: XY) => Math.hypot(a.x - b.x, a.y - b.y);

function segIntersect(p: XY, p2: XY, q: XY, q2: XY): XY | null {
  const rx = p2.x - p.x, ry = p2.y - p.y, sx = q2.x - q.x, sy = q2.y - q.y;
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((q.x - p.x) * sy - (q.y - p.y) * sx) / den;
  const u = ((q.x - p.x) * ry - (q.y - p.y) * rx) / den;
  if (t < -1e-6 || t > 1 + 1e-6 || u < -1e-6 || u > 1 + 1e-6) return null;
  return { x: p.x + t * rx, y: p.y + t * ry };
}

function projectOnSeg(p: XY, a: XY, b: XY): { pt: XY; t: number; d: number } {
  const dx = b.x - a.x, dy = b.y - a.y;
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)) : 0;
  const pt = { x: a.x + t * dx, y: a.y + t * dy };
  return { pt, t, d: dist(p, pt) };
}

interface Poly { pts: XY[]; score: number }

function linesFor(street: string, all: (StreetLine & { xy: XY[] })[]): Poly[] {
  let best = 0;
  const scored = all.map((l) => {
    const s = matchScore(street, l);
    if (s > best) best = s;
    return { l, s };
  });
  if (best === 0) return [];
  // Use only the best level of match, so "Kennedy Rd" doesn't pull in "Kennedy Ct".
  return scored.filter((x) => x.s === best).map((x) => ({ pts: x.l.xy, score: x.s }));
}

/** All places where two streets meet, as points in metres. */
function junctions(a: Poly[], b: Poly[]): XY[] {
  const out: XY[] = [];
  const add = (p: XY) => {
    if (!out.some((o) => dist(o, p) < 30)) out.push(p);
  };
  for (const pa of a) {
    for (const pb of b) {
      // quick bbox reject
      for (let i = 1; i < pa.pts.length; i++) {
        const p1 = pa.pts[i - 1], p2 = pa.pts[i];
        const minx = Math.min(p1.x, p2.x) - 20, maxx = Math.max(p1.x, p2.x) + 20;
        const miny = Math.min(p1.y, p2.y) - 20, maxy = Math.max(p1.y, p2.y) + 20;
        for (let j = 1; j < pb.pts.length; j++) {
          const q1 = pb.pts[j - 1], q2 = pb.pts[j];
          if (Math.max(q1.x, q2.x) < minx || Math.min(q1.x, q2.x) > maxx || Math.max(q1.y, q2.y) < miny || Math.min(q1.y, q2.y) > maxy) continue;
          const x = segIntersect(p1, p2, q1, q2);
          if (x) { add(x); continue; }
          // T-junctions where one street stops just short of the other (simplified tiles)
          for (const e of [q1, q2]) {
            const pr = projectOnSeg(e, p1, p2);
            if (pr.d < 15) add(pr.pt);
          }
          for (const e of [p1, p2]) {
            const pr = projectOnSeg(e, q1, q2);
            if (pr.d < 15) add(pr.pt);
          }
        }
      }
    }
  }
  return out;
}

function nearestOn(polys: Poly[], p: XY): { pt: XY; d: number } | null {
  let best: { pt: XY; d: number } | null = null;
  for (const poly of polys) {
    for (let i = 1; i < poly.pts.length; i++) {
      const pr = projectOnSeg(p, poly.pts[i - 1], poly.pts[i]);
      if (!best || pr.d < best.d) best = { pt: pr.pt, d: pr.d };
    }
  }
  return best;
}

/** Shortest path from a to b that stays on the given street's lines. Null if they don't connect. */
export function pathAlong(polys: Poly[], a: XY, b: XY): XY[] | null {
  const SNAP = 3; // metres: vertices closer than this are the same node
  const nodes: XY[] = [];
  const grid = new Map<string, number[]>();
  const cell = (p: XY) => `${Math.floor(p.x / 20)},${Math.floor(p.y / 20)}`;
  const nodeId = (p: XY, tol = SNAP): number => {
    const cx = Math.floor(p.x / 20), cy = Math.floor(p.y / 20);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      for (const id of grid.get(`${cx + dx},${cy + dy}`) ?? []) if (dist(nodes[id], p) <= tol) return id;
    }
    nodes.push(p);
    const k = cell(p);
    (grid.get(k) ?? grid.set(k, []).get(k)!).push(nodes.length - 1);
    return nodes.length - 1;
  };
  const adj: Map<number, { to: number; w: number }[]> = new Map();
  const link = (u: number, v: number) => {
    if (u === v) return;
    const w = dist(nodes[u], nodes[v]);
    (adj.get(u) ?? adj.set(u, []).get(u)!).push({ to: v, w });
    (adj.get(v) ?? adj.set(v, []).get(v)!).push({ to: u, w });
  };
  // limit to a box around a and b
  const pad = Math.max(800, dist(a, b) * 0.8);
  const minx = Math.min(a.x, b.x) - pad, maxx = Math.max(a.x, b.x) + pad;
  const miny = Math.min(a.y, b.y) - pad, maxy = Math.max(a.y, b.y) + pad;
  const segs: [number, number][] = [];
  for (const poly of polys) {
    for (let i = 1; i < poly.pts.length; i++) {
      const p = poly.pts[i - 1], q = poly.pts[i];
      // keep segments that touch the box around a and b
      if (Math.max(p.x, q.x) < minx || Math.min(p.x, q.x) > maxx || Math.max(p.y, q.y) < miny || Math.min(p.y, q.y) > maxy) continue;
      const u = nodeId(p), v = nodeId(q);
      if (u !== v) { link(u, v); segs.push([u, v]); }
    }
  }
  if (!segs.length) return null;
  // bridge small gaps between line ends (tile edges, simplification)
  const degree = (id: number) => adj.get(id)?.length ?? 0;
  const ends = [...adj.keys()].filter((id) => degree(id) === 1);
  for (const e of ends) {
    let best = -1, bd = 25;
    for (let i = 0; i < nodes.length; i++) {
      if (i === e || !adj.has(i)) continue;
      const d = dist(nodes[e], nodes[i]);
      if (d < bd && !(adj.get(e) ?? []).some((x) => x.to === i)) { bd = d; best = i; }
    }
    if (best >= 0) link(e, best);
  }
  const onSeg = new Map<string, { id: number; t: number }[]>();
  const insert = (p: XY): number | null => {
    let best: { s: [number, number]; pt: XY; d: number } | null = null;
    for (const s of segs) {
      const pr = projectOnSeg(p, nodes[s[0]], nodes[s[1]]);
      if (!best || pr.d < best.d) best = { s, pt: pr.pt, d: pr.d };
    }
    if (!best || best.d > 60) return null;
    const id = nodeId(best.pt, 0.5);
    // Keep points inserted on the same segment in order, so a and b on one long segment connect directly.
    const key = `${best.s[0]}-${best.s[1]}`;
    const a0 = nodes[best.s[0]], a1 = nodes[best.s[1]];
    const L = dist(a0, a1) || 1;
    const list = onSeg.get(key) ?? [{ id: best.s[0], t: 0 }, { id: best.s[1], t: 1 }];
    list.push({ id, t: dist(a0, best.pt) / L });
    list.sort((x, y) => x.t - y.t);
    onSeg.set(key, list);
    const at = list.findIndex((x) => x.id === id);
    if (at > 0) link(id, list[at - 1].id);
    if (at < list.length - 1) link(id, list[at + 1].id);
    return id;
  };
  const sa = insert(a), sb = insert(b);
  if (sa === null || sb === null) return null;
  // Dijkstra (graphs here are small)
  const D = new Map<number, number>([[sa, 0]]);
  const prev = new Map<number, number>();
  const done = new Set<number>();
  const queue: number[] = [sa];
  while (queue.length) {
    let bi = 0;
    for (let i = 1; i < queue.length; i++) if (D.get(queue[i])! < D.get(queue[bi])!) bi = i;
    const u = queue.splice(bi, 1)[0];
    if (done.has(u)) continue;
    done.add(u);
    if (u === sb) break;
    for (const { to, w } of adj.get(u) ?? []) {
      const nd = D.get(u)! + w;
      if (nd < (D.get(to) ?? Infinity)) { D.set(to, nd); prev.set(to, u); queue.push(to); }
    }
  }
  if (!D.has(sb)) return null;
  const path: XY[] = [];
  for (let u: number | undefined = sb; u !== undefined; u = prev.get(u)) path.unshift(nodes[u]);
  const len = D.get(sb)!;
  if (len > dist(a, b) * 3 + 600) return null; // a long detour means the wrong pieces got joined
  return [a, ...path, b];
}

function label(step: RouteStep): string {
  const verb: Record<string, string> = { start: 'Start on', left: 'Left onto', right: 'Right onto', straight: 'Continue on', merge: 'Merge onto', exit: 'Exit to', park: 'Park on', end: 'Finish on' };
  return `${verb[step.turn] ?? 'Onto'} ${step.street}`;
}

export function traceRoute(input: TraceInput, lines: StreetLine[]): TraceResult {
  const { steps, centre, former } = input;
  const proj = projector(centre.lat, centre.lng);
  const all = lines.filter((l) => l.coords.length > 1).map((l) => ({ ...l, xy: l.coords.map(proj.to) }));
  const C: XY = { x: 0, y: 0 };
  const cache = new Map<string, Poly[]>();
  const polysOf = (street: string) => {
    if (!cache.has(street)) cache.set(street, linesFor(street, all));
    return cache.get(street)!;
  };

  // 1. place each step at the junction of its street and its cross street
  const placed: (XY | null)[] = steps.map(() => null);
  let ref: XY = C;
  const MAX_FROM_CENTRE = 30000;
  steps.forEach((s, i) => {
    const street = (s.street || '').trim();
    if (!street) return;
    const isStart = i === 0 || s.turn === 'start';
    const isEnd = s.turn === 'end' || (s.turn === 'park' && i === steps.length - 1);
    let cross = crossStreet(s.at, street);
    if (!cross && !isStart) {
      // "at" is a landmark: the turn is where this street meets the one we were on
      for (let k = i - 1; k >= 0; k--) {
        const prevStreet = steps[k].street?.trim();
        if (prevStreet && prevStreet !== street) { cross = prevStreet; break; }
      }
    }
    if ((isStart || isEnd) && !former && !cross) return; // tied to the centre below
    if (!cross) return;
    const a = polysOf(street), b = polysOf(cross);
    if (!a.length || !b.length) return;
    const cands = junctions(a, b).filter((p) => dist(p, C) < MAX_FROM_CENTRE);
    if (!cands.length) return;
    cands.sort((p, q) => dist(p, ref) - dist(q, ref));
    placed[i] = cands[0];
    ref = cands[0];
  });

  // 2. join the placed points along the streets driven between them
  const out: XY[] = [];
  let approximate = 0;
  const push = (pts: XY[]) => {
    for (const p of pts) {
      const last = out[out.length - 1];
      if (!last || dist(last, p) > 0.5) out.push(p);
    }
  };
  const idx = placed.map((p, i) => (p ? i : -1)).filter((i) => i >= 0);
  const firstStreet = steps[0]?.street?.trim();

  if (!former && idx.length) {
    // from the centre's door to the first street
    const s0 = polysOf(firstStreet || steps[idx[0]].street);
    const on = nearestOn(s0, C);
    push([C]);
    if (on && on.d < 700) {
      push([on.pt]);
      const leg = pathAlong(s0, on.pt, placed[idx[0]]!);
      if (leg) push(leg); else { approximate++; push([placed[idx[0]]!]); }
    } else {
      approximate++;
      push([placed[idx[0]]!]);
    }
  } else if (idx.length) {
    push([placed[idx[0]]!]);
  }

  for (let k = 1; k < idx.length; k++) {
    const a = idx[k - 1], b = idx[k];
    const A = placed[a]!, B = placed[b]!;
    // Between two placed turns we drive the street of the earlier turn (and any unplaced ones after it).
    const street = steps[a].street;
    const polys = polysOf(street);
    let leg = polys.length ? pathAlong(polys, A, B) : null;
    if (!leg && b - a > 1) {
      // try the last unplaced street before b
      const s2 = polysOf(steps[b - 1].street);
      leg = s2.length ? pathAlong(s2, A, B) : null;
    }
    if (leg) push(leg);
    else { approximate++; push([B]); }
  }

  if (!former && idx.length) {
    const last = idx[idx.length - 1];
    const lastStreet = steps[last].street;
    const polys = polysOf(lastStreet);
    const on = nearestOn(polys, C);
    if (on && on.d < 700) {
      const leg = pathAlong(polys, placed[last]!, on.pt);
      if (leg) push(leg); else { approximate++; push([on.pt]); }
    } else approximate++;
    push([C]);
  }

  const points: TracedPoint[] = [];
  placed.forEach((p, i) => {
    if (!p) return;
    const [lng, lat] = proj.from(p);
    points.push({ step: i, lat: round(lat), lng: round(lng), label: label(steps[i]) });
  });
  if (!former && idx.length) {
    const startStep = steps.findIndex((s) => s.turn === 'start');
    const endStep = steps.length - 1;
    if (startStep >= 0 && !placed[startStep]) points.unshift({ step: startStep, lat: centre.lat, lng: centre.lng, label: label(steps[startStep]) });
    if (steps[endStep] && (steps[endStep].turn === 'end' || steps[endStep].turn === 'park') && !placed[endStep]) {
      points.push({ step: endStep, lat: centre.lat, lng: centre.lng, label: label(steps[endStep]) });
    }
  }
  const placedSteps = new Set(points.map((p) => p.step));
  const unplaced = steps.map((_, i) => i).filter((i) => !placedSteps.has(i));
  const coordinates = out.map((p) => {
    const [lng, lat] = proj.from(p);
    return [round(lat), round(lng)] as [number, number];
  });
  return { coordinates: coordinates.length > 1 ? coordinates : [], points, unplaced, approximate };
}

const round = (n: number) => Math.round(n * 1e6) / 1e6;

/** Metres along a [lat,lng] line, for each vertex. */
export function cumulative(coords: [number, number][]): number[] {
  const out = [0];
  for (let i = 1; i < coords.length; i++) out.push(out[i - 1] + haversine(coords[i - 1], coords[i]));
  return out;
}

export function haversine(a: [number, number], b: [number, number]): number {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Index of the line vertex closest to a point, searching from a start index forward. */
export function nearestIndex(coords: [number, number][], p: { lat: number; lng: number }, from = 0): number {
  let best = from, bd = Infinity;
  for (let i = from; i < coords.length; i++) {
    const d = haversine(coords[i], [p.lat, p.lng]);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
