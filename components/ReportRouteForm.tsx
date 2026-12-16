'use client';
import { useState } from 'react';

interface Props {
  centres: { slug: string; name: string }[];
  contactEmail: string;
  defaultCentre?: string;
}

/** Front end only: validates, then opens the visitor's email app with the report filled in. */
export default function ReportRouteForm({ centres, contactEmail, defaultCentre = '' }: Props) {
  const [centre, setCentre] = useState(defaultCentre);
  const [test, setTest] = useState('G2');
  const [when, setWhen] = useState('');
  const [video, setVideo] = useState('');
  const [streets, setStreets] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    if (!centre) errs.push('Pick the DriveTest centre.');
    if (streets.trim().length < 20) errs.push('Describe the streets and turns (at least a sentence).');
    if (video && !/^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[A-Za-z0-9_-]{11}/.test(video.trim()))
      errs.push('The video link should be a YouTube link, or leave it empty.');
    setErrors(errs);
    if (errs.length) return;
    const name = centres.find((c) => c.slug === centre)?.name ?? centre;
    const body = [`Centre: ${name}`, `Test: ${test}`, `When: ${when || 'not given'}`, `Video: ${video || 'none'}`, '', 'Route:', streets.trim()].join('\n');
    const href = `mailto:${contactEmail}?subject=${encodeURIComponent(`Route report: ${name} ${test}`)}&body=${encodeURIComponent(body)}`;
    setDone(true);
    window.location.href = href;
  }

  return (
    <form onSubmit={submit} noValidate className="card" data-testid="report-form">
      <label htmlFor="centre">DriveTest centre</label>
      <select id="centre" value={centre} onChange={(e) => setCentre(e.target.value)} required>
        <option value="">Choose a centre</option>
        {centres.map((c) => (
          <option key={c.slug} value={c.slug}>{c.name}</option>
        ))}
      </select>

      <label htmlFor="test">Which test</label>
      <select id="test" value={test} onChange={(e) => setTest(e.target.value)}>
        <option value="G2">G2 (level one)</option>
        <option value="G">G (level two)</option>
      </select>

      <label htmlFor="when">When did you take it? <span className="hint">(month and year is enough)</span></label>
      <input id="when" value={when} onChange={(e) => setWhen(e.target.value)} placeholder="e.g. November 2026" />

      <label htmlFor="video">YouTube video of the route <span className="hint">(optional)</span></label>
      <input id="video" type="url" value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />

      <label htmlFor="streets">Streets and turns, in order</label>
      <textarea id="streets" rows={6} value={streets} onChange={(e) => setStreets(e.target.value)} placeholder="Left out of the lot onto ..., right on ..., parallel park on ..." />

      {errors.length > 0 && (
        <ul className="error" role="alert">
          {errors.map((er) => <li key={er}>{er}</li>)}
        </ul>
      )}
      <div className="btn-row">
        <button className="btn" type="submit">Send route report</button>
      </div>
      {done && (
        <p className="small muted" role="status">
          Your email app should open with the report filled in. If it doesn&apos;t, email it to {contactEmail}.
        </p>
      )}
      <p className="small muted">Please don&apos;t include names, licence numbers or anything personal. We check reports before adding them.</p>
    </form>
  );
}
