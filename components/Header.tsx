import Link from 'next/link';
import LogoMark from './Logo';

export default function Header() {
  return (
    <header className="site-header">
      <a className="skip" href="#main">Skip to content</a>
      <div className="container">
        <Link href="/" className="logo" aria-label="RoadReady Ontario home">
          <span className="mark"><LogoMark /></span>
          <span>RoadReady <span className="on">Ontario</span></span>
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/road-test-routes/" className="cta">Road test routes</Link>
          <Link href="/g2-road-test/">G2 test</Link>
          <Link href="/g-road-test/">G test</Link>
          <Link href="/g1-practice-test/">G1 practice</Link>
          <Link href="/road-signs/">Signs</Link>
        </nav>
      </div>
    </header>
  );
}
