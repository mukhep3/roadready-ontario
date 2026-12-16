export type Section = 'rules' | 'signs' | 'route';

export interface Question {
  id: string;
  section: Section;
  topic: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  sign?: string;
  sourceUrl: string;
}

export interface SignInfo {
  id: string;
  name: string;
  category: string;
  meaning: string;
}

export interface Centre {
  slug: string;
  name: string;
  region: string;
  address: string;
  city: string;
  postalCode: string;
  type: 'fixed' | 'travel';
  parentSlug: string | null;
  services: string;
  offersG2: boolean;
  offersG: boolean;
  lat: number;
  lng: number;
}

export interface RouteStep {
  turn: string;
  street: string;
  at: string | null;
  note?: string | null;
}

export interface RouteVideo {
  youtubeId: string;
  url: string;
  title: string;
  channel: string;
  channelUrl: string | null;
  published: string | null;
  verified: boolean;
}

export interface Route {
  id: string;
  test: 'G2' | 'G' | 'unknown';
  name: string;
  video: RouteVideo | null;
  traced: boolean;
  routeSource: string;
  routeSourceUrl: string | null;
  steps: RouteStep[];
  manoeuvres: string[];
  trickySpots: { where: string; why: string; source?: string }[];
}

export interface CentreRoutes {
  centreSlug: string;
  researchedAt: string;
  searchNotes?: string;
  routes: Route[];
  examinerFocus: { point: string; source: string }[];
  otherSources?: { title: string; url: string }[];
}

export interface RouteGeometry {
  /** [lat, lng] pairs along the road network */
  coordinates: [number, number][];
  /** numbered turn points */
  waypoints: { lat: number; lng: number; label: string }[];
  generatedAt: string;
  method: string;
}

export interface OfficialFact {
  id: string;
  topic: string;
  statement: string;
  sourceUrl: string;
  sourceTitle: string;
}
