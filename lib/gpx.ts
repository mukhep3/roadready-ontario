// GPX export so a learner can load a reported route into a navigation app they already use.
const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

export function toGpx(name: string, line: [number, number][], points: { lat: number; lng: number; label: string }[]): string {
  const wpts = points.map((p) => `  <wpt lat="${p.lat}" lon="${p.lng}"><name>${esc(p.label)}</name></wpt>`).join('\n');
  const trk = line.length > 1
    ? `  <trk><name>${esc(name)}</name><trkseg>\n${line.map(([lat, lng]) => `    <trkpt lat="${lat}" lon="${lng}"/>`).join('\n')}\n  </trkseg></trk>`
    : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="RoadReady Ontario" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata><name>${esc(name)}</name><desc>Reported practice route, not an official DriveTest route. Map data (c) OpenStreetMap contributors.</desc></metadata>
${wpts}
${trk}
</gpx>
`;
}
