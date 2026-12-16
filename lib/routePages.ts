// Server-side helpers that shape a centre's routes for the route pages.
import type { Centre, Route } from './types';
import { getCentreRoutes, getRouteGeometry, sortRoutes, RULES_QUESTIONS, FIXED_CENTRES, routeCounts } from './data';
import { googleMapsRouteUrl, isFormerLocation, isValidYoutubeId } from './routes';
import { buildRouteQuiz } from './routeQuiz';
import type { PlayerRoute } from '@/components/RoutePlayer';

export type TestSlug = 'g2' | 'g';
export const TEST_OF: Record<TestSlug, 'G2' | 'G'> = { g2: 'G2', g: 'G' };

export function playerRoute(r: Route, centre: Centre): PlayerRoute {
  const former = isFormerLocation(r);
  const g = getRouteGeometry(r.id);
  return {
    id: r.id,
    test: r.test,
    name: r.name,
    steps: r.steps,
    former,
    gmapsUrl: r.traced && r.steps.length ? googleMapsRouteUrl(r, centre, former) : null,
    stored: g ? { coordinates: g.coordinates, waypoints: g.waypoints } : null,
  };
}

export function centreRouteData(centre: Centre, test?: TestSlug) {
  const research = getCentreRoutes(centre.slug);
  const all = research ? sortRoutes(research.routes) : [];
  const routes = test ? all.filter((r) => r.test === TEST_OF[test]) : all;
  const playable = routes.filter((r) => r.traced && r.steps.length > 1);
  const videos = routes.filter((r) => r.video && isValidYoutubeId(r.video.youtubeId));
  const untraced = routes.filter((r) => !(r.traced && r.steps.length > 1));
  const spots = routes.flatMap((r) => r.trickySpots.map((t) => ({ ...t, routeId: r.id })));
  const manoeuvres = [...new Set(routes.flatMap((r) => r.manoeuvres))];
  const path = `/road-test-routes/${centre.slug}/${test ? `${test}/` : ''}`;
  const quiz = buildRouteQuiz(playable.length ? playable : routes, RULES_QUESTIONS, centre.name, path);
  return { research, all, routes, playable, videos, untraced, spots, manoeuvres, quiz, path };
}

export function testHasRoutes(slug: string, test: TestSlug): boolean {
  return (getCentreRoutes(slug)?.routes ?? []).some((r) => r.test === TEST_OF[test]);
}

/** Centres that offer a test, for static generation of /road-test-routes/[slug]/[test]/. */
export function testPageParams(): { slug: string; test: TestSlug }[] {
  const out: { slug: string; test: TestSlug }[] = [];
  for (const c of FIXED_CENTRES) {
    if (c.offersG2) out.push({ slug: c.slug, test: 'g2' });
    if (c.offersG) out.push({ slug: c.slug, test: 'g' });
  }
  return out;
}

export interface PickerCentre {
  slug: string;
  name: string;
  city: string;
  region: string;
  postal: string;
  lat: number;
  lng: number;
  routes: number;
  traced: number;
  g: boolean;
  g2: boolean;
}

export function pickerCentres(): PickerCentre[] {
  return FIXED_CENTRES.map((c) => {
    const n = routeCounts(c.slug);
    return { slug: c.slug, name: c.name, city: c.city, region: c.region, postal: c.postalCode, lat: c.lat, lng: c.lng, routes: n.total, traced: n.traced, g: c.offersG, g2: c.offersG2 };
  }).sort((a, b) => a.name.localeCompare(b.name));
}
