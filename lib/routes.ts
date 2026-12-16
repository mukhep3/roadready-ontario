import type { Centre, Route, RouteStep } from './types';

/** Text address for one turn point, e.g. "Kennedy Rd S & Steeles Ave E, Brampton, ON". */
export function stepPlace(step: RouteStep, city: string): string | null {
  const street = (step.street || '').trim();
  const at = (step.at || '').trim();
  if (!street) return null;
  // "at" values like "former DriveTest centre" or "end of curved section" are landmarks, not cross streets.
  const looksLikeStreet = at && /\b(st|street|rd|road|ave|avenue|blvd|boulevard|dr|drive|pkwy|parkway|hwy|highway|cres|crescent|way|line|lane|ln|ct|court|pl|place|trail|tr|gate|cir|circle|sideroad|concession|expy|expressway|row|terrace|\d{2,3})\b/i.test(at);
  if (!looksLikeStreet) return null;
  // Phrases like "toward Biscayne Cres" or "DriveTest centre, heading west" name a direction, not a corner.
  if (/centre|center/i.test(at) || /^(toward|towards|past|after|before|heading|from|via|just|first (left|right|cross|street|turn|exit)|exit (\d|ramp))\b/i.test(at)) return null;
  const cross = at.split(/\s*[&/]\s*|\s+and\s+/i).find((s) => s && s.toLowerCase() !== street.toLowerCase()) || at;
  return `${street} & ${cross}, ${city}, ON`;
}

/** Ordered, de-duplicated turn points that a mapping service can geocode. */
export function routeWaypoints(route: Route, city: string): string[] {
  const out: string[] = [];
  for (const s of route.steps) {
    const p = stepPlace(s, city);
    if (p && out[out.length - 1] !== p) out.push(p);
  }
  return out;
}

/**
 * Google Maps directions link (no API key needed). Starts and ends at the centre unless the
 * route is marked as starting from a former location. Google allows up to ~10 stops in a URL.
 */
export function googleMapsRouteUrl(route: Route, centre: Centre, fromFormerLocation: boolean): string | null {
  const pts = routeWaypoints(route, centre.city);
  if (pts.length < 2) return null;
  const origin = fromFormerLocation ? pts[0] : `${centre.lat},${centre.lng}`;
  const destination = fromFormerLocation ? pts[pts.length - 1] : `${centre.lat},${centre.lng}`;
  const middle = fromFormerLocation ? pts.slice(1, -1) : pts;
  const way = middle.slice(0, 9);
  const params = new URLSearchParams({ api: '1', origin, destination, travelmode: 'driving' });
  if (way.length) params.set('waypoints', way.join('|'));
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function isFormerLocation(route: Route): boolean {
  return /former|old centre|previous location|probably outdated|outdated/i.test(`${route.name} ${route.routeSource}`);
}

export const TURN_LABEL: Record<string, string> = {
  start: 'Start',
  left: 'Turn left',
  right: 'Turn right',
  straight: 'Continue',
  merge: 'Merge',
  exit: 'Exit',
  park: 'Park',
  end: 'Finish',
};

export function youtubeThumb(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function isValidYoutubeId(id: string): boolean {
  return /^[A-Za-z0-9_-]{11}$/.test(id);
}
