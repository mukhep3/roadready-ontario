'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Check, Flag, SquareParking } from 'lucide-react';

/** Original product illustration: the route player, cycling through a sample route. Not a real route. */
const TURNS = [
  { icon: ArrowUp, dist: '400 m', what: 'Leave the centre onto Main St', km: '0.0' },
  { icon: ArrowRight, dist: '250 m', what: 'Turn right onto King St', km: '0.4' },
  { icon: ArrowLeft, dist: '600 m', what: 'Left at the lights onto Elm Ave', km: '0.7' },
  { icon: SquareParking, dist: '150 m', what: 'Parallel park on Oak St', km: '1.3' },
  { icon: Flag, dist: 'Arrive', what: 'Back to the DriveTest centre', km: '1.9' },
];
const PATH = 'M70 360 L70 260 L250 260 L250 170 L380 170 L380 130';
const DOTS: [number, number][] = [[70, 360], [70, 260], [250, 260], [250, 170], [380, 130]];

export default function HeroArt() {
  const [i, setI] = useState(1);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % TURNS.length), 2600);
    return () => window.clearInterval(t);
  }, []);
  const turn = TURNS[i];
  const Icon = turn.icon;
  const [x, y] = DOTS[i];

  return (
    <div className="mock float" aria-hidden="true">
      <div className="mock-inner">
        <div className="mock-map">
          <svg viewBox="0 0 440 400" preserveAspectRatio="xMidYMid slice">
            <rect width="440" height="400" fill="#f2f1ec" />
            <rect x="270" y="190" width="100" height="60" rx="12" fill="#e2ecdf" />
            <rect x="90" y="280" width="140" height="64" rx="12" fill="#e2ecdf" />
            <path d="M-20 90 C 120 70, 230 120, 460 60" stroke="#dce6ee" strokeWidth="18" fill="none" />
            {[70, 160, 250, 380].map((v) => (
              <line key={`v${v}`} x1={v} y1="0" x2={v} y2="400" stroke="#fff" strokeWidth={v === 250 ? 14 : 9} />
            ))}
            {[130, 170, 260, 360].map((v) => (
              <line key={`h${v}`} x1="0" y1={v} x2="440" y2={v} stroke="#fff" strokeWidth={v === 260 ? 14 : 9} />
            ))}
            <path d={PATH} stroke="#0c0d10" strokeOpacity="0.12" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path className="route-draw" pathLength={1} d={PATH} stroke="#3157ff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <g style={{ transform: `translate(${x}px, ${y}px)`, transition: 'transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <circle className="pulse-dot" r="9" fill="#3157ff" opacity="0.5" />
              <circle r="9" fill="#0c0d10" stroke="#fff" strokeWidth="3" />
            </g>
            <g transform="translate(380 130)">
              <circle r="12" fill="#ffcf3d" stroke="#fff" strokeWidth="3" />
            </g>
          </svg>
          <div className="mock-turn">
            <span className="a"><Icon size={20} strokeWidth={2.4} /></span>
            <span className="txt"><b>{turn.dist}</b><span>{turn.what}</span></span>
          </div>
          <div className="mock-voice"><span className="wave"><i /><i /><i /><i /><i /></span> Speaking the next turn</div>
        </div>
        <div className="mock-side">
          <p className="t">Sample route · G2</p>
          <p className="m">5 turns · 1.9 km · 1 park</p>
          <ol>
            {TURNS.map((t, n) => {
              const I = t.icon;
              return (
                <li key={t.what} className={n === i ? 'on' : n < i ? 'done' : ''}>
                  <i><I size={12} strokeWidth={2.4} /></i>
                  <span>{t.what}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <div className="mock-chip">
        <span className="okc"><Check size={14} strokeWidth={3} /></span>
        <span><b>Quiz: 6 of 6</b><span>You know this route</span></span>
      </div>
    </div>
  );
}
