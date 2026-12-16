'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Map as GLMap, Marker as GLMarker, GeoJSONSource } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  Crosshair,
  Download,
  ExternalLink,
  Maximize2,
  Navigation,
  Pause,
  Play,
  ShieldAlert,
  SkipBack,
  SkipForward,
  SquareParking,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { RouteStep } from '@/lib/types';
import { useTracedRoute, type StaticGeometry } from '@/lib/trace/useTracedRoute';
import { announcement, formatDistance, gmapsFromTrace, instruction, playerSteps, pointAt, sliceTo, upcoming, distanceWords } from '@/lib/player';
import { toGpx } from '@/lib/gpx';
import { MAP_STYLE, ROUTE_BLUE, ROUTE_DONE } from '@/lib/mapStyle';
import TurnIcon from './TurnIcon';

export interface PlayerRoute {
  id: string;
  test: 'G2' | 'G' | 'unknown';
  name: string;
  steps: RouteStep[];
  former: boolean;
  gmapsUrl: string | null;
  stored: StaticGeometry | null;
}

interface Props {
  centre: { name: string; lat: number; lng: number };
  routes: PlayerRoute[];
}

const SPEEDS = [
  { label: '1×', mps: 40 },
  { label: '2×', mps: 80 },
  { label: '4×', mps: 160 },
];

type FC = GeoJSON.FeatureCollection;
const emptyFC: FC = { type: 'FeatureCollection', features: [] };
const lineFC = (coords: [number, number][]): FC => ({
  type: 'FeatureCollection',
  features: coords.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords.map(([lat, lng]) => [lng, lat]) } }] : [],
});

function lerpAngle(a: number, b: number, t: number) {
  const d = ((b - a + 540) % 360) - 180;
  return (a + d * t + 360) % 360;
}

