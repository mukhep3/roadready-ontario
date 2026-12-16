import type { Centre, Route } from '@/lib/types';
import { TURN_LABEL, googleMapsRouteUrl, isFormerLocation, isValidYoutubeId } from '@/lib/routes';
import YouTubeEmbed from './YouTubeEmbed';

export default function RouteCard({ route, centre, color, hasGeometry }: { route: Route; centre: Centre; color?: string; hasGeometry: boolean }) {
  const former = isFormerLocation(route);
  const gmaps = route.traced ? googleMapsRouteUrl(route, centre, former) : null;
  const testLabel = route.test === 'unknown' ? 'Test not stated' : `${route.test} test`;
  return (
    <article className="route" id={route.id} data-testid="route-card" style={color ? { borderLeft: `5px solid ${color}` } : undefined}>
      <h3>
        <span className={`badge ${route.test === 'G2' ? 'g2' : route.test === 'G' ? 'g' : 'unknown'}`}>{testLabel}</span>
        {route.traced ? <span className="badge traced">Streets traced</span> : null}
        {route.video ? <span className="badge video">Video</span> : null}
        <br />
        {route.name}
      </h3>

      {route.traced && route.steps.length > 0 && (
        <>
          {former && (
            <p className="notice small">This reported route starts from an older centre location, so use it to learn the area, not as the exact current route.</p>
          )}
          <ol className="steps">
            {route.steps.map((s, i) => (
              <li key={i}>
                <strong>{TURN_LABEL[s.turn] ?? s.turn}</strong>
                {s.street ? <> {s.turn === 'start' || s.turn === 'end' || s.turn === 'park' ? 'on' : 'onto'} {s.street}</> : null}
                {s.at ? <span className="muted"> at {s.at}</span> : null}
                {s.note ? <span className="note">{s.note}</span> : null}
              </li>
            ))}
          </ol>
          <p className="small">
            {hasGeometry ? 'Drawn on the map above. ' : ''}
            {gmaps ? (
              <a href={gmaps} target="_blank" rel="noopener nofollow">Open these turns in Google Maps</a>
            ) : null}
          </p>
        </>
      )}

      {!route.traced && (
        <p className="small muted">
          {route.video
            ? 'We could not confirm the exact streets in writing, so this route is not traced. Watch the video to see it driven.'
            : 'This report names the streets but not the order of the turns, so it is not traced. The roads are listed in the route name above.'}
        </p>
      )}

      {route.manoeuvres.length > 0 && (
        <p className="small"><strong>Reported manoeuvres:</strong> {route.manoeuvres.join(', ')}</p>
      )}

      {route.trickySpots.length > 0 && (
        <>
          <p style={{ marginBottom: 4 }}><strong>Watch out for</strong></p>
          <ul>
            {route.trickySpots.map((t, i) => (
              <li key={i}>
                <strong>{t.where}:</strong> {t.why}
              </li>
            ))}
          </ul>
        </>
      )}

      {route.video && isValidYoutubeId(route.video.youtubeId) && (
        <>
          <YouTubeEmbed id={route.video.youtubeId} title={route.video.title} />
          <p className="credit">
            Video: &ldquo;{route.video.title}&rdquo; by{' '}
            {route.video.channelUrl ? (
              <a href={route.video.channelUrl} target="_blank" rel="noopener">{route.video.channel}</a>
            ) : (
              route.video.channel
            )}{' '}
            on <a href={route.video.url} target="_blank" rel="noopener">YouTube</a>. All rights belong to the creator.
          </p>
        </>
      )}

      <p className="credit">
        Source: {route.routeSource}
        {route.routeSourceUrl ? (
          <>
            {' '}(<a href={route.routeSourceUrl} target="_blank" rel="noopener nofollow">link</a>)
          </>
        ) : null}
      </p>
    </article>
  );
}
