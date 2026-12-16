import Link from 'next/link';
import { ALL_QUESTIONS, QUESTION_SETS, RULES_QUESTIONS, SIGN_QUESTIONS } from '@/lib/data';
import { MOCK_TEST_COUNT } from '@/lib/quiz';
import { pageMeta } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import AdSlot from '@/components/AdSlot';

export const metadata = pageMeta({
  title: `Free G1 Practice Test Ontario (${ALL_QUESTIONS.length} Questions, 2026)`,
  description: `Practise for the Ontario G1 knowledge test with ${ALL_QUESTIONS.length} questions on road signs and rules of the road, each with an explanation, plus ${MOCK_TEST_COUNT} full mock tests.`,
  path: '/g1-practice-test/',
});

export default function PracticeHub() {
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'G1 practice tests', href: '/g1-practice-test/' }]} />
      <h1>Free Ontario G1 practice tests</h1>
      <p className="lead">
        {ALL_QUESTIONS.length} questions in plain language: {SIGN_QUESTIONS.length} on road signs and {RULES_QUESTIONS.length} on the rules of the road. Every answer comes with a short explanation, so you learn the rule and not just the letter.
      </p>

      <h2>Full mock tests</h2>
      <p>Each mock test has 20 sign questions and 20 rules questions, like the two parts of the real test. You pass a section at 80%. The real test has no time limit, so the 30-minute timer is optional.</p>
      <div className="grid grid-2">
        {Array.from({ length: MOCK_TEST_COUNT }, (_, i) => (
          <Link key={i} className="card card-link" href={i === 0 ? '/g1-practice-test/mock-test/' : `/g1-practice-test/mock-test/${i + 1}/`}>
            <h3>G1 mock test {i + 1}</h3>
            <p className="muted small" style={{ margin: 0 }}>40 questions, no repeats from the other mock tests.</p>
          </Link>
        ))}
      </div>

      <AdSlot name="practice-hub-middle" />

      <h2>Practice by topic</h2>
      <p>Topic practice shows whether you were right straight after each answer.</p>
      <div className="grid">
        {QUESTION_SETS.map((s) => (
          <Link key={s.slug} href={`/g1-practice-test/${s.slug}/`} className="card card-link">
            <h3>{s.title}</h3>
            <p className="muted small" style={{ margin: 0 }}>{s.questions.length} questions. {s.description}</p>
          </Link>
        ))}
      </div>

      <h2>How to use these tests</h2>
      <p>Start with road signs, since that section is mostly memory. Then work through the rules topics, and read the explanation every time you get one wrong. When you can score 90% or more on a full mock test twice in a row, you are in good shape for the real thing.</p>
      <p>Our questions are written from the <a href="https://www.ontario.ca/document/official-mto-drivers-handbook" target="_blank" rel="noopener">Official MTO Driver&apos;s Handbook</a>. They are not the real test questions, which are not public. For what to bring and how the test is scored, read our <Link href="/g1-test/">G1 test guide</Link>.</p>
    </div>
  );
}
