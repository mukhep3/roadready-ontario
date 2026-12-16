import { pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import Breadcrumbs from '@/components/Breadcrumbs';

export const metadata = pageMeta({
  title: 'Terms of Use and Disclaimer',
  description: `Terms of use and disclaimer for ${SITE.name}.`,
  path: '/terms/',
});

export default function Terms() {
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'Terms of use', href: '/terms/' }]} />
      <h1>Terms of use and disclaimer</h1>
      <p className="muted small">Last updated {SITE.lastReviewed}</p>
      <h2>Study aid only</h2>
      <p>
        {SITE.name} is an independent study aid. It is not affiliated with the Ontario Ministry of Transportation, ServiceOntario, DriveTest or Serco. Our questions are not the official test questions, and doing well here does not guarantee a pass on any test.
      </p>
      <h2>Accuracy</h2>
      <p>
        We check our content against official sources, but rules, fees and centre details change. The Official MTO Driver&apos;s Handbook, ontario.ca and drivetest.ca are the authority. Road test routes are reports from other people, are not official, and may be out of date; examiners can use any route.
      </p>
      <h2>Drive safely</h2>
      <p>Never use this site while driving. Practise routes only with a properly licensed accompanying driver where the law requires one, and always follow the signs and conditions on the road.</p>
      <h2>Third-party content</h2>
      <p>Embedded videos belong to their creators and are shown with YouTube&apos;s player. Map data is &copy; OpenStreetMap contributors. Links to other sites are provided for convenience; we are not responsible for their content.</p>
      <h2>Using our content</h2>
      <p>Our questions, explanations and sign drawings are our own work. Please link to us rather than copying them.</p>
      <h2>Contact</h2>
      <p><a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a></p>
    </div>
  );
}
