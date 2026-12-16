/** Sign drawings are static SVG files in /public/signs. alt is passed in so quizzes don't leak the answer. */
export default function SignImage({ id, alt, size = 150 }: { id: string; alt: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/signs/${id}.svg`} alt={alt} width={size} height={size} loading="lazy" decoding="async" />;
}
