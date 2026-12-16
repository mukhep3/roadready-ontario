# Route research output schema (one JSON file per agent)

Write a JSON array, one object per centre you researched:

{
  "centreSlug": "brampton",            // must match slug in data/centres.json
  "researchedAt": "2026-12-14",
  "searchNotes": "short note: what you searched, how many videos checked",
  "routes": [
    {
      "id": "brampton-g2-1",           // <slug>-<g2|g|road>-<n>
      "test": "G2" | "G" | "unknown",
      "name": "Short name in our own words, e.g. 'Main St S and Steeles loop'",
      "video": {                         // null if the route comes from a written source only
        "youtubeId": "11-char id",
        "url": "https://www.youtube.com/watch?v=ID",
        "title": "exact title as shown on YouTube",
        "channel": "channel / creator name",
        "channelUrl": "https://www.youtube.com/@handle or null",
        "published": "YYYY-MM-DD or null",
        "verified": true                 // you fetched the watch page (or oEmbed) and it exists
      },
      "traced": true | false,            // true ONLY if the street sequence is confirmed by a written source
      "routeSource": "where the street list came from: e.g. 'video description', 'video chapters', 'blog post at <url>'",
      "routeSourceUrl": "url",
      "steps": [                         // empty array when traced=false
        { "turn": "start|left|right|straight|merge|exit|park|end", "street": "Main St S", "at": "cross street or landmark, or null", "note": "optional, own words" }
      ],
      "manoeuvres": ["parallel park", "three-point turn", "roadside stop", "highway merge (401)" ... only those the source says],
      "trickySpots": [ { "where": "Main St S & Steeles Ave W", "why": "own words", "source": "url" } ]
    }
  ],
  "examinerFocus": [ { "point": "own words, e.g. 'examiners at this centre often include a 401 merge for G tests'", "source": "url" } ],
  "otherSources": [ { "title": "...", "url": "..." } ]
}

Rules: never invent a route, street, video, ID, title or channel. Paraphrase (own words); only street names may be copied.
If a video exists but its streets can't be confirmed from title/description/chapters/captions/another written source, include it with traced=false and steps=[].
