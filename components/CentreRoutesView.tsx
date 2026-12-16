import Link from 'next/link';
import { Info, ListChecks, TriangleAlert, Video } from 'lucide-react';
import type { Centre } from '@/lib/types';
import { centreRouteData, playerRoute, type TestSlug } from '@/lib/routePages';
import RoutePlayer from './RoutePlayer';
import Quiz from './Quiz';
import YouTubeEmbed from './YouTubeEmbed';
import AdSlot from './AdSlot';
import Reveal from './Reveal';

export default function CentreRoutesView({ centre, test }: { centre: Centre; test?: TestSlug }) {
  const d = centreRouteData(centre, test);
  const label = test ? (test === 'g2' ? 'G2' : 'G') : 'road test';
  const players = d.playable.map((r) => playerRoute(r, centre));

  return (
    <>
      {players.length > 0 ? (
        <section id="player" aria-label="Route player">
          <div className="section-head">
            <h2>Drive it on the map first</h2>
            <span className="small muted">Press play to hear each turn, or tap any turn to jump there.</span>
          </div>
          <RoutePlayer centre={{ name: centre.name, lat: centre.lat, lng: centre.lng }} routes={players} />
        </section>
      ) : d.routes.length > 0 ? (
        <div className="notice info" style={{ marginTop: 20 }}>
          <Info size={18} aria-hidden="true" />
          <p>
            We haven&apos;t been able to confirm the exact streets of the reported {label} routes here, so there&apos;s no turn-by-turn player yet.
            {d.videos.length ? ' Watch the videos below to see them driven.' : ''}
          </p>
        </div>
      ) : null}

      {d.quiz.length >= 3 && (
        <Reveal>
          <section id="quiz">
            <div className="section-head">
              <h2><ListChecks size={22} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: 6 }} />Quiz yourself on these routes</h2>
              <span className="small muted">{d.quiz.length} questions on turns, tricky spots and the rules behind them</span>
            </div>
            <Quiz questions={d.quiz} mode="practice" title={`${centre.name} ${label} route quiz`} />
          </section>
        </Reveal>
      )}

      <AdSlot name={test ? `test-${test}-mid` : 'centre-mid'} />

      {d.spots.length > 0 && (
        <Reveal>
          <section id="tricky-spots">
            <h2><TriangleAlert size={22} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: 6 }} />Tricky spots reported here</h2>
            <div className="spots">
              {d.spots.map((s, i) => (
                <div className="spot" key={i}>
                  <span className="n">{i + 1}</span>
                  <div>
                    <strong>{s.where}</strong>
                    <p>
                      {s.why}{' '}
                      {s.source ? <a className="small" href={s.source} target="_blank" rel="noopener nofollow">source</a> : null}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {d.manoeuvres.length > 0 && (
        <p className="small" style={{ marginTop: 16 }}>
          <strong>Manoeuvres reported on these routes:</strong> {d.manoeuvres.join(', ')}.
        </p>
      )}

      {d.videos.length > 0 && (
        <section id="videos">
          <h2><Video size={22} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: 6 }} />Videos of {label} routes from {centre.name}</h2>
          <p className="small muted">These play from YouTube. They belong to the people who made them, and we only link and embed them.</p>
          <div className="video-grid">
            {d.videos.map((r) => (
              <div key={r.id}>
                <YouTubeEmbed id={r.video!.youtubeId} title={r.video!.title} />
                <p className="credit" style={{ marginTop: 4 }}>
                  <span className={`badge ${r.test === 'G2' ? 'g2' : r.test === 'G' ? 'g' : 'unknown'}`}>{r.test === 'unknown' ? 'Test not stated' : r.test}</span>
                  &ldquo;{r.video!.title}&rdquo; by{' '}
                  {r.video!.channelUrl ? <a href={r.video!.channelUrl} target="_blank" rel="noopener">{r.video!.channel}</a> : r.video!.channel} on{' '}
                  <a href={r.video!.url} target="_blank" rel="noopener">YouTube</a>.
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {d.untraced.filter((r) => !r.video).length > 0 && (
        <section>
          <h2>Other reported routes</h2>
          <p className="small muted">These reports name the roads but not the order of the turns, so they aren&apos;t on the player.</p>
          <ul>
            {d.untraced.filter((r) => !r.video).map((r) => (
              <li key={r.id}>
                <strong>{r.test === 'unknown' ? '' : `${r.test}: `}</strong>{r.name}
                {r.routeSourceUrl ? <> (<a href={r.routeSourceUrl} target="_blank" rel="noopener nofollow">source</a>)</> : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.research && d.research.examinerFocus.length > 0 && (
        <Reveal>
          <section>
            <h2>What examiners are reported to check at {centre.name}</h2>
            <ul>
              {d.research.examinerFocus.map((f, i) => (
                <li key={i}>
                  {f.point} <a className="small" href={f.source} target="_blank" rel="noopener nofollow">(source)</a>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      )}

      {d.playable.length > 0 && (
        <section>
          <h2>Where these routes come from</h2>
          <ul className="small">
            {d.playable.map((r, i) => (
              <li key={r.id}>
                {r.test === 'unknown' ? 'Route' : `${r.test} route`} {d.playable.filter((x, j) => j <= i && x.test === r.test).length}: {r.routeSource}
                {r.routeSourceUrl ? <> (<a href={r.routeSourceUrl} target="_blank" rel="noopener nofollow">link</a>)</> : null}
              </li>
            ))}
          </ul>
          <p className="small muted">
            Routes are drawn from the street names in each report using OpenStreetMap data, so a line can be off where a report is vague. Took a test here?{' '}
            <Link href={`/report-a-route/?centre=${centre.slug}`}>Report your route</Link>.
          </p>
        </section>
      )}
    </>
  );
}
