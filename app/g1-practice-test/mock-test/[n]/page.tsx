import { notFound } from 'next/navigation';
import MockTestPage, { mockPath } from '@/components/MockTestPage';
import { MOCK_TEST_COUNT } from '@/lib/quiz';
import { pageMeta } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: MOCK_TEST_COUNT - 1 }, (_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  return pageMeta({
    title: `G1 Mock Test ${n}: 40 Ontario Practice Questions`,
    description: `Ontario G1 mock test ${n}: 40 new questions (20 signs, 20 rules) that don't repeat the other mock tests, with explanations and section scores.`,
    path: mockPath(n),
  });
}

export default async function Page({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  if (!Number.isInteger(n) || n < 2 || n > MOCK_TEST_COUNT) notFound();
  return <MockTestPage n={n} />;
}
