'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LocateFixed, MapPin, Search, ChevronRight } from 'lucide-react';
import type { PickerCentre } from '@/lib/routePages';
import { distanceKm } from '@/lib/geo';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

export default function CentrePicker({ centres, autoFocus = false }: { centres: PickerCentre[]; autoFocus?: boolean }) {
  const [q, setQ] = useState('');
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [active, setActive] = useState(0);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && window.matchMedia('(min-width: 900px)').matches) input.current?.focus();
  }, [autoFocus]);

  const results = useMemo(() => {
    const n = norm(q);
    let list = centres.map((c) => ({ c, km: here ? distanceKm(here, c) : null }));
    if (n) {
      const compact = n.replace(/ /g, '');
      list = list
        .map((x) => {
          const name = norm(x.c.name), city = norm(x.c.city), postal = x.c.postal.toLowerCase().replace(/ /g, '');
          let score = 0;
          if (name.startsWith(n) || city.startsWith(n)) score = 3;
          else if (name.includes(n) || city.includes(n)) score = 2;
          else if (compact.length >= 3 && postal.startsWith(compact.slice(0, 3))) score = 2;
          else if (n.split(' ').every((w) => name.includes(w) || city.includes(w))) score = 1;
          return { ...x, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || (a.km ?? 0) - (b.km ?? 0) || b.c.routes - a.c.routes);
    } else if (here) {
      list.sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
    } else {
      list.sort((a, b) => b.c.traced - a.c.traced || b.c.routes - a.c.routes);
    }
    return list.slice(0, n ? 8 : 6);
  }, [q, here, centres]);

  useEffect(() => setActive(0), [q, here]);

  const locate = () => {
    if (!('geolocation' in navigator)) {
      setLocError('This browser can’t share your location.');
      return;
    }
    setLocating(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setHere({ lat: p.coords.latitude, lng: p.coords.longitude });
        setQ('');
        setLocating(false);
      },
      () => {
        setLocError('Location wasn’t shared, so type your city instead.');
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  };

  return (
    <div className="picker" data-testid="centre-picker">
      <label htmlFor="centre-search" className="sr-only">Find your DriveTest centre</label>
      <div className="picker-input">
        <Search size={20} aria-hidden="true" color="#627089" />
        <input
          ref={input}
          id="centre-search"
          type="search"
          autoComplete="off"
          placeholder="Centre, city or postal code"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === 'Enter' && results[active]) router.push(`/road-test-routes/${results[active].c.slug}/`);
          }}
          role="combobox"
          aria-expanded="true"
          aria-controls="centre-results"
          aria-activedescendant={results[active] ? `opt-${results[active].c.slug}` : undefined}
        />
        <button type="button" className="btn small ghost" onClick={locate} disabled={locating} title="Use my location">
          <LocateFixed size={16} /> <span>{locating ? 'Finding…' : 'Near me'}</span>
        </button>
      </div>
      <ul className="picker-results" id="centre-results" role="listbox" aria-label="DriveTest centres">
        {results.map(({ c, km }, i) => (
          <li key={c.slug} id={`opt-${c.slug}`} role="option" aria-selected={i === active} className={c.routes ? 'has' : ''}>
            <Link href={`/road-test-routes/${c.slug}/`} data-active={i === active} onMouseEnter={() => setActive(i)}>
              <span className="pin"><MapPin size={18} /></span>
              <span className="meta">
                <strong>{c.name}</strong>
                <span>
                  {km !== null ? `${km < 10 ? km.toFixed(1) : Math.round(km)} km away · ` : ''}
                  {c.routes ? `${c.routes} reported route${c.routes === 1 ? '' : 's'}${c.traced ? `, ${c.traced} on the map` : ''}` : 'No routes yet, tips and map'}
                </span>
              </span>
              <ChevronRight size={18} color="#9aa6b8" aria-hidden="true" />
            </Link>
          </li>
        ))}
        {results.length === 0 && <li className="small muted" style={{ padding: 10 }}>No centre matches “{q}”. Try the city name, like Brampton or Ottawa.</li>}
      </ul>
      <div className="picker-foot">
        <span>{locError || (here ? 'Sorted by distance from you' : q ? `${results.length} match${results.length === 1 ? '' : 'es'}` : 'Centres with the most mapped routes')}</span>
        <Link href="/road-test-routes/">All {centres.length} centres</Link>
      </div>
    </div>
  );
}
