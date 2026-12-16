import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CENTRES_META,
  FIXED_CENTRES,
  centreHasContent,
  getCentre,
  getCentreRoutes,
  getRouteGeometry,
  routeCounts,
  sortRoutes,
  travelPointsFor,
} from '@/lib/data';
import { distanceKm } from '@/lib/geo';
import { pageMeta } from '@/lib/seo';
import { absoluteUrl, SITE } from '@/lib/site';
import Breadcrumbs from '@/components/Breadcrumbs';
import RouteMap, { ROUTE_COLORS, type MapRoute } from '@/components/RouteMap';
import RouteCard from '@/components/RouteCard';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';

export const dynamicParams = false;

export function generateStaticParams() {
  return FIXED_CENTRES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCentre(slug);
  if (!c) return {};
  const n = routeCounts(slug);
  const tests = c.offersG ? 'G2 and G' : 'G2';
  return pageMeta({
    title: `${c.name} DriveTest ${tests === 'G2 and G' ? 'G2 & G' : 'G2'} Routes`,
    description: n.total
      ? `${n.total} reported ${tests} road test routes near the ${c.name} DriveTest centre (${c.address}), with turn-by-turn streets, a map, route videos and the spots examiners watch.`
      : `${c.name} DriveTest centre at ${c.address}: map, tests offered, nearby travel points and tips for the ${tests} road test.`,
    path: `/road-test-routes/${c.slug}/`,
    noindex: !centreHasContent(slug),
  });
}

