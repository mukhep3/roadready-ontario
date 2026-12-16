import Link from 'next/link';
import { FIXED_CENTRES, routeCounts, getCentreRoutes } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { FactList } from '@/components/Fact';
import Faq from '@/components/Faq';
import AdSlot from '@/components/AdSlot';

export const metadata = pageMeta({
  title: 'G Road Test Ontario: Highway Tips and How to Pass',
  description: 'The Ontario G road test explained: highway merging and exits, what changed at full-time centres, the highway driving declaration, common mistakes, and reported G routes by DriveTest centre.',
  path: '/g-road-test/',
});

export default function GGuide() {
  const withG = FIXED_CENTRES.filter((c) => c.offersG && (getCentreRoutes(c.slug)?.routes.some((r) => r.test === 'G') ?? false));
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'G road test guide', href: '/g-road-test/' }]} />
      <h1>G road test guide (the G2 exit test)</h1>
      <p className="lead">
        The G test is the last step to a full licence. It is longer than the G2 test and includes highway driving, so smooth merging, steady speed and constant mirror checks matter most.
      </p>

      <h2>What the test covers</h2>
      <FactList ids={['g-road-test-content', 'g2-road-test-length', 'l2-observation']} />

      <h2>The highway driving declaration</h2>
      <FactList ids={['g-test-highway-declaration']} />
      <p>Keep a simple note of your highway trips (date and road) in the months before your test so you can declare them confidently.</p>

      <AdSlot name="g-guide-middle" />

      <h2>Highway skills to practise</h2>
      <ul>
        <li><strong>Merging:</strong> use the whole acceleration lane to reach traffic speed, signal early, shoulder check, and fit into a gap without stopping.</li>
        <li><strong>Lane changes at speed:</strong> mirror, signal, shoulder check, then a gradual move. Don&apos;t linger beside other vehicles in their blind spots.</li>
        <li><strong>Exiting:</strong> signal before the exit lane, move into it, and slow down in the exit lane rather than on the highway.</li>
        <li><strong>Space:</strong> keep at least a two-second gap, more in rain or behind trucks.</li>
        <li><strong>Scanning:</strong> check mirrors every five to ten seconds, and look well ahead for brake lights.</li>
      </ul>

      <h2>Common reasons people fail the G test</h2>
      <ol>
        <li>Slowing down or stopping in the merge lane.</li>
        <li>Missing a shoulder check on a highway lane change.</li>
        <li>Following too closely at highway speed.</li>
        <li>Speeding on the highway, or driving well under the flow of traffic.</li>
        <li>Rolling stops and late signals back on city streets.</li>
      </ol>

      <h2>Booking day</h2>
      <FactList ids={['road-test-what-to-bring', 'road-test-no-aids', 'road-test-cancellation']} />

      <h2>Reported G routes by centre</h2>
      <p>These centres have at least one reported G route, usually with the highway section named:</p>
      <ul className="centre-list">
        {withG.map((c) => (
          <li key={c.slug}>
            <Link href={`/road-test-routes/${c.slug}/#g-routes`}>{c.name}</Link>{' '}
            <span className="muted small">{routeCounts(c.slug).total} routes</span>
          </li>
        ))}
      </ul>

      <Faq
        items={[
          { q: 'Is parallel parking on the G test?', a: 'Not at full-time DriveTest centres. Parallel parking, roadside stops, three-point turns and residential driving were moved to the G2 test. Part-time travel point locations still use the standard G test.' },
          { q: 'How long do I need to hold my G2 before the G test?', a: 'At least 12 months.' },
          { q: 'What happens if I can’t make the highway driving declaration?', a: 'DriveTest cancels the appointment and you lose half of the road test fee, so build up at least five highway trips in the three months before your test.' },
        ]}
      />
    </div>
  );
}
