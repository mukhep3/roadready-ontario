// Turn-by-turn helpers for the route player: where each turn sits along the line and what to say.
import type { RouteStep } from './types';
import { cumulative, nearestIndex, type TraceResult } from './trace/tracer';

export interface PlayerStep {
  index: number;
  step: RouteStep;
  /** metres from the start of the line, or null when the turn isn't on the map */
  at: number | null;
  lat: number | null;
  lng: number | null;
}

export function playerSteps(steps: RouteStep[], trace: TraceResult | null): { items: PlayerStep[]; total: number; cum: number[] } {
  const coords = trace?.coordinates ?? [];
  const cum = coords.length > 1 ? cumulative(coords) : [0];
  const total = cum[cum.length - 1] ?? 0;
  let from = 0;
  const byStep = new Map((trace?.points ?? []).map((p) => [p.step, p]));
  const items = steps.map((step, index) => {
    const p = byStep.get(index);
    if (!p || coords.length < 2) return { index, step, at: null, lat: p?.lat ?? null, lng: p?.lng ?? null };
    const isLast = index === steps.length - 1;
    const i = isLast ? coords.length - 1 : nearestIndex(coords, p, from);
    from = i;
    return { index, step, at: cum[i], lat: p.lat, lng: p.lng };
  });
  // keep distances in order even if a turn snapped backwards
  let last = 0;
  for (const it of items) {
    if (it.at === null) continue;
    if (it.at < last) it.at = last;
    last = it.at;
  }
  return { items, total, cum };
}

/** Point at a distance along the line, and the heading there in degrees. */
export function pointAt(coords: [number, number][], cum: number[], d: number): { lat: number; lng: number; bearing: number } {
  if (coords.length === 0) return { lat: 0, lng: 0, bearing: 0 };
  if (d <= 0 || coords.length === 1) return { lat: coords[0][0], lng: coords[0][1], bearing: bearing(coords[0], coords[1] ?? coords[0]) };
  let lo = 0, hi = cum.length - 1;
  if (d >= cum[hi]) return { lat: coords[hi][0], lng: coords[hi][1], bearing: bearing(coords[hi - 1], coords[hi]) };
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= d) lo = mid; else hi = mid;
  }
  const t = (d - cum[lo]) / (cum[hi] - cum[lo] || 1);
  const a = coords[lo], b = coords[hi];
  return { lat: a[0] + (b[0] - a[0]) * t, lng: a[1] + (b[1] - a[1]) * t, bearing: bearing(a, b) };
}

/** The part of the line already driven, for drawing progress. */
export function sliceTo(coords: [number, number][], cum: number[], d: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < coords.length && cum[i] <= d; i++) out.push(coords[i]);
  const p = pointAt(coords, cum, d);
  out.push([p.lat, p.lng]);
  return out;
}

function bearing(a: [number, number], b: [number, number]): number {
  const r = Math.PI / 180;
  const y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r);
  const x = Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r);
  return ((Math.atan2(y, x) / r) + 360) % 360;
}

const ACTION: Record<string, string> = {
  start: 'Start on',
  left: 'Turn left onto',
  right: 'Turn right onto',
  straight: 'Continue straight on',
  merge: 'Merge onto',
  exit: 'Take the exit to',
  park: 'Pull over and park on',
  end: 'Finish back at the centre on',
};

export function instruction(step: RouteStep): string {
  const a = ACTION[step.turn] ?? 'Continue onto';
  const raw = step.at?.trim() ?? '';
  const at = !raw || /drivetest centre|test centre|^centre$/i.test(raw)
    ? ''
    : /^(toward|towards|past|after|before|heading|from|via|just|at)\b/i.test(raw)
      ? ` ${raw}`
      : ` at ${raw}`;
  return `${a} ${step.street}${at}`;
}

/** Plain words for the voice: expand street abbreviations so they're read out properly. */
export function speakable(text: string): string {
  const words: [RegExp, string][] = [
    [/\bSt\b\.?(?=\s|,|\.|$)/g, 'Street'],
    [/\bRd\b\.?/g, 'Road'],
    [/\bAve\b\.?/g, 'Avenue'],
    [/\bBlvd\b\.?/g, 'Boulevard'],
    [/\bDr\b\.?/g, 'Drive'],
    [/\bPkwy\b\.?/g, 'Parkway'],
    [/\bCres\b\.?/g, 'Crescent'],
    [/\bHwy\b\.?/g, 'Highway'],
    [/\bCt\b\.?/g, 'Court'],
    [/\bLn\b\.?/g, 'Lane'],
    [/\bE\b(?=\s|,|\.|$)/g, 'East'],
    [/\bW\b(?=\s|,|\.|$)/g, 'West'],
    [/\bN\b(?=\s|,|\.|$)/g, 'North'],
    [/\bS\b(?=\s|,|\.|$)/g, 'South'],
    [/\bQEW\b/g, 'Q E W'],
    [/\bDVP\b/g, 'Don Valley Parkway'],
    [/&/g, 'and'],
  ];
  return words.reduce((t, [re, w]) => t.replace(re, w), text);
}

export function distanceWords(m: number): string {
  if (m < 50) return 'Now';
  if (m < 1000) return `In ${Math.round(m / 50) * 50} metres`;
  const km = m / 1000;
  return `In ${km < 10 ? km.toFixed(1).replace(/\.0$/, '') : Math.round(km)} kilometre${km >= 1.05 ? 's' : ''}`;
}

export function formatDistance(m: number): string {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`;
}

/** What the voice says when you reach step i: the next instruction, with distance if known. */
export function announcement(items: PlayerStep[], i: number): string {
  const it = items[i];
  if (!it) return '';
  const base = instruction(it.step);
  const note = it.step.note ? `. ${it.step.note.replace(/^./, (c) => c.toUpperCase()).replace(/\.$/, '')}` : '';
  return speakable(`${base}${note}.`);
}

export function upcoming(items: PlayerStep[], i: number, here: number): string {
  const it = items[i];
  if (!it) return 'You have finished the route.';
  const dist = it.at !== null ? `${distanceWords(Math.max(0, it.at - here))}, ` : '';
  const text = `${dist}${instruction(it.step).replace(/^./, (c) => (dist ? c.toLowerCase() : c))}`;
  return speakable(`${text}.`);
}

/**
 * Google Maps link built from the corners the tracer placed, so Google follows the same streets
 * as the line on our map. Falls back to null when fewer than two turns were placed.
 */
export function gmapsFromTrace(
  items: PlayerStep[],
  centre: { lat: number; lng: number },
  former: boolean,
): string | null {
  const placed = items.filter((it) => it.lat !== null && it.lng !== null && it.at !== null);
  if (placed.length < 2) return null;
  const fmt = (lat: number, lng: number) => `${lat.toFixed(6)},${lng.toFixed(6)}`;
  const pts = placed.map((it) => fmt(it.lat as number, it.lng as number));
  const origin = former ? pts[0] : fmt(centre.lat, centre.lng);
  const destination = former ? pts[pts.length - 1] : fmt(centre.lat, centre.lng);
  let middle = former ? pts.slice(1, -1) : pts;
  middle = middle.filter((p, i) => p !== middle[i - 1] && p !== origin && p !== destination);
  if (middle.length > 9) {
    const step = (middle.length - 1) / 8;
    middle = Array.from({ length: 9 }, (_, i) => middle[Math.round(i * step)]);
  }
  const params = new URLSearchParams({ api: '1', origin, destination, travelmode: 'driving' });
  if (middle.length) params.set('waypoints', middle.join('|'));
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
