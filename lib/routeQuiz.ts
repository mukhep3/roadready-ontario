// Builds a short quiz for one centre's reported routes: turn order, which way you turn,
// tricky spots and the handbook rules behind the manoeuvres reported there. Runs at build time.
import type { Question, Route } from './types';
import { shuffle } from './quiz';

const MANOEUVRE_RULES: [RegExp, RegExp][] = [
  [/parallel/i, /parallel park/i],
  [/three-point|turnabout|u-turn/i, /three-point|turnabout|turn around/i],
  [/roundabout/i, /roundabout/i],
  [/merge|transfer|highway-speed|expressway merge/i, /merg|acceleration lane|entrance ramp|freeway/i],
  [/exit/i, /exit ramp|deceleration|leave the freeway|leaving a freeway|exit lane/i],
  [/roadside|pull/i, /pull(ing)? (over|off)|side of the road|curb|roadside/i],
  [/emergency/i, /emergency/i],
  [/reverse park|parking/i, /revers|back(ing)? (up|into)/i],
];

function seedOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function options(correct: string, pool: string[], seed: number, n = 4): { options: string[]; answer: number } {
  const distractors = shuffle(
    [...new Set(pool.filter((p) => p && p.toLowerCase() !== correct.toLowerCase()))],
    seed,
  ).slice(0, n - 1);
  const opts = shuffle([correct, ...distractors], seed + 7);
  return { options: opts, answer: opts.indexOf(correct) };
}

const TURN_WORD: Record<string, string> = { left: 'Turn left', right: 'Turn right', straight: 'Go straight through', merge: 'Merge onto it' };

export function buildRouteQuiz(routes: Route[], rulesBank: Question[], centreName: string, pageUrl: string, max = 12): Question[] {
  const perRoute: Question[][] = [];
  const allStreets = routes.flatMap((r) => r.steps.map((s) => s.street)).filter(Boolean);
  const allSpots = routes.flatMap((r) => r.trickySpots);
  const multi = routes.length > 1;

  const nth = new Map<string, number>();
  for (const r of routes) {
    const out: Question[] = [];
    perRoute.push(out);
    const seed = seedOf(r.id);
    const k = (nth.get(r.test) ?? 0) + 1;
    nth.set(r.test, k);
    const label = multi ? `On ${r.test === 'unknown' ? 'reported' : r.test} route ${k}` : `On this ${centreName} route`;
    const src = r.routeSourceUrl ?? pageUrl;
    const steps = r.steps;
    // which way do you turn
    let turnQs = 0;
    for (let i = 1; i < steps.length && turnQs < 2; i++) {
      const s = steps[i], prev = steps[i - 1];
      if (s.turn !== 'left' && s.turn !== 'right') continue;
      if (!prev.street || prev.street === s.street) continue;
      if ((seed + i) % 2 === 0 && steps.length > 6) continue; // spread questions along the route
      const opts = ['Turn left', 'Turn right', 'Go straight through', 'Make a U-turn'];
      out.push({
        id: `${r.id}-turn-${i}`,
        section: 'route',
        topic: 'route',
        question: `${label}, you're on ${prev.street}. Which way do you go onto ${s.street}?`,
        options: opts,
        answer: opts.indexOf(TURN_WORD[s.turn]),
        explanation: `The reported route turns ${s.turn} from ${prev.street} onto ${s.street}${s.at && !/centre/i.test(s.at) ? ` at ${s.at}` : ''}.${s.note ? ` Tip: ${s.note}.` : ''}`,
        sourceUrl: src,
      });
      turnQs++;
    }
    // what comes next
    const pairs = steps
      .map((s, i) => ({ s, n: steps[i + 1] }))
      .filter((x) => x.n && x.n.street && x.s.street && x.n.street !== x.s.street && x.n.turn !== 'end');
    if (pairs.length) {
      const pick = pairs[seed % pairs.length];
      const o = options(pick.n.street, allStreets.filter((st) => st !== pick.s.street), seed);
      if (o.options.length >= 3) {
        out.push({
          id: `${r.id}-next-${pick.n.street}`,
          section: 'route',
          topic: 'route',
          question: `${label}, which street do you take after ${pick.s.street}?`,
          ...o,
          explanation: `After ${pick.s.street}, the reported route goes ${pick.n.turn === 'straight' ? 'on' : pick.n.turn} onto ${pick.n.street}.`,
          sourceUrl: src,
        });
      }
    }
    // tricky spots
    for (const t of r.trickySpots.slice(0, 2)) {
      const o = options(t.why, allSpots.filter((x) => x !== t).map((x) => x.why), seed + t.where.length);
      if (o.options.length < 2) continue;
      out.push({
        id: `${r.id}-spot-${seedOf(t.where)}`,
        section: 'route',
        topic: 'tricky-spot',
        question: `Why is ${t.where} reported as a tricky spot?`,
        ...o,
        explanation: t.why,
        sourceUrl: t.source || src,
      });
    }
  }

  // the handbook rules behind the manoeuvres reported here
  const rules: Question[] = [];
  const manoeuvres = [...new Set(routes.flatMap((r) => r.manoeuvres))];
  const used = new Set<string>();
  for (const m of manoeuvres) {
    const rule = MANOEUVRE_RULES.find(([k]) => k.test(m));
    if (!rule) continue;
    const q = rulesBank.find((x) => !used.has(x.id) && (rule[1].test(x.question) || rule[1].test(x.explanation)));
    if (q) {
      used.add(q.id);
      rules.push({ ...q, id: `rule-${q.id}`, question: `Reported here: ${m}. ${q.question}` });
    }
  }

  // take questions from each route in turn, then add up to 3 handbook rules
  const seen = new Set<string>();
  const routeQs: Question[] = [];
  const room = max - Math.min(3, rules.length);
  for (let i = 0; routeQs.length < room && perRoute.some((l) => l.length > i); i++) {
    for (const l of perRoute) if (l[i] && routeQs.length < room && !seen.has(l[i].id)) { seen.add(l[i].id); routeQs.push(l[i]); }
  }
  return [...routeQs, ...rules.slice(0, max - routeQs.length)];
}
