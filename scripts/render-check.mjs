// Opens every exported page in headless Chromium and checks it renders without errors.
// Quiz pages: answers a question and checks feedback appears. Mock tests: answers all 40,
// submits and checks a score shows. Centre pages: checks the Leaflet map initialises.
// Needs puppeteer-core plus a Chromium. Set BROWSER_DEPS_DIR to a folder where
// `npm install puppeteer-core @sparticuz/chromium` was run, or set CHROME_PATH.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';

const depsDir = process.env.BROWSER_DEPS_DIR || process.cwd();
const req = createRequire(path.join(path.resolve(depsDir), 'package.json'));
const puppeteer = req('puppeteer-core');
let executablePath = process.env.CHROME_PATH;
let args = ['--no-sandbox'];
if (!executablePath) {
  const chromium = (await import(req.resolve('@sparticuz/chromium'))).default;
  executablePath = await chromium.executablePath();
  args = chromium.args;
}

const OUT = path.resolve('out');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((rq, rs) => {
  let p = decodeURIComponent(new URL(rq.url, 'http://x').pathname);
  let f = path.join(OUT, p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { rs.writeHead(404); return rs.end('not found'); }
  rs.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(rs);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

function pages(dir, prefix = '/') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (!d.isDirectory() || d.name.startsWith('_') || d.name === '404' || d.name === 'signs') return [];
    const sub = `${prefix}${d.name}/`;
    const inner = pages(path.join(dir, d.name), sub);
    return fs.existsSync(path.join(dir, d.name, 'index.html')) ? [sub, ...inner] : inner;
  });
}
const all = ['/', ...pages(OUT)];

const browser = await puppeteer.launch({ executablePath, args, headless: true });
const failures = [];
let checked = 0;
const stats = { quizzesAnswered: 0, mockSubmitted: 0, mapsReady: 0 };

for (const url of all) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push(`console: ${m.text()}`);
  });
  // External hosts (map tiles, YouTube thumbnails) are unreachable in CI; block them so they can't hang the check.
  await page.setRequestInterception(true);
  page.on('request', (r) => (r.url().startsWith(base) ? r.continue() : r.abort()));
  try {
    await page.goto(base + url, { waitUntil: 'networkidle0', timeout: 30000 });
    const h1 = await page.$eval('h1', (e) => e.textContent?.trim() || '').catch(() => '');
    if (!h1) failures.push(`${url}: no h1 rendered`);

    if (await page.$('[data-testid="quiz"]')) {
      const isMock = url.includes('mock-test');
      if (!isMock) {
        await page.click('[data-option="0"]');
        await page.waitForSelector('[data-testid="feedback"]', { timeout: 5000 });
        await page.click('[data-testid="next"]');
        const pos = await page.$eval('.quiz-top span', (e) => e.textContent);
        if (!/Question 2 of/.test(pos || '')) failures.push(`${url}: did not advance to question 2`);
        stats.quizzesAnswered++;
      } else {
        for (let i = 0; i < 40; i++) {
          await page.click('[data-option="1"]');
          if (i < 39) await page.click('[data-testid="next"]');
        }
        await page.click('[data-testid="submit"]');
        await page.waitForSelector('[data-testid="quiz-results"]', { timeout: 5000 });
        const score = await page.$eval('.result-big', (e) => e.textContent || '');
        if (!/\d+ \/ 40/.test(score)) failures.push(`${url}: no score after submit (${score})`);
        stats.mockSubmitted++;
      }
    }

    const map = await page.$('[data-testid="route-map"]');
    if (map) {
      await page.evaluate(() => document.querySelector('[data-testid="route-map"]')?.scrollIntoView());
      await page.waitForFunction(() => document.querySelector('[data-testid="route-map"]')?.getAttribute('data-map-ready') === 'true', { timeout: 10000 }).catch(() => {});
      const ready = await page.$eval('[data-testid="route-map"]', (e) => e.getAttribute('data-map-ready') === 'true' && !!e.querySelector('.leaflet-marker-pane, .leaflet-overlay-pane'));
      if (!ready) failures.push(`${url}: map did not initialise`);
      else stats.mapsReady++;
    }

    if (await page.$('[data-testid="report-form"]')) {
      await page.click('[data-testid="report-form"] button[type="submit"]');
      const err = await page.$('[data-testid="report-form"] .error');
      if (!err) failures.push(`${url}: report form accepted an empty report`);
    }

    // Ad slots must never sit inside a quiz or a map.
    const badAd = await page.evaluate(() => [...document.querySelectorAll('.ad-slot')].some((a) => a.closest('.quiz, .map-wrap')));
    if (badAd) failures.push(`${url}: ad slot inside quiz or map`);

    // Nothing wider than the phone screen.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 2) failures.push(`${url}: page is ${overflow}px wider than a phone screen`);

    for (const e of errors) failures.push(`${url}: ${e}`);
    checked++;
  } catch (e) {
    failures.push(`${url}: ${e.message}`);
  } finally {
    await page.close();
  }
}
await browser.close();
server.close();
console.log(`Rendered ${checked}/${all.length} pages. Practice quizzes answered: ${stats.quizzesAnswered}. Mock tests submitted: ${stats.mockSubmitted}. Maps initialised: ${stats.mapsReady}.`);
if (failures.length) {
  console.log(failures.join('\n'));
  process.exit(1);
}
console.log('All render checks passed.');
