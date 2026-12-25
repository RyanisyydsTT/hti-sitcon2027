import foil from '@/app/tex/foil.webp';
import { LOCKUP } from '@/lib/lockup';

/** The headline as lettering, slanted like the names on the cards; "Hacker" is foil. Decorative: put the words in the h1 for screen readers. */
export function Lockup() {
  return (
    <>
      {(['phone', 'wide'] as const).map((k) => {
        const { w, h, line, rows } = LOCKUP[k];
        return (
          <svg key={k} className={`lockup lockup-${k}`} viewBox={`${-line} ${-line} ${w + line * 2} ${h + line * 3}`} aria-hidden="true" focusable="false">
            <g fill="#17171d" stroke="#17171d" strokeWidth={line} strokeLinejoin="round">{rows.map((r) => <path key={r.d.slice(0, 24)} d={r.d} />)}</g>
            {rows.map((r, i) => r.foil ? (
              <g key={i} clipPath={`url(#foil-${k})`}>
                <clipPath id={`foil-${k}`}><path d={r.d} /></clipPath>
                <image className="lockup-foil" href={foil.src} x={-w * 0.25} y={-h * 0.3} width={w * 1.5} height={w * 0.75} preserveAspectRatio="none" />
              </g>
            ) : <path key={i} fill="#fff" d={r.d} />)}
          </svg>
        );
      })}
    </>
  );
}
