// Quick data summary and sanity check without the test runner.
// Prints question, sign, centre and route counts and fails on obvious data mistakes.
import fs from 'node:fs';
import path from 'node:path';

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const problems = [];

const qDir = 'data/questions';
let questions = [];
for (const f of fs.readdirSync(qDir).filter((f) => f.endsWith('.json'))) {
  const d = read(path.join(qDir, f));
  const list = Array.isArray(d) ? d : d.questions;
  questions = questions.concat(list.map((q) => ({ ...q, _file: f })));
}
const ids = new Set();
for (const q of questions) {
  if (ids.has(q.id)) problems.push(`duplicate question id ${q.id}`);
  ids.add(q.id);
  if (!Array.isArray(q.options) || q.options.length !== 4) problems.push(`${q.id}: needs 4 options`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) problems.push(`${q.id}: answer must be 0-3`);
  if (!q.explanation || q.explanation.length < 20) problems.push(`${q.id}: explanation missing`);
  if (!/^https:\/\/(www\.)?(ontario\.ca|drivetest\.ca)\//.test(q.sourceUrl || '')) problems.push(`${q.id}: source must be ontario.ca or drivetest.ca`);
}

const centres = read('data/centres.json');
const centreList = Array.isArray(centres) ? centres : centres.centres;
const slugs = new Set(centreList.map((c) => c.slug));

let researched = 0, withTraced = 0, traced = 0, videoOnly = 0, videos = 0;
for (const f of fs.readdirSync('data/routes').filter((f) => f.endsWith('.json'))) {
  for (const c of read(path.join('data/routes', f))) {
    researched++;
    if (!slugs.has(c.centreSlug)) problems.push(`routes for unknown centre ${c.centreSlug}`);
    if (c.routes.some((r) => r.traced)) withTraced++;
    for (const r of c.routes) {
      if (r.traced) traced++;
      if (r.video) videos++;
      if (r.video && !r.traced) videoOnly++;
      if (r.traced && (!r.routeSourceUrl || r.steps.length < 2)) problems.push(`${r.id}: traced route needs a source and steps`);
      if (!r.traced && r.steps.length) problems.push(`${r.id}: untraced route should list no steps`);
      if (r.video && !/^[A-Za-z0-9_-]{11}$/.test(r.video.youtubeId)) problems.push(`${r.id}: bad YouTube id`);
    }
  }
}

console.log(`Questions: ${questions.length}`);
console.log(`Centres: ${centreList.length} (${centreList.filter((c) => c.type !== 'travel').length} fixed)`);
console.log(`Centres researched: ${researched}, with at least one traced route: ${withTraced}`);
console.log(`Routes traced: ${traced}, videos linked: ${videos}, videos without a traced route: ${videoOnly}`);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log('Data looks consistent.');
