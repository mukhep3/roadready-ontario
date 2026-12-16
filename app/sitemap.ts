import type { MetadataRoute } from 'next';
import { FIXED_CENTRES, QUESTION_SETS, centreHasContent } from '@/lib/data';
import { MOCK_TEST_COUNT } from '@/lib/quiz';
import { testPageParams, testHasRoutes } from '@/lib/routePages';
import { SITE, absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = SITE.lastReviewed;
  const paths = [
    '/',
    '/g1-practice-test/',
    '/g1-practice-test/mock-test/',
    ...Array.from({ length: MOCK_TEST_COUNT - 1 }, (_, i) => `/g1-practice-test/mock-test/${i + 2}/`),
    ...QUESTION_SETS.map((s) => `/g1-practice-test/${s.slug}/`),
    '/road-signs/',
    '/g1-test/',
    '/g2-road-test/',
    '/g-road-test/',
    '/road-test-routes/',
    ...FIXED_CENTRES.filter((c) => centreHasContent(c.slug)).map((c) => `/road-test-routes/${c.slug}/`),
    ...testPageParams().filter((p) => testHasRoutes(p.slug, p.test)).map((p) => `/road-test-routes/${p.slug}/${p.test}/`),
    '/report-a-route/',
    '/about/',
    '/contact/',
    '/privacy-policy/',
    '/terms/',
  ];
  return paths.map((p) => ({ url: absoluteUrl(p), lastModified }));
}
