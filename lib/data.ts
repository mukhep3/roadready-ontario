import centresFile from '@/data/centres.json';
import rulesFile from '@/data/official-rules.json';
import signsFile from '@/data/signs.json';
import qSigns from '@/data/questions/signs.json';
import qIntersections from '@/data/questions/intersections.json';
import qRoad from '@/data/questions/speed-lanes-highways.json';
import qLicensing from '@/data/questions/licensing-penalties.json';
import qSharing from '@/data/questions/sharing-safety.json';
import routesGta from '@/data/routes/gta.json';
import routesEastNorth from '@/data/routes/east-north.json';
import routesSouthWest from '@/data/routes/south-west.json';
import geometryFile from '@/data/route-geometry.json';
import type { Centre, CentreRoutes, OfficialFact, Question, Route, RouteGeometry, SignInfo } from './types';

export interface QuestionSet {
  slug: string;
  title: string;
  seoTitle: string;
  short: string;
  description: string;
  questions: Question[];
}

export const QUESTION_SETS: QuestionSet[] = [
  {
    slug: 'road-signs',
    seoTitle: 'G1 Road Signs Practice Test',
    title: 'G1 Road Signs Practice Test',
    short: 'Road signs',
    description:
      'Regulatory, warning, school, construction and railway signs, plus traffic lights and pavement markings, each drawn and explained.',
    questions: qSigns as Question[],
  },
  {
    slug: 'intersections-right-of-way',
    seoTitle: 'G1 Right-of-Way and Intersections Test',
    title: 'Intersections and Right-of-Way Practice Test',
    short: 'Intersections and right-of-way',
    description: 'Who goes first, traffic lights, turns, roundabouts, pedestrian crossovers and railway crossings.',
    questions: qIntersections as Question[],
  },
  {
    slug: 'speed-lanes-highways',
    seoTitle: 'G1 Speed, Lanes and Highways Test',
    title: 'Speed, Lanes, Parking and Highways Practice Test',
    short: 'Speed, lanes and highways',
    description: 'Speed limits, following distance, passing, pavement markings, freeway driving, headlights and parking.',
    questions: qRoad as Question[],
  },
  {
    slug: 'licensing-penalties',
    seoTitle: 'G1 Licensing and Demerit Points Test',
    title: 'Licensing Rules, Demerits and Penalties Practice Test',
    short: 'Licensing and penalties',
    description: 'G1 and G2 conditions, zero alcohol rules, demerit points, stunt and distracted driving, and collisions.',
    questions: qLicensing as Question[],
  },
  {
    slug: 'sharing-the-road',
    seoTitle: 'G1 Sharing the Road Practice Test',
    title: 'Sharing the Road and Safe Driving Practice Test',
    short: 'Sharing the road and safety',
    description: 'Cyclists, pedestrians, school buses, streetcars, emergency vehicles, winter driving, skids and emergencies.',
    questions: qSharing as Question[],
  },
];

export const ALL_QUESTIONS: Question[] = QUESTION_SETS.flatMap((s) => s.questions);
export const RULES_QUESTIONS = ALL_QUESTIONS.filter((q) => q.section === 'rules');
export const SIGN_QUESTIONS = ALL_QUESTIONS.filter((q) => q.section === 'signs');

export function getQuestionSet(slug: string): QuestionSet | undefined {
  return QUESTION_SETS.find((s) => s.slug === slug);
}

export const SIGNS: SignInfo[] = signsFile as SignInfo[];
export const SIGN_CATEGORIES: { id: string; title: string; blurb: string }[] = [
  { id: 'regulatory', title: 'Regulatory signs', blurb: 'Rules you must obey. Most are white with black or red, and many use a red circle and slash.' },
  { id: 'warning', title: 'Warning signs', blurb: 'Yellow diamonds that tell you about a hazard or a change in the road ahead.' },
  { id: 'school', title: 'School signs', blurb: 'Fluorescent yellow-green signs near schools and school crossings.' },
  { id: 'temporary', title: 'Temporary and construction signs', blurb: 'Orange signs for work zones, where traffic fines are doubled when workers are present.' },
  { id: 'railway', title: 'Railway crossing signs', blurb: 'Signs that mark where a road crosses train tracks.' },
  { id: 'information', title: 'Information and guide signs', blurb: 'Directions, services and reserved lanes.' },
  { id: 'traffic-lights', title: 'Traffic lights and pedestrian signals', blurb: 'What each light, arrow and flashing signal means.' },
  { id: 'pavement-markings', title: 'Pavement markings', blurb: 'What solid and broken, yellow and white lines tell you.' },
  { id: 'other', title: 'Other signs', blurb: 'Signs that do not fit the groups above.' },
];

export const CENTRES_META = centresFile as { source: string; coordinatesSource: string; retrieved: string; centres: Centre[] };
export const CENTRES: Centre[] = CENTRES_META.centres;
export const FIXED_CENTRES = CENTRES.filter((c) => c.type === 'fixed');

export function getCentre(slug: string): Centre | undefined {
  return CENTRES.find((c) => c.slug === slug);
}

export function travelPointsFor(slug: string): Centre[] {
  return CENTRES.filter((c) => c.type === 'travel' && c.parentSlug === slug);
}

const ROUTE_RESEARCH: CentreRoutes[] = [
  ...(routesGta as CentreRoutes[]),
  ...(routesEastNorth as CentreRoutes[]),
  ...(routesSouthWest as CentreRoutes[]),
];

export function getCentreRoutes(slug: string): CentreRoutes | undefined {
  return ROUTE_RESEARCH.find((r) => r.centreSlug === slug);
}

export function allCentreRoutes(): CentreRoutes[] {
  return ROUTE_RESEARCH;
}

const GEOMETRY = geometryFile as unknown as Record<string, RouteGeometry>;
export function getRouteGeometry(routeId: string): RouteGeometry | undefined {
  const g = GEOMETRY[routeId];
  return g && Array.isArray(g.coordinates) && g.coordinates.length > 1 ? g : undefined;
}

/** A centre page is worth indexing once it has at least one route or examiner note. */
export function centreHasContent(slug: string): boolean {
  const r = getCentreRoutes(slug);
  return !!r && (r.routes.length > 0 || r.examinerFocus.length > 0);
}

export function routeCounts(slug: string): { traced: number; video: number; total: number } {
  const r = getCentreRoutes(slug);
  if (!r) return { traced: 0, video: 0, total: 0 };
  const traced = r.routes.filter((x) => x.traced).length;
  const video = r.routes.filter((x) => x.video).length;
  return { traced, video, total: r.routes.length };
}

export function sortRoutes(routes: Route[]): Route[] {
  const order = { G2: 0, G: 1, unknown: 2 } as const;
  return routes
    .slice()
    .sort((a, b) => order[a.test] - order[b.test] || Number(b.traced) - Number(a.traced) || a.id.localeCompare(b.id));
}

export const RULES_META = rulesFile as { retrieved: string; facts: OfficialFact[] };
export function fact(id: string): OfficialFact {
  const f = RULES_META.facts.find((x) => x.id === id);
  if (!f) throw new Error(`Missing official fact: ${id}`);
  return f;
}

export const REGIONS = ['Central', 'Eastern', 'Southern', 'Western', 'Northern'] as const;
export const REGION_LABEL: Record<string, string> = {
  Central: 'Toronto and the GTA',
  Eastern: 'Eastern Ontario and Ottawa',
  Southern: 'Southwestern Ontario and Niagara',
  Western: 'Central-west Ontario',
  Northern: 'Northern Ontario',
};
