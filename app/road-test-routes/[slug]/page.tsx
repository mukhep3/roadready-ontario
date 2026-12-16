import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Building2, MapPin, Route as RouteIcon, TriangleAlert } from 'lucide-react';
import { CENTRES_META, FIXED_CENTRES, centreHasContent, getCentre, routeCounts, travelPointsFor } from '@/lib/data';
import { distanceKm } from '@/lib/geo';
import { centreRouteData } from '@/lib/routePages';
import { pageMeta } from '@/lib/seo';
import { absoluteUrl, SITE } from '@/lib/site';
import Breadcrumbs from '@/components/Breadcrumbs';
import CentreRoutesView from '@/components/CentreRoutesView';
import CentreMap from '@/components/CentreMap';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import Reveal from '@/components/Reveal';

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
      ? `${n.total} reported ${tests} road test routes near the ${c.name} DriveTest centre (${c.address}). Play them on a map with spoken turns, quiz yourself, and see the spots examiners watch.`
      : `${c.name} DriveTest centre at ${c.address}: map, tests offered, nearby centres and tips for the ${tests} road test.`,
    path: `/road-test-routes/${c.slug}/`,
    noindex: !centreHasContent(slug),
  });
}

export default async function CentrePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const centre = getCentre(slug);
  if (!centre || centre.type !== 'fixed') notFound();
  const travel = travelPointsFor(slug);
  const d = centreRouteData(centre);
  const n = routeCounts(slug);
  const path = `/road-test-routes/${slug}/`;
  const nearby = FIXED_CENTRES.filter((c) => c.slug !== slug)
    .map((c) => ({ c, d: distanceKm(centre, c), n: routeCounts(c.slug) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 6);
  const g2n = d.all.filter((r) => r.test === 'G2').length;
  const gn = d.all.filter((r) => r.test === 'G').length;

  return (
    <div className="container page-wide">
      <Breadcrumbs items={[{ name: 'Road test routes', href: '/road-test-routes/' }, { name: centre.name, href: path }]} />
      <div className="centre-head">
        <div>
          <span className="eyebrow"><MapPin size={14} /> {centre.city} DriveTest centre</span>
          <h1>{centre.name} road test <span className="serif">routes</span></h1>
          <p className="lead" style={{ margin: 0 }}>
            {n.total
              ? `${n.total} reported routes near the ${centre.name} centre. ${d.playable.length ? `Play ${d.playable.length === 1 ? 'one' : `all ${d.playable.length}`} on the map with spoken turns, then quiz yourself.` : 'Watch them driven and learn the tricky spots.'}`
              : `Where the ${centre.name} centre is, what it offers, and how to prepare for your road test here.`}
          </p>
          <div className="facts">
            <span className="fact"><Building2 size={15} /> {centre.address}, {centre.city}</span>
            <span className="fact"><RouteIcon size={15} /> {centre.offersG ? 'G2 and G tests' : 'G2 tests'}</span>
          </div>
        </div>
      </div>

      {(centre.offersG2 || centre.offersG) && (
        <div className="test-cards">
          {centre.offersG2 && (
            <Link className="test-card g2" href={`${path}g2/`}>
              <h3>G2 road test at {centre.name}</h3>
              <p>{g2n ? `${g2n} reported G2 route${g2n === 1 ? '' : 's'}` : 'Tips and the nearest reported routes'}, city driving, what examiners score.</p>
              <span className="go"><ArrowRight size={18} /></span>
            </Link>
          )}
          {centre.offersG && (
            <Link className="test-card g" href={`${path}g/`}>
              <h3>G road test at {centre.name}</h3>
              <p>{gn ? `${gn} reported G route${gn === 1 ? '' : 's'}` : 'Tips and the nearest reported routes'}, with the highway section.</p>
              <span className="go"><ArrowRight size={18} /></span>
            </Link>
          )}
        </div>
      )}

      <div className="notice" role="note" style={{ marginTop: 18 }}>
        <TriangleAlert size={18} aria-hidden="true" />
        <p>
          <strong>These are not official routes.</strong> DriveTest doesn&apos;t publish road test routes, and examiners can use any roads near the centre. Everything here was reported by people who took a test or by driving schools, and some reports are a few years old. Use them to learn the area and its tricky spots.
        </p>
      </div>

      <CentreRoutesView centre={centre} />

      {d.playable.length === 0 && (
        <section>
          <h2>Map</h2>
          <CentreMap centre={{ name: centre.name, lat: centre.lat, lng: centre.lng }} points={travel.map((t) => ({ name: `${t.name} (${t.services})`, lat: t.lat, lng: t.lng }))} />
        </section>
      )}

      {travel.length > 0 && (
        <section>
          <h2>Travel points served from {centre.name}</h2>
          <p>Examiners from this centre also run part-time testing at these locations on scheduled days:</p>
          <ul>
            {travel.map((t) => (
              <li key={t.slug}><strong>{t.name}</strong>: {t.address}, {t.city}. {t.services}.</li>
            ))}
          </ul>
        </section>
      )}

      {d.all.length === 0 && (
        <section>
          <h2>No reported routes yet</h2>
          <p>
            We haven&apos;t found a reliable written or video route for {centre.name} yet. If you took your test here, you can{' '}
            <Link href={`/report-a-route/?centre=${centre.slug}`}>report your route</Link> to help the next person.
          </p>
        </section>
      )}

      <Reveal>
        <section>
          <h2>Preparing for your test here</h2>
          <p>
            Drive the roads around the centre at the same time of day as your booking, so traffic and school zones feel familiar. Practise the basics everywhere: full stops behind the line, shoulder checks before every lane change and turn, and steady speed in school and construction zones.
            {centre.offersG ? ' For the G test, get comfortable merging onto and leaving the nearest highway at full speed.' : ''}
          </p>
          <div className="card small">
            <strong>{centre.name} DriveTest Centre</strong>
            <br />
            {centre.address}, {centre.city}, ON {centre.postalCode}
            <br />
            <strong>Tests offered:</strong> {centre.services}. Hours and bookings change often, so check{' '}
            <a href="https://drivetest.ca/find-a-drivetest-centre/alphabetical_list/" target="_blank" rel="noopener">drivetest.ca</a> before you go.
          </div>
        </section>
      </Reveal>

      <AdSlot name="centre-bottom" />

      <section>
        <h2>Nearby DriveTest centres</h2>
        <div className="centre-cards">
          {nearby.map(({ c, d: km, n: cn }) => (
            <Link key={c.slug} href={`/road-test-routes/${c.slug}/`} className="card card-link centre-card">
              <strong>{c.name}</strong>
              <span className="sub">About {Math.round(km)} km away</span>
              <div className="tags">{cn.total ? <span className="badge traced">{cn.total} routes</span> : <span className="badge unknown">No routes yet</span>}</div>
            </Link>
          ))}
        </div>
      </section>

      <p className="small muted" style={{ marginTop: 28 }}>
        Centre list and addresses from <a href={CENTRES_META.source} target="_blank" rel="noopener">drivetest.ca</a>, checked {CENTRES_META.retrieved}.
        {d.research ? ` Routes researched ${d.research.researchedAt}.` : ''} Spot something out of date? <Link href="/contact/">Tell us</Link>.
      </p>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'GovernmentOffice',
          name: `${centre.name} DriveTest Centre`,
          address: { '@type': 'PostalAddress', streetAddress: centre.address, addressLocality: centre.city, addressRegion: 'ON', postalCode: centre.postalCode, addressCountry: 'CA' },
          geo: { '@type': 'GeoCoordinates', latitude: centre.lat, longitude: centre.lng },
          url: absoluteUrl(path),
          description: `Road test centre. Page by ${SITE.name}, an independent study site not affiliated with DriveTest.`,
        }}
      />
    </div>
  );
}

