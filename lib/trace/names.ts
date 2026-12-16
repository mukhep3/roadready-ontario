// Street name matching between our route notes ("Kennedy Rd S", "Hwy 410 N") and
// OpenStreetMap names in the map tiles ("Kennedy Road South", "Highway 410").

const WORDS: Record<string, string> = {
  st: 'street', str: 'street', rd: 'road', ave: 'avenue', av: 'avenue', blvd: 'boulevard', blv: 'boulevard',
  dr: 'drive', drv: 'drive', pkwy: 'parkway', pky: 'parkway', cres: 'crescent', cr: 'crescent', crt: 'court', ct: 'court',
  pl: 'place', ln: 'lane', hwy: 'highway', hy: 'highway', expy: 'expressway', tr: 'trail', trl: 'trail', cir: 'circle',
  sq: 'square', ter: 'terrace', terr: 'terrace', gt: 'gate', gdns: 'gardens', grv: 'grove', hts: 'heights',
  mt: 'mount', ste: 'sainte', 'st.': 'street', conc: 'concession', sdrd: 'sideroad', rte: 'route', pt: 'point',
  e: 'east', w: 'west', n: 'north', s: 'south', ne: 'northeast', nw: 'northwest', se: 'southeast', sw: 'southwest',
};
const DIRS = new Set(['east', 'west', 'north', 'south', 'northeast', 'northwest', 'southeast', 'southwest', 'eastbound', 'westbound', 'northbound', 'southbound']);
const TYPES = new Set(['street', 'road', 'avenue', 'boulevard', 'drive', 'parkway', 'crescent', 'court', 'place', 'lane', 'highway', 'expressway', 'trail', 'circle', 'square', 'terrace', 'gate', 'way', 'line', 'sideroad', 'concession', 'gardens', 'grove', 'heights', 'row']);

/** Lower-case words with abbreviations spelled out. "Kennedy Rd S" -> "kennedy road south". */
export function normalizeName(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\(.*?\)/g, ' ')
    .replace(/[.,']/g, '')
    .replace(/[-/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const parts = cleaned.split(' ').filter(Boolean);
  // "St." at the start of a name is "Saint" (St. Clair Ave), elsewhere it is "Street".
  return parts
    .map((w, i) => {
      if ((w === 'st' || w === 'ste') && i === 0 && parts.length > 1) return w === 'st' ? 'saint' : 'sainte';
      if (w === 'n' || w === 'e' || w === 's' || w === 'w') return i === 0 ? w : WORDS[w];
      return WORDS[w] ?? w;
    })
    .join(' ');
}

/** Name without a trailing direction and without "bound" words: "kennedy road south" -> "kennedy road". */
export function baseName(norm: string): string {
  const parts = norm.split(' ');
  while (parts.length > 1 && DIRS.has(parts[parts.length - 1])) parts.pop();
  return parts.join(' ');
}

/** Name without its street type too: "kennedy road" -> "kennedy". Used only as a weak match. */
export function coreName(norm: string): string {
  const parts = baseName(norm).split(' ');
  while (parts.length > 1 && TYPES.has(parts[parts.length - 1])) parts.pop();
  return parts.join(' ');
}

/** Highway number if the text names a numbered highway: "Hwy 410 N" -> "410", "QEW" -> "qew". */
export function highwayNumber(raw: string): string | null {
  const n = normalizeName(raw);
  const m = n.match(/\b(?:highway|king'?s highway|hwy|regional road|county road|road)\s+(\d{1,3}[a-z]?)\b/) || n.match(/^(\d{2,3})$/);
  if (m) return m[1];
  if (/\bqew\b|queen elizabeth way/.test(n)) return 'qew';
  if (/\bdvp\b|don valley parkway/.test(n)) return 'dvp';
  if (/gardiner/.test(n)) return 'gardiner';
  return null;
}

export interface NamedLine {
  name: string | null;
  ref: string | null;
  cls: string;
}

/**
 * How well a map line matches a street from our notes: 3 exact, 2 same street without direction,
 * 1 same core name and type family (weak), 0 no match.
 */
export function matchScore(query: string, line: NamedLine): number {
  const q = normalizeName(query);
  const hw = highwayNumber(query);
  if (hw) {
    const refs = (line.ref || '').toLowerCase().split(/[;\s]+/);
    if (refs.includes(hw)) return 3;
    if (line.name) {
      const ln = normalizeName(line.name);
      if (highwayNumber(ln) === hw) return 3;
      if (hw === 'qew' && /queen elizabeth/.test(ln)) return 3;
    }
    // "Hwy 7" can also be a city street called Highway 7; fall through to name matching.
  }
  if (!line.name) return 0;
  const l = normalizeName(line.name);
  if (l === q) return 3;
  if (baseName(l) === baseName(q)) return 2;
  const qc = coreName(q);
  if (qc.length >= 4 && coreName(l) === qc) {
    // Same core ("kennedy") but different type ("kennedy road" vs "kennedy court") is a different street.
    const qType = baseName(q).split(' ').pop()!;
    const lType = baseName(l).split(' ').pop()!;
    if (!TYPES.has(qType) || !TYPES.has(lType)) return 1;
  }
  return 0;
}

const STREETISH = /\b(st|street|rd|road|ave|avenue|blvd|boulevard|dr|drive|pkwy|parkway|hwy|highway|cres|crescent|way|line|lane|ln|ct|court|pl|place|trail|tr|gate|cir|circle|sideroad|concession|expy|expressway|row|terrace|qew|dvp|\d{2,3})\b/i;

/** The cross street named in a step's "at" text, or null when "at" is a landmark. */
export function crossStreet(at: string | null | undefined, street: string): string | null {
  const a = (at || '').trim();
  if (!a || !STREETISH.test(a)) return null;
  if (/\b(former|centre|center|plaza|mall|lot|parking|school|exit \d+|ramp)\b/i.test(a) && !/\b(st|rd|ave|blvd|dr|hwy|highway|road|street|avenue)\b/i.test(a)) return null;
  const before = a.match(/^(.*?)\s+becomes\s+/i);
  const src = before ? before[1] : a;
  const pieces = src
    .replace(/\b(ramp|on-ramp|off-ramp|lights|intersection|traffic lights)\b/gi, '')
    .split(/\s*[&/]\s*|\s+and\s+|,\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  const own = normalizeName(street);
  for (const p of pieces) {
    if (!STREETISH.test(p)) continue;
    if (baseName(normalizeName(p)) === baseName(own)) continue;
    // Drop leading words like "exit 44 onto" or "end of curved section of"
    const cleaned = p.replace(/^.*\b(of|onto|to|toward|towards|from|at|becomes)\s+/i, '').trim();
    return cleaned || p;
  }
  return null;
}
