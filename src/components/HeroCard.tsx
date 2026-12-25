'use client';
import { useEffect, useRef } from 'react';
import { useApp } from './Providers';
import { backFiles, cardFiles, cardImg } from '@/lib/cards';
import { liveCard, type LiveOptions } from '@/lib/card-live';
import { S } from '@/lib/strings';

/** The big card: turn it by dragging, flip it by tapping (or Enter / Space). Falls back to a flat picture without WebGL.
    `hold`: something covers it, so it gets ready but stays unseen. `onReady`: its pictures are there, or it will stay flat. */
export function HeroCard({ code, label, mode = 'show', delay = 0, hold, onReady, className }: { code: string; label?: string; mode?: LiveOptions['mode']; delay?: number; hold?: boolean; onReady?: () => void; className?: string }) {
  const { locale, t } = useApp();
  const box = useRef<HTMLDivElement>(null), live = useRef<ReturnType<typeof liveCard> | null>(null), ready = useRef(onReady);
  useEffect(() => { ready.current = onReady; });
  useEffect(() => {
    const canvas = document.createElement('canvas'), at = box.current!; canvas.setAttribute('aria-hidden', 'true'); at.append(canvas);
    const files = (size: 's' | 'l') => ({ front: cardFiles(code, locale, size), back: backFiles(locale, size) });
    try { live.current = liveCard(canvas, { ...files('l'), spare: files('s'), mode, delay, onReady: () => ready.current?.() }); } catch { canvas.remove(); ready.current?.(); }
    return () => { live.current?.stop(); live.current = null; canvas.remove(); at.classList.remove('is-live'); };
  }, [code, locale, mode, delay]);
  useEffect(() => { live.current?.hold(!!hold); }, [hold, code, locale, mode, delay]);
  const play = mode === 'show';
  return (
    <div ref={box} data-held={hold || undefined} className={'foil foil-hero ' + (className ?? '')} role={play ? 'button' : undefined} tabIndex={play ? 0 : undefined} aria-label={play ? `${label ?? ''} ${t(S.flipCard)}`.trim() : undefined}
      onKeyDown={play ? (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ' ': 1, Enter: 1 }[e.key]; if (d) { e.preventDefault(); live.current?.flip(d); } } : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cardImg(code, locale)} alt="" aria-hidden width={504} height={704} decoding="async" draggable={false} />
    </div>
  );
}
