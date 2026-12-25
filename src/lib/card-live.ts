// One big card you can pick up: drag to turn it, flick to spin it, tap to flip it. Uses its own WebGL context.
import { CARD, Foil, type CardTex, type CardUrls } from './foil';
import { calm, listenTilt, tilt } from './foil-stage';

export const ROOM = 0.17; // space around the card on every side, as a part of its width, so a turning card is never cut off
const BOX = CARD.h / (CARD.h + 2 * ROOM * CARD.w);
export type LiveOptions = {
  fronts: CardUrls[]; back: CardUrls;
  /** smaller files of the same cards, for when the large ones cannot be fetched (offline) */
  spare?: { fronts: CardUrls[]; back: CardUrls };
  /** show: sits still and sways. deal: arrives spinning from its back. spin: keeps turning and changes face every turn. */
  mode: 'show' | 'deal' | 'spin';
  delay?: number; onReady?: () => void;
};

export function liveCard(canvas: HTMLCanvasElement, o: LiveOptions) {
  const foil = new Foil(canvas), start = o.mode === 'show' ? 0 : o.mode === 'deal' ? -5 * Math.PI : Math.PI;
  const s = { yaw: start, pitch: o.mode === 'deal' ? 0.5 : 0, vy: 0, vp: 0, home: 0, hx: 0, hy: 0, idle: o.mode === 'show' ? 1 : 0 };
  let drag: { x: number; y: number; far: number; t: number } | null = null, raf = 0, last = 0, born = 0, dead = false, visible = true, held = false, face = 0;
  let fronts: CardTex[] = [], back: CardTex | null = null;
  const spring = (x: number, v: number, to: number, k: number, c: number, dt: number): [number, number] => { const n = v + (k * (to - x) - c * v) * dt; return [x + n * dt, n]; };

  const frame = (now: number) => {
    raf = 0;
    if (dead || held || !visible || document.hidden || !fronts.length) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.034, (now - last) / 1000), t = (now - born) / 1000 - (o.delay ?? 0) / 1000; last = now;
    const still = calm() ? 0 : 1;
    if (o.mode === 'spin') {
      const before = Math.floor((s.yaw + Math.PI / 2) / (2 * Math.PI)); s.yaw += dt * (still ? 13 : 0); s.pitch = 0.16;
      if (Math.floor((s.yaw + Math.PI / 2) / (2 * Math.PI)) !== before) face = (face + 1) % fronts.length; // the front changes while the back is showing
    } else if (t > 0 && !drag) {
      s.idle += (1 - s.idle) * Math.min(1, dt * 1.6);
      const landing = o.mode === 'deal' && t < 2.6, sway = s.idle * still, ty = s.home * Math.PI + (landing ? 0 : Math.sin(t * 0.62) * 0.26 * sway) + s.hx * 0.2 + tilt.x * 0.5, tp = (landing ? 0 : Math.sin(t * 0.47 + 0.8) * 0.12 * sway) + s.hy * 0.16 + tilt.y * 0.4;
      for (let i = 0; i < 4; i++) { [s.yaw, s.vy] = spring(s.yaw, s.vy, ty, landing ? 20 : 34, landing ? 6.6 : 8.6, dt / 4); [s.pitch, s.vp] = spring(s.pitch, s.vp, tp, 34, 9.5, dt / 4); }
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w < 8 || h < 8) return;
    foil.resize(w, h); foil.draw(w, h, BOX, s, fronts[face], back, 0.36);
  };
  const wake = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const down = (e: PointerEvent) => { canvas.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, far: 0, t: performance.now() }; s.vy = s.vp = 0; };
  const move = (e: PointerEvent) => {
    if (!drag) { if (e.pointerType === 'mouse') { const b = canvas.getBoundingClientRect(); s.hx = ((e.clientX - b.left) / b.width) * 2 - 1; s.hy = ((e.clientY - b.top) / b.height) * 2 - 1; } return; }
    const now = performance.now(), dt = Math.max(0.004, (now - drag.t) / 1000), dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = 3.4 / Math.min(canvas.clientWidth, 420);
    drag.far += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
    s.yaw += dx * k; s.pitch = Math.max(-1.1, Math.min(1.1, s.pitch + dy * k * 0.8)); s.vy = s.vy * 0.6 + ((dx * k) / dt) * 0.4; s.vp = s.vp * 0.6 + ((dy * k * 0.8) / dt) * 0.4;
  };
  const up = (e: PointerEvent) => {
    const d = drag; if (!d) return; drag = null; s.idle = 0;
    if (e.type === 'pointerup' && d.far < 6) { s.home = Math.round(s.yaw / Math.PI) + 1; return; }
    if (performance.now() - d.t > 90) s.vy = s.vp = 0;
    s.home = Math.round((s.yaw + Math.max(-14, Math.min(14, s.vy)) * 0.32) / Math.PI);
  };
  const leave = () => { if (!drag) s.hx = s.hy = 0; };
  const flip = (by = 1) => { s.home += by; s.idle = 0; wake(); };
  const eye = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }, { rootMargin: '80px' });
  const lost = (e: Event) => { e.preventDefault(); dead = true; canvas.parentElement?.classList.remove('is-live'); };
  if (o.mode !== 'spin') { canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', leave); }
  canvas.addEventListener('webglcontextlost', lost); document.addEventListener('visibilitychange', wake); eye.observe(canvas); listenTilt();

  const detail = o.mode === 'spin' ? 2 : 4;
  const get = (u: CardUrls, small?: CardUrls) => foil.load(u, detail).catch((e) => { if (small) return foil.load(small, detail); throw e; });
  Promise.all([Promise.all(o.fronts.map((f, i) => get(f, o.spare?.fronts[i]))), get(o.back, o.spare?.back)]).then(([f, b]) => {
    if (dead) return;
    fronts = f; back = b; born = performance.now(); canvas.parentElement?.classList.add('is-live'); wake(); o.onReady?.();
  }, () => {});
  // let go: sway from a standstill, so it can take over from another card without a jump
  const hold = (v: boolean) => { if (held && !v) { born = performance.now(); s.idle = 0; } held = v; if (!v) wake(); };
  return { flip, hold, state: s, stop: () => { dead = true; cancelAnimationFrame(raf); eye.disconnect(); document.removeEventListener('visibilitychange', wake); canvas.removeEventListener('webglcontextlost', lost); foil.dispose(); } };
}
