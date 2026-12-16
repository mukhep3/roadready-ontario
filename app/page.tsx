import Link from 'next/link';
import { ALL_QUESTIONS, QUESTION_SETS, FIXED_CENTRES, routeCounts, fact, SIGNS } from '@/lib/data';
import { MOCK_TEST_COUNT } from '@/lib/quiz';
import { SITE, absoluteUrl } from '@/lib/site';
import { pageMeta } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import AdSlot from '@/components/AdSlot';

export const metadata = pageMeta({
  title: `G1 Practice Test Ontario & G2/G Road Test Routes | ${SITE.name}`,
  description: `Free Ontario G1 practice tests (${ALL_QUESTIONS.length} questions with explanations), a timed mock test, every road sign explained, and reported G2 and G road test routes by DriveTest centre.`,
  path: '/',
  absoluteTitle: true,
});

const BUSIEST = ['brampton', 'mississauga', 'toronto-downsview', 'toronto-etobicoke', 'toronto-metro-east', 'toronto-port-union', 'oakville', 'burlington', 'newmarket', 'oshawa', 'ottawa-walkley', 'ottawa-canotek', 'hamilton', 'london', 'kitchener', 'barrie'];

export default function Home() {
  const busiest = BUSIEST.map((s) => FIXED_CENTRES.find((c) => c.slug === s)!).filter(Boolean);
  const faqs = [
    { q: 'How many questions are on the Ontario G1 test?', a: `DriveTest does not publish an exact number. It says the knowledge test has two or three sections on signs and rules of the road, and you need at least 80% to pass. ${fact('g1-untimed').statement}` },
    { q: 'Are these the real G1 test questions?', a: 'No. Nobody outside the ministry has the real questions. Ours are written in our own words from the Official MTO Driver’s Handbook and cover the same topics, with an explanation for every answer.' },
    { q: 'Does DriveTest publish G2 and G road test routes?', a: 'No. DriveTest does not publish official routes and examiners can use any roads near the centre. The routes on this site were reported by people who took the test or by driving schools, and we credit each source.' },
    { q: 'How long do I need to wait between G1 and G2?', a: fact('g1-time-before-g2-test').statement },
  ];
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Pass your Ontario G1, then know the road before your G2 and G test</h1>
          <p>
            {ALL_QUESTIONS.length} free practice questions with clear explanations, {SIGNS.length} road signs drawn and explained, and reported road test routes for DriveTest centres across Ontario.
          </p>
          <div className="btn-row">
            <Link className="btn" href="/g1-practice-test/mock-test/">Start a G1 mock test</Link>
            <Link className="btn secondary" href="/road-test-routes/">Find road test routes</Link>
          </div>
        </div>
      </section>

      <div className="container">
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
        </div>

        <AdSlot name="home-after-topics" />

        <h2>G2 and G road test routes at busy DriveTest centres</h2>
        <p>Each centre page has a map, the routes people have reported (traced turn by turn where the streets are known), videos from the people who drove them, and the spots examiners are reported to watch.</p>
        <ul className="centre-list">
          {busiest.map((c) => {
            const n = routeCounts(c.slug);
            return (
              <li key={c.slug}>
                <Link href={`/road-test-routes/${c.slug}/`}>{c.name}</Link>{' '}
                <span className="muted small">{n.total ? `${n.total} reported routes` : ''}</span>
              </li>
            );
          })}
        </ul>
        <p><Link href="/road-test-routes/">All {FIXED_CENTRES.length} DriveTest centres →</Link></p>

        <h2>Guides</h2>
        <div className="grid grid-3">
          <Link href="/g1-test/" className="card card-link"><h3>G1 test guide</h3><p className="muted small" style={{ margin: 0 }}>What to bring, how scoring works, fees and G1 rules.</p></Link>
          <Link href="/g2-road-test/" className="card card-link"><h3>G2 road test guide</h3><p className="muted small" style={{ margin: 0 }}>What examiners check on the city test and common reasons people fail.</p></Link>
          <Link href="/g-road-test/" className="card card-link"><h3>G road test guide</h3><p className="muted small" style={{ margin: 0 }}>Highway merging, the highway driving declaration and the full G test.</p></Link>
        </div>

        <h2>Common questions</h2>
        {faqs.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
      </div>
      <JsonLd
        data={[
          { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: absoluteUrl('/') },
          { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: absoluteUrl('/'), logo: absoluteUrl('/favicon.svg') },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          },
        ]}
      />
    </>
  );
}
