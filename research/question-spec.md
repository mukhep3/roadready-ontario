# G1 practice question spec

Output: a JSON array written to your assigned file in data/questions/. Each item:

{
  "id": "<file-prefix>-001",                 // unique, zero padded
  "section": "rules" | "signs",
  "topic": "short-topic-slug",               // e.g. "intersections", "school-buses"
  "question": "Question text in our own words.",
  "options": ["A", "B", "C", "D"],           // exactly 4, all plausible, no "all of the above"/"none of the above"
  "answer": 0,                               // index of the ONE correct option
  "explanation": "1-3 sentences in our own words explaining why the answer is right (and the trap, if any).",
  "sign": "stop",                            // optional; id of an SVG in public/signs/<id>.svg (signs file only)
  "sourceUrl": "https://www.ontario.ca/document/official-mto-drivers-handbook/..."  // handbook chapter or official page
}

Hard rules
- Facts must match the Official MTO Driver's Handbook (https://www.ontario.ca/document/official-mto-drivers-handbook) and other official Ontario pages. Check facts you are unsure of with WebFetch on the official chapter. data/official-rules.json holds verified facts with sources: use it, and do not contradict it.
- Never copy handbook sentences. Write everything in your own words. Do not copy questions from other practice-test sites.
- Exactly one option is correct; the others must be clearly wrong under Ontario rules (not merely "less good").
- Spread correct answers evenly across indexes 0-3 (about 25% each). Options of similar length, so length doesn't give the answer away.
- No duplicates or near-duplicates within your file. Ontario only (km/h, metres).
- Avoid figures that change often (fees) unless in official-rules.json.
- Do not call any mcp__hearthbot__ tools. Touch only your own assigned file(s). Validate your JSON with python3 before finishing.
