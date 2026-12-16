'use client';
import { useEffect, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MAP_STYLE } from '@/lib/mapStyle';

/** Small map of a centre and the travel points it serves. */
export default function CentreMap({ centre, points = [] }: { centre: { name: string; lat: number; lng: number }; points?: { name: string; lat: number; lng: number }[] }) {
  const el = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let map: import('maplibre-gl').Map | null = null;
    let gone = false;
    import('maplibre-gl')
      .then((ml) => {
        if (gone || !el.current) return;
        map = new ml.Map({ container: el.current, style: MAP_STYLE, center: [centre.lng, centre.lat], zoom: 13, attributionControl: { compact: true } });
        map.addControl(new ml.NavigationControl({ showCompass: false }), 'bottom-right');
        const pin = document.createElement('div');
        pin.className = 'map-centre-pin';
        new ml.Marker({ element: pin }).setLngLat([centre.lng, centre.lat]).setPopup(new ml.Popup({ offset: 14 }).setText(`${centre.name} DriveTest centre`)).addTo(map);
        for (const p of points) {
          const d = document.createElement('div');
          d.className = 'map-dot';
          d.style.background = '#ffb020';
          new ml.Marker({ element: d }).setLngLat([p.lng, p.lat]).setPopup(new ml.Popup({ offset: 10 }).setText(p.name)).addTo(map);
        }
        if (points.length) {
          const lngs = [centre.lng, ...points.map((p) => p.lng)], lats = [centre.lat, ...points.map((p) => p.lat)];
          map.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], { padding: 50, maxZoom: 13, duration: 0 });
        }
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      map?.remove();
    };
  }, [centre.lat, centre.lng, centre.name, points]);
  if (failed) return null;
  return <div ref={el} className="mini-map" data-testid="centre-map" role="region" aria-label={`Map of the ${centre.name} DriveTest centre`} />;
}
