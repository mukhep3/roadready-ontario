# RoadReady Ontario

A static website for Ontario driving tests: G1 practice tests, five timed mock tests, a road sign guide,
G2 and G road test guides, and a page for each DriveTest centre with reported test routes, a map and
credited YouTube videos. It earns money from Google AdSense, so pages are built to rank in search.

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
- data/route-geometry.json: map lines for traced routes. Empty for now because the build machine could
  not reach the map services. From a normal connection run:

      TRACE_USER_AGENT="RoadReadyOntario/1.0 (https://www.your-domain.ca/contact/)" node scripts/trace-routes.mjs
      npm run build

  Turns with no findable intersection are skipped, not guessed. Until then each traced route shows its
  numbered turns and an "Open these turns in Google Maps" link.

## Known caveats

- Several traced routes come from 2017 to 2019 blogs and some start at former centre locations
  (Brampton First Gulf Blvd, Peterborough Erskine Ave). The pages say so.
- YouTube video descriptions could not be read from the build machine, so no route was traced from a
  video. Reading the descriptions and chapters would let many more routes be traced.
- Rules and fees change; re-check data/official-rules.json against its source links every few months.
