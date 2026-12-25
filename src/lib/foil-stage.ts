// Every small foil card on a page shares one WebGL context: each visible card is drawn off screen and copied into its own
// canvas, so cards stay glued to the page while scrolling and browsers' limit on WebGL contexts is never reached.
import { CARD, Foil, type CardTex, type CardUrls } from './foil';

const EDGE = 0.1; // room around the card for tilt and shadow, as a part of its width
const BOX = CARD.h / (CARD.h + 2 * EDGE * CARD.w);

type Item = { host: HTMLElement; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; files: CardUrls; tex: CardTex | null; near: boolean; yaw: number; pitch: number; hx: number; hy: number; phase: number };

const items = new Map<Element, Item>();
let foil: Foil | null | undefined; // undefined: not tried yet, null: this browser cannot
let seen: IntersectionObserver | null = null;
let raf = 0, last = 0, busy = 0, odd = false, scale = 1, slow = 0;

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

function engine() {
  if (foil !== undefined) return foil;
  try {
    foil = new Foil(document.createElement('canvas'));
    foil.canvas.addEventListener('webglcontextlost', () => { foil = null; items.forEach((i) => i.host.classList.remove('is-live')); });
  } catch { foil = null; }
  return foil;
}

function frame(now: number) {
  raf = 0;
  const live = [...items.values()].filter((i) => i.near && i.tex), f = foil;
  if (!f || !live.length || document.hidden) return;
  raf = requestAnimationFrame(frame);
  const gap = now - last; odd = !odd;
  if (now - busy > 600 && odd) return; // nobody is touching anything: half the frame rate is enough for the slow drift
  last = now;
  if (gap < 200) { slow += ((gap > 34 ? 1 : 0) - slow) * 0.05; if (slow > 0.6 && scale > 0.5) { scale *= 0.75; slow = 0; } }
  const dt = Math.min(0.06, gap / 1000), t = now / 1000, still = calm() ? 0 : 1, dpr = Math.min(window.devicePixelRatio || 1, 2.5) * scale, vw = window.innerWidth, vh = window.innerHeight;
  const at = live.map((i) => i.host.getBoundingClientRect());
  live.forEach((i, n) => {
    const b = at[n];
    if (b.bottom < -20 || b.top > vh + 20 || b.right < -20 || b.left > vw + 20) return;
    const nx = ((b.left + b.width / 2) / vw) * 2 - 1, ny = ((b.top + b.height / 2) / vh) * 2 - 1, k = 1 - Math.exp(-dt * 9);
    i.yaw += (nx * 0.3 + Math.sin(t * 0.62 + i.phase) * 0.11 * still + i.hx * 0.34 + tilt.x * 0.45 - i.yaw) * k;
    i.pitch += (ny * 0.17 + Math.sin(t * 0.47 + i.phase * 1.7) * 0.06 * still + i.hy * 0.24 + tilt.y * 0.35 - i.pitch) * k;
    const cw = i.host.offsetWidth, w = Math.round(cw * (1 + 2 * EDGE) * dpr), h = Math.round((i.host.offsetHeight + 2 * EDGE * cw) * dpr);
    if (w < 8 || h < 8) return;
    if (f.canvas.width < w || f.canvas.height < h) f.resize(Math.max(w, f.canvas.width), Math.max(h, f.canvas.height));
    if (i.canvas.width !== w || i.canvas.height !== h) { i.canvas.width = w; i.canvas.height = h; }
    f.draw(w, h, BOX, i, i.tex!, null, 0.3);
    i.ctx.globalCompositeOperation = 'copy';
    i.ctx.drawImage(f.canvas, 0, f.canvas.height - h, w, h, 0, 0, w, h);
    i.host.classList.add('is-live');
  });
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

function setup() {
  if (seen) return;
  seen = new IntersectionObserver((es) => {
    for (const e of es) {
      const i = items.get(e.target); if (!i) continue;
      i.near = e.isIntersecting;
      if (!i.near) continue;
      if (i.tex) { wake(); continue; }
      const f = engine(); if (!f) return;
      f.load(i.files, 2).then((x) => { i.tex = x; wake(); }, () => {});
    }
  }, { rootMargin: '160px 200px' });
  const touch = () => { busy = performance.now(); };
  window.addEventListener('scroll', touch, { passive: true }); window.addEventListener('resize', touch);
  document.addEventListener('visibilitychange', wake); listenTilt();
}

/** Makes `host` (a .foil box holding a picture and a canvas) a live foil card. Returns the clean-up. */
export function mountFoil(host: HTMLElement, files: CardUrls, phase: number) {
  setup();
  const canvas = host.querySelector('canvas')!, ctx = canvas.getContext('2d')!;
  const i: Item = { host, canvas, ctx, files, tex: null, near: false, yaw: 0, pitch: 0, hx: 0, hy: 0, phase };
  items.set(host, i); seen!.observe(host);
  const over = host.closest('a') ?? host;
  const move = (e: Event) => { const p = e as PointerEvent; if (p.pointerType !== 'mouse') return; const b = host.getBoundingClientRect(); i.hx = ((p.clientX - b.left) / b.width) * 2 - 1; i.hy = ((p.clientY - b.top) / b.height) * 2 - 1; busy = performance.now(); wake(); };
  const out = () => { i.hx = i.hy = 0; };
  over.addEventListener('pointermove', move); over.addEventListener('pointerleave', out);
  return () => { seen!.unobserve(host); items.delete(host); host.classList.remove('is-live'); over.removeEventListener('pointermove', move); over.removeEventListener('pointerleave', out); };
}
