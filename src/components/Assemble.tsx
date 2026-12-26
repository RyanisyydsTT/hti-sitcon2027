'use client';
import { useLayoutEffect, useRef } from 'react';
import parts from '@/lib/kit.json';
import { calm } from '@/lib/foil-stage';
import { Part } from './Kit';

/** a part on the sheet of the quiz, in screen pixels */
export type Spot = { left: number; top: number; width: number; seen: boolean };

/** The fifteen parts of the kit without their frame, laid out in rows: the last picture of the quiz and the first of the result.
 *  `from`: they come from these places, then each gives a hop, one after the other. `into`: they fly to the middle of this element. */
export function Assemble({ from, into }: { from?: Spot[]; into?: HTMLElement | null }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (calm() || (!from && !into)) return;
    const goal = into?.getBoundingClientRect(), runs: Animation[] = [];
    [...box.current!.children].forEach((el, i) => {
      const cell = el.getBoundingClientRect(), cx = cell.left + cell.width / 2, cy = cell.top + cell.height / 2, [x0, y0, x1, y1] = (parts[i].alone ?? parts[i]).box;
      const at = (x: number, y: number, scale: number) => `translate(${x - cx}px, ${y - cy}px) scale(${scale})`;
      if (goal) runs.push(el.animate({ transform: ['none', at(goal.left + goal.width / 2, goal.top + goal.height / 2, 0.1)] }, { duration: 380, delay: ((i * 7) % 15) * 13, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' }));
      else {
        const f = from![i], [sx, sy, ex] = parts[i].box, s = f.width / (ex - sx), fits = Math.min(cell.width / (x1 - x0), cell.height / (y1 - y0)), delay = i * 18; // s, fits: screen pixels per step of the drawing, there and here
        runs.push(el.animate({ transform: [at(f.left + ((x0 + x1) / 2 - sx) * s, f.top + ((y0 + y1) / 2 - sy) * s, s / fits), 'none'] }, { duration: 600, delay, easing: 'cubic-bezier(.3,.9,.25,1)', fill: 'backwards' }));
        if (!f.seen) runs.push(el.animate({ opacity: [0, 1] }, { duration: 160, delay, fill: 'backwards' })); // it was off the screen or under the question
        runs.push(el.animate({ transform: ['none', 'scale(1.14)', 'none'] }, { duration: 230, delay: 830 + i * 30, easing: 'ease-out' }));
      }
    });
    return () => runs.forEach((r) => r.cancel());
  }, [from, into]);
  return <div className="parts" ref={box} aria-hidden>{parts.map(({ id }, i) => <Part key={id} i={i} whole />)}</div>;
}
