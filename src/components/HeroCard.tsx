'use client';
import { useEffect, useRef } from 'react';
import { useApp } from './Providers';
import { backFiles, cardFiles, cardImg } from '@/lib/cards';
import { liveCard, type LiveOptions } from '@/lib/card-live';
import { S } from '@/lib/strings';

/** The big card: turn it by dragging, flip it by tapping (or Enter / Space). Falls back to a flat picture without WebGL.
    `hold`: something covers it, so it loads but does not draw. */
export function HeroCard({ code, label, mode = 'show', delay = 0, hold, className }: { code: string | string[]; label?: string; mode?: LiveOptions['mode']; delay?: number; hold?: boolean; className?: string }) {
  const { locale, t } = useApp();
  const box = useRef<HTMLDivElement>(null), live = useRef<ReturnType<typeof liveCard> | null>(null);
  const codes = Array.isArray(code) ? code : [code], key = codes.join();
  useEffect(() => {
    const canvas = document.createElement('canvas'), at = box.current!; canvas.setAttribute('aria-hidden', 'true'); at.append(canvas);
    const files = (size: 's' | 'l') => ({ fronts: key.split(',').map((c) => cardFiles(c, locale, size)), back: backFiles(locale, size) }), small = files('s');
    try { live.current = liveCard(canvas, { ...(mode === 'spin' ? small : files('l')), spare: small, mode, delay }); } catch { canvas.remove(); }
    return () => { live.current?.stop(); live.current = null; canvas.remove(); at.classList.remove('is-live'); };
  }, [key, locale, mode, delay]);
  useEffect(() => { live.current?.hold(!!hold); }, [hold, key, locale, mode, delay]);
  const play = mode === 'show';
  return (
    <div ref={box} className={'foil foil-hero ' + (className ?? '')} role={play ? 'button' : undefined} tabIndex={play ? 0 : undefined} aria-label={play ? `${label ?? ''} ${t(S.flipCard)}`.trim() : undefined}
      onKeyDown={play ? (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ' ': 1, Enter: 1 }[e.key]; if (d) { e.preventDefault(); live.current?.flip(d); } } : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cardImg(codes[0], locale)} alt="" aria-hidden width={504} height={704} decoding="async" draggable={false} />
    </div>
  );
}
