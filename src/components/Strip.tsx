'use client';
import { useEffect, useRef, type ReactNode } from 'react';

const COAST = 325; // ms: how long a push lasts

/** The row of cards that drifts by on its own. A finger can hold it and push it either way; it coasts back into its own pace.
 *  The drift stays the CSS animation, which the graphics chip runs by itself: a finger only moves the time of it. */
export function Strip({ children }: { children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current!, run = el.getAnimations()[0];
    if (!run) return; // less motion wanted: an ordinary row to scroll
    const loop = run.effect!.getComputedTiming().duration as number;
    let half = 1, id = -1, x0 = 0, y0 = 0, from = 0, moved = false, raf = 0, trail: [t: number, x: number][] = [];
    const to = (px: number) => { const t = (px / half) * loop; run.currentTime = ((t % loop) + loop) % loop; }; // px: how far the row has gone to the left
    const at = () => ((Number(run.currentTime) % loop) / loop) * half;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || id >= 0) return;
      stop(); run.pause(); half = el.scrollWidth / 2; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; from = at(); moved = false; trail = [[e.timeStamp, x0]];
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      if (!moved) { if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - y0)) return; moved = true; x0 = e.clientX; el.setPointerCapture(id); return; }
      trail.push([e.timeStamp, e.clientX]); if (trail.length > 6) trail.shift();
      to(from - dx);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      const [t, x] = trail[0], own = half / loop, push = moved && e.type === 'pointerup' && e.timeStamp - trail[trail.length - 1][0] < 60 ? (x - e.clientX) / Math.max(1, e.timeStamp - t) : 0;
      if (Math.abs(push) < 0.05) { run.play(); return; }
      let last = performance.now(), v = push, px = at();
      const coast = (now: number) => {
        const dt = Math.min(50, now - last); last = now;
        v = own + (v - own) * Math.exp(-dt / COAST); px += v * dt; to(px);
        if (Math.abs(v - own) < 0.012) { raf = 0; run.play(); } else raf = requestAnimationFrame(coast);
      };
      raf = requestAnimationFrame(coast);
    };
    // the Tab key brings a card into view by scrolling the frame, which would leave a gap behind the last card: go on with the drift from there instead
    const frame = el.parentElement!, scrolled = () => { const x = frame.scrollLeft; if (!x) return; half = el.scrollWidth / 2; to(at() + x); frame.scrollLeft = 0; };
    const click = (e: Event) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }; // the end of a push is not a tap on a card
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('click', click, true); frame.addEventListener('scroll', scrolled);
    return () => { stop(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('click', click, true); frame.removeEventListener('scroll', scrolled); };
  }, []);
  return <div className="strip"><div ref={row} className="strip-row">{children}</div></div>;
}
