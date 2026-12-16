import { pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import Breadcrumbs from '@/components/Breadcrumbs';

export const metadata = pageMeta({
  title: 'Privacy Policy',
  description: `How ${SITE.name} handles data, cookies and advertising.`,
  path: '/privacy-policy/',
});

export default function Privacy() {
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'Privacy policy', href: '/privacy-policy/' }]} />
      <h1>Privacy policy</h1>
      <p className="muted small">Last updated {SITE.lastReviewed}</p>

      <h2>What we collect</h2>
      <p>
        You don&apos;t need an account to use {SITE.name}. Practice test answers stay in your browser and are not sent to us. If you email us or send a route report, we receive what you write and your email address, and we use it only to answer you or check the report.
      </p>

      <h2>Advertising and cookies</h2>
      <p>
        We show ads to keep the site free. Third-party vendors, including Google, use cookies to serve ads based on your previous visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visits to this and other sites on the internet.
      </p>
      <p>
        You can opt out of personalized advertising by visiting{' '}
        <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Google Ads Settings</a>, and you can opt out of some third-party vendors&apos; use of cookies for personalized advertising at{' '}
        <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">www.aboutads.info/choices</a>. Learn more about{' '}
        <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how Google uses information from sites that use its services</a>.
      </p>
      <p>Where the law requires it (for example for visitors in the European Economic Area or the United Kingdom), we ask for your consent before personalized ads are shown.</p>

      <h2>Maps and videos</h2>
      <p>
        Maps load tiles from OpenStreetMap&apos;s servers, which receive your IP address as part of the request. Route videos use YouTube&apos;s privacy-enhanced player and only load when you press play; YouTube&apos;s own privacy policy applies once a video loads.
      </p>

      <h2>Analytics</h2>
      <p>If we add a traffic statistics service, it will be listed here before it is turned on.</p>

      <h2>Children</h2>
      <p>The site is meant for people preparing for a driver&apos;s licence, which in Ontario starts at age 16. We do not knowingly collect personal information from children.</p>

      <h2>Contact</h2>
      <p>Questions about privacy: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
    </div>
  );
}
