# RoadReady Ontario

A static website for Ontario driving tests: G1 practice tests, five timed mock tests, a road sign guide,
G2 and G road test guides, and a page for each DriveTest centre (plus a G2 and a G page per centre)
with a route player: reported routes drawn on a map, played back step by step with spoken turns,
a route quiz, an "Open in Google Maps" hand-off for a practice drive, a parked review mode and GPX
download. There is no live GPS driving mode on purpose. Credited YouTube videos are embedded. It earns money from Google AdSense, so pages are built to rank in search.

## Commands

    npm install
    npm run dev           # local preview at http://localhost:3000
    npm test              # quiz scoring, question and route data checks (Vitest)
    npm run validate      # quick data summary
    npm run build         # static site in out/
    npm run check:pages   # checks titles, links, structured data and sitemap in out/
    BROWSER_DEPS_DIR=<folder with puppeteer-core and @sparticuz/chromium> node scripts/render-check.mjs
                          # opens every page in a phone-sized browser, answers quizzes, checks maps

## Settings (environment variables, e.g. in Vercel)

    NEXT_PUBLIC_SITE_URL=https://www.your-domain.ca   # required before launch: canonical URLs, sitemap
    NEXT_PUBLIC_CONTACT_EMAIL=you@your-domain.ca      # shown on Contact and used by the route report form
    NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXX # leave empty until AdSense approves the site
    NEXT_PUBLIC_AD_PLACEHOLDERS=hide                   # hides the dashed "Ad placeholder" boxes

After AdSense approval, put your publisher line in public/ads.txt and give each AdSlot a slotId.
Ad slots never sit inside a quiz question or on top of a map (the render check tests this).

## Deploy

Vercel: import the folder, framework Next.js, build command `npm run build`, output folder `out`.
Any static host works since the whole site is plain files.

## Data and sources

- data/centres.json: all 92 DriveTest locations (56 centres, 36 travel points) from
  drivetest.ca's alphabetical list, retrieved 2026-12-14.
- data/official-rules.json: G1, G2 and G rules with ontario.ca or drivetest.ca source links and dates.
- data/questions/*.json: 443 G1 questions written in our own words from the Official MTO Driver's
  Handbook, each with one correct answer, an explanation and a source link.
- data/routes/*.json: reported routes for 35 centres. A route is "traced" only where a written source
  names the streets in order; videos without readable street names are embedded and marked untraced.
  Videos are embedded with YouTube's player and credited, never downloaded.
- Route lines are drawn in the visitor's browser (lib/trace/): the player loads OpenFreeMap vector
  tiles around the centre, finds each reported intersection by street name and follows the streets
  between them. Results are cached in localStorage. Turns with no findable intersection are listed as
  "Not placed on the map", never guessed. data/route-geometry.json (empty now) overrides this per route
  if you ever save fixed lines; scripts/trace-routes.mjs can fill it from a normal connection.

## Libraries and credits

- Map: MapLibre GL JS (BSD-3-Clause), tiles and style from OpenFreeMap (free, no key),
  OpenMapTiles schema, map data (c) OpenStreetMap contributors (ODbL). Credits show on the map and footer.
- Animation: CSS (scroll-driven reveal, lane and route-draw keyframes), Motion (MIT) where used. Icons: Lucide (ISC). Fonts: Geist and Geist Mono (OFL, `geist` package) and Instrument Serif via Fontsource (OFL).
- Tile decoding: @mapbox/vector-tile and pbf (BSD-3-Clause).
- Logo and hero art are original SVG made for this site.
- Voice uses the browser's built-in speech (Web Speech API), so nothing is sent to a server.

## Known caveats

- Several traced routes come from 2017 to 2019 blogs and some start at former centre locations
  (Brampton First Gulf Blvd, Peterborough Erskine Ave). The pages say so.
- Lines are matched from street names, so a line can be off where a report is vague or a street name
  repeats. Each route page says so and links to the report form.
- YouTube video descriptions could not be read from the build machine, so no route was traced from a
  video and no new routes were added from videos. Reading the descriptions and chapters would let many more routes be traced.
- Rules and fees change; re-check data/official-rules.json against its source links every few months.
