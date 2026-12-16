import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import Breadcrumbs from '@/components/Breadcrumbs';

export const metadata = pageMeta({
  title: 'Contact',
  description: `Contact ${SITE.name} about a mistake, an outdated route or anything else.`,
  path: '/contact/',
});

export default function Contact() {
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'Contact', href: '/contact/' }]} />
      <h1>Contact us</h1>
      <p>Email us at <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. We read everything and usually reply within a few days.</p>
      <ul>
        <li><strong>Found a mistake in a question?</strong> Tell us which page and the question number.</li>
        <li><strong>A route is out of date?</strong> Tell us the centre and what changed, or <Link href="/report-a-route/">report a new route</Link>.</li>
        <li><strong>About your licence or booking?</strong> We can&apos;t help with that. Contact <a href="https://drivetest.ca/" target="_blank" rel="noopener">DriveTest</a> or <a href="https://www.ontario.ca/page/serviceontario" target="_blank" rel="noopener">ServiceOntario</a>.</li>
      </ul>
      <p className="small muted">Please don&apos;t send licence numbers or other personal documents.</p>
    </div>
  );
}
