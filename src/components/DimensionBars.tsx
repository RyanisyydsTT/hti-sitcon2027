'use client';
import { useApp } from './Providers';
import { DIMENSIONS, type Result } from '@/lib/hti';
import { onColor } from '@/lib/types';

export function DimensionBars({ code, pct, color, animate = false }: { code: string; pct: Result['pct']; color: string; animate?: boolean }) {
  const { t } = useApp();
  return (
    <ul className="space-y-4">
      {DIMENSIONS.map((d, i) => {
        const aWin = code[i] === d.a;
        const win = aWin ? pct[i] : 100 - pct[i];
        const label = `${t(d.label)}: ${aWin ? t(d.aShort) : t(d.bShort)} ${win}%`;
        return (
          <li key={d.id} aria-label={label}>
            <div className="mb-1 flex items-baseline justify-between text-sm" aria-hidden>
              <span className={aWin ? 'font-bold' : 'text-muted'}><b className="mr-1">{d.a}</b>{t(d.aShort)}</span>
              <span className="text-xs uppercase tracking-widest text-muted">{t(d.label)}</span>
              <span className={!aWin ? 'font-bold' : 'text-muted'}>{t(d.bShort)}<b className="ml-1">{d.b}</b></span>
            </div>
            <div className={`relative flex h-7 overflow-hidden rounded-full bg-[var(--sunken)] shadow-[inset_0_0_0_2px_var(--line)] ${aWin ? '' : 'justify-end'}`} aria-hidden>
              <div className="flex h-full items-center rounded-full px-3 text-xs font-bold"
                style={{ width: `${Math.max(win, 14)}%`, background: color, color: onColor(color), justifyContent: aWin ? 'flex-start' : 'flex-end',
                  animation: animate ? `grow .9s ${0.15 * i + 0.3}s cubic-bezier(.2,.8,.2,1) both` : undefined, transformOrigin: aWin ? 'left' : 'right' }}>
                {win}%
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
