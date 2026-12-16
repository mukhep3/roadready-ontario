import Link from 'next/link';
import { FIXED_CENTRES, REGIONS, REGION_LABEL, routeCounts, travelPointsFor, CENTRES_META } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import AdSlot from '@/components/AdSlot';

export const metadata = pageMeta({
  title: 'G2 and G Road Test Routes by DriveTest Centre',
  description: 'Reported G2 and G road test routes for Ontario DriveTest centres, with turn-by-turn streets, maps, route videos and examiner tips. Brampton, Mississauga, Toronto, Ottawa, Hamilton and more.',
  path: '/road-test-routes/',
});

export default function RoutesHub() {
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
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'Road test routes', href: '/road-test-routes/' }]} />
      <h1>Ontario G2 and G road test routes by DriveTest centre</h1>
      <p className="lead">
        {totals.routes} reported routes for {totals.centres} centres, {totals.traced} of them traced street by street. Pick your centre to see the map, the routes, videos of people driving them, and the spots examiners are reported to watch.
      </p>
      <div className="notice" role="note">
        DriveTest does not publish official routes, and examiners may use any route. These are routes other drivers and driving schools reported. We credit every source and mark how old it is.
      </div>

      {REGIONS.map((region, i) => {
        const list = FIXED_CENTRES.filter((c) => c.region === region).sort((a, b) => a.name.localeCompare(b.name));
        if (!list.length) return null;
        return (
          <section key={region}>
            <h2>{REGION_LABEL[region]}</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Centre</th><th>Reported routes</th><th>Tests</th></tr>
                </thead>
                <tbody>
                  {list.map((c) => {
                    const n = routeCounts(c.slug);
                    const tp = travelPointsFor(c.slug);
                    return (
                      <tr key={c.slug}>
                        <td>
                          <Link href={`/road-test-routes/${c.slug}/`}>{c.name}</Link>
                          {tp.length ? <div className="small muted">Also serves {tp.map((t) => t.name).join(', ')}</div> : null}
                        </td>
                        <td>{n.total ? `${n.total} (${n.traced} traced)` : <span className="muted">None yet</span>}</td>
                        <td className="small">{c.offersG ? 'G2 and G' : 'G2'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {i === 0 && <AdSlot name="routes-hub-after-gta" />}
          </section>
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
