import Link from 'next/link';
import { fact, RULES_META } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Fact, FactList } from '@/components/Fact';
import Faq from '@/components/Faq';
import AdSlot from '@/components/AdSlot';

export const metadata = pageMeta({
  title: 'Ontario G1 Test Guide: Pass Mark, Fees, What to Bring',
  description: 'How the Ontario G1 knowledge test works in 2026: sections, the 80% pass mark, fees, ID and vision test, and the rules you must follow once you have your G1. Checked against official sources.',
  path: '/g1-test/',
});

export default function G1Guide() {
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'G1 test guide', href: '/g1-test/' }]} />
      <h1>Ontario G1 test guide</h1>
      <p className="lead">
        The G1 is a written knowledge test on road signs and the rules of the road. Pass it and you can start driving with an experienced driver beside you. Here is what to expect, checked against ontario.ca and drivetest.ca on {RULES_META.retrieved}.
      </p>
      <p><Link className="btn" href="/g1-practice-test/mock-test/">Try a free G1 mock test</Link></p>

      <h2>How the test works</h2>
      <p>
        The G1 test is multiple choice and covers traffic signs and the rules of the road. DriveTest says knowledge tests have two or three sections and usually take 20 to 30 minutes. It doesn&apos;t publish the exact number of questions; many study sites say 40 (20 on signs, 20 on rules), but that number is not official.{' '}
        <a className="small" href={fact('g1-test-format').sourceUrl} target="_blank" rel="noopener">(DriveTest)</a>
      </p>
      <FactList ids={['g1-pass-mark', 'g1-untimed', 'g1-no-appointment', 'g1-languages']} />

      <h2>Before you go</h2>
      <FactList ids={['g1-min-age', 'g1-what-to-bring', 'g1-vision-test', 'g1-residency-declaration']} />

      <h2>What it costs</h2>
      <FactList ids={['g1-fee-package', 'fees-other']} />
      <p className="small muted">Fees change from time to time. Check drivetest.ca before you pay.</p>

      <AdSlot name="g1-guide-middle" />

      <h2>Rules once you have your G1</h2>
      <FactList ids={['g1-zero-bac', 'g1-accompanying-driver', 'g1-accompanying-bac', 'g1-night-ban', 'g1-highways', 'g1-seatbelts']} />

      <h2>From G1 to G2</h2>
      <FactList ids={['g1-time-before-g2-test', 'bde-course', 'gls-five-year-limit']} />
      <p>When you are ready for the road test, read our <Link href="/g2-road-test/">G2 road test guide</Link> and look up <Link href="/road-test-routes/">reported routes for your DriveTest centre</Link>.</p>

      <h2>How to study</h2>
      <ol>
        <li>Learn the <Link href="/road-signs/">road signs</Link> by shape and colour first. That half of the test is mostly memory.</li>
        <li>Work through each topic test: <Link href="/g1-practice-test/intersections-right-of-way/">intersections</Link>, <Link href="/g1-practice-test/speed-lanes-highways/">speed and lanes</Link>, <Link href="/g1-practice-test/licensing-penalties/">licensing and penalties</Link> and <Link href="/g1-practice-test/sharing-the-road/">sharing the road</Link>.</li>
        <li>Read the explanation every time you get one wrong, then retry that topic in a new order.</li>
        <li>Take the five mock tests. Two scores of 90% or more in a row is a good sign you are ready.</li>
      </ol>

      <Faq
        items={[
          { q: 'What score do I need to pass the G1?', a: 'DriveTest asks for at least 80%. If you fail, you only retake the sections that fell short, and your passing results stay valid for one year.' },
          { q: 'Do I need an appointment for the G1 test?', a: 'No, the standard knowledge test is first come, first served at a DriveTest centre. You only need an appointment for a verbal test or if you are using an interpreter. Arrive at least an hour before closing.' },
          { q: 'Is the G1 test timed?', a: 'There is no time limit, but you must finish before the centre closes. Most people take 20 to 30 minutes.' },
          { q: 'Can I drive on the highway with a G1?', a: 'Not on 400-series highways posted above 80 km/h or on named high-speed roads like the QEW, unless your accompanying driver is a licensed driving instructor.' },
        ]}
      />
      <p className="small muted">This guide is a summary in our own words. The official rules are in the <a href="https://www.ontario.ca/document/official-mto-drivers-handbook" target="_blank" rel="noopener">Official MTO Driver&apos;s Handbook</a>.</p>
    </div>
  );
}
