import { describe, expect, it } from 'vitest';
import { googleMapsRouteUrl, isFormerLocation, routeWaypoints, stepPlace } from '@/lib/routes';
import type { Centre, Route } from '@/lib/types';

const centre: Centre = { slug: 'x', name: 'X', region: 'Central', address: '1 Main St', city: 'Brampton', postalCode: 'L6Y 1N7', type: 'fixed', parentSlug: null, services: 'All classes', offersG2: true, offersG: true, lat: 43.66, lng: -79.73 };
const route: Route = {
  id: 'x-g2-1', test: 'G2', name: 'Test loop', video: null, traced: true, routeSource: 'blog', routeSourceUrl: 'https://example.org',
  steps: [
    { turn: 'start', street: 'First Gulf Blvd', at: 'former DriveTest centre' },
    { turn: 'right', street: 'Kennedy Rd S', at: 'First Gulf Blvd' },
    { turn: 'left', street: 'Steeles Ave E', at: 'Kennedy Rd S' },
    { turn: 'left', street: 'Steeles Ave E', at: 'Kennedy Rd S' },
  ],
  manoeuvres: [], trickySpots: [],
};

describe('route helpers', () => {
  it('builds intersection text only for real cross streets', () => {
    expect(stepPlace(route.steps[0], 'Brampton')).toBeNull();
    expect(stepPlace(route.steps[1], 'Brampton')).toBe('Kennedy Rd S & First Gulf Blvd, Brampton, ON');
  });
  it('removes consecutive duplicate waypoints', () => {
    expect(routeWaypoints(route, 'Brampton')).toEqual(['Kennedy Rd S & First Gulf Blvd, Brampton, ON', 'Steeles Ave E & Kennedy Rd S, Brampton, ON']);
  });
  it('makes a Google Maps link that starts and ends at the centre', () => {
    const url = googleMapsRouteUrl(route, centre, false)!;
    const u = new URL(url);
    expect(u.hostname).toBe('www.google.com');
    expect(u.searchParams.get('origin')).toBe('43.66,-79.73');
    expect(u.searchParams.get('destination')).toBe('43.66,-79.73');
    expect(u.searchParams.get('waypoints')!.split('|')).toHaveLength(2);
  });
  it('returns null when there are too few known turns', () => {
    expect(googleMapsRouteUrl({ ...route, steps: route.steps.slice(0, 2) }, centre, false)).toBeNull();
  });
  it('spots routes from a former centre location', () => {
    expect(isFormerLocation({ ...route, name: 'Former First Gulf Blvd centre loop' })).toBe(true);
    expect(isFormerLocation(route)).toBe(false);
  });
});
