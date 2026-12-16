'use client';
import { useEffect, useState } from 'react';
import type { Route } from '../types';
import { loadRing, tileTemplate, dataVersion } from './tiles';
import { traceRoute, type TraceResult, type StreetLine } from './tracer';

export type TraceState =
  | { status: 'idle' | 'loading'; result: null; error: null }
  | { status: 'done'; result: TraceResult; error: null }
  | { status: 'error'; result: null; error: string };

const CACHE_VERSION = 'rr-trace-3';
const MAX_RING = 3; // 7 x 7 tiles, about 12 km across

export interface StaticGeometry {
  coordinates: [number, number][];
  waypoints: { lat: number; lng: number; label: string; step?: number }[];
}

/**
 * Draws a reported route on the map from street names. Uses a stored line when we have one,
 * otherwise traces it in the browser from OpenStreetMap tiles and remembers the result.
 */
export function useTracedRoute(
  route: Pick<Route, 'id' | 'steps'>,
  centre: { lat: number; lng: number },
  former: boolean,
  stored: StaticGeometry | null,
): TraceState {
  const [state, setState] = useState<TraceState>(() =>
    stored && stored.coordinates.length > 1
      ? { status: 'done', result: fromStored(stored), error: null }
      : { status: 'idle', result: null, error: null },
  );

  useEffect(() => {
    if (stored && stored.coordinates.length > 1) {
      setState({ status: 'done', result: fromStored(stored), error: null });
      return;
    }
    if (!route.steps?.length) {
      setState({ status: 'idle', result: null, error: null });
      return;
    }
    let cancelled = false;
    (async () => {
      setState({ status: 'loading', result: null, error: null });
      try {
        const version = dataVersion(await tileTemplate());
        const key = `${CACHE_VERSION}:${route.id}:${version}:${stepsHash(route.steps)}`;
        try {
          const hit = localStorage.getItem(key);
          if (hit) {
            if (!cancelled) setState({ status: 'done', result: JSON.parse(hit), error: null });
            return;
          }
        } catch {
          /* private mode */
        }
        const lines: StreetLine[] = [];
        let best: TraceResult | null = null;
        for (let ring = 0; ring <= MAX_RING; ring++) {
          lines.push(...(await loadRing(centre.lat, centre.lng, ring)));
          if (cancelled) return;
          if (ring < 1) continue;
          best = traceRoute({ steps: route.steps, centre, former }, lines);
          if (best.unplaced.length === 0 && best.approximate === 0) break;
        }
        if (!best) throw new Error('no result');
        try {
          localStorage.setItem(key, JSON.stringify(best));
        } catch {
          /* storage full */
        }
        if (!cancelled) setState({ status: 'done', result: best, error: null });
      } catch (e) {
        if (!cancelled) setState({ status: 'error', result: null, error: e instanceof Error ? e.message : String(e) });
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.id]);

  return state;
}

function fromStored(g: StaticGeometry): TraceResult {
  return {
    coordinates: g.coordinates,
    points: g.waypoints
      .map((w, i) => ({ step: w.step ?? i, lat: w.lat, lng: w.lng, label: w.label }))
      .filter((p) => Number.isFinite(p.lat)),
    unplaced: [],
    approximate: 0,
  };
}

/** Short hash of a route's steps, so a cached line is redrawn when the steps are edited. */
function stepsHash(steps: unknown): string {
  const text = JSON.stringify(steps ?? []);
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
