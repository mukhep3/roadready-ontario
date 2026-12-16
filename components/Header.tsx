'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import LogoMark from './Logo';

const LINKS = [
  { href: '/road-test-routes/', label: 'Routes', hint: 'Every DriveTest centre' },
  { href: '/g2-road-test/', label: 'G2 test', hint: 'City road test guide' },
  { href: '/g-road-test/', label: 'G test', hint: 'Highway road test guide' },
  { href: '/g1-practice-test/', label: 'G1 practice', hint: 'Free question sets' },
  { href: '/road-signs/', label: 'Signs', hint: 'Every Ontario sign explained' },
];

export default function Header() {
  const path = usePathname() || '/';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const home = path === '/';

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 480);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', key);
      document.body.style.overflow = '';
    };
  }, [open]);

  const active = (href: string) => path === href || path.startsWith(href);
  const dark = home && !scrolled;

  return (
    <header className={`site-header${dark ? ' on-dark' : ''}`}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="container">
        <div className="bar">
          <Link href="/" className="logo" aria-label="RoadReady Ontario home">
            <span className="mark"><LogoMark dark={dark} /></span>
            <span>RoadReady <span className="on">Ontario</span></span>
          </Link>
          <nav className="nav" aria-label="Main">
            {LINKS.slice(1).map((l) => (
              <Link key={l.href} href={l.href} className="hide-sm" aria-current={active(l.href) ? 'page' : undefined}>{l.label}</Link>
            ))}
            <Link href="/road-test-routes/" className="cta" aria-current={active('/road-test-routes/') ? 'page' : undefined}>
              <span className="lbl">Find your route</span><ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <button type="button" className="menu-btn" aria-label="Open menu" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(true)}>
              <Menu size={18} />
            </button>
          </nav>
        </div>
      </div>
      {open && (
        <div className="sheet" id="site-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="scrim" onClick={() => setOpen(false)} />
          <div className="panel">
            <div className="head">
              <Link href="/" className="logo" onClick={() => setOpen(false)}>
                <span className="mark"><LogoMark /></span>
                <span>RoadReady <span className="on">Ontario</span></span>
              </Link>
              <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)} autoFocus>
                <X size={18} />
              </button>
            </div>
            <nav aria-label="Menu">
              {LINKS.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} aria-current={active(l.href) ? 'page' : undefined}>
                  {l.label} <small>{l.hint}</small>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
