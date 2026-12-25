// The small foil cards of a page: decides which ones are on the screen and how each is turned; foil-render.ts draws them.
// Every card has its own canvas, so cards stay glued to the page while scrolling.
import type { CardUrls } from './foil';
import { CARD } from './foil-size';
import type { Shot } from './foil-painter';
import { onLost, renderer, type Renderer, whenSeen } from './foil-render';

const EDGE = 0.1; // room around the card for tilt and shadow, as a part of its width
const BOX = CARD.h / (CARD.h + 2 * EDGE * CARD.w);

type Item = { host: HTMLElement; canvas: HTMLCanvasElement | null; id: number; files: CardUrls; wide: number; high: number; asked: boolean; ready: boolean; lit: boolean; near: boolean; yaw: number; pitch: number; hx: number; hy: number; phase: number };

const items = new Map<Element, Item>();
let draw: Renderer | null = null;
let seen: IntersectionObserver | null = null, size: ResizeObserver | null = null;
let raf = 0, last = 0, busy = 0, odd = false, pending = false, scale = 1, slow = 0;

/** How far the phone is tipped, -1…1, relative to how it is usually held. Stays 0 where the browser gives no readings. */
export const tilt = { x: 0, y: 0 };
let base: [number, number] | null = null, listening = false;
export function listenTilt() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  window.addEventListener('deviceorientation', (e) => {
    if (e.gamma == null || e.beta == null) return;
    base ??= [e.gamma, e.beta];
    base[0] += (e.gamma - base[0]) * 0.012; base[1] += (e.beta - base[1]) * 0.012;
    const c = (v: number) => Math.max(-1, Math.min(1, v / 22));
    tilt.x += (c(e.gamma - base[0]) - tilt.x) * 0.3; tilt.y += (c(e.beta - base[1]) - tilt.y) * 0.3; busy = performance.now();
  });
}

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function frame(now: number) {
  raf = 0;
  const live = [...items.values()].filter((i) => i.near && i.ready);
  if (!draw || !live.length || document.hidden) return;
  raf = requestAnimationFrame(frame);
  odd = !odd;
  if (pending || (now - busy > 600 && odd)) return; // nobody is touching anything: half the frame rate is enough for the slow drift
  const dt = Math.min(0.06, (now - last) / 1000), t = now / 1000, still = calm() ? 0 : 1, dpr = Math.min(window.devicePixelRatio || 1, 2.5) * scale, vw = window.innerWidth, vh = window.innerHeight;
  last = now;
  const at = live.map((i) => i.host.getBoundingClientRect()), shots: Shot[] = [], who: Item[] = [];
  live.forEach((i, n) => {
    const b = at[n];
    if (b.bottom < -20 || b.top > vh + 20 || b.right < -20 || b.left > vw + 20) return;
    const nx = ((b.left + b.width / 2) / vw) * 2 - 1, ny = ((b.top + b.height / 2) / vh) * 2 - 1, k = 1 - Math.exp(-dt * 9);
    i.yaw += (nx * 0.3 + Math.sin(t * 0.62 + i.phase) * 0.11 * still + i.hx * 0.34 + tilt.x * 0.45 - i.yaw) * k;
    i.pitch += (ny * 0.17 + Math.sin(t * 0.47 + i.phase * 1.7) * 0.06 * still + i.hy * 0.24 + tilt.y * 0.35 - i.pitch) * k;
    const cw = i.wide, w = Math.round(cw * (1 + 2 * EDGE) * dpr), h = Math.round((i.high + 2 * EDGE * cw) * dpr);
    if (w < 8 || h < 8) return;
    if (!i.canvas) { i.canvas = document.createElement('canvas'); i.canvas.setAttribute('aria-hidden', 'true'); i.host.append(i.canvas); i.id = draw!.add(i.canvas); }
    shots.push({ id: i.id, front: i.files.art, w, h, box: BOX, shadow: 0.3, yaw: i.yaw, pitch: i.pitch, hx: i.hx, hy: i.hy }); who.push(i);
  });
  if (!shots.length) return;
  // one picture at a time: a slow phone shows fewer of them instead of falling behind, and after a while smaller ones
  pending = true; const sent = performance.now();
  draw.frame(shots).then(() => {
    pending = false; slow += ((performance.now() - sent > 34 ? 1 : 0) - slow) * 0.05; if (slow > 0.6 && scale > 0.5) { scale *= 0.75; slow = 0; }
    for (const i of who) if (!i.lit && items.get(i.host) === i) { i.lit = true; whenSeen(i.canvas!, () => { if (draw && items.get(i.host) === i) i.host.classList.add('is-live'); }); }
  }, () => { pending = false; });
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

function setup() {
  if (seen) return;
  seen = new IntersectionObserver((es) => {
    for (const e of es) {
      const i = items.get(e.target); if (!i) continue;
      i.near = e.isIntersecting;
      if (!i.near) continue;
      if (i.ready) { wake(); continue; }
      if (i.asked) continue;
      i.asked = true;
      renderer().then(async (r) => { if (!r || items.get(i.host) !== i) return; draw = r; await r.load(i.files, 2); i.ready = true; wake(); }).catch(() => { i.asked = false; });
    }
  }, { rootMargin: '160px 200px' });
  size = new ResizeObserver((es) => { for (const e of es) { const i = items.get(e.target), b = e.borderBoxSize[0]; if (i) { i.wide = Math.round(b.inlineSize); i.high = Math.round(b.blockSize); } } });
  onLost(() => { draw = null; items.forEach((i) => i.host.classList.remove('is-live')); });
  const touch = () => { busy = performance.now(); };
  window.addEventListener('scroll', touch, { passive: true }); window.addEventListener('resize', touch);
  document.addEventListener('visibilitychange', wake); listenTilt();
}

/** Makes `host` (a .foil box holding a picture) a live foil card. Returns the clean-up. */
export function mountFoil(host: HTMLElement, files: CardUrls, phase: number) {
  setup();
  const i: Item = { host, canvas: null, id: 0, files, wide: 0, high: 0, asked: false, ready: false, lit: false, near: false, yaw: 0, pitch: 0, hx: 0, hy: 0, phase };
  items.set(host, i); seen!.observe(host); size!.observe(host);
  const over = host.closest('a') ?? host;
  const move = (e: Event) => { const p = e as PointerEvent; if (p.pointerType !== 'mouse') return; const b = host.getBoundingClientRect(); i.hx = ((p.clientX - b.left) / b.width) * 2 - 1; i.hy = ((p.clientY - b.top) / b.height) * 2 - 1; busy = performance.now(); wake(); };
  const out = () => { i.hx = i.hy = 0; };
  over.addEventListener('pointermove', move); over.addEventListener('pointerleave', out);
  return () => { seen!.unobserve(host); size!.unobserve(host); items.delete(host); host.classList.remove('is-live'); if (i.canvas) { draw?.drop(i.id); i.canvas.remove(); } over.removeEventListener('pointermove', move); over.removeEventListener('pointerleave', out); };
}
