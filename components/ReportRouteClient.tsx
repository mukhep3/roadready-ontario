'use client';
import { useEffect, useState } from 'react';
import ReportRouteForm from './ReportRouteForm';

export default function ReportRouteClient(props: { centres: { slug: string; name: string }[]; contactEmail: string }) {
  const [centre, setCentre] = useState<string | null>(null);
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('centre') || '';
    setCentre(props.centres.some((x) => x.slug === c) ? c : '');
  }, [props.centres]);
  if (centre === null) return <ReportRouteForm {...props} />;
  return <ReportRouteForm key={centre} {...props} defaultCentre={centre} />;
}
