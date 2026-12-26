'use client';
import { type CSSProperties, useEffect, useRef } from 'react';
import foil from '@/app/tex/foil.webp';
import sheet from '@/app/tex/swaps.webp';
import { COLS, LETTERS, PLACE, ROWS, WORDS } from '@/lib/hacker';
import { LOCKUP } from '@/lib/lockup';
import { PICS, SHEET } from '@/lib/swaps';

type Kind = 'phone' | 'wide';
type Pic = keyof typeof PICS;
const pc = (v: number) => `${+(v * 100).toFixed(4)}%`, ROOM = 0.12, SLOPE = 5.6; // ROOM: around the lettering for its slant, as a part of its width

/* ---------- "Hacker": six letters, each of which can turn into something else for a moment ---------- */

/** What happens when, in ms: letter 0–5 becomes a picture, or itself again (null). Straight cuts, one after the other, never all six letters gone. */
const FLAG = 'flag0';
const SHOWS: [number, number, Pic | null][][] = [
  [
    [0, 4, 'star'], [110, 2, 'brace'], [160, 5, 'semi'], [250, 0, 'hash'], [310, 4, 'starL'], [390, 1, 'mesh'], [470, 4, 'pizza'], [550, 0, 'floppy'], [610, 1, 'clay'], [680, 2, 'cookie'], [750, 1, 'gloss'], [820, 0, 'mac'],
    [900, 5, FLAG], [990, 2, 'moon'], [1110, 4, 'robot'], [1420, 1, null], [1460, 3, 'sprig'], [1610, 2, null], [1770, 4, null], [1920, 0, null], [2160, 3, null], [2540, 5, null],
  ],
  [
    [0, 1, 'at'], [110, 4, 'equal'], [160, 0, 'slash'], [250, 5, 'under'], [330, 1, 'apple'], [410, 2, 'less'], [480, 0, 'logo'], [560, 4, 'bug'], [640, 2, 'croissant'], [720, 5, 'bolt'], [800, 1, 'boba'],
    [900, 5, FLAG], [1060, 4, 'pizza'], [1340, 0, null], [1380, 3, 'joystick'], [1540, 1, null], [1700, 2, null], [1860, 4, null], [2100, 3, null], [2480, 5, null],
  ],
];
const REST = 4500; // between two of them
const BIG = 1.1, TILT: Partial<Record<Pic, number>> = { pizza: -9, floppy: 7, mac: -6, logo: 7, cookie: 12, robot: -6, bug: 9, apple: -7, boba: 6, sprig: 6, joystick: -5, bolt: 6, hash: -4, at: 8, starL: 14, star: -8 }; // put on by hand, like stickers

type State = (Pic | null)[];
const width = (s: State, i: number) => s[i] ? PICS[s[i]!].w : LETTERS[i].w;
/** The left end of every letter, in cells: neighbours make room for each other, the word stays in the middle of its place. */
function arrange(s: State) {
  const sum = s.reduce((n, _, i) => n + width(s, i), 0), gap = Math.min(2, Math.max(0.4, (COLS + 2 - sum) / 5)); let x = (COLS - sum - gap * 5) / 2;
  return s.map((_, i) => { const at = x; x += width(s, i) + gap; return at; });
}
const SPELLED: State = Array(6).fill(null), HOME = arrange(SPELLED);

