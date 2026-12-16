/** RoadReady mark: a road curving to a pin. Original artwork. */
export default function LogoMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 20c0-5 4-6 7-8s4-4 3-7" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M5 20c0-5 4-6 7-8s4-4 3-7" stroke="#ffb020" strokeWidth="0.9" strokeLinecap="round" strokeDasharray="1.6 1.8" />
      <circle cx="15.5" cy="4.5" r="2.6" fill="#ffb020" />
    </svg>
  );
}
