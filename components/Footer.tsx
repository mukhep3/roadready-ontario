import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-cols">
        <div>
          <strong>{SITE.name}</strong>
          <p style={{ maxWidth: '46ch' }}>
            A free, independent study site for Ontario drivers getting ready for the G1, G2 and G tests.
          </p>
          <p className="indie-note">Not affiliated with ServiceOntario, DriveTest or the Ministry of Transportation (MTO).</p>
          <p style={{ maxWidth: '46ch' }}>
            For current rules, check the{' '}
            <a href="https://www.ontario.ca/document/official-mto-drivers-handbook" rel="noopener" target="_blank">
              Official MTO Driver&apos;s Handbook
            </a>{' '}
            and <a href="https://drivetest.ca/" rel="noopener" target="_blank">drivetest.ca</a> for current rules.
          </p>
        </div>
        <div>
          <strong>Practice</strong>
          <ul>
            <li><Link href="/road-test-routes/">Road test routes</Link></li>
            <li><Link href="/g2-road-test/">G2 road test guide</Link></li>
            <li><Link href="/g-road-test/">G road test guide</Link></li>
            <li><Link href="/g1-practice-test/">G1 practice tests</Link></li>
            <li><Link href="/g1-practice-test/mock-test/">G1 mock test</Link></li>
            <li><Link href="/road-signs/">Ontario road signs</Link></li>
            <li><Link href="/g1-test/">G1 test guide</Link></li>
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
      <div className="container">
        <p className="fine">
          Maps: <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>, ©{' '}
          <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a>, data ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>. Icons by{' '}
          <a href="https://lucide.dev" target="_blank" rel="noopener">Lucide</a> (ISC). Type: <a href="https://vercel.com/font" target="_blank" rel="noopener">Geist</a> (SIL Open Font License).
          Route videos belong to their creators and play from YouTube. Never use your phone while driving.
        </p>
      </div>
    </footer>
  );
}
