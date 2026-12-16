import Link from 'next/link';
import { SIGNS, SIGN_CATEGORIES, SIGN_QUESTIONS } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import SignImage from '@/components/SignImage';
import AdSlot from '@/components/AdSlot';

export const metadata = pageMeta({
  title: `Ontario Road Signs and Meanings (${SIGNS.length} Signs)`,
  description: `Every common Ontario road sign for the G1 test: regulatory, warning, school, construction and railway signs, traffic lights and pavement markings, with plain-language meanings.`,
  path: '/road-signs/',
});

export default function RoadSigns() {
  const cats = SIGN_CATEGORIES.filter((c) => SIGNS.some((s) => s.category === c.id));
  return (
    <div className="container">
      <Breadcrumbs items={[{ name: 'Road signs', href: '/road-signs/' }]} />
      <h1>Ontario road signs and what they mean</h1>
      <p className="lead">
        {SIGNS.length} signs, signals and markings you need for the G1 knowledge test, grouped the way the handbook groups them. Shape and colour tell you a lot before you can read a sign, so learn the groups first.
      </p>
      <p>
        <Link className="btn" href="/g1-practice-test/road-signs/">Test yourself on {SIGN_QUESTIONS.length} sign questions</Link>
      </p>
      <nav aria-label="Sign groups">
        <ul>
          {cats.map((c) => (
            <li key={c.id}><a href={`#${c.id}`}>{c.title}</a></li>
          ))}
        </ul>
      </nav>
      {cats.map((c, i) => (
        <section key={c.id} id={c.id}>
          <h2>{c.title}</h2>
          <p>{c.blurb}</p>
          <div className="sign-grid">
            {SIGNS.filter((s) => s.category === c.id).map((s) => (
              <div className="sign-card" key={s.id} id={`sign-${s.id}`}>
                <SignImage id={s.id} alt={`${s.name} sign`} size={110} />
                <h3>{s.name}</h3>
                <p>{s.meaning}</p>
              </div>
            ))}
          </div>
          {i === 1 && <AdSlot name="signs-between-groups" />}
        </section>
      ))}
      <p className="small muted" style={{ marginTop: 32 }}>
        Our sign drawings are simplified illustrations made for study. Real signs can vary in detail. Source for meanings: the{' '}
        <a href="https://www.ontario.ca/document/official-mto-drivers-handbook/signs" target="_blank" rel="noopener">signs chapter of the Official MTO Driver&apos;s Handbook</a>.
      </p>
    </div>
  );
}
