import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-cols">
        <div>
          <strong>{SITE.name}</strong>
          <p>
            An independent study site. We are not affiliated with the Ministry of Transportation (MTO), ServiceOntario or
            DriveTest. Always check the{' '}
            <a href="https://www.ontario.ca/document/official-mto-drivers-handbook" rel="noopener" target="_blank">
              Official MTO Driver&apos;s Handbook
            </a>{' '}
            and <a href="https://drivetest.ca/" rel="noopener" target="_blank">drivetest.ca</a> for current rules.
          </p>
        </div>
        <div>
          <strong>Practice</strong>
          <ul>
            <li><Link href="/g1-practice-test/">G1 practice tests</Link></li>
            <li><Link href="/g1-practice-test/mock-test/">G1 mock test</Link></li>
            <li><Link href="/road-signs/">Ontario road signs</Link></li>
            <li><Link href="/g1-test/">G1 test guide</Link></li>
            <li><Link href="/road-test-routes/">Road test routes</Link></li>
            <li><Link href="/g2-road-test/">G2 road test guide</Link></li>
            <li><Link href="/g-road-test/">G road test guide</Link></li>
          </ul>
        </div>
        <div>
          <strong>About</strong>
          <ul>
            <li><Link href="/about/">About us</Link></li>
            <li><Link href="/contact/">Contact</Link></li>
            <li><Link href="/report-a-route/">Report a route</Link></li>
            <li><Link href="/privacy-policy/">Privacy policy</Link></li>
            <li><Link href="/terms/">Terms of use</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