export default async function CentrePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const centre = getCentre(slug);
  if (!centre || centre.type !== 'fixed') notFound();
  const research = getCentreRoutes(slug);
  const routes = research ? sortRoutes(research.routes) : [];
  const travel = travelPointsFor(slug);
  const path = `/road-test-routes/${slug}/`;
  const nearby = FIXED_CENTRES.filter((c) => c.slug !== slug)
    .map((c) => ({ c, d: distanceKm(centre, c) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);

  const colorFor = new Map<string, string>();
  const mapRoutes: MapRoute[] = [];
  routes.forEach((r) => {
    const g = getRouteGeometry(r.id);
    if (!g) return;
    const color = ROUTE_COLORS[mapRoutes.length % ROUTE_COLORS.length];
    colorFor.set(r.id, color);
    mapRoutes.push({ id: r.id, label: `${r.test} · ${r.name}`, color, coordinates: g.coordinates, waypoints: g.waypoints });
  });

  const g2 = routes.filter((r) => r.test === 'G2');
  const g = routes.filter((r) => r.test === 'G');
  const other = routes.filter((r) => r.test === 'unknown');
  const n = routeCounts(slug);

  const groups: { title: string; list: typeof routes; anchor: string }[] = [
    { title: `G2 road test routes (${g2.length})`, list: g2, anchor: 'g2-routes' },
    { title: `G road test routes (${g.length})`, list: g, anchor: 'g-routes' },
    { title: `Other reported routes (${other.length})`, list: other, anchor: 'other-routes' },
  ].filter((x) => x.list.length > 0);

  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'Road test routes', href: '/road-test-routes/' }, { name: centre.name, href: path }]} />
      <h1>{centre.name} DriveTest road test routes</h1>
      <p className="lead">
        {n.total
          ? `${n.total} reported routes near the ${centre.name} centre: ${n.traced} with the streets traced turn by turn and ${n.video} with a video of the drive.`
          : `Where the ${centre.name} centre is, what it offers, and how to prepare for your road test here.`}
      </p>

      <div className="notice" role="note">
        <strong>These are not official routes.</strong> DriveTest does not publish road test routes, and examiners can use any roads near the centre. Everything below was reported by people who took a test here or by driving schools, and some reports are several years old. Use them to get to know the area and its tricky spots.
      </div>

      <h2>Centre details</h2>
      <div className="card">
        <p style={{ marginTop: 0 }}>
          <strong>{centre.name} DriveTest Centre</strong>
          <br />
          {centre.address}, {centre.city}, ON {centre.postalCode}
        </p>
        <p className="small" style={{ marginBottom: 0 }}>
          <strong>Tests offered:</strong> {centre.services}. Hours and bookings change often, so check{' '}
          <a href="https://drivetest.ca/find-a-drivetest-centre/alphabetical_list/" target="_blank" rel="noopener">drivetest.ca</a> before you go.
        </p>
      </div>

      <h2>Map</h2>
      <RouteMap
        centre={{ name: centre.name, lat: centre.lat, lng: centre.lng, address: `${centre.address}, ${centre.city}` }}
        travelPoints={travel.map((t) => ({ name: `${t.name} (${t.services})`, lat: t.lat, lng: t.lng }))}
        routes={mapRoutes}
      />
      <p className="small muted">
        {mapRoutes.length
          ? `${mapRoutes.length} traced routes are drawn on the map in colour. `
          : routes.some((r) => r.traced)
            ? 'The map shows the centre. Each traced route below lists its turns and opens in Google Maps. '
            : ''}
        Centre location from DriveTest&apos;s own map link.
      </p>

      {travel.length > 0 && (
        <>
          <h2>Travel points served from {centre.name}</h2>
          <p>Examiners from this centre also run part-time testing at these locations on scheduled days:</p>
          <ul>
            {travel.map((t) => (
              <li key={t.slug}>
                <strong>{t.name}</strong>: {t.address}, {t.city}. {t.services}.
              </li>
            ))}
          </ul>
        </>
      )}

      {routes.length > 0 && (
        <nav aria-label="Route groups" className="small">
          Jump to: {groups.map((x, i) => (
            <span key={x.anchor}>{i > 0 && ' · '}<a href={`#${x.anchor}`}>{x.title}</a></span>
          ))}
        </nav>
      )}

      {groups.map((grp, gi) => (
        <section key={grp.anchor} id={grp.anchor}>
          <h2>{grp.title}</h2>
          {grp.list.map((r) => (
            <RouteCard key={r.id} route={r} centre={centre} color={colorFor.get(r.id)} hasGeometry={colorFor.has(r.id)} />
          ))}
          {gi === 0 && <AdSlot name="centre-between-route-groups" />}
        </section>
      ))}

      {research && research.examinerFocus.length > 0 && (
        <>
          <h2>What examiners are reported to check at {centre.name}</h2>
          <ul>
            {research.examinerFocus.map((f, i) => (
              <li key={i}>
                {f.point}{' '}
                <a className="small" href={f.source} target="_blank" rel="noopener nofollow">(source)</a>
              </li>
            ))}
          </ul>
        </>
      )}

      {routes.length === 0 && (
        <>
          <h2>No reported routes yet</h2>
          <p>
            We haven&apos;t found a reliable written or video route for {centre.name} yet. If you took your test here, you can{' '}
            <Link href={`/report-a-route/?centre=${centre.slug}`}>report your route</Link> to help the next person.
          </p>
        </>
      )}

      <h2>Preparing for your test here</h2>
      <p>
        Drive the roads around the centre at the same time of day as your booking, so traffic and school zones feel familiar. Practise the basics everywhere: full stops behind the line, shoulder checks before every lane change and turn, and steady speed in school and construction zones.
        {centre.offersG ? ' For the G test, get comfortable merging onto and leaving the nearest highway at full speed.' : ''}
      </p>
      <ul>
        <li><Link href="/g2-road-test/">G2 road test guide: what examiners score</Link></li>
        {centre.offersG && <li><Link href="/g-road-test/">G road test guide: highway driving and the highway declaration</Link></li>}
        <li><Link href={`/report-a-route/?centre=${centre.slug}`}>Report a route you drove at {centre.name}</Link></li>
      </ul>

      <AdSlot name="centre-bottom" />

      <h2>Nearby DriveTest centres</h2>
      <ul>
        {nearby.map(({ c, d }) => (
          <li key={c.slug}>
            <Link href={`/road-test-routes/${c.slug}/`}>{c.name}</Link> <span className="muted small">about {Math.round(d)} km away</span>
          </li>
        ))}
      </ul>

      <p className="small muted">
        Centre list and addresses from <a href={CENTRES_META.source} target="_blank" rel="noopener">drivetest.ca</a>, checked {CENTRES_META.retrieved}.
        {research ? ` Routes researched ${research.researchedAt}.` : ''} Spot something out of date? <Link href="/contact/">Tell us</Link>.
      </p>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'GovernmentOffice',
          name: `${centre.name} DriveTest Centre`,
          address: {
            '@type': 'PostalAddress',
            streetAddress: centre.address,
            addressLocality: centre.city,
            addressRegion: 'ON',
            postalCode: centre.postalCode,
            addressCountry: 'CA',
          },
          geo: { '@type': 'GeoCoordinates', latitude: centre.lat, longitude: centre.lng },
          url: absoluteUrl(path),
          description: `Road test centre. Page by ${SITE.name}, an independent study site not affiliated with DriveTest.`,
        }}
      />
    </div>
  );
}
