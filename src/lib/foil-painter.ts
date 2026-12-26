// Draws every foil card of the site with one WebGL context and copies each into the card's own canvas.
// Runs in a worker (foil-worker.ts), so neither the first compile of the shaders nor the copying ever holds up the page.
import { Foil, type CardTex, type CardUrls } from './foil';

/** One card for one frame: `front`, `back`: the `art` of the pictures; `w`, `h`: size of its canvas; the rest as in Foil.draw. */
export type Shot = { id: number; front: string; back?: string; w: number; h: number; box: number; shadow: number; yaw: number; pitch: number; hx?: number; hy?: number };
type Surface = HTMLCanvasElement | OffscreenCanvas;
type Held = { n: number; wait: Promise<CardTex>; tex?: CardTex };

const MAX = 4096; // the largest sheet every WebGL2 device can draw

export class Painter {
  private foil: Foil;
  private to = new Map<number, { canvas: Surface; ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D }>();
  private held = new Map<string, Held>();
  private roomy = 0; // since when the sheet has been much larger than needed

  constructor(sheet: Surface) { this.foil = new Foil(sheet); }

  add(id: number, canvas: Surface) { this.to.set(id, { canvas, ctx: canvas.getContext('2d') as CanvasRenderingContext2D }); }
  drop(id: number) { this.to.delete(id); }

  async load(u: CardUrls, detail: number) {
    let h = this.held.get(u.art);
    if (h) h.n++;
    else {
      const x: Held = { n: 1, wait: this.foil.load(u, detail) }; h = x; this.held.set(u.art, x);
      x.wait.then((t) => { if (x.n > 0) x.tex = t; else this.foil.free(t); }, () => { if (this.held.get(u.art) === x) this.held.delete(u.art); });
    }
    await h.wait;
  }
  /** For every load that is no longer needed. The last one lets go of the pictures. */
  free(art: string) {
    const h = this.held.get(art); if (!h || --h.n > 0) return;
    this.held.delete(art); if (h.tex) this.foil.free(h.tex);
  }

  /** One card as a picture of its own. */
  async picture(s: Omit<Shot, 'id'>): Promise<ImageBitmap> {
    const c = typeof OffscreenCanvas === 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(s.w, s.h);
    this.add(0, c); this.frame([{ ...s, id: 0 }]); this.drop(0);
    return createImageBitmap(c);
  }

  /** All cards of a frame are drawn side by side on one sheet, then cut out: far fewer round trips than one card at a time. */
  frame(shots: Shot[]) {
    let w = 0, h = 0, x = 0, y = 0, row = 0, put: [Shot, number, number][] = [];
    const cut = () => {
      if (!put.length) return;
      const c = this.foil.canvas, small = c.width * c.height > 1.6 * w * h, now = performance.now();
      if (!small) this.roomy = 0; else this.roomy ||= now;
      if (small && now - this.roomy > 1500) { this.foil.resize(w, h); this.roomy = 0; } else this.foil.resize(Math.max(w, c.width), Math.max(h, c.height));
      for (const [s, sx, sy] of put) this.foil.draw(s.w, s.h, s.box, s, this.held.get(s.front)!.tex!, (s.back && this.held.get(s.back)?.tex) || null, s.shadow, sx, sy);
      for (const [s, sx, sy] of put) {
        const { canvas, ctx } = this.to.get(s.id)!;
        if (canvas.width !== s.w || canvas.height !== s.h) { canvas.width = s.w; canvas.height = s.h; }
        ctx.globalCompositeOperation = 'copy';
        ctx.drawImage(c, sx, c.height - sy - s.h, s.w, s.h, 0, 0, s.w, s.h);
      }
      put = []; w = h = x = y = row = 0;
    };
    const wide = Math.min(MAX, Math.max(...shots.map((s) => s.w)) * Math.ceil(Math.sqrt(shots.length)));
    for (const s of shots) {
      if (!this.to.has(s.id) || !this.held.get(s.front)?.tex || s.w > MAX || s.h > MAX) continue;
      if (x + s.w > wide) { x = 0; y += row; row = 0; }
      if (y + s.h > MAX) cut();
      put.push([s, x, y]); x += s.w; row = Math.max(row, s.h); w = Math.max(w, x); h = Math.max(h, y + s.h);
    }
    cut();
  }
}
