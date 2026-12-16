import Link from 'next/link';
import { AudioLines, ListChecks, Map as MapIcon, Navigation, SquareParking, Video } from 'lucide-react';
import { ALL_QUESTIONS, QUESTION_SETS, FIXED_CENTRES, allCentreRoutes, fact, SIGNS } from '@/lib/data';
import { MOCK_TEST_COUNT } from '@/lib/quiz';
import { pickerCentres } from '@/lib/routePages';
import { SITE, absoluteUrl } from '@/lib/site';
import { pageMeta } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import AdSlot from '@/components/AdSlot';
import CentrePicker from '@/components/CentrePicker';
import HeroArt from '@/components/HeroArt';
import Reveal from '@/components/Reveal';

export const metadata = pageMeta({
  title: `G2 & G Road Test Routes Ontario, With Map and Voice | ${SITE.name}`,
  description: `Practise your Ontario G2 or G road test route before test day: reported routes for DriveTest centres, played on a map with spoken turn-by-turn directions, route quizzes, plus ${ALL_QUESTIONS.length} free G1 practice questions.`,
  path: '/',
  absoluteTitle: true,
});

export default function Home() {
  const centres = pickerCentres();
  const research = allCentreRoutes();
  const totalRoutes = research.reduce((n, r) => n + r.routes.length, 0);
  const mapped = research.reduce((n, r) => n + r.routes.filter((x) => x.traced && x.steps.length > 1).length, 0);
  const faqs = [
    { q: 'Does DriveTest publish G2 and G road test routes?', a: 'No. DriveTest does not publish official routes and examiners can use any roads near the centre. The routes on this site were reported by people who took the test or by driving schools, and we credit each source.' },
    { q: 'Can I use the route player while I drive?', a: 'Learn the route at home or as a passenger. Using a hand-held phone while driving is illegal in Ontario. For a practice drive, open the route in Google Maps on a phone mounted before you leave, and with a G1 you need a fully licensed driver beside you.' },
    { q: 'Are these the real G1 test questions?', a: 'No. Nobody outside the ministry has the real questions. Ours are written in our own words from the Official MTO Driver’s Handbook and cover the same topics, with an explanation for every answer.' },
    { q: 'How long do I need to wait between G1 and G2?', a: fact('g1-time-before-g2-test').statement },
  ];
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Ontario G2 and G road tests</span>
            <h1>Drive your test route <em>before</em> test day</h1>
            <p>Find your DriveTest centre, then play reported routes on a map with spoken turns, quiz yourself on the tricky spots, and open the route in Google Maps for a practice drive.</p>
            <div style={{ marginTop: 22, maxWidth: 540 }}>
              <CentrePicker centres={centres} autoFocus />
            </div>
            <div className="stat-row">
              <div className="stat"><b>{FIXED_CENTRES.length}</b><span>DriveTest centres</span></div>
              <div className="stat"><b>{totalRoutes}</b><span>reported routes</span></div>
              <div className="stat"><b>{mapped}</b><span>with turn-by-turn</span></div>
            </div>
          </div>
          <div className="hero-art"><HeroArt /></div>
        </div>
      </section>

      <div className="container">
        <Reveal>
          <h2>Everything for the route, in one place</h2>
          <div className="feature-grid">
            <div className="card feature"><span className="ic"><MapIcon size={22} /></span><h3>Watch it drawn on the map</h3><p>Each route plays on a live map, turn by turn, so you can see where every turn and school zone is.</p></div>
            <div className="card feature"><span className="ic"><AudioLines size={22} /></span><h3>Hear every turn</h3><p>“In 300 metres, turn left onto Steeles Avenue East.” Spoken directions like a sat nav, right in your browser.</p></div>
            <div className="card feature"><span className="ic"><ListChecks size={22} /></span><h3>Quiz yourself</h3><p>Short quizzes on the turns, the order of streets and the rules behind each reported manoeuvre.</p></div>
            <div className="card feature"><span className="ic"><Navigation size={22} /></span><h3>Open in Google Maps</h3><p>Send the turns to Google Maps when you do a practice drive with your supervising driver.</p></div>
            <div className="card feature"><span className="ic"><SquareParking size={22} /></span><h3>Review while parked</h3><p>Big, simple turn cards that keep the screen on while you go over the route in the car park.</p></div>
            <div className="card feature"><span className="ic"><Video size={22} /></span><h3>Videos from real drives</h3><p>Route videos from driving schools and test-takers, credited and played from YouTube.</p></div>
          </div>
        </Reveal>

        <AdSlot name="home-after-features" />

        <Reveal>
          <h2>G1 practice tests by topic</h2>
          <div className="grid grid-2">
            {QUESTION_SETS.map((s) => (
              <Link key={s.slug} href={`/g1-practice-test/${s.slug}/`} className="card card-link">
                <h3>{s.short}</h3>
                <p className="muted small" style={{ margin: 0 }}>{s.questions.length} questions. {s.description}</p>
              </Link>
            ))}
            <Link href="/g1-practice-test/mock-test/" className="card card-link">
              <h3>Full mock tests</h3>
              <p className="muted small" style={{ margin: 0 }}>{MOCK_TEST_COUNT} different 40-question tests (20 signs, 20 rules) with an optional timer and a section-by-section score.</p>
            </Link>
            <Link href="/road-signs/" className="card card-link">
              <h3>Ontario road signs</h3>
              <p className="muted small" style={{ margin: 0 }}>{SIGNS.length} signs drawn and explained.</p>
            </Link>
          </div>
        </Reveal>

        <h2>Guides</h2>
        <div className="grid grid-3">
          <Link href="/g1-test/" className="card card-link"><h3>G1 test guide</h3><p className="muted small" style={{ margin: 0 }}>What to bring, how scoring works, fees and G1 rules.</p></Link>
          <Link href="/g2-road-test/" className="card card-link"><h3>G2 road test guide</h3><p className="muted small" style={{ margin: 0 }}>What examiners check on the city test and common reasons people fail.</p></Link>
          <Link href="/g-road-test/" className="card card-link"><h3>G road test guide</h3><p className="muted small" style={{ margin: 0 }}>Highway merging, the highway driving declaration and the full G test.</p></Link>
        </div>

        <h2>Common questions</h2>
        <div className="faq">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
      <JsonLd
        data={[
          { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: absoluteUrl('/') },
          { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: absoluteUrl('/'), logo: absoluteUrl('/favicon.svg') },
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
        ]}
      />
    </>
  );
}
