import { FIXED_CENTRES } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import Breadcrumbs from '@/components/Breadcrumbs';
import ReportRouteClient from '@/components/ReportRouteClient';

export const metadata = pageMeta({
  title: 'Report a G2 or G Road Test Route',
  description: 'Took your G2 or G road test in Ontario? Share the streets and turns so the next driver at your DriveTest centre can practise the area.',
  path: '/report-a-route/',
});

export default function ReportRoute() {
  const centres = FIXED_CENTRES.map((c) => ({ slug: c.slug, name: c.name })).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'Report a route', href: '/report-a-route/' }]} />
      <h1>Report your road test route</h1>
      <p className="lead">
        Just finished your G2 or G test? Write down the streets and turns while they are fresh. We check each report against maps before adding it, and we never publish your name or email address.
      </p>
      <ReportRouteClient centres={centres} contactEmail={SITE.contactEmail} />
      <h2>What makes a useful report</h2>
      <ul>
        <li>The streets in order, with the direction of each turn.</li>
        <li>Where the examiner asked for a manoeuvre, such as a parallel park or a three-point turn.</li>
        <li>For the G test, which highway you used and the on and off ramps.</li>
        <li>Any spot that caught you or others out, such as a hidden stop sign or a tricky left turn.</li>
      </ul>
    </div>
  );
}
