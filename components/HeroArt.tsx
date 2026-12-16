/** Original illustration: a route being drawn across a street grid, with a spoken-turn card. */
export default function HeroArt() {
  return (
    <svg viewBox="0 0 520 440" role="img" aria-label="A practice route drawn on a map with the next turn shown">
      <defs>
        <linearGradient id="ha-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#eef2fa" />
        </linearGradient>
        <linearGradient id="ha-route" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2f66f5" />
          <stop offset="1" stopColor="#6f4ff2" />
        </linearGradient>
        <clipPath id="ha-clip"><rect x="20" y="20" width="480" height="400" rx="28" /></clipPath>
      </defs>
      <rect x="20" y="20" width="480" height="400" rx="28" fill="url(#ha-bg)" stroke="#e3e8f0" />
      <g clipPath="url(#ha-clip)">
        <path d="M-10 300 C 140 280, 220 330, 540 250" stroke="#e7ecf5" strokeWidth="26" fill="none" />
        <rect x="330" y="60" width="120" height="80" rx="14" fill="#e3f3e9" />
        <rect x="70" y="330" width="90" height="60" rx="12" fill="#e3f3e9" />
        {[90, 180, 270, 360, 450].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="440" stroke="#e1e7f1" strokeWidth={x === 180 || x === 360 ? 12 : 6} />
        ))}
        {[110, 200, 290, 380].map((y) => (
          <line key={y} x1="0" y1={y} x2="520" y2={y} stroke="#e1e7f1" strokeWidth={y === 200 ? 12 : 6} />
        ))}
        <path d="M180 400 L180 200 L360 200 L360 110 L450 110" stroke="#ffffff" strokeWidth="16" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path className="draw-path" pathLength={1} d="M180 400 L180 200 L360 200 L360 110 L450 110" stroke="url(#ha-route)" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {[[180, 200, '2'], [360, 200, '3'], [360, 110, '4']].map(([x, y, n]) => (
          <g key={String(n)}>
            <circle cx={Number(x)} cy={Number(y)} r="11" fill="#fff" stroke="#173ea8" strokeWidth="2.5" />
            <text x={Number(x)} y={Number(y) + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#173ea8" fontFamily="system-ui, sans-serif">{n}</text>
          </g>
        ))}
        <circle className="pulse-dot" cx="180" cy="400" r="10" fill="#2f66f5" opacity="0.5" />
        <circle cx="180" cy="400" r="9" fill="#1b2433" stroke="#fff" strokeWidth="3" />
        <g transform="translate(450 110)">
          <circle r="13" fill="#ffb020" stroke="#fff" strokeWidth="3" />
          <path d="M-4 -5 L-4 6 M-4 -5 L5 -2 L-4 1" stroke="#1b2433" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g className="float">
        <rect x="40" y="44" width="250" height="74" rx="18" fill="#1b2433" />
        <rect x="52" y="56" width="50" height="50" rx="13" fill="#2f66f5" />
        <path d="M70 94 V76 h12 l-5 -5 M82 76 l-5 5" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x="114" y="78" fontSize="19" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">In 200 m</text>
        <text x="114" y="99" fontSize="13" fill="#cfd8e6" fontFamily="system-ui, sans-serif">Turn right onto Main St</text>
        <g transform="translate(262 60)">
          <path d="M0 6 h4 l5 -5 v18 l-5 -5 h-4 z" fill="#ffb020" />
          <path d="M12 5 q3 5 0 10" stroke="#ffb020" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
