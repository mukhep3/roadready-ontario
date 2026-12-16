import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MapPin, TriangleAlert } from 'lucide-react';
import { FIXED_CENTRES, fact, getCentre, routeCounts } from '@/lib/data';
import { distanceKm } from '@/lib/geo';
import { centreRouteData, testPageParams, TEST_OF, type TestSlug } from '@/lib/routePages';
import { pageMeta } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CentreRoutesView from '@/components/CentreRoutesView';
import CentreMap from '@/components/CentreMap';
import AdSlot from '@/components/AdSlot';
import Faq from '@/components/Faq';
import { Fact, FactList } from '@/components/Fact';
import Reveal from '@/components/Reveal';

export const dynamicParams = false;

export function generateStaticParams() {
  return testPageParams();
}

type P = { params: Promise<{ slug: string; test: string }> };

function load(slug: string, test: string) {
  const centre = getCentre(slug);
  if (!centre || centre.type !== 'fixed' || (test !== 'g2' && test !== 'g')) return null;
  const t = test as TestSlug;
  if ((t === 'g2' && !centre.offersG2) || (t === 'g' && !centre.offersG)) return null;
  return { centre, t, T: TEST_OF[t] };
}

export async function generateMetadata({ params }: P) {
  const { slug, test } = await params;
  const x = load(slug, test);
  if (!x) return {};
  const d = centreRouteData(x.centre, x.t);
  return pageMeta({
    title: `${x.centre.name} ${x.T} Road Test Routes${d.playable.length ? ' (Map + Voice)' : ''}`,
    description: d.routes.length
      ? `${d.routes.length} reported ${x.T} road test route${d.routes.length === 1 ? '' : 's'} for the ${x.centre.name} DriveTest centre. Play each one on a map with spoken turn-by-turn directions, quiz yourself on the turns, and learn the tricky spots.`
      : `How to prepare for the ${x.T} road test at the ${x.centre.name} DriveTest centre (${x.centre.address}): what the test covers, local tips and the nearest reported routes.`,
    path: `/road-test-routes/${slug}/${test}/`,
    noindex: d.routes.length === 0,
  });
}

export default async function TestPage({ params }: P) {
  const { slug, test } = await params;
  const x = load(slug, test);
  if (!x) notFound();
  const { centre, t, T } = x;
  const d = centreRouteData(centre, t);
  const base = `/road-test-routes/${slug}/`;
  const other: TestSlug = t === 'g2' ? 'g' : 'g2';
  const otherOffered = other === 'g' ? centre.offersG : centre.offersG2;
  const nearbyWithRoutes = FIXED_CENTRES.filter((c) => c.slug !== slug && centreRouteData(c, t).routes.length > 0)
    .map((c) => ({ c, km: distanceKm(centre, c) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 4);
  const lengthFact = fact('g2-road-test-length');

  const faq = [
    {
      q: `Does DriveTest publish the ${T} routes for ${centre.name}?`,
      a: `No. DriveTest doesn't publish road test routes, and examiners can choose any roads near the centre. The routes here were reported by people who took the test and by driving schools, so treat them as practice for the area.`,
    },
    {
      q: `How long is the ${T} road test?`,
      a: lengthFact.statement,
    },
    {
      q: `Can I use this route player while I drive?`,
      a: `No. Learn the route at home or as a passenger. Holding or using a hand-held phone while driving is illegal in Ontario, even at a red light. If you do a practice drive, use Open in Google Maps on a phone mounted before you set off, and with a G1 you need a fully licensed driver beside you.`,
    },
    {
      q: t === 'g' ? `Which highway is used on the G test at ${centre.name}?` : `What should I practise for the G2 test at ${centre.name}?`,
      a:
        t === 'g'
          ? d.manoeuvres.some((m) => /highway|expressway|merge|exit/i.test(m))
            ? `Reports for this centre mention: ${d.manoeuvres.filter((m) => /highway|expressway|merge|exit|transfer/i.test(m)).join(', ')}. Practise merging at full speed and leaving the highway smoothly.`
            : `We don't have a reliable report of the highway used from ${centre.name}. Practise on the nearest highway posted at 80 km/h or more, and keep a record of your trips for the highway declaration.`
          : `Turns at busy intersections, lane changes with shoulder checks, full stops behind the line, and steady speed through school zones.${d.manoeuvres.length ? ` Reports here mention: ${d.manoeuvres.join(', ')}.` : ''}`,
    },
  ];

  return (
    <div className="container page-wide">
      <Breadcrumbs
        items={[
          { name: 'Road test routes', href: '/road-test-routes/' },
          { name: centre.name, href: base },
          { name: `${T} test`, href: `${base}${t}/` },
        ]}
      />
      <span className="eyebrow" style={{ marginTop: 10 }}><MapPin size={14} /> {centre.address}, {centre.city}</span>
      <h1>{centre.name} {T} road test <span className="serif">routes</span></h1>
      <p className="lead" style={{ marginTop: 0 }}>
        {d.playable.length
          ? `${d.playable.length} reported ${T} route${d.playable.length === 1 ? '' : 's'} you can play on the map with spoken turns${d.videos.length ? `, plus ${d.videos.length} video${d.videos.length === 1 ? '' : 's'} of the drive` : ''}.`
          : d.routes.length
            ? `${d.routes.length} reported ${T} route${d.routes.length === 1 ? '' : 's'} from ${centre.name}${d.videos.length ? ', with videos of the drive' : ''}.`
            : `We don't have a reported ${T} route for ${centre.name} yet. Here's how to prepare, and the nearest centres that do have routes.`}
      </p>
      <div className="chips" style={{ marginBottom: 14 }}>
        <Link className="chip" href={base}><ArrowLeft size={14} /> All {centre.name} routes</Link>
        {otherOffered && <Link className="chip" href={`${base}${other}/`}>{TEST_OF[other]} test at {centre.name}</Link>}
        <Link className="chip" href={t === 'g2' ? '/g2-road-test/' : '/g-road-test/'}>{T} test guide</Link>
      </div>

      <div className="notice" role="note">
        <TriangleAlert size={18} aria-hidden="true" />
        <p>
          <strong>Not official routes.</strong> Examiners can use any roads near the centre. These were reported by test-takers and driving schools, so use them to learn the area, its turns and tricky spots.
        </p>
      </div>

      <CentreRoutesView centre={centre} test={t} />

      {d.playable.length === 0 && (
        <section>
          <h2>The {centre.name} centre</h2>
          <CentreMap centre={{ name: centre.name, lat: centre.lat, lng: centre.lng }} />
        </section>
      )}

      <Reveal>
        <section>
          <h2>What the {T} test checks</h2>
          {t === 'g2' ? (
            <FactList ids={['g2-road-test-content', 'g2-road-test-length', 'l2-parallel-park', 'road-test-what-to-bring']} />
          ) : (
            <FactList ids={['g-road-test-content', 'g-test-highway-declaration', 'l2-observation', 'road-test-what-to-bring']} />
          )}
          <p className="small"><Fact id="road-test-no-aids" /></p>
        </section>
      </Reveal>

      <AdSlot name={`test-${t}-bottom`} />

      {nearbyWithRoutes.length > 0 && (
        <section>
          <h2>Nearby centres with {T} routes</h2>
          <div className="centre-cards">
            {nearbyWithRoutes.map(({ c, km }) => (
              <Link key={c.slug} href={`/road-test-routes/${c.slug}/${t}/`} className="card card-link centre-card">
                <strong>{c.name}</strong>
                <span className="sub">About {Math.round(km)} km away · {routeCounts(c.slug).total} routes</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Faq items={faq} />
    </div>
  );
}
