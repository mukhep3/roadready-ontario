import MockTestPage from '@/components/MockTestPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'G1 Mock Test Ontario: Free 40-Question Practice Exam',
  description: 'A free 40-question Ontario G1 mock test: 20 road signs and 20 rules of the road, optional timer, section scores and an explanation for every answer.',
  path: '/g1-practice-test/mock-test/',
});

export default function Page() {
  return <MockTestPage n={1} />;
}
