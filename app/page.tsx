import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Info, MapPin, ShieldCheck } from 'lucide-react';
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
  const faqs = [
    { q: 'Does DriveTest publish G2 and G road test routes?', a: 'No. DriveTest does not publish official routes and examiners can use any roads near the centre. The routes on this site were reported by people who took the test or by driving schools, and we credit each source.' },
    { q: 'Can I use the route player while I drive?', a: 'Learn the route at home or as a passenger. Using a hand-held phone while driving is illegal in Ontario. For a practice drive, open the route in Google Maps on a phone mounted before you leave, and with a G1 you need a fully licensed driver beside you.' },
    { q: 'Are these the real G1 test questions?', a: 'No. Nobody outside the ministry has the real questions. Ours are written in our own words from the Official MTO Driver’s Handbook and cover the same topics, with an explanation for every answer.' },
    { q: 'How long do I need to wait between G1 and G2?', a: fact('g1-time-before-g2-test').statement },
  ];

  return (
    <>
      <section className="hero" id="find">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Free practice for the Ontario G2 and G road tests</span>
            <h1>Learn your road test route before test day</h1>
            <p className="sub">Choose your test and your DriveTest centre. Then play a reported route on the map, with each turn read out loud.</p>
            <CentrePicker centres={centres} autoFocus chooseTest />
            <p className="indie"><Info size={15} aria-hidden="true" /> An independent study site. Not affiliated with ServiceOntario, DriveTest or the MTO.</p>
          </div>
          <div className="hero-art"><HeroArt /></div>
        </div>
      </section>

      <div className="container">
        <section className="walk" aria-labelledby="how">
          <div className="section-title">
            <span className="eyebrow">How it works</span>
            <h2 id="how">Four short steps to a calmer test day</h2>
            <p>{mapped} routes with turn-by-turn directions and {totalRoutes} reported routes across {FIXED_CENTRES.length} DriveTest centres. Free, with nothing to sign up for.</p>
          </div>

          <article className="step" id="step-1">
            <div>
              <p className="step-n"><b>01</b> Find</p>
              <h3>Pick your centre and your test</h3>
              <p>G2 is the city test. G adds the highway. Search by city or postal code, or use your location, and you land right on that centre&apos;s routes.</p>
              <a className="next-link" href="#step-2">Next: play a route <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
            <Reveal className="fig mint">
              <p className="small" style={{ margin: '0 0 12px', fontWeight: 600 }}>GTA centres</p>
              <div className="centre-chips">
                {gta.map((c) => {
                  const n = testCounts(c.slug);
                  return <Link key={c.slug} href={`/road-test-routes/${c.slug}/g2/`}>{c.name} <small>{n.g2 + n.g} routes</small></Link>;
                })}
              </div>
            </Reveal>
          </article>

          <article className="step flip" id="step-2">
            <div>
              <p className="step-n"><b>02</b> Play</p>
              <h3>Watch the route and hear every turn</h3>
              <p>Press play and the map follows the route from the centre&apos;s exit to the last park, reading each turn the way a sat nav would.</p>
              <a className="next-link" href="#step-3">Next: check what stuck <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
            <Reveal className="fig">
              <div className="big-arrow" aria-hidden="true">
                <span className="a"><ArrowUpRight size={28} strokeWidth={2.4} /></span>
                <span className="txt"><b>In 300 m, turn right</b><span>onto Clark Blvd</span></span>
              </div>
              <div className="speech" aria-hidden="true">
                <span className="bubble"><span className="wave"><i /><i /><i /><i /><i /></span> Turn right onto Clark Boulevard</span>
                <span className="bubble">Keep right for the 410 ramp</span>
                <span className="bubble">Park on the right after the lights</span>
              </div>
              <p className="fig-cap">An example of what the player shows and says.</p>
            </Reveal>
          </article>

          <article className="step" id="step-3">
            <div>
              <p className="step-n"><b>03</b> Check</p>
              <h3>Quiz yourself on the tricky spots</h3>
              <p>Short questions on the order of the streets and what to do at each turn. Get one wrong and you see why.</p>
              <a className="next-link" href="#step-4">Next: drive it for real <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
            <Reveal className="fig">
              <div className="mini-q" aria-hidden="true">
                <p className="qq">After Steeles Ave, which way next?</p>
                <div className="o"><i>A</i> Left onto Kennedy Rd</div>
                <div className="o right"><i>B</i> Right onto Clark Blvd</div>
                <p className="why">Right. Clark Blvd comes first.</p>
              </div>
            </Reveal>
          </article>

          <article className="step flip" id="step-4">
            <div>
              <p className="step-n"><b>04</b> Drive</p>
              <h3>Practise with someone beside you</h3>
              <p>Send the route to Google Maps for a practice drive with your supervising driver. In the lot, flip to big turn cards for a last look while parked.</p>
              <div className="btn-row">
                <a href="#find" className="btn">Find my route <ArrowUp size={16} aria-hidden="true" /></a>
              </div>
            </div>
            <Reveal className="fig mint">
              <div className="gmaps-row" aria-hidden="true" style={{ marginTop: 0 }}>
                <span className="pin"><MapPin size={14} /> DriveTest centre</span>
                <ArrowRight size={16} />
                <span className="pin">6 stops</span>
                <ArrowRight size={16} />
                <span className="pin">Back</span>
              </div>
              <p className="fig-cap" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><ShieldCheck size={16} aria-hidden="true" style={{ flex: 'none', color: 'var(--green)' }} /> There is no live GPS mode on purpose. Learn at home or as a passenger, and keep your phone down at the wheel.</p>
            </Reveal>
          </article>
        </section>

        <section className="section" aria-labelledby="gta">
          <div className="section-head">
            <div className="section-title">
              <span className="eyebrow">Greater Toronto Area</span>
              <h2 id="gta">Every GTA centre has G2 and G routes</h2>
              <p>Turn-by-turn routes for all ten DriveTest centres in the GTA, written from driving school videos and test-takers&apos; reports.</p>
            </div>
            <Link href="/road-test-routes/" className="btn secondary">All Ontario centres <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="gta-grid">
            {gta.map((c) => {
              const n = testCounts(c.slug);
              return (
                <Link key={c.slug} href={`/road-test-routes/${c.slug}/`} className="gta-card">
                  <span className="top">
                    <span><strong>{c.name}</strong><span className="addr">{c.address}</span></span>
                    <span className="go" aria-hidden="true"><ArrowRight size={16} /></span>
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
              <span className="eyebrow">Still on your G1?</span>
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
              <h2 id="faq">Good to know</h2>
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

        <section className="end-band" aria-labelledby="cta">
          <div>
            <h2 id="cta">Ready when you are</h2>
            <p>Pick your centre and play your first route. It&apos;s free, with nothing to sign up for.</p>
          </div>
          <Link href="/road-test-routes/" className="btn">Find your route <ArrowRight size={16} aria-hidden="true" /></Link>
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
