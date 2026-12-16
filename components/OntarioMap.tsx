'use client';
import { useEffect, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { PickerCentre } from '@/lib/routePages';
import { MAP_STYLE } from '@/lib/mapStyle';

/** Every DriveTest centre on one map, coloured by how much route help we have for it. */
export default function OntarioMap({ centres }: { centres: PickerCentre[] }) {
  const el = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let map: import('maplibre-gl').Map | null = null;
    let gone = false;
    import('maplibre-gl')
      .then((ml) => {
        if (gone || !el.current) return;
        map = new ml.Map({ container: el.current, style: MAP_STYLE, bounds: [[-83.2, 42.0], [-74.3, 46.9]], fitBoundsOptions: { padding: 20 }, attributionControl: { compact: true } });
        map.addControl(new ml.NavigationControl({ showCompass: false }), 'bottom-right');
        map.on('load', () => {
          if (!map) return;
          map.addSource('centres', {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: centres.map((c) => ({
                type: 'Feature',
                properties: { slug: c.slug, name: c.name, routes: c.routes, traced: c.traced, kind: c.traced ? 'mapped' : c.routes ? 'reported' : 'none' },
                geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
              })),
            },
          });
          map.addLayer({
            id: 'centres',
            type: 'circle',
            source: 'centres',
            paint: {
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, ['case', ['>', ['get', 'traced'], 0], 7, 5], 10, 11],
              'circle-color': ['match', ['get', 'kind'], 'mapped', '#2f66f5', 'reported', '#ffb020', '#9aa6b8'],
              'circle-stroke-color': '#ffffff',
              'circle-stroke-width': 2,
            },
          });
          map.addLayer({
            id: 'centre-labels',
            type: 'symbol',
            source: 'centres',
            minzoom: 6.5,
            layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-offset': [0, 1.2], 'text-anchor': 'top' },
            paint: { 'text-color': '#0f1b2d', 'text-halo-color': '#ffffff', 'text-halo-width': 1.5 },
          });
          const popup = new ml.Popup({ closeButton: false, offset: 10 });
          map.on('mouseenter', 'centres', () => map && (map.getCanvas().style.cursor = 'pointer'));
          map.on('mouseleave', 'centres', () => map && (map.getCanvas().style.cursor = ''));
          map.on('click', 'centres', (e) => {
            const f = e.features?.[0];
            if (!f || !map) return;
            const p = f.properties as { slug: string; name: string; routes: number; traced: number };
            const a = document.createElement('a');
            a.href = `/road-test-routes/${p.slug}/`;
            a.textContent = `${p.name}: ${p.routes ? `${p.routes} routes` : 'tips and map'} →`;
            a.style.fontWeight = '650';
            popup.setLngLat((f.geometry as GeoJSON.Point).coordinates as [number, number]).setDOMContent(a).addTo(map);
          });
        });
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      map?.remove();
    };
  }, [centres]);
  if (failed) return null;
  return (
    <div>
      <div ref={el} className="mini-map" style={{ height: 460 }} role="region" aria-label="Map of Ontario DriveTest centres" />
      <div className="chips small" style={{ marginTop: 10 }}>
        <span className="fact"><span style={{ width: 10, height: 10, borderRadius: 5, background: '#2f66f5', display: 'inline-block' }} /> Routes on the map</span>
        <span className="fact"><span style={{ width: 10, height: 10, borderRadius: 5, background: '#ffb020', display: 'inline-block' }} /> Reported routes or videos</span>
        <span className="fact"><span style={{ width: 10, height: 10, borderRadius: 5, background: '#9aa6b8', display: 'inline-block' }} /> No routes yet</span>
      </div>
    </div>
  );
}
