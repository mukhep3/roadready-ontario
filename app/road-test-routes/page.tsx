import Link from 'next/link';
import { TriangleAlert } from 'lucide-react';
import { FIXED_CENTRES, REGIONS, REGION_LABEL, routeCounts, travelPointsFor, CENTRES_META } from '@/lib/data';
import { pickerCentres } from '@/lib/routePages';
import { pageMeta } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import AdSlot from '@/components/AdSlot';
import CentrePicker from '@/components/CentrePicker';
import OntarioMap from '@/components/OntarioMap';
import Reveal from '@/components/Reveal';

export const metadata = pageMeta({
  title: 'G2 and G Road Test Routes by DriveTest Centre',
  description: 'Reported G2 and G road test routes for Ontario DriveTest centres, played on a map with spoken turn-by-turn directions, plus route quizzes, videos and examiner tips. Brampton, Mississauga, Toronto, Ottawa, Hamilton and more.',
  path: '/road-test-routes/',
});

export default function RoutesHub() {
  const centres = pickerCentres();
  const totals = FIXED_CENTRES.reduce(
    (acc, c) => {
      const n = routeCounts(c.slug);
      acc.routes += n.total;
      acc.traced += n.traced;
      if (n.total) acc.centres += 1;
      return acc;
    },
    { routes: 0, traced: 0, centres: 0 },
  );
  return (
    <div className="container page-wide">
      <Breadcrumbs items={[{ name: 'Road test routes', href: '/road-test-routes/' }]} />
      <header className="page-head">
        <span className="eyebrow">Every DriveTest centre</span>
        <h1>Ontario G2 and G road test <span className="serif">routes</span></h1>
        <p className="lead">
          {totals.routes} reported routes for {totals.centres} DriveTest centres, {totals.traced} of them street by street so you can play them on a map with spoken turns.
        </p>
      </header>
      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr)', gap: 20 }}>
        <div style={{ maxWidth: 620 }}>
          <CentrePicker centres={centres} autoFocus />
        </div>
        <div className="notice" role="note">
          <TriangleAlert size={18} aria-hidden="true" />
          <p>DriveTest doesn&apos;t publish official routes, and examiners may use any route. These are routes other drivers and driving schools reported. We credit every source and say how old it is.</p>
        </div>
      </div>

      <h2>All centres on the map</h2>
      <OntarioMap centres={centres} />

      {REGIONS.map((region, i) => {
        const list = FIXED_CENTRES.filter((c) => c.region === region).sort((a, b) => routeCounts(b.slug).traced - routeCounts(a.slug).traced || a.name.localeCompare(b.name));
        if (!list.length) return null;
        return (
          <Reveal key={region}>
            <section>
              <h2>{REGION_LABEL[region]}</h2>
              <div className="centre-cards">
                {list.map((c) => {
                  const n = routeCounts(c.slug);
                  const tp = travelPointsFor(c.slug);
                  return (
                    <Link key={c.slug} href={`/road-test-routes/${c.slug}/`} className="card card-link centre-card">
                      <strong>{c.name}</strong>
                      <span className="sub">{c.city}{tp.length ? ` · also serves ${tp.map((t) => t.name).join(', ')}` : ''}</span>
                      <div className="tags">
                        {n.traced ? <span className="badge traced">{n.traced} on the map</span> : null}
                        {n.total ? <span className="badge video">{n.total} reported</span> : <span className="badge unknown">No routes yet</span>}
                        <span className="badge g2">G2</span>
                        {c.offersG ? <span className="badge g">G</span> : null}
                      </div>
                    </Link>
                  );
                })}
              </div>
              {i === 0 && <AdSlot name="routes-hub-after-gta" />}
            </section>
          </Reveal>
        );
      })}

      <h2>Took your road test recently?</h2>
      <p>
        <Link href="/report-a-route/">Report your route</Link> and help the next person. We check every report before adding it.
      </p>
      <p className="small muted">
        Centre list from <a href={CENTRES_META.source} target="_blank" rel="noopener">drivetest.ca</a>, checked {CENTRES_META.retrieved}.
      </p>
    </div>
  );
}
