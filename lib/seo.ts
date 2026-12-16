import type { Metadata } from 'next';
import { SITE, absoluteUrl } from './site';

export function pageMeta(opts: { title: string; description: string; path: string; noindex?: boolean; absoluteTitle?: boolean }): Metadata {
  const url = absoluteUrl(opts.path);
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: { title: opts.title, description: opts.description, url, siteName: SITE.name, locale: 'en_CA', type: 'website' },
    twitter: { card: 'summary', title: opts.title, description: opts.description },
  };
}
