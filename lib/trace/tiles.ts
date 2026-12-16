// Loads street lines around a test centre from OpenFreeMap's free vector tiles (OpenStreetMap data),
// in the visitor's browser. Tiles are fetched once and cached by the browser.
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import type { LngLat, StreetLine } from './tracer';

export const TILEJSON_URL = 'https://tiles.openfreemap.org/planet';
const Z = 14;

let template: Promise<string> | null = null;
export function tileTemplate(): Promise<string> {
  if (!template) {
    template = fetch(TILEJSON_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`map data index ${r.status}`);
        return r.json();
      })
      .then((j: { tiles?: string[] }) => {
        const t = j.tiles?.[0];
        if (!t) throw new Error('map data index has no tiles');
        return t;
      })
      .catch((e) => {
        template = null;
        throw e;
      });
  }
  return template;
}

/** A short id for the map data version, so cached routes are redrawn when the data changes. */
export function dataVersion(tpl: string): string {
  const m = tpl.match(/planet\/([^/]+)\//);
  return m ? m[1] : 'v';
}

export function tileOf(lat: number, lng: number, z = Z): { x: number; y: number } {
  const n = 2 ** z;
  const x = Math.floor(((lng + 180) / 360) * n);
  const r = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n);
  return { x, y };
}

/** Tile coordinates in the square ring at distance `ring` around a centre tile. */
export function ringTiles(cx: number, cy: number, ring: number): { x: number; y: number }[] {
  if (ring === 0) return [{ x: cx, y: cy }];
  const out: { x: number; y: number }[] = [];
  for (let dx = -ring; dx <= ring; dx++) {
    for (let dy = -ring; dy <= ring; dy++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) === ring) out.push({ x: cx + dx, y: cy + dy });
    }
  }
  return out;
}

const tileCache = new Map<string, Promise<StreetLine[]>>();

async function loadTile(tpl: string, x: number, y: number): Promise<StreetLine[]> {
  const url = tpl.replace('{z}', String(Z)).replace('{x}', String(x)).replace('{y}', String(y));
  if (!tileCache.has(url)) {
    tileCache.set(
      url,
      (async () => {
        const res = await fetch(url);
        if (res.status === 204 || res.status === 404) return [];
        if (!res.ok) throw new Error(`map tile ${res.status}`);
        const tile = new VectorTile(new PbfReader(new Uint8Array(await res.arrayBuffer())));
        const layer = tile.layers.transportation_name;
        const out: StreetLine[] = [];
        if (!layer) return out;
        for (let i = 0; i < layer.length; i++) {
          const f = layer.feature(i);
          const p = f.properties as Record<string, string | number | boolean | undefined>;
          const g = f.toGeoJSON(x, y, Z).geometry;
          const parts: LngLat[][] =
            g.type === 'LineString' ? [g.coordinates as LngLat[]] : g.type === 'MultiLineString' ? (g.coordinates as LngLat[][]) : [];
          const name = (p['name:latin'] ?? p.name ?? null) as string | null;
          const ref = (p.ref ?? null) as string | null;
          const cls = String(p.class ?? '');
          for (const coords of parts) if (coords.length > 1) out.push({ name, ref, cls, coords });
        }
        return out;
      })().catch((e) => {
        tileCache.delete(url);
        throw e;
      }),
    );
  }
  return tileCache.get(url)!;
}

/** Street lines in the given ring of tiles around a point. Loads a few tiles at a time. */
export async function loadRing(lat: number, lng: number, ring: number): Promise<StreetLine[]> {
  const tpl = await tileTemplate();
  const { x, y } = tileOf(lat, lng);
  const tiles = ringTiles(x, y, ring);
  const out: StreetLine[] = [];
  let i = 0;
  async function worker() {
    while (i < tiles.length) {
      const t = tiles[i++];
      out.push(...(await loadTile(tpl, t.x, t.y)));
    }
  }
  await Promise.all(Array.from({ length: Math.min(6, tiles.length) }, worker));
  return out;
}
