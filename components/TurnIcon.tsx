import { ArrowUp, CornerUpLeft, CornerUpRight, Flag, LogOut, MapPin, Merge, SquareParking } from 'lucide-react';

export default function TurnIcon({ turn, size = 18 }: { turn: string; size?: number }) {
  const p = { size, strokeWidth: 2.4, 'aria-hidden': true } as const;
  switch (turn) {
    case 'left': return <CornerUpLeft {...p} />;
    case 'right': return <CornerUpRight {...p} />;
    case 'merge': return <Merge {...p} />;
    case 'exit': return <LogOut {...p} />;
    case 'park': return <SquareParking {...p} />;
    case 'end': return <Flag {...p} />;
    case 'start': return <MapPin {...p} />;
    default: return <ArrowUp {...p} />;
  }
}
