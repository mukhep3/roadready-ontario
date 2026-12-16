import Link from 'next/link';
import { FIXED_CENTRES, routeCounts } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { FactList } from '@/components/Fact';
import Faq from '@/components/Faq';
import AdSlot from '@/components/AdSlot';

export const metadata = pageMeta({
  title: 'G2 Road Test Ontario: What Examiners Check',
  description: 'Everything on the Ontario G2 road test: what the examiner scores, parallel parking and three-point turns, the most common mistakes, what to bring, and reported routes for your DriveTest centre.',
  path: '/g2-road-test/',
});

export default function G2Guide() {
  const withRoutes = FIXED_CENTRES.filter((c) => routeCounts(c.slug).total > 0);
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'G2 road test guide', href: '/g2-road-test/' }]} />
      <h1>G2 road test guide (the G1 exit test)</h1>
      <p className="lead">
        The G2 test is a short city drive that checks you can handle everyday driving safely on your own. It is mostly about habits: full stops, steady observation and smooth control.
      </p>

      <h2>What the test covers</h2>
      <FactList ids={['g2-road-test-content', 'g2-road-test-length']} />

      <h2>What the examiner is watching on every manoeuvre</h2>
      <p>The examiner scores each part of the drive on a few repeated habits. Most people fail on habits, not on hard manoeuvres.</p>
      <ul>
        <li><strong>Observation:</strong> mirror checks and a shoulder check before every lane change, turn and pull-out, and scanning left, right and left again at intersections.</li>
        <li><strong>Stopping:</strong> a full stop behind the stop line or crosswalk, with no rolling. If your view is blocked, stop again further up.</li>
        <li><strong>Speed:</strong> at or near the limit when it is safe, slower in school zones, and never so slow you hold up traffic.</li>
        <li><strong>Space:</strong> enough gap to the car in front that you can see its rear tires touching the road when you stop.</li>
        <li><strong>Signals:</strong> on in good time, and cancelled after the turn or lane change.</li>
        <li><strong>Turns:</strong> into the correct lane, without swinging wide or cutting the corner.</li>
      </ul>

      <AdSlot name="g2-guide-middle" />

      <h2>The set manoeuvres</h2>
      <h3>Parallel parking</h3>
      <FactList ids={['l2-parallel-park']} />
      <p>Signal, check your mirrors and blind spot, and reverse slowly. Look over your shoulder while backing up, not just at the mirrors. Leaving the space is scored too: signal, shoulder check, then pull out.</p>
      <h3>Three-point turn</h3>
      <p>Pull over to the right, signal, check all around, then turn left across the road. Stop before the curb, reverse while turning right with a look over your right shoulder, then pull forward. Watch for traffic in both directions at every stage.</p>
      <h3>Roadside stop</h3>
      <p>Signal right, check your mirror and blind spot, and pull in smoothly close to the curb. Use your hazard lights if asked, and signal and shoulder check before you leave.</p>

      <h2>Common reasons people fail</h2>
      <ol>
        <li>Rolling through a stop sign or stopping past the line.</li>
        <li>Missing a shoulder check before a lane change or turn.</li>
        <li>Speeding in a school zone or going far under the limit.</li>
        <li>Turning into the wrong lane, especially on multi-lane left turns.</li>
        <li>Not yielding to pedestrians at crosswalks and pedestrian crossovers.</li>
        <li>Hitting or mounting the curb while parking.</li>
      </ol>

      <h2>Booking day</h2>
      <FactList ids={['road-test-what-to-bring', 'road-test-no-aids', 'road-test-cancellation', 'road-test-retest']} />

      <h2>After you pass</h2>
      <FactList ids={['g2-zero-bac', 'g2-privileges', 'g2-passengers-first-6-months', 'g2-passengers-after-6-months', 'g2-passenger-exemptions', 'g2-time-before-g-test']} />

      <h2>Reported G2 routes by centre</h2>
      <p>Learn the roads around your centre before test day. We have reported routes for {withRoutes.length} centres:</p>
      <ul className="centre-list">
        {withRoutes.map((c) => (
          <li key={c.slug}><Link href={`/road-test-routes/${c.slug}/`}>{c.name}</Link></li>
        ))}
      </ul>

      <Faq
        items={[
          { q: 'How long is the G2 road test?', a: 'It usually takes about 20 minutes. It is often called the city test because it stays on local roads.' },
          { q: 'Can my driving instructor ride with me during the G2 test?', a: 'No. Only the examiner can be in the car, and you cannot use driving aids like a back-up camera or automatic parking.' },
          { q: 'Does DriveTest publish the G2 test routes?', a: 'No. Examiners can use any roads near the centre. Reported routes are useful for learning the area, but your test may differ.' },
        ]}
      />
    </div>
  );
}
