'use client';
import { useApp } from './Providers';
import { DIMENSIONS, type Result } from '@/lib/hti';
import { onColor } from '@/lib/types';

/** One row per letter pair: the bar is cut where the answers fell, on the same slant as the rest of the site. */
export function DimensionBars({ code, pct, color, animate = false }: { code: string; pct: Result['pct']; color: string; animate?: boolean }) {
  const { t } = useApp();
  return (
    <ul className="grid gap-6 sm:gap-9 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-11">
      {DIMENSIONS.map((d, i) => {
        const aWin = code[i] === d.a;
        const win = aWin ? pct[i] : 100 - pct[i];
        const label = `${t(d.label)}: ${aWin ? t(d.aShort) : t(d.bShort)} ${win}%`;
        const side = (letter: string, name: string, on: boolean, right?: boolean) => (
          <span className={`flex items-end gap-2 leading-none ${right ? 'flex-row-reverse' : ''} ${on ? '' : 'text-soft'}`}>
            <b className="display text-[2.5rem] leading-[0.9] sm:text-6xl sm:leading-[0.9] lg:text-5xl lg:leading-[0.9]">{letter}</b><span className="heavy bar-name leading-none sm:text-2xl lg:text-xl">{name}</span>
          </span>
        );
        return (
          <li key={d.id} aria-label={label}>
            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-x-1.5 sm:gap-x-2" aria-hidden>
              {side(d.a, t(d.aShort), aWin)}
              <span className="bar-label font-bold leading-none text-soft">{t(d.label)}</span>
              {side(d.b, t(d.bShort), !aWin, true)}
            </div>
            <div className={`bar mt-2.5 ${aWin ? '' : 'bar-r'}`} aria-hidden>
              <div className="display" style={{ width: `${Math.max(win, 20)}%`, background: color, color: onColor(color), animation: animate ? `grow .9s ${0.12 * i + 0.3}s cubic-bezier(.16,1,.3,1) both` : undefined }}>
                {win}%
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
