// Static checks on the exported site in ./out (run after `npm run build`).
// Every page: one <h1>, a <title>, a meta description, a canonical URL, valid JSON-LD,
// and every internal link must point to a page or file that exists.
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('out');
if (!fs.existsSync(OUT)) {
  console.error('out/ not found. Run `npm run build` first.');
  process.exit(1);
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

const files = walk(OUT);
const html = files.filter((f) => f.endsWith('.html') && !f.endsWith('404.html') && !path.basename(path.dirname(f)).startsWith('_'));
const exists = (urlPath) => {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (clean === '' ) return true;
  const p = path.join(OUT, clean);
  return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
};

const problems = [];
const titles = new Map();
let pages = 0;
for (const f of html) {
  const rel = '/' + path.relative(OUT, f).replace(/index\.html$/, '').replace(/\\/g, '/');
  const s = fs.readFileSync(f, 'utf8');
  if (rel.startsWith('/_not-found') || rel === '/404/') continue;
  pages++;
  const h1 = (s.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${rel}: ${h1} <h1> tags`);
  const title = (s.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (!title || title.length < 10) problems.push(`${rel}: missing or short <title>`);
  else {
    if (title.length > 75) problems.push(`${rel}: title is ${title.length} chars (keep under ~75)`);
    if (titles.has(title)) problems.push(`${rel}: duplicate title with ${titles.get(title)}`);
    titles.set(title, rel);
  }
  const desc = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!desc || desc.length < 50) problems.push(`${rel}: missing or short meta description`);
  if (!/<link rel="canonical" href="[^"]+"/.test(s)) problems.push(`${rel}: no canonical link`);
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { problems.push(`${rel}: invalid JSON-LD`); }
  }
  for (const m of s.matchAll(/href="(\/[^"]*)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (href.startsWith('//')) continue;
    if (!exists(href)) problems.push(`${rel}: broken link ${href}`);
  }
  for (const m of s.matchAll(/src="(\/[^"]+)"/g)) {
    if (!exists(m[1])) problems.push(`${rel}: missing asset ${m[1]}`);
  }
  if (rel.startsWith('/road-test-routes/') && rel !== '/road-test-routes/' && !s.includes('data-testid="route-player"') && !s.includes('data-testid="centre-map"'))
    problems.push(`${rel}: no map container`);
  if (/^\/g1-practice-test\/.+/.test(rel) && !s.includes('data-testid="quiz"')) problems.push(`${rel}: no quiz`);
}

for (const must of ['robots.txt', 'sitemap.xml', 'ads.txt', 'favicon.svg']) if (!fs.existsSync(path.join(OUT, must))) problems.push(`missing ${must}`);
const sitemap = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const u of urls) {
  const p = new URL(u).pathname;
  if (!exists(p)) problems.push(`sitemap lists missing page ${p}`);
}

console.log(`Checked ${pages} pages, ${urls.length} sitemap URLs.`);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log('All page checks passed.');
