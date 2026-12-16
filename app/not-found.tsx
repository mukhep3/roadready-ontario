import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="container narrow">
      <h1>Page not found</h1>
      <p>That page doesn&apos;t exist. Try a <Link href="/g1-practice-test/">G1 practice test</Link> or find your <Link href="/road-test-routes/">DriveTest centre&apos;s routes</Link>.</p>
    </div>
  );
}