/** The foil behind the letters: a picture that drifts behind letter-shaped holes. A layer of its own, so the graphics chip can move it without the lettering being drawn again. */
function window_(k: Kind) {
  const { w, h, line } = LOCKUP[k], { cell, x, y } = PLACE[k], W = w + line * 2, H = h + line * 3, pad = Math.round(W * ROOM), cx = W / 2 - line, cy = H / 2 - line, a = (-SLOPE * Math.PI) / 180, FW = W + pad * 2, FH = H + pad * 2;
  const turn = (px: number, py: number) => [cx + (px - cx) * Math.cos(a) - (py - cy) * Math.sin(a), cy + (px - cx) * Math.sin(a) + (py - cy) * Math.cos(a)];
  // every hole is a small picture, just big enough for its letter
  const holes = LETTERS.map((l, i) => {
    const l0 = x + HOME[i] * cell, c = [turn(l0, y), turn(l0 + l.w * cell, y), turn(l0, y + ROWS * cell), turn(l0 + l.w * cell, y + ROWS * cell)], xs = c.map((p) => p[0]), ys = c.map((p) => p[1]);
    const bx = Math.floor(Math.min(...xs)) - 2, by = Math.floor(Math.min(...ys)) - 2, bw = Math.ceil(Math.max(...xs)) + 2 - bx, bh = Math.ceil(Math.max(...ys)) + 2 - by;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${bx} ${by} ${bw} ${bh}' preserveAspectRatio='none'><path transform='rotate(${-SLOPE} ${cx} ${cy}) translate(${l0} ${y}) scale(${cell})' d='${l.face}'/></svg>`;
    return { bx, by, bw, bh, url: `url("data:image/svg+xml,${encodeURIComponent(svg).replaceAll("'", '%27')}")` };
  });
  /** where the holes are, for letters that stand at `at` (in cells) or are away */
  const position = (s: State, at: number[]) => holes.map(({ bx, by, bw, bh }, i) => {
    if (s[i]) return '-9999px 0'; const d = (at[i] - HOME[i]) * cell;
    return `${pc((bx + d * Math.cos(a) + line + pad) / (FW - bw))} ${pc((by + d * Math.sin(a) + line + pad) / (FH - bh))}`;
  }).join(',');
  const image = holes.map((o) => o.url).join(','), size = holes.map((o) => `${pc(o.bw / FW)} ${pc(o.bh / FH)}`).join(','), pos = position(SPELLED, HOME);
  return {
    position,
    hole: { left: pc(-pad / W), top: pc(-pad / H), width: pc(FW / W), height: pc(FH / H), WebkitMaskImage: image, maskImage: image, WebkitMaskSize: size, maskSize: size, WebkitMaskPosition: pos, maskPosition: pos } as CSSProperties,
    slant: { left: pc(pad / FW), top: pc(pad / FH), width: pc(W / FW), height: pc(H / FH) } as CSSProperties,
    foil: { left: pc((line - w * 0.25) / W), top: pc((line - h * 0.3) / H), width: pc((w * 1.5) / W), height: pc((w * 0.75) / H) } as CSSProperties,
    pic: { width: pc((SHEET.side * cell) / W), height: pc((SHEET.side * cell) / H), top: pc((y + (ROWS - SHEET.foot) * cell + line) / H), backgroundSize: `${SHEET.cols * 100}% ${SHEET.rows * 100}%` } as CSSProperties,
  };
}
const HOLE = { phone: window_('phone'), wide: window_('wide') };

const onSheet = (p: Pic) => `${pc((PICS[p].at % SHEET.cols) / (SHEET.cols - 1))} ${pc(Math.floor(PICS[p].at / SHEET.cols) / (SHEET.rows - 1))}`;
const kind = (p: Pic | null) => p?.startsWith('flag') ? 'flag' : p; // the flag in the wind stays the same thing

/** Puts the six places into a state, straight on the elements: a cut every tenth of a second is nothing React needs to know about. */
function show(root: HTMLElement, k: Kind, s: State, was: State) {
  const { cell, x, y } = PLACE[k], W = LOCKUP[k].w + LOCKUP[k].line * 2, at = arrange(s), hole = root.querySelector<HTMLElement>('.lockup-hole')!, pos = HOLE[k].position(s, at);
  hole.style.setProperty('-webkit-mask-position', pos); hole.style.setProperty('mask-position', pos);
  s.forEach((p, i) => {
    for (const g of root.querySelectorAll<SVGElement>(`[data-l="${i}"]`)) { g.setAttribute('transform', `translate(${x + at[i] * cell} ${y}) scale(${cell})`); g.style.display = p ? 'none' : ''; }
    const ink = root.querySelector<SVGElement>(`[data-ink="${i}"]`)!, pic = root.querySelector<HTMLElement>(`[data-pic="${i}"]`)!; ink.style.display = pic.style.display = p ? 'block' : 'none'; if (!p) return;
    const { w, top, ink: d } = PICS[p], path = ink.firstElementChild!; path.setAttribute('d', d); path.setAttribute('transform', `translate(0 ${top + SHEET.foot - ROWS})`);
    pic.style.backgroundPosition = onSheet(p); ink.style.left = pic.style.left = pc((x + (at[i] + w / 2 - SHEET.side / 2) * cell + LOCKUP[k].line) / W);
    const t = TILT[p] ?? 0, rest = `rotate(${t}deg) scale(${BIG})`; ink.style.transform = pic.style.transform = rest;
    if (kind(p) === kind(was[i])) return; // it lands: too big, a little askew, and settles. The 3D "a" only changes its skin
    const skin = p === 'clay' || p === 'gloss', a = skin ? 1.12 : 1.42, turn = skin ? 0 : (i % 2 ? 13 : -13);
    for (const e of [ink, pic]) e.animate([{ transform: `rotate(${t + turn}deg) scale(${BIG * a})` }, { transform: `rotate(${t - turn / 3}deg) scale(${BIG * 0.93})`, offset: 0.6 }, { transform: rest }], { duration: 210, easing: 'ease-out' });
  });
}

