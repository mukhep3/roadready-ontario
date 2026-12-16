import Link from 'next/link';

export default function Header() {
  return (
    <header className="site-header">
      <a className="skip" href="#main">Skip to content</a>
      <div className="container">
        <Link href="/" className="logo">
          RoadReady <span>Ontario</span>
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/g1-practice-test/">G1 practice</Link>
          <Link href="/road-signs/">Signs</Link>
          <Link href="/road-test-routes/">Routes</Link>
          <Link href="/g2-road-test/">G2 test</Link>
          <Link href="/g-road-test/">G test</Link>
        </nav>
      </div>
    </header>
  );
}
