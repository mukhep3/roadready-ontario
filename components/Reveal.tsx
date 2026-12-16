/**
 * Fades content up as it scrolls into view, using CSS scroll-driven animation.
 * Content is always visible without JavaScript, in browsers without support, and for reduced motion.
 */
export default function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <div className={className ? `reveal ${className}` : 'reveal'} style={delay ? { animationDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  );
}