/** The headline as lettering, slanted like the names on the cards; every word stands on a red block, "Hacker" is cut from squares and covered in foil (scripts/hacker.py).
 *  Every few seconds its letters flick through code, stickers and things from a hackathon table (scripts/swaps.py) and spell the word again.
 *  Decorative: put the words in the h1 for screen readers. */
export function Lockup() {
  const phone = useRef<HTMLSpanElement>(null), wide = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const roots = { phone: phone.current!, wide: wide.current! }; let timer = 0, round = 0, seen = true, over = false;
    const spell = () => { for (const k of ['phone', 'wide'] as const) show(roots[k], k, SPELLED, SPELLED); };
    const wait = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(play, ms); };
    function play() {
      if (over) return; if (!seen || document.hidden) return wait(1000);
      const k: Kind = roots.wide.offsetWidth ? 'wide' : 'phone', list = SHOWS[round++ % SHOWS.length], s: State = [...SPELLED], t0 = performance.now(); let n = 0, wave = -1, was: State = SPELLED;
      const step = () => {
        const t = performance.now() - t0; let changed = false;
        for (; n < list.length && list[n][0] <= t; n++) { s[list[n][1]] = list[n][2]; changed = true; }
        const f = Math.floor(t / 75) % 6; if (s[5]?.startsWith('flag') && f !== wave) { s[5] = `flag${wave = f}` as Pic; changed = true; } // the flag is in the wind
        if (changed) { show(roots[k], k, s, was); was = [...s]; }
        if (n < list.length) timer = window.setTimeout(step, 16); else { spell(); wait(REST); }
      };
      step();
    }
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); eye.observe(roots.phone.parentElement!);
    const im = new Image(); im.src = sheet.src; // the first one when its pictures are there and the headline has landed
    im.decode().then(() => { if (over) return; for (const r of [roots.phone, roots.wide]) for (const p of r.querySelectorAll<HTMLElement>('i')) p.style.backgroundImage = `url("${sheet.src}")`; wait(750); }, () => {});
    return () => { over = true; clearTimeout(timer); eye.disconnect(); };
  }, []);
  return (
    <>
      {(['phone', 'wide'] as const).map((k) => {
        const { w, h, line, rows } = LOCKUP[k], { cell, x, y } = PLACE[k], plain = rows.filter((r) => !r.foil), hole = HOLE[k], put = (i: number) => ({ 'data-l': i, transform: `translate(${x + HOME[i] * cell} ${y}) scale(${cell})` });
        return (
          <span key={k} ref={k === 'phone' ? phone : wide} className={`lockup lockup-${k}`} aria-hidden="true">
            <span className="lockup-pics">{LETTERS.map((_, i) => <svg key={i} data-ink={i} className="lockup-pic" style={hole.pic} viewBox={`${-SHEET.side / 2} 0 ${SHEET.side} ${SHEET.side}`}><path fill="#17171d" stroke="#17171d" strokeWidth={line / cell} strokeLinejoin="round" /></svg>)}</span>
            <svg className="lockup-word" viewBox={`${-line} ${-line} ${w + line * 2} ${h + line * 3}`} focusable="false">
              <g fill="#17171d" stroke="#17171d" strokeWidth={line} strokeLinejoin="round">
                {WORDS[k].map((b, i) => <path key={i} d={b.ink} />)}
                <g strokeWidth={line / cell}>{LETTERS.map((l, i) => <path key={i} {...put(i)} d={l.ink} />)}</g>
              </g>
              {WORDS[k].map((b, i) => <g key={i}><path fill="#ec3750" d={b.under} /><path fill="#ae2039" d={b.flank} /></g>)}
              {plain.map((r) => <path key={r.d.slice(0, 24)} fill="#fff" stroke="#17171d" strokeWidth={4} paintOrder="stroke" d={r.d} />)}
              {LETTERS.map((l, i) => <g key={i} {...put(i)}><path fill="#ec3750" d={l.under} /><path fill="#ae2039" d={l.flank} /></g>)}
              <g fill="#17171d" stroke="#17171d" strokeWidth={4 / cell}>{LETTERS.map((l, i) => <path key={i} {...put(i)} d={l.face} />)}</g>
            </svg>
            <span className="lockup-hole" style={hole.hole}>
              <span className="lockup-slant" style={hole.slant}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <span className="lockup-foil"><img src={foil.src} alt="" draggable={false} style={hole.foil} /></span>
              </span>
            </span>
            <span className="lockup-pics">{LETTERS.map((_, i) => <i key={i} data-pic={i} className="lockup-pic" style={hole.pic} />)}</span>
          </span>
        );
      })}
    </>
  );
}
