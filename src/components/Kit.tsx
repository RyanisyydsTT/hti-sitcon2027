'use client';
import { memo, useEffect, useRef } from 'react';
import parts from '@/lib/kit.json';
import { across, frame, travel, type Box, type View } from '@/lib/camera';
import { calm } from '@/lib/foil-stage';
import type { Answers } from '@/lib/hti';
import { asset } from '@/lib/site';

const SHEET = { w: 1920, h: 840 }, GRID = 3; // the shapes are drawn in steps of a third of a pixel (scripts/make-kit.py)
const BOXES = parts.map((p) => p.box as unknown as Box);

/** One of the fifteen parts of the kit, in the order of the questions. `whole`: also what the edge of the drawing cuts off. */
export function Part({ i, whole = false, ...rest }: { i: number; whole?: boolean } & React.SVGProps<SVGSVGElement>) {
  const { box: [x0, y0, x1, y1], body, ink } = (whole && parts[i].alone) || parts[i];
  return (
    <svg viewBox={`${x0 * GRID} ${y0 * GRID} ${(x1 - x0) * GRID} ${(y1 - y0) * GRID}`} aria-hidden="true" focusable="false" {...rest}>
      <path className="kit-body" d={body} /><path className="kit-ink" d={ink} />
    </svg>
  );
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), out = (t: number) => 1 - (1 - t) ** 3;

/** Moves the sheet so that a part stands in the middle of `win`, the piece of the screen it is seen through. */
function camera(sheet: HTMLElement, win: HTMLElement) {
  let view: View | null = null, part = 0, size = '', trip: { at: (t: number) => View; start: number; ms: number; run: Animation } | null = null;
  const look = (i: number, move: boolean) => {
    const w = win.clientWidth, h = win.clientHeight; part = i; size = `${w} ${h}`;
    if (!w || !h) return;
    const top = win.getBoundingClientRect().top - sheet.parentElement!.getBoundingClientRect().top;
    const css = (v: View) => `translate(${(w / 2 - v.x * v.s).toFixed(2)}px, ${(top + h / 2 - v.y * v.s).toFixed(2)}px) scale(${v.s.toFixed(4)})`;
    const wide = w >= 900 && window.innerHeight > 500 && h / SHEET.h < w / SHEET.w, cut = -parseFloat(getComputedStyle(win).bottom) / 0.45; // `bottom`: see .bench > i
    const to = wide ? across(BOXES, i, { w, h }, SHEET, cut) : frame(BOXES[i], { w, h }, SHEET, [0.55, Math.min(2.2, Math.max(1.2, h / 150))]);
    const t = trip && trip.run.playState === 'running' ? (performance.now() - trip.start) / trip.ms : 1, under = t > 0.1 && t < 1; // answered before the last trip was over: go on from there
    const from = t < 1 ? trip!.at(t) : view ?? { x: SHEET.w / 2, y: SHEET.h / 2, s: Math.max(w / SHEET.w, h / SHEET.h) }; // the first trip starts with the whole sheet
    trip?.run.cancel(); trip = null; view = to; sheet.style.transform = css(to);
    if (!move || calm() || Math.hypot(from.x - to.x, from.y - to.y) + Math.abs(from.s - to.s) < 0.5) return;
    const way = travel(from, to, { w, h }), ms = Math.round(Math.min(900, 380 + way.length * 170)), e = under ? out : ease, n = Math.ceil(ms / 20), at = (x: number) => way.at(e(Math.min(1, x)));
    trip = { at, start: performance.now(), ms, run: sheet.animate(Array.from({ length: n + 1 }, (_, k) => ({ transform: css(at(k / n)) })), { duration: ms }) };
  };
  const eye = new ResizeObserver(() => { if (`${win.clientWidth} ${win.clientHeight}` !== size) look(part, trip?.run.playState === 'running'); });
  eye.observe(win);
  return { look, stop: () => { eye.disconnect(); trip?.run.cancel(); } };
}

/** A part in its place on the sheet; only the ones that change are gone over again when a question is answered. */
const OnSheet = memo(function OnSheet({ i, lit, now, pop }: { i: number; lit: boolean; now: boolean; pop: boolean }) {
  const [x0, y0, x1, y1] = parts[i].box;
  return <Part i={i} className="kit-part" style={{ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }} data-lit={lit || undefined} data-now={now || undefined} data-pop={pop || undefined} />;
});

/** The kit behind the quiz: the camera goes from part to part, one per question, and a part that has been answered stays coloured in. */
export function Kit({ answers, now, picked, win }: { answers: Answers; now: number; picked: boolean; win: React.RefObject<HTMLElement | null> }) {
  const sheet = useRef<HTMLDivElement>(null), cam = useRef<ReturnType<typeof camera> | null>(null);
  useEffect(() => { const c = camera(sheet.current!, win.current!); cam.current = c; return () => { c.stop(); cam.current = null; }; }, [win]);
  useEffect(() => { cam.current?.look(now, true); }, [now, win]);
  return (
    <div className="kit" aria-hidden>
      <div className="kit-sheet" ref={sheet}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset('/kit-frame.svg')} alt="" width={SHEET.w} height={SHEET.h} draggable={false} />
        {parts.map(({ id }, i) => <OnSheet key={id} i={i} lit={answers[i] !== null} now={i === now} pop={picked && i === now} />)}
      </div>
    </div>
  );
}
