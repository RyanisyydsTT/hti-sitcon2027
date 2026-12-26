// One big card you can pick up: drag to turn it, flick to spin it, tap to flip it. foil-render.ts draws it.
import type { CardUrls } from './foil';
import { CARD } from './foil-size';
import { onLost, renderer, type Renderer, whenSeen } from './foil-render';
import { calm, listenTilt, tilt } from './foil-stage';

export const ROOM = 0.17; // space above and below the card, as a part of its width; there is twice as much beside it, for a corner that swings out (.foil-hero in globals.css)
const BOX = CARD.h / (CARD.h + 2 * ROOM * CARD.w);
export type LiveOptions = {
  front: CardUrls; back: CardUrls;
  /** smaller files of the same cards, for when the large ones cannot be fetched (offline) */
  spare?: { front: CardUrls; back: CardUrls };
  /** show: sits still and sways. deal: lies face down and turns over once, `delay` ms after it is ready. */
  mode: 'show' | 'deal';
  delay?: number; onReady?: () => void;
};

export function liveCard(canvas: HTMLCanvasElement, o: LiveOptions) {
  const dealt = o.mode === 'deal';
  const s = { yaw: dealt ? -Math.PI : 0, pitch: 0, vy: 0, vp: 0, home: 0, hx: 0, hy: 0, idle: dealt ? 0 : 1 };
  let drag: { x: number; y: number; far: number; t: number } | null = null, raf = 0, last = 0, born = 0, dead = false, visible = true, held = false, pending = false, shown = false, asked = false, id = 0;
  let draw: Renderer | null = null, front: CardUrls | null = null, back: CardUrls | null = null;
  const spring = (x: number, v: number, to: number, k: number, c: number, dt: number): [number, number] => { const n = v + (k * (to - x) - c * v) * dt; return [x + n * dt, n]; };

  const frame = (now: number) => {
    raf = 0;
    if (dead || (held && shown) || !visible || document.hidden || !front || !draw) return;
    raf = requestAnimationFrame(frame);
    if (pending) return; // the last picture is still being drawn
    const dt = Math.min(0.034, (now - last) / 1000), t = (now - born) / 1000 - (o.delay ?? 0) / 1000; last = now;
    const still = calm() ? 0 : 1;
    if (shown && t > 0 && !drag) {
      s.idle += (1 - s.idle) * Math.min(1, dt * 1.6);
      const landing = dealt && t < 2.6, sway = s.idle * still, ty = s.home * Math.PI + (landing ? 0 : Math.sin(t * 0.62) * 0.26 * sway) + s.hx * 0.2 + tilt.x * 0.5, tp = (landing ? 0 : Math.sin(t * 0.47 + 0.8) * 0.12 * sway) + s.hy * 0.16 + tilt.y * 0.4;
      for (let i = 0; i < 4; i++) { [s.yaw, s.vy] = spring(s.yaw, s.vy, ty, landing ? 20 : 34, landing ? 6.6 : 8.6, dt / 4); [s.pitch, s.vp] = spring(s.pitch, s.vp, tp, 34, 9.5, dt / 4); }
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w < 8 || h < 8) return;
    pending = true;
    draw.frame([{ id, front: front.art, back: back?.art, w, h, box: BOX, shadow: 0.36, yaw: s.yaw, pitch: s.pitch, hx: s.hx, hy: s.hy }]).then(() => {
      pending = false;
      if (asked || dead) return;
      asked = true;
      whenSeen(canvas, () => { if (dead) return; shown = true; born = performance.now(); canvas.parentElement?.classList.add('is-live'); o.onReady?.(); }); // from here on it moves
    }, () => { pending = false; });
  };
  const wake = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  // the card itself is what you touch: the canvas reaches past it on every side and would cover the links around it
  const card = canvas.parentElement!;
  const down = (e: PointerEvent) => { card.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, far: 0, t: performance.now() }; s.vy = s.vp = 0; };
  const move = (e: PointerEvent) => {
    if (!drag) { if (e.pointerType === 'mouse') { const b = card.getBoundingClientRect(); s.hx = (((e.clientX - b.left) / b.width) * 2 - 1) / (1 + 2 * ROOM); s.hy = (((e.clientY - b.top) / b.height) * 2 - 1) * BOX; } return; }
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
  const deaf = onLost(() => { dead = true; canvas.parentElement?.classList.remove('is-live'); });
  const hands = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['pointerleave', leave]] as const;
  for (const [on, does] of hands) card.addEventListener(on, does);
  document.addEventListener('visibilitychange', wake); eye.observe(canvas); listenTilt();

  const mine: CardUrls[] = [], get = async (r: Renderer, u: CardUrls, small?: CardUrls) => {
    try { await r.load(u, 4); } catch (e) { if (!small) throw e; await r.load(small, 4); u = small; }
    if (dead) r.free(u); else mine.push(u);
    return u;
  };
  renderer().then(async (r) => {
    if (dead) return;
    if (!r) throw new Error('no WebGL');
    const [f, b] = await Promise.all([get(r, o.front, o.spare?.front), get(r, o.back, o.spare?.back)]);
    if (dead) return;
    draw = r; id = r.add(canvas); front = f; back = b; born = performance.now(); wake();
  }).catch(() => { if (!dead) o.onReady?.(); }); // without its pictures the flat card stays
  // let go: sway from a standstill, so it can take over from another card without a jump
  const hold = (v: boolean) => { if (held && !v) { born = performance.now(); s.idle = 0; } held = v; if (!v) wake(); };
  return { flip, hold, state: s, stop: () => { dead = true; cancelAnimationFrame(raf); eye.disconnect(); document.removeEventListener('visibilitychange', wake); for (const [on, does] of hands) card.removeEventListener(on, does); deaf(); if (draw) draw.drop(id); renderer().then((r) => mine.splice(0).forEach((u) => r?.free(u))); } };
}
