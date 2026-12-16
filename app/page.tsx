import Link from 'next/link';
import { ArrowRight, ArrowUpRight, AudioLines, BadgeCheck, ListChecks, Map as MapIcon, MapPin, Navigation, ShieldCheck, SquareParking, Video } from 'lucide-react';
import { ALL_QUESTIONS, QUESTION_SETS, FIXED_CENTRES, allCentreRoutes, fact, SIGNS, getCentreRoutes } from '@/lib/data';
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

function testCounts(slug: string) {
  const routes = getCentreRoutes(slug)?.routes ?? [];
  const turnByTurn = routes.filter((r) => r.traced && r.steps.length > 1);
  return {
    g2: turnByTurn.filter((r) => r.test === 'G2').length,
    g: turnByTurn.filter((r) => r.test === 'G').length,
    videos: routes.filter((r) => r.video).length,
  };
}

export default function Home() {
  const centres = pickerCentres();
  const research = allCentreRoutes();
  const totalRoutes = research.reduce((n, r) => n + r.routes.length, 0);
  const mapped = research.reduce((n, r) => n + r.routes.filter((x) => x.traced && x.steps.length > 1).length, 0);
  const gta = FIXED_CENTRES.filter((c) => c.region === 'Central').sort((a, b) => a.name.localeCompare(b.name));
  const withRoutes = centres.filter((c) => c.routes > 0);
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
            <Link href="/road-test-routes/" className="kicker dark"><b>New</b> Every GTA centre now has G2 and G routes <ArrowRight size={14} aria-hidden="true" /></Link>
            <h1>Know every turn <span className="serif">before</span> test day</h1>
            <p className="sub">Find your DriveTest centre and play reported G2 and G routes on a map, with each turn spoken out loud. Quiz yourself on the tricky spots, then practise the drive with Google Maps.</p>
            <CentrePicker centres={centres} autoFocus />
            <div className="hero-proof">
              <span><BadgeCheck size={16} aria-hidden="true" /> {FIXED_CENTRES.length} DriveTest centres</span>
              <span><MapIcon size={16} aria-hidden="true" /> {mapped} routes with turns</span>
              <span><Video size={16} aria-hidden="true" /> {totalRoutes} reported routes</span>
            </div>
          </div>
          <div className="hero-art"><HeroArt /></div>
        </div>
        <div className="hero-road" aria-hidden="true" />
      </section>

      <section className="marquee" aria-label="Centres with reported routes">
        <p className="label">Reported routes for centres across Ontario</p>
        <span className="fade l" /><span className="fade r" />
        <div className="track">
          {[0, 1].map((copy) => (
            <div key={copy} style={{ display: 'flex' }} aria-hidden={copy === 1 ? true : undefined}>
              {withRoutes.map((c) => (
                <Link key={c.slug} href={`/road-test-routes/${c.slug}/`} tabIndex={copy === 1 ? -1 : undefined}>{c.name}</Link>
              ))}
            </div>
          ))}
        </div>
      </section>

      <div className="container">
        <section className="section" aria-labelledby="features">
          <Reveal>
            <div className="section-title">
              <span className="eyebrow">The route player</span>
              <h2 id="features">Your test route, <span className="serif">rehearsed</span></h2>
              <p>Everything you need to learn the roads around your centre, from the first turn out of the lot to the last park.</p>
            </div>
          </Reveal>
          <div className="bento">
            <Reveal className="tile span-4">
              <span className="tile-icon"><MapIcon size={20} /></span>
              <h3>Watch it drawn on a live map</h3>
              <p>Each route plays turn by turn, so you see where every lane change, school zone and parking spot sits.</p>
              <div className="tile-map" aria-hidden="true">
                <svg viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice">
                  {[60, 190, 330, 470].map((v) => <line key={v} x1={v} y1="0" x2={v} y2="220" stroke="#fff" strokeWidth={v === 330 ? 14 : 9} />)}
                  {[50, 120, 190].map((v) => <line key={v} x1="0" y1={v} x2="600" y2={v} stroke="#fff" strokeWidth={v === 120 ? 14 : 9} />)}
                  <path d="M60 220 L60 120 L330 120 L330 50 L560 50" stroke="#3157ff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="60" cy="190" r="8" fill="#0c0d10" stroke="#fff" strokeWidth="3" />
                  <circle cx="560" cy="50" r="10" fill="#ffcf3d" stroke="#fff" strokeWidth="3" />
                </svg>
              </div>
            </Reveal>
            <Reveal className="tile dark span-2">
              <span className="tile-icon"><AudioLines size={20} /></span>
              <h3>Hear every turn</h3>
              <p>Spoken directions like a sat nav, right in your browser.</p>
              <div className="visual speech" aria-hidden="true">
                <span className="bubble"><span className="wave"><i /><i /><i /><i /><i /></span> In 300 m, turn left onto Steeles</span>
                <span className="bubble">Keep right for the 410 on-ramp</span>
                <span className="bubble">Park on the right after the lights</span>
              </div>
            </Reveal>
            <Reveal className="tile span-2">
              <span className="tile-icon"><ListChecks size={20} /></span>
              <h3>Quiz yourself</h3>
              <p>Short quizzes on the turns, the street order and the rules behind each manoeuvre.</p>
              <div className="visual mini-q" aria-hidden="true">
                <p className="qq">After Steeles, which way next?</p>
                <div className="o"><i>A</i> Left onto Kennedy</div>
                <div className="o right"><i>B</i> Right onto Clark Blvd</div>
              </div>
            </Reveal>
            <Reveal className="tile signal span-2">
              <span className="tile-icon"><Navigation size={20} /></span>
              <h3>Open in Google Maps</h3>
              <p>Send the turns to Google Maps for a practice drive with your supervising driver.</p>
              <div className="visual gmaps-row" aria-hidden="true">
                <span className="pin"><MapPin size={14} /> Centre</span>
                <ArrowRight size={16} />
                <span className="pin">6 stops</span>
                <ArrowRight size={16} />
                <span className="pin">Back</span>
              </div>
            </Reveal>
            <Reveal className="tile span-2">
              <span className="tile-icon"><SquareParking size={20} /></span>
              <h3>Review while parked</h3>
              <p>Big, simple turn cards for one last look in the car park, with the screen kept on.</p>
              <div className="visual big-arrow" aria-hidden="true">
                <span className="a"><ArrowUpRight size={30} strokeWidth={2.4} /></span>
                <span className="txt"><b>Turn right</b><span>onto Clark Blvd</span></span>
              </div>
            </Reveal>
            <Reveal className="tile span-3">
              <span className="tile-icon"><Video size={20} /></span>
              <h3>Videos from real drives</h3>
              <p>Route videos from driving schools and test-takers, credited to their creators and played from YouTube.</p>
              <div className="visual"><span className="num-big">{research.reduce((n, r) => n + r.routes.filter((x) => x.video).length, 0)}</span> <span className="muted">route videos linked</span></div>
            </Reveal>
            <Reveal className="tile span-3">
              <span className="tile-icon"><ShieldCheck size={20} /></span>
              <h3>Made for learning, not for driving</h3>
              <p>There is no live GPS mode on purpose. Learn the route at home or as a passenger, and keep your phone down when you drive.</p>
              <div className="visual"><span className="num-big">0</span> <span className="muted">reasons to touch your phone at the wheel</span></div>
            </Reveal>
          </div>
        </section>

        <section className="section" aria-labelledby="how">
          <Reveal>
            <div className="section-title">
              <span className="eyebrow">How it works</span>
              <h2 id="how">Three steps to a calmer test day</h2>
            </div>
          </Reveal>
          <ol className="how">
            <li><span className="n">01</span><h3>Pick your centre</h3><p>Search by name or postal code, or use your location to find the closest DriveTest centre.</p></li>
            <li><span className="n">02</span><h3>Play the routes</h3><p>Choose G2 or G, then press play. The map follows each turn while the voice reads it out.</p></li>
            <li><span className="n">03</span><h3>Test yourself</h3><p>Take the quiz, then drive it for real with a licensed driver beside you and Google Maps on a mount.</p></li>
          </ol>
        </section>

        <section className="section" aria-labelledby="gta">
          <div className="section-head">
            <Reveal>
              <div className="section-title">
                <span className="eyebrow">Greater Toronto Area</span>
                <h2 id="gta">Every GTA centre, <span className="serif">G2 and G</span></h2>
                <p>Turn-by-turn routes for all ten DriveTest centres in the GTA, written from driving school videos and test-takers&apos; reports.</p>
              </div>
            </Reveal>
            <Link href="/road-test-routes/" className="btn secondary">All Ontario centres <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="gta-grid">
            {gta.map((c) => {
              const n = testCounts(c.slug);
              return (
                <Link key={c.slug} href={`/road-test-routes/${c.slug}/`} className="gta-card">
                  <span className="top">
                    <span><strong>{c.name}</strong><span className="addr">{c.address}</span></span>
                    <span className="go" aria-hidden="true"><ArrowUpRight size={16} /></span>
                  </span>
                  <span className="counts">
                    <span className="count g2"><b>{n.g2}</b> G2</span>
                    {c.offersG && <span className="count g"><b>{n.g}</b> G</span>}
                    {n.videos > 0 && <span className="count v"><b>{n.videos}</b> videos</span>}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <AdSlot name="home-after-features" />

        <section className="section" aria-labelledby="g1" style={{ paddingTop: 40 }}>
          <div className="section-head">
            <div className="section-title">
              <span className="eyebrow">Before the road test</span>
              <h2 id="g1">G1 practice, by topic</h2>
            </div>
            <Link href="/g1-practice-test/mock-test/" className="btn">Take a mock test <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="grid grid-3" style={{ marginTop: 32 }}>
            {QUESTION_SETS.map((s) => (
              <Link key={s.slug} href={`/g1-practice-test/${s.slug}/`} className="card card-link">
                <h3>{s.short}</h3>
                <p className="muted small" style={{ margin: 0 }}>{s.questions.length} questions. {s.description}</p>
              </Link>
            ))}
            <Link href="/g1-practice-test/mock-test/" className="card card-link">
              <h3>Full mock tests</h3>
              <p className="muted small" style={{ margin: 0 }}>{MOCK_TEST_COUNT} different 40-question tests (20 signs, 20 rules) with an optional timer and a score for each section.</p>
            </Link>
            <Link href="/road-signs/" className="card card-link">
              <h3>Ontario road signs</h3>
              <p className="muted small" style={{ margin: 0 }}>{SIGNS.length} signs drawn and explained.</p>
            </Link>
            <Link href="/g2-road-test/" className="card card-link"><h3>G2 road test guide</h3><p className="muted small" style={{ margin: 0 }}>What examiners check on the city test and common reasons people fail.</p></Link>
            <Link href="/g-road-test/" className="card card-link"><h3>G road test guide</h3><p className="muted small" style={{ margin: 0 }}>Highway merging, the highway driving declaration and the full G test.</p></Link>
            <Link href="/g1-test/" className="card card-link"><h3>G1 test guide</h3><p className="muted small" style={{ margin: 0 }}>What to bring, how scoring works, fees and G1 rules.</p></Link>
          </div>
        </section>

        <section className="section" aria-labelledby="faq">
          <div className="faq-wrap">
            <div className="section-title">
              <span className="eyebrow">Questions</span>
              <h2 id="faq">Good to <span className="serif">know</span></h2>
              <p>Still unsure about something? <Link href="/contact/">Send us a note</Link>.</p>
            </div>
            <div className="faq">
              {faqs.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-band" aria-labelledby="cta">
          <span className="lane" aria-hidden="true" />
          <h2 id="cta">Walk in knowing the <span className="serif">roads</span>.</h2>
          <p>Pick your DriveTest centre and play your first route. It&apos;s free, and nothing to sign up for.</p>
          <div className="btn-row">
            <Link href="/road-test-routes/" className="btn signal">Find your route <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/g1-practice-test/" className="btn on-dark">G1 practice</Link>
          </div>
        </section>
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
