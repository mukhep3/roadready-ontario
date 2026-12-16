import Link from 'next/link';
import { notFound } from 'next/navigation';
import { QUESTION_SETS, SIGNS, getQuestionSet } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import { quizJsonLd } from '@/lib/quizSchema';
import Breadcrumbs from '@/components/Breadcrumbs';
import Quiz from '@/components/Quiz';
import StudyList from '@/components/StudyList';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';

export const dynamicParams = false;

export function generateStaticParams() {
  return QUESTION_SETS.map((s) => ({ topic: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const set = getQuestionSet(topic);
  if (!set) return {};
  return pageMeta({
    title: `${set.seoTitle} (${set.questions.length} Questions)`,
    description: `${set.questions.length} free Ontario G1 practice questions on ${set.short.toLowerCase()}. ${set.description} Instant feedback and an explanation for every answer.`,
    path: `/g1-practice-test/${set.slug}/`,
  });
}

export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const set = getQuestionSet(topic);
  if (!set) notFound();
  const path = `/g1-practice-test/${set.slug}/`;
  const signNames = Object.fromEntries(SIGNS.map((s) => [s.id, s.name]));
  const others = QUESTION_SETS.filter((s) => s.slug !== set.slug);
  return (
    <div className="container narrow">
      <Breadcrumbs items={[{ name: 'G1 practice tests', href: '/g1-practice-test/' }, { name: set.short, href: path }]} />
      <h1>{set.title}</h1>
      <p className="lead">{set.questions.length} questions. {set.description} Pick an answer to see right away whether it&apos;s correct and why.</p>

      <Quiz questions={set.questions} mode="practice" title={set.title} />

      <AdSlot name="topic-below-quiz" />

      <h2>All {set.questions.length} questions with answers</h2>
      <p>Prefer to study before you test yourself? Open any question to see the answer and the reason.</p>
      <StudyList questions={set.questions} signNames={signNames} />

      <AdSlot name="topic-below-study-list" />

      <h2>Keep practising</h2>
      <ul>
        <li><Link href="/g1-practice-test/mock-test/">Take a full 40-question G1 mock test</Link></li>
        {others.map((o) => (
          <li key={o.slug}><Link href={`/g1-practice-test/${o.slug}/`}>{o.title}</Link></li>
        ))}
        <li><Link href="/road-signs/">Every Ontario road sign, explained</Link></li>
      </ul>
      <JsonLd data={quizJsonLd(set.title, path, set.questions)} />
    </div>
  );
}
