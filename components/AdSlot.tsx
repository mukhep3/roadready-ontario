'use client';
import { useEffect, useRef } from 'react';
import { SITE } from '@/lib/site';

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

/**
 * Ad placement. With no AdSense client configured it renders a clearly marked placeholder
 * that reserves space (no layout shift later). Never place this inside a quiz question or over a map.
 */
export default function AdSlot({ name, slotId }: { name: string; slotId?: string }) {
  const ref = useRef<HTMLModElement>(null);
  const live = Boolean(SITE.adsenseClient && slotId);
  useEffect(() => {
    if (!live) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blockers etc. */
    }
  }, [live]);

  if (live) {
    return (
      <div className="ad-slot" data-ad-name={name} aria-label="Advertisement">
        <ins
          ref={ref}
          className="adsbygoogle"
          style={{ display: 'block', width: '100%' }}
          data-ad-client={SITE.adsenseClient}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }
  const hide = process.env.NEXT_PUBLIC_AD_PLACEHOLDERS === 'hide';
  return (
    <div className={`ad-slot${hide ? ' hidden-placeholder' : ''}`} data-ad-name={name} aria-hidden="true">
      {hide ? null : (
        <span>
          <span className="ad-label">Ad placeholder</span>
          {name}
        </span>
      )}
    </div>
  );
}
