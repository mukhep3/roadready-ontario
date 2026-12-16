'use client';
import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

export interface MapRoute {
  id: string;
  label: string;
  color: string;
  coordinates: [number, number][];
  waypoints: { lat: number; lng: number; label: string }[];
}

interface Props {
  centre: { name: string; lat: number; lng: number; address: string };
  travelPoints?: { name: string; lat: number; lng: number }[];
  routes?: MapRoute[];
  height?: number;
}

export const ROUTE_COLORS = ['#d7263d', '#1b998b', '#6a4c93', '#f46036', '#2e86ab', '#c5283d'];

/** Leaflet + OpenStreetMap map, created only when it scrolls into view. */
export default function RouteMap({ centre, travelPoints = [], routes = [], height }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'idle' | 'ready' | 'error'>('idle');

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    let map: import('leaflet').Map | undefined;
    let cancelled = false;

    async function init() {
      try {
        const L = (await import('leaflet')).default;
        if (cancelled || !node) return;
        map = L.map(node, { scrollWheelZoom: false, tap: true } as import('leaflet').MapOptions);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        const bounds = L.latLngBounds([[centre.lat, centre.lng]]);
        L.circleMarker([centre.lat, centre.lng], { radius: 10, color: '#08356f', weight: 3, fillColor: '#f2a900', fillOpacity: 1 })
          .addTo(map)
          .bindPopup(`<strong>${escapeHtml(centre.name)} DriveTest</strong><br>${escapeHtml(centre.address)}`);

        for (const t of travelPoints) {
          L.circleMarker([t.lat, t.lng], { radius: 7, color: '#08356f', weight: 2, fillColor: '#ffffff', fillOpacity: 1 })
            .addTo(map)
            .bindPopup(`<strong>${escapeHtml(t.name)}</strong><br>Travel point`);
          bounds.extend([t.lat, t.lng]);
        }

        for (const r of routes) {
          if (r.coordinates.length > 1) {
            L.polyline(r.coordinates, { color: r.color, weight: 5, opacity: 0.85 }).addTo(map).bindTooltip(escapeHtml(r.label), { sticky: true });
            r.coordinates.forEach((c) => bounds.extend(c));
          }
          r.waypoints.forEach((w, i) => {
            L.circleMarker([w.lat, w.lng], { radius: 6, color: r.color, weight: 2, fillColor: '#fff', fillOpacity: 1 })
              .addTo(map!)
              .bindTooltip(`${i + 1}. ${escapeHtml(w.label)}`);
          });
        }

        if (routes.some((r) => r.coordinates.length > 1) || travelPoints.length) {
          map.fitBounds(bounds.pad(0.12));
        } else {
          map.setView([centre.lat, centre.lng], 14);
        }
        node.dataset.mapReady = 'true';
        setStatus('ready');
      } catch {
        setStatus('error');
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          init();
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(node);
    return () => {
      cancelled = true;
      io.disconnect();
      map?.remove();
    };
  }, [centre, travelPoints, routes]);

  return (
    <div className="map-wrap">
      <div ref={el} className="map" style={height ? { height } : undefined} data-testid="route-map" role="region" aria-label={`Map of the ${centre.name} DriveTest area`} />
      {status === 'error' && (
        <p className="map-fallback">The map could not load. The address is {centre.address}.</p>
      )}
    </div>
  );
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
