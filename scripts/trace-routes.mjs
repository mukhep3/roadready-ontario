// Draws the reported routes as lines on the centre maps.
// Run once from a normal internet connection (this build machine could not reach the map services):
//   TRACE_USER_AGENT="RoadReadyOntario/1.0 (your contact URL)" node scripts/trace-routes.mjs
// It geocodes each turn's intersection with OpenStreetMap Nominatim (1 request per second, as its
// usage policy asks), joins the points along real roads with the public OSRM demo server, and writes
// data/route-geometry.json. A route is skipped, never guessed, if any turn point can't be found or
// lands more than 30 km from its centre. Re-run `npm run build` afterwards.
import fs from 'node:fs';
import path from 'node:path';

const UA = process.env.TRACE_USER_AGENT;
if (!UA) {
  console.error('Set TRACE_USER_AGENT to an app name plus a contact URL or email (Nominatim requires it).');
  process.exit(1);
}
const OUT = 'data/route-geometry.json';
const CACHE = 'data/.geocode-cache.json';
const only = process.argv[2]; // optional route id or centre slug

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const centresRaw = read('data/centres.json');
const centres = new Map((Array.isArray(centresRaw) ? centresRaw : centresRaw.centres).map((c) => [c.slug, c]));
const geometry = fs.existsSync(OUT) ? read(OUT) : {};
const cache = fs.existsSync(CACHE) ? read(CACHE) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Same rule as lib/routes.ts stepPlace: only cross streets, never landmarks.
const STREETISH = /\b(st|street|rd|road|ave|avenue|blvd|boulevard|dr|drive|pkwy|parkway|hwy|highway|cres|crescent|way|line|lane|ln|ct|court|pl|place|trail|tr|gate|cir|circle|sideroad|concession|expy|expressway|row|terrace|\d{2,3})\b/i;
function stepPlace(step, city) {
  const street = (step.street || '').trim();
  const at = (step.at || '').trim();
  if (!street || !at || !STREETISH.test(at)) return null;
  const cross = at.split(/\s*[&/]\s*|\s+and\s+/i).find((s) => s && s.toLowerCase() !== street.toLowerCase()) || at;
  return { street, cross, city };
}

function km(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function geocode(p) {
  const key = `${p.street} & ${p.cross}, ${p.city}`;
  if (key in cache) return cache[key];
  const q = new URLSearchParams({ q: `${p.street} and ${p.cross}, ${p.city}, Ontario, Canada`, format: 'jsonv2', limit: '1', countrycodes: 'ca' });
  await sleep(1100);
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, { headers: { 'User-Agent': UA } });
  const json = res.ok ? await res.json() : [];
  const hit = json[0] ? { lat: +json[0].lat, lng: +json[0].lon } : null;
  cache[key] = hit;
  fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1));
  return hit;
}

async function osrm(points) {
  const coords = points.map((p) => `${p.lng},${p.lat}`).join(';');
  await sleep(1100);
  const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;
  const json = await res.json();
  const line = json.routes?.[0]?.geometry?.coordinates;
  return line ? line.map(([lng, lat]) => [+lat.toFixed(5), +lng.toFixed(5)]) : null;
}

let done = 0, skipped = 0;
for (const f of fs.readdirSync('data/routes').filter((f) => f.endsWith('.json'))) {
  for (const c of read(path.join('data/routes', f))) {
    const centre = centres.get(c.centreSlug);
    if (!centre) continue;
    for (const r of c.routes.filter((r) => r.traced)) {
      if (only && only !== r.id && only !== c.centreSlug) continue;
      const places = [];
      for (const s of r.steps) {
        const p = stepPlace(s, centre.city);
        if (p && !places.some((q) => q.street === p.street && q.cross === p.cross)) places.push(p);
      }
      if (places.length < 2) { console.log(`skip ${r.id}: fewer than 2 cross streets`); skipped++; continue; }
      const pts = [];
      let bad = null;
      for (const p of places) {
        const g = await geocode(p);
        if (!g) { bad = `not found: ${p.street} & ${p.cross}`; break; }
        if (km(g, centre) > 30) { bad = `too far from centre: ${p.street} & ${p.cross}`; break; }
        pts.push({ ...g, label: `${p.street} & ${p.cross}` });
      }
      if (bad) { console.log(`skip ${r.id}: ${bad}`); skipped++; continue; }
      const former = /former|old centre|previous location|outdated/i.test(`${r.name} ${r.routeSource}`);
      const path_ = former ? pts : [{ lat: centre.lat, lng: centre.lng }, ...pts, { lat: centre.lat, lng: centre.lng }];
      const line = await osrm(path_);
      if (!line) { console.log(`skip ${r.id}: routing failed`); skipped++; continue; }
      geometry[r.id] = {
        coordinates: line,
        waypoints: pts.map((p, i) => ({ lat: +p.lat.toFixed(5), lng: +p.lng.toFixed(5), label: `${i + 1}. ${p.label}` })),
        generatedAt: new Date().toISOString().slice(0, 10),
        method: 'Turn intersections geocoded with OpenStreetMap Nominatim, joined along roads with OSRM. Check against the source before relying on it.',
      };
      fs.writeFileSync(OUT, JSON.stringify(geometry, null, 1));
      console.log(`traced ${r.id}: ${pts.length} turn points, ${line.length} line points`);
      done++;
    }
  }
}
console.log(`Done. Traced ${done}, skipped ${skipped}. Review skipped ones by hand.`);
