// The background thread that draws the foil cards (see foil-painter.ts). Talks to foil-render.ts.
import type { CardUrls } from './foil';
import { Painter, type Shot } from './foil-painter';

export type Ask =
  | { do: 'add'; id: number; canvas: OffscreenCanvas }
  | { do: 'drop'; id: number }
  | { do: 'load'; n: number; files: CardUrls; detail: number }
  | { do: 'free'; art: string }
  | { do: 'picture'; n: number; shot: Omit<Shot, 'id'> }
  | { do: 'frame'; n: number; shots: Shot[] };
export type Tell = { is: 'ready' } | { is: 'none' } | { is: 'lost' } | { is: 'done'; n: number; ok: boolean; im?: ImageBitmap };

const page = self as unknown as { postMessage: (m: Tell, give?: Transferable[]) => void; onmessage: ((e: MessageEvent<Ask>) => void) | null };

try {
  const sheet = new OffscreenCanvas(8, 8), p = new Painter(sheet);
  sheet.addEventListener('webglcontextlost', () => page.postMessage({ is: 'lost' }));
  page.onmessage = ({ data: m }) => {
    if (m.do === 'add') p.add(m.id, m.canvas);
    else if (m.do === 'drop') p.drop(m.id);
    else if (m.do === 'free') p.free(m.art);
    else if (m.do === 'load') p.load(m.files, m.detail).then(() => page.postMessage({ is: 'done', n: m.n, ok: true }), () => page.postMessage({ is: 'done', n: m.n, ok: false }));
    else if (m.do === 'picture') p.picture(m.shot).then((im) => page.postMessage({ is: 'done', n: m.n, ok: true, im }, [im]), () => page.postMessage({ is: 'done', n: m.n, ok: false }));
    else { let ok = true; try { p.frame(m.shots); } catch { ok = false; } page.postMessage({ is: 'done', n: m.n, ok }); }
  };
  page.postMessage({ is: 'ready' });
} catch { page.postMessage({ is: 'none' }); }
