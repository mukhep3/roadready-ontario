/**
 * Site-wide settings. The domain is a config value: set NEXT_PUBLIC_SITE_URL
 * (for example https://www.yourdomain.ca) before building for production.
 */
export const SITE = {
  name: 'RoadReady Ontario',
  shortName: 'RoadReady',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.example.com').replace(/\/$/, ''),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@example.com',
  description:
    'Free Ontario G1 practice tests written in plain language, plus reported G2 and G road test routes for DriveTest centres, with maps and tips.',
  /** Google AdSense publisher id, e.g. ca-pub-1234567890. Empty = placeholder ad slots only. */
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '',
  lastReviewed: '2026-12-14',
};

export function absoluteUrl(path = '/'): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${SITE.url}${p}`;
}
