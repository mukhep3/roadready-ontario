import Link from 'next/link';
import { ALL_QUESTIONS, SIGNS, RULES_META, CENTRES_META } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import Breadcrumbs from '@/components/Breadcrumbs';

export const metadata = pageMeta({
  title: 'About RoadReady Ontario',
  description: 'Who we are, how we write our G1 practice questions, how we check road test routes, and our independence from MTO and DriveTest.',
  path: '/about/',
});

export default function About() {
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'About', href: '/about/' }]} />
      <h1>About {SITE.name}</h1>
      <p className="lead">{SITE.name} is a free study site for new drivers in Ontario, from the G1 knowledge test through to the G road test.</p>

      <h2>How we write our practice questions</h2>
      <p>
        All {ALL_QUESTIONS.length} questions are written in our own words from the{' '}
        <a href="https://www.ontario.ca/document/official-mto-drivers-handbook" target="_blank" rel="noopener">Official MTO Driver&apos;s Handbook</a> and official ontario.ca and drivetest.ca pages. Each question links to the handbook chapter it is based on, and each answer has an explanation. We don&apos;t copy the handbook or other practice sites, and we don&apos;t claim to have the real test questions, which are not public.
      </p>
      <p>Figures like fees, fines and waiting periods were last checked against official sources on {RULES_META.retrieved}. The {SIGNS.length} sign drawings are our own simplified illustrations.</p>

      <h2>How we collect road test routes</h2>
      <p>
        DriveTest does not publish road test routes. We collect routes that test-takers and driving schools have reported in videos, blog posts and forums. We only list the streets of a route when they are written down in a source we can link to, and we never guess a street. Where a video exists but its streets can&apos;t be confirmed, we show the video and say so. Videos are played with YouTube&apos;s own player and credited to their creators.
      </p>
      <p>Centre addresses and locations come from <a href={CENTRES_META.source} target="_blank" rel="noopener">drivetest.ca</a> (checked {CENTRES_META.retrieved}).</p>

      <h2>We are independent</h2>
      <p>
        {SITE.name} is not affiliated with, endorsed by or connected to the Ontario Ministry of Transportation, ServiceOntario, DriveTest or Serco. Nothing here is legal advice, and passing our tests does not guarantee a pass on the real one. When in doubt, the official handbook and drivetest.ca are always right.
      </p>

      <h2>How the site is funded</h2>
      <p>The site is free and supported by advertising. Ads are kept away from quiz questions and maps. See our <Link href="/privacy-policy/">privacy policy</Link> for how ads use cookies.</p>

      <h2>Get in touch</h2>
      <p>Found a mistake or an outdated route? <Link href="/contact/">Contact us</Link> or <Link href="/report-a-route/">report a route</Link>.</p>
    </div>
  );
}
