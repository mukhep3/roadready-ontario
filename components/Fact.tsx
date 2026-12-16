import { fact } from '@/lib/data';

/** One verified official fact, in our words, with a link to its official source. */
export function Fact({ id }: { id: string }) {
  const f = fact(id);
  return (
    <>
      {f.statement}{' '}
      <a className="small" href={f.sourceUrl} target="_blank" rel="noopener" title={f.sourceTitle}>(source)</a>
    </>
  );
}

export function FactList({ ids }: { ids: string[] }) {
  return (
    <ul>
      {ids.map((id) => (
        <li key={id}><Fact id={id} /></li>
      ))}
    </ul>
  );
}
