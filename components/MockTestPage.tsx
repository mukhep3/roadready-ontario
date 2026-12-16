import Link from 'next/link';
import { ALL_QUESTIONS } from '@/lib/data';
import { MOCK_TEST_COUNT, buildMockSeries } from '@/lib/quiz';
import { quizJsonLd } from '@/lib/quizSchema';
import Breadcrumbs from './Breadcrumbs';
import Quiz from './Quiz';
import AdSlot from './AdSlot';
import JsonLd from './JsonLd';

export function mockPath(n: number) {
  return n === 1 ? '/g1-practice-test/mock-test/' : `/g1-practice-test/mock-test/${n}/`;
}

export default function MockTestPage({ n }: { n: number }) {
  const series = buildMockSeries(ALL_QUESTIONS);
  const questions = series[n - 1];
  const path = mockPath(n);
  const title = `Ontario G1 mock test ${n}`;
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'G1 practice tests', href: '/g1-practice-test/' }, { name: `Mock test ${n}`, href: path }]} />
      <h1>{title}: 40 questions</h1>
      <p className="lead">
        20 road sign questions, then 20 rules of the road questions. You see your score and every explanation at the end. You pass each section at 80% (16 of 20).
      </p>
      <Quiz questions={questions} mode="mock" title={title} timeLimitMinutes={30} />
      <AdSlot name="mock-below-quiz" />
      <h2>More mock tests</h2>
      <p>None of the five mock tests repeat questions, so together they cover 200 different questions.</p>
      <ul>
        {Array.from({ length: MOCK_TEST_COUNT }, (_, i) => i + 1)
          .filter((i) => i !== n)
          .map((i) => (
            <li key={i}><Link href={mockPath(i)}>G1 mock test {i}</Link></li>
          ))}
        <li><Link href="/g1-practice-test/">Practise by topic with instant feedback</Link></li>
      </ul>
      <h2>About the real G1 test</h2>
      <p>
        The knowledge test is multiple choice and covers road signs and the rules of the road. DriveTest asks for at least 80% overall, and if you fail you only redo the sections you missed. There is no time limit, but you need to finish before the centre closes. Read the full <Link href="/g1-test/">G1 test guide</Link> for what to bring and what it costs.
      </p>
      <JsonLd data={quizJsonLd(title, path, questions)} />
    </div>
  );
}
