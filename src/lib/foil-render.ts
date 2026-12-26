// The page's side of drawing foil cards: a worker where the browser can draw in one (Safari 17, Chrome 69, Firefox 105 and later), else the same code on the page.
import type { CardUrls } from './foil';
import type { Shot } from './foil-painter';
import type { Ask, Tell } from './foil-worker';

export type Renderer = {
  /** hands a canvas over; from now on only shots with this number draw into it */
  add: (c: HTMLCanvasElement) => number;
  drop: (id: number) => void;
  load: (files: CardUrls, detail: number) => Promise<void>;
  free: (files: CardUrls) => void;
  /** one card as a picture */
  picture: (shot: Omit<Shot, 'id'>) => Promise<ImageBitmap>;
  /** resolves when the shots are drawn */
  frame: (shots: Shot[]) => Promise<void>;
};

let made: Promise<Renderer | null> | undefined, last = 0;
const gone = new Set<() => void>();
/** The one renderer of the site, started by the first call. null: this browser has no WebGL2, the cards stay flat pictures. */
export const renderer = () => (made ??= inWorker().catch(onPage).catch(() => null));
/** Runs `f` if the graphics are taken away. Returns the way to stop listening. */
export const onLost = (f: () => void) => { gone.add(f); return () => { gone.delete(f); }; };
const lost = () => { made = Promise.resolve(null); gone.forEach((f) => f()); };
const full = (u: CardUrls): CardUrls => ({ art: whole(u.art), map: whole(u.map), field: whole(u.field) });

let probe: CanvasRenderingContext2D | null = null;
/** Runs `f` once a drawn canvas can really be seen on the page: Safari shows what a worker has drawn some time after the worker is done, and the flat picture must stay until then. */
export function whenSeen(c: HTMLCanvasElement, f: () => void) {
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const until = performance.now() + 4000, look = () => {
    let there = !probe || performance.now() > until;
    if (!there && c.width > 1) { probe!.clearRect(0, 0, 1, 1); probe!.drawImage(c, c.width / 2, c.height / 2, 1, 1, 0, 0, 1, 1); there = probe!.getImageData(0, 0, 1, 1).data[3] > 0; }
    if (there) f(); else setTimeout(look, 30);
  };
  look();
}

function inWorker() {
  return new Promise<Renderer>((ok, no) => {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || !('transferControlToOffscreen' in HTMLCanvasElement.prototype)) { no(new Error('no worker drawing')); return; }
    const w = new Worker(new URL('./foil-worker.ts', import.meta.url)), wait = new Map<number, [(im?: ImageBitmap) => void, (e: Error) => void]>();
    let n = 0;
    const ask = (m: Ask, give: Transferable[] = []) => w.postMessage(m, give);
    const call = (m: (n: number) => Ask) => new Promise<ImageBitmap | undefined>((a, b) => { const k = ++n; wait.set(k, [a, b]); ask(m(k)); });
    let up = false;
    const stop = () => { if (!up) { w.terminate(); no(new Error('no worker drawing')); } };
    w.onerror = stop;
    w.onmessage = ({ data: m }: MessageEvent<Tell>) => {
      if (m.is === 'done') { const [a, b] = wait.get(m.n)!; wait.delete(m.n); if (m.ok) a(m.im); else b(new Error('card')); }
      else if (m.is === 'lost') lost();
      else if (m.is === 'none') stop();
      else { up = true; ok({
        add: (c) => { const o = c.transferControlToOffscreen(); ask({ do: 'add', id: ++last, canvas: o }, [o]); return last; },
        drop: (id) => ask({ do: 'drop', id }),
        load: async (files, detail) => { await call((k) => ({ do: 'load', n: k, files: full(files), detail })); },
        free: (files) => ask({ do: 'free', art: full(files).art }),
        picture: async (shot) => (await call((k) => ({ do: 'picture', n: k, shot: named(shot) })))!,
        frame: async (shots) => { await call((k) => ({ do: 'frame', n: k, shots: shots.map(named) })); },
      }); }
    };
  });
}

// the worker lives at another address, so it gets full ones
const seen = new Map<string, string>(), whole = (p: string) => { let f = seen.get(p); if (!f) { f = new URL(p, location.href).href; seen.set(p, f); } return f; };
const named = <T extends Omit<Shot, 'id'>>(s: T): T => ({ ...s, front: whole(s.front), back: s.back && whole(s.back) });

async function onPage(): Promise<Renderer> {
  const { Painter } = await import('./foil-painter'), sheet = document.createElement('canvas'), p = new Painter(sheet);
  sheet.addEventListener('webglcontextlost', lost);
  return {
    add: (c) => { p.add(++last, c); return last; }, drop: (id) => p.drop(id),
    load: (files, detail) => p.load(files, detail), free: (files) => p.free(files.art), picture: (shot) => p.picture(shot), frame: async (shots) => p.frame(shots),
  };
}
