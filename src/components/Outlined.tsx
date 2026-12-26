import { LETTERS } from '@/lib/letters';

/** Large lettering with a rounded ink outline, like the letters on the cards. Sized by font-size. `silent`: the words are already given as text nearby. */
export function Outlined({ children, className, silent }: { children: string; className?: string; silent?: boolean }) {
  const parts: { d: string; x: number }[] = []; let x = 0;
  for (const p of LETTERS[children] ? [children] : [...children]) { const g = LETTERS[p]; if (g) { parts.push({ d: g.d, x }); x += g.w; } }
  return (
    <svg viewBox={`0 -735 ${x} 735`} className={'outlined ' + (className ?? '')} style={{ aspectRatio: `${x} / 735` }} focusable="false"
      {...(silent ? { 'aria-hidden': true } : { role: 'img', 'aria-label': children })}>
      <g className="outlined-line">{parts.map((p) => <path key={p.x} d={p.d} transform={`translate(${p.x})`} />)}</g>
      <g fill="currentColor">{parts.map((p) => <path key={p.x} d={p.d} transform={`translate(${p.x})`} />)}</g>
    </svg>
  );
}