export default function RoutePlayer({ centre, routes }: Props) {
  const [routeId, setRouteId] = useState(routes[0]?.id);
  const route = routes.find((r) => r.id === routeId) ?? routes[0];
  const trace = useTracedRoute(route, centre, route.former, route.stored);
  const result = trace.status === 'done' ? trace.result : null;
  const { items, total, cum } = useMemo(() => playerSteps(route.steps, result), [route, result]);
  const coords = useMemo(() => result?.coordinates ?? [], [result]);
  const onMap = coords.length > 1;

  // Timing for every step: steps we couldn't place get a spot between their neighbours.
  const timing = useMemo(() => {
    const t = items.map((it) => it.at);
    return t.map((v, i) => {
      if (v !== null) return v;
      let a = i - 1;
      while (a >= 0 && t[a] === null) a--;
      let b = i + 1;
      while (b < t.length && t[b] === null) b++;
      const ta = a >= 0 ? (t[a] as number) : 0;
      const tb = b < t.length ? (t[b] as number) : total;
      return ta + ((tb - ta) * (i - a)) / (b - a);
    });
  }, [items, total]);

  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [voice, setVoice] = useState(true);
  const [voiceOk, setVoiceOk] = useState(false);
  const [follow, setFollow] = useState(true);
  const [parked, setParked] = useState(false);
  const [manualStep, setManualStep] = useState(0);
  const [mapError, setMapError] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const posRef = useRef(0);
  const announced = useRef(-1);
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GLMap | null>(null);
  const carRef = useRef<GLMarker | null>(null);
  const bearingRef = useRef(0);

  // current step: on the map, the last turn we've passed; without a map, the one picked by hand
  const current = onMap ? Math.max(0, timing.reduce((acc, t, i) => (t <= pos + 1 ? i : acc), 0)) : manualStep;
  const next = Math.min(current + 1, items.length - 1);

  // ---------- voice ----------
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    setVoiceOk(true);
    try {
      const saved = localStorage.getItem('rr-voice');
      if (saved === 'off') setVoice(false);
    } catch {
      /* ignore */
    }
    window.speechSynthesis.getVoices();
  }, []);

  const speak = useCallback((text: string) => {
    if (!voiceRef.current || typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
    const s = window.speechSynthesis;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = s.getVoices();
    const v = voices.find((x) => x.lang === 'en-CA') ?? voices.find((x) => /en[-_]US/i.test(x.lang)) ?? voices.find((x) => x.lang.startsWith('en'));
    if (v) u.voice = v;
    u.lang = v?.lang ?? 'en-CA';
    u.rate = 1;
    s.speak(u);
  }, []);

  const toggleVoice = () => {
    const nv = !voice;
    setVoice(nv);
    try {
      localStorage.setItem('rr-voice', nv ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    if (!nv && typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  };

  // ---------- route from the URL (?route=id) ----------
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('route');
    if (id && routes.some((r) => r.id === id)) setRouteId(id);
  }, [routes]);

  const pickRoute = (id: string) => {
    setRouteId(id);
    const u = new URL(window.location.href);
    u.searchParams.set('route', id);
    window.history.replaceState(null, '', u.toString());
  };

  // reset playback when the route changes
  useEffect(() => {
    setPlaying(false);
    setPos(0);
    posRef.current = 0;
    announced.current = -1;
    setManualStep(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }, [route.id]);

  // ---------- map ----------
  useEffect(() => {
    let disposed = false;
    let map: GLMap | null = null;
    (async () => {
      try {
        const ml = await import('maplibre-gl');
        if (disposed || !mapEl.current) return;
        map = new ml.Map({
          container: mapEl.current,
          style: MAP_STYLE,
          center: [centre.lng, centre.lat],
          zoom: 13,
          attributionControl: { compact: true },
          cooperativeGestures: false,
        });
        mapRef.current = map;
        map.addControl(new ml.NavigationControl({ showCompass: true, visualizePitch: true }), 'bottom-right');
        const pin = document.createElement('div');
        pin.className = 'map-centre-pin';
        pin.title = `${centre.name} DriveTest centre`;
        new ml.Marker({ element: pin }).setLngLat([centre.lng, centre.lat]).addTo(map);
        const car = document.createElement('div');
        car.innerHTML =
          '<svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="15" fill="#fff" stroke="rgba(15,27,45,.15)"/><path d="M17 7l7 18-7-4-7 4z" fill="#2f66f5"/></svg>';
        car.style.filter = 'drop-shadow(0 3px 6px rgba(0,0,0,.3))';
        carRef.current = new ml.Marker({ element: car, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat([centre.lng, centre.lat]);
        map.on('dragstart', () => setFollow(false));
        map.on('error', (e) => {
          // tile hiccups are fine; only a missing style is fatal
          if (!map?.isStyleLoaded() && /style/i.test(String(e?.error?.message ?? ''))) setMapError(true);
        });
        map.on('load', () => {
          if (!map) return;
          map.addSource('route', { type: 'geojson', data: emptyFC });
          map.addSource('done', { type: 'geojson', data: emptyFC });
          map.addSource('turns', { type: 'geojson', data: emptyFC });
          map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 5, 16, 12] } });
          map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': ROUTE_BLUE, 'line-opacity': 0.45, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3, 16, 7] } });
          map.addLayer({ id: 'done-line', type: 'line', source: 'done', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': ROUTE_DONE, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3.5, 16, 8] } });
          map.addLayer({ id: 'turn-dots', type: 'circle', source: 'turns', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 6, 16, 11], 'circle-color': ['case', ['get', 'passed'], ROUTE_DONE, '#ffffff'], 'circle-stroke-color': ROUTE_DONE, 'circle-stroke-width': 2 } });
          map.addLayer({ id: 'turn-num', type: 'symbol', source: 'turns', layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 10, 9, 16, 12], 'text-allow-overlap': true }, paint: { 'text-color': ['case', ['get', 'passed'], '#ffffff', ROUTE_DONE] } });
          carRef.current?.addTo(map);
          setMapReady(true);
        });
      } catch {
        setMapError(true);
      }
    })();
    return () => {
      disposed = true;
      map?.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [centre.lat, centre.lng, centre.name]);

  const overview = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const pts: [number, number][] = coords.length > 1 ? coords.map(([lat, lng]) => [lng, lat]) : [[centre.lng, centre.lat]];
    (result?.points ?? []).forEach((p) => pts.push([p.lng, p.lat]));
    const lngs = pts.map((p) => p[0]);
    const lats = pts.map((p) => p[1]);
    if (pts.length < 2) {
      map.easeTo({ center: pts[0], zoom: 13.5, pitch: 0, bearing: 0, duration: 900 });
      return;
    }
    map.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: { top: 110, bottom: 40, left: 40, right: 40 }, pitch: 0, bearing: 0, duration: 900, maxZoom: 15.5 },
    );
  }, [coords, result, centre.lat, centre.lng]);

  // draw the route when it's ready
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    (map.getSource('route') as GeoJSONSource | undefined)?.setData(lineFC(coords));
    (map.getSource('done') as GeoJSONSource | undefined)?.setData(emptyFC);
    bearingRef.current = 0;
    if (coords.length > 1) carRef.current?.setLngLat([coords[0][1], coords[0][0]]);
    overview();
  }, [mapReady, coords, overview]);

  // turn markers, filled in as you pass them
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const fc: FC = {
      type: 'FeatureCollection',
      features: items
        .filter((it) => it.lat !== null && it.lng !== null)
        .map((it) => ({
          type: 'Feature',
          properties: { n: String(it.index + 1), passed: onMap && timing[it.index] <= pos + 1 && pos > 0 },
          geometry: { type: 'Point', coordinates: [it.lng as number, it.lat as number] },
        })),
    };
    (map.getSource('turns') as GeoJSONSource | undefined)?.setData(fc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, items, current]);

  // move the car and the driven line
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || coords.length < 2) return;
    const p = pointAt(coords, cum, pos);
    (map.getSource('done') as GeoJSONSource | undefined)?.setData(pos > 0 ? lineFC(sliceTo(coords, cum, pos)) : emptyFC);
    bearingRef.current = pos > 0 ? lerpAngle(bearingRef.current, p.bearing, 0.12) : p.bearing;
    carRef.current?.setLngLat([p.lng, p.lat]).setRotation(bearingRef.current);
    if (playing && follow) {
      map.jumpTo({ center: [p.lng, p.lat], bearing: bearingRef.current, zoom: Math.max(map.getZoom(), 15.3), pitch: 50 });
    }
  }, [pos, mapReady, coords, cum, playing, follow]);

  // ---------- playback loop ----------
  useEffect(() => {
    if (!playing || !onMap) return;
    let raf = 0;
    let last = performance.now();
    const mps = SPEEDS[speed].mps;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const np = Math.min(total, posRef.current + mps * dt);
      posRef.current = np;
      // speak a turn a few seconds before reaching it
      const lead = Math.max(60, mps * 3);
      const n = announced.current + 1;
      if (n < timing.length && np >= timing[n] - lead) {
        announced.current = n;
        speak(announcement(items, n));
      }
      setPos(np);
      if (np >= total) {
        setPlaying(false);
        setTimeout(() => {
          setFollow(true);
          overview();
        }, 600);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, onMap, speed, total, timing, items, speak, overview]);

  const play = () => {
    if (!onMap) return;
    if (posRef.current >= total) {
      posRef.current = 0;
      setPos(0);
      announced.current = -1;
    }
    if (announced.current < 0) {
      announced.current = 0;
      speak(`${announcement(items, 0)} ${items.length > 1 ? upcoming(items, 1, 0) : ''}`);
    }
    setFollow(true);
    setPlaying(true);
  };
  const pause = () => {
    setPlaying(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  };

  const jumpTo = useCallback(
    (i: number, say = true) => {
      const k = Math.max(0, Math.min(items.length - 1, i));
      setManualStep(k);
      if (onMap) {
        const d = timing[k];
        posRef.current = d;
        setPos(d);
        announced.current = k;
        const map = mapRef.current;
        if (map && !playing) {
          const p = pointAt(coords, cum, d);
          map.easeTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 15), duration: 700 });
        }
      } else if (items[k]?.lat !== null && mapRef.current) {
        mapRef.current.easeTo({ center: [items[k].lng as number, items[k].lat as number], zoom: 15.5, duration: 700 });
      }
      if (say) speak(announcement(items, k));
    },
    [items, onMap, timing, coords, cum, playing, speak],
  );

  // wake lock while reviewing parked
  useEffect(() => {
    if (!parked) return;
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {});
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setParked(false);
      if (e.key === 'ArrowRight') jumpTo(current + 1);
      if (e.key === 'ArrowLeft') jumpTo(current - 1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      lock?.release().catch(() => {});
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [parked, current, jumpTo]);

  const downloadGpx = () => {
    const pts = items
      .filter((it) => it.lat !== null)
      .map((it) => ({ lat: it.lat as number, lng: it.lng as number, label: `${it.index + 1}. ${instruction(it.step)}` }));
    const blob = new Blob([toGpx(`${centre.name}: ${route.name}`, coords, pts)], { type: 'application/gpx+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${route.id}.gpx`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const unplaced = result ? result.unplaced.length : 0;
  const nextItem = items[next];
  const toNext = timing[next] - pos;
  const testClass = route.test === 'G2' ? 'g2' : route.test === 'G' ? 'g' : 'unknown';

  const placedCount = items.filter((it) => it.at !== null).length;
  const tracedGmaps = onMap ? gmapsFromTrace(items, centre, route.former) : null;
  const gmapsUrl = (placedCount >= 3 ? tracedGmaps : null) ?? route.gmapsUrl ?? tracedGmaps;

  let status: React.ReactNode = null;
  if (trace.status === 'loading') status = (<><span className="spinner" /> Drawing the route from map data…</>);
  else if (trace.status === 'error') status = 'Map data didn’t load, so the turn list below is the guide for now.';
  else if (result && !onMap) status = 'We couldn’t draw this one on the map yet. The turn list still works.';
  else if (unplaced > 0) status = `${unplaced} ${unplaced === 1 ? 'turn isn’t' : 'turns aren’t'} on the map, so ${unplaced === 1 ? 'it’s' : 'they’re'} marked in the list.`;

  return (
    <div className="player" data-testid="route-player">
      <div className="player-map">
        <div ref={mapEl} className="map-gl" aria-label={`Map of ${route.name}`} role="region" />
        {mapError && (
          <div className="map-fallback">
            <p className="small">The interactive map needs WebGL, which this browser has turned off. The turn list and voice still work.</p>
          </div>
        )}
        <div className="player-overlay">
          {nextItem && (pos > 0 || playing) && (
            <div className="next-turn" aria-live="polite">
              <span className="arrow"><TurnIcon turn={nextItem.step.turn} size={26} /></span>
              <span>
                <span className="dist">{onMap ? (toNext < 40 ? 'Now' : formatDistance(Math.max(0, toNext))) : `Turn ${next + 1}`}</span>
                <br />
                <span className="what">{instruction(nextItem.step)}</span>
              </span>
            </div>
          )}
          {status && !mapError && <span className="map-status">{status}</span>}
        </div>
      </div>

      <div className="player-side">
        <div className="player-head">
          {routes.length > 1 && (
            <div className="route-tabs" role="tablist" aria-label="Choose a route">
              {routes.map((r, i) => (
                <button key={r.id} type="button" role="tab" className="chip" aria-selected={r.id === route.id} onClick={() => pickRoute(r.id)}>
                  {r.test === 'unknown' ? 'Route' : r.test} {routes.filter((x, j) => j <= i && x.test === r.test).length}
                </button>
              ))}
            </div>
          )}
          <h3>
            <span className={`badge ${testClass}`}>{route.test === 'unknown' ? 'Test not stated' : `${route.test} test`}</span>
            {route.name}
          </h3>
          <p className="small muted" style={{ margin: 0 }}>
            {items.length} turns{onMap ? ` · ${formatDistance(total)}` : ''}
            {route.former ? ' · starts at an older centre location' : ''}
          </p>
        </div>

        <div className="controls">
          <button type="button" className="icon-btn" onClick={() => jumpTo(current - 1)} aria-label="Previous turn"><SkipBack size={18} /></button>
          {onMap ? (
            <button type="button" className="play" onClick={playing ? pause : play} aria-label={playing ? 'Pause' : 'Play the route'}>
              {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" style={{ marginLeft: 3 }} />}
            </button>
          ) : null}
          <button type="button" className="icon-btn" onClick={() => jumpTo(current + 1)} aria-label="Next turn"><SkipForward size={18} /></button>
          <span className="spacer" />
          {onMap && (
            <div className="seg" role="group" aria-label="Playback speed">
              {SPEEDS.map((s, i) => (
                <button key={s.label} type="button" aria-pressed={speed === i} onClick={() => setSpeed(i)}>{s.label}</button>
              ))}
            </div>
          )}
          {voiceOk && (
            <button type="button" className="icon-btn" aria-pressed={voice} onClick={toggleVoice} aria-label={voice ? 'Turn voice off' : 'Turn voice on'} title="Spoken turns">
              {voice ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
          )}
          {onMap && (
            <>
              <button type="button" className="icon-btn" aria-pressed={follow} onClick={() => setFollow((f) => !f)} aria-label="Follow the car" title="Follow"><Crosshair size={18} /></button>
              <button type="button" className="icon-btn" onClick={() => { setFollow(false); overview(); }} aria-label="Show the whole route" title="Whole route"><Maximize2 size={18} /></button>
            </>
          )}
        </div>
        {onMap && (
          <div className="scrub">
            <label className="sr-only" htmlFor={`scrub-${route.id}`}>Position along the route</label>
            <input
              id={`scrub-${route.id}`}
              type="range"
              min={0}
              max={Math.round(total)}
              step={10}
              value={Math.round(pos)}
              onChange={(e) => {
                const d = Number(e.target.value);
                posRef.current = d;
                setPos(d);
                announced.current = timing.reduce((acc, t, i) => (t <= d ? i : acc), -1);
              }}
            />
            <div className="row"><span>{formatDistance(pos)}</span><span>{formatDistance(total)}</span></div>
          </div>
        )}

        <ol className="turns" aria-label="Turn by turn">
          {items.map((it, i) => (
            <li key={i} className={i === current ? 'current' : i < current ? 'done' : ''}>
              <button type="button" onClick={() => jumpTo(i)} aria-current={i === current ? 'step' : undefined}>
                <span className="ico"><TurnIcon turn={it.step.turn} /></span>
                <span className="txt">
                  <strong>{instruction(it.step)}</strong>
                  {it.step.note ? <span className="note">{it.step.note}</span> : null}
                  {onMap && it.at === null ? <span className="off">Not placed on the map</span> : null}
                </span>
                {onMap && it.at !== null ? <span className="km">{(it.at / 1000).toFixed(1)} km</span> : null}
              </button>
            </li>
          ))}
        </ol>

        <div className="handoff">
          {gmapsUrl && (
            <a className="btn small" href={gmapsUrl} target="_blank" rel="noopener nofollow">
              <Navigation size={16} /> Open in Google Maps <ExternalLink size={14} />
            </a>
          )}
          <button type="button" className="btn small secondary" onClick={() => { pause(); setParked(true); jumpTo(current, true); }}>
            <SquareParking size={16} /> Review while parked
          </button>
          {onMap && (
            <button type="button" className="btn small ghost" onClick={downloadGpx}><Download size={16} /> GPX</button>
          )}
          <p className="small muted" style={{ margin: '4px 0 0', display: 'flex', gap: 8 }}>
            <ShieldAlert size={16} style={{ flex: 'none', marginTop: 3 }} aria-hidden="true" />
            <span>
              Learn the route at home or as a passenger. Never hold or tap a phone while driving. On a practice drive, mount the phone before you leave, and with a G1 you need a fully licensed driver beside you.
            </span>
          </p>
        </div>
      </div>

      {parked && (
        <div className="parked" role="dialog" aria-modal="true" aria-label="Review the route while parked">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="small" style={{ color: '#b9c5d8' }}>Turn {current + 1} of {items.length} · {centre.name}</span>
            <button type="button" className="icon-btn" onClick={() => setParked(false)} aria-label="Close"><X size={20} /></button>
          </div>
          <div className="big">
            <span className="arrow"><TurnIcon turn={items[current]?.step.turn ?? 'straight'} size={64} /></span>
            <h2>{items[current] ? instruction(items[current].step) : ''}</h2>
            {items[current]?.step.note ? <p>{items[current].step.note}</p> : null}
            {items[current + 1] ? (
              <p className="small">
                Then: {instruction(items[current + 1].step)}
                {onMap && items[current + 1].at !== null && items[current].at !== null
                  ? ` (${distanceWords((items[current + 1].at as number) - (items[current].at as number)).replace(/^In /, '').replace(/^Now$/, 'right after')})`
                  : ''}
              </p>
            ) : (
              <p className="small">That’s the end of the route.</p>
            )}
          </div>
          <div className="bar">
            <button type="button" className="btn secondary" onClick={() => jumpTo(current - 1)} disabled={current === 0}><SkipBack size={20} /> Back</button>
            <button type="button" className="btn" onClick={() => jumpTo(current + 1)} disabled={current >= items.length - 1}>Next <SkipForward size={20} /></button>
          </div>
          <p className="small" style={{ color: '#8f9db3', textAlign: 'center' }}>For reviewing while parked or as a passenger. The screen stays on while this is open.</p>
        </div>
      )}
    </div>
  );
}
