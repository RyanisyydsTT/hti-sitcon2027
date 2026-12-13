// Original hand-drawn cat mascots for the 16 Hacker Types.
// Art direction follows hackclub.com's own illustrations: wobbly monoline ink + flat colour printed
// slightly off-register (risograph feel). Every cat is its own character: body shape, coat,
// expression, hat and a real object it's busy with. Lines are jittered with a seeded RNG, so each
// cat is hand-made-looking but renders identically every time (DOM + canvas export share this SVG).

import { TYPE_MAP, shade } from './types';

const INK = '#2b2540';
const PINK = '#ff9db0';
const CREAM = '#fff6e6';
const YEL = '#ffd43b';

type Pt = [number, number];
type Body = 'sit' | 'loaf' | 'stand' | 'long' | 'fluff';
type Coat = 'solid' | 'tabby' | 'calico' | 'tuxedo' | 'points' | 'spots' | 'stars';
type Eyes = 'dot' | 'happy' | 'sleepy' | 'wink' | 'sparkle' | 'determined' | 'mad' | 'derp' | 'lens';
type Mouth = 'w' | 'open' | 'smirk' | 'blep' | 'o' | 'grin';
type Spec = { body: Body; coat: Coat; eyes: Eyes; mouth: Mouth; fold?: boolean; glasses?: 'round' | 'half'; tilt: number };

const SPECS: Record<string, Spec> = {
  BLIP: { body: 'sit', coat: 'tuxedo', eyes: 'dot', mouth: 'w', glasses: 'round', tilt: 0 },
  BLIH: { body: 'loaf', coat: 'tabby', eyes: 'determined', mouth: 'blep', tilt: -2 },
  BLSP: { body: 'stand', coat: 'solid', eyes: 'happy', mouth: 'open', tilt: 2 },
  BLSH: { body: 'sit', coat: 'solid', eyes: 'sparkle', mouth: 'open', tilt: -3 },
  BCIP: { body: 'loaf', coat: 'calico', eyes: 'sleepy', mouth: 'w', fold: true, tilt: 1 },
  BCIH: { body: 'fluff', coat: 'solid', eyes: 'mad', mouth: 'grin', tilt: -4 },
  BCSP: { body: 'stand', coat: 'points', eyes: 'happy', mouth: 'w', tilt: -1 },
  BCSH: { body: 'fluff', coat: 'spots', eyes: 'wink', mouth: 'blep', tilt: 4 },
  ELIP: { body: 'long', coat: 'tabby', eyes: 'dot', mouth: 'w', glasses: 'round', tilt: 0 },
  ELIH: { body: 'sit', coat: 'solid', eyes: 'lens', mouth: 'o', tilt: 2 },
  ELSP: { body: 'sit', coat: 'points', eyes: 'happy', mouth: 'w', glasses: 'half', fold: true, tilt: -1 },
  ELSH: { body: 'stand', coat: 'tabby', eyes: 'determined', mouth: 'open', tilt: -3 },
  ECIP: { body: 'loaf', coat: 'stars', eyes: 'sleepy', mouth: 'o', tilt: 0 },
  ECIH: { body: 'sit', coat: 'spots', eyes: 'derp', mouth: 'smirk', tilt: 3 },
  ECSP: { body: 'sit', coat: 'tuxedo', eyes: 'sleepy', mouth: 'smirk', tilt: -2 },
  ECSH: { body: 'long', coat: 'calico', eyes: 'derp', mouth: 'blep', fold: true, tilt: 5 },
};

// ---------- hand-drawn primitives ----------
function mulberry(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const r1 = (n: number) => Math.round(n * 10) / 10;

class Pen {
  out: string[] = [];
  rnd: () => number;
  constructor(seed: number) { this.rnd = mulberry(seed); }
  jit(pts: Pt[], a: number): Pt[] { return pts.map(([x, y]) => [x + (this.rnd() - 0.5) * a, y + (this.rnd() - 0.5) * a]); }
  /** Catmull-Rom → cubic Bézier, so a handful of points become a soft hand-drawn curve. */
  curve(pts: Pt[], closed: boolean): string {
    const n = pts.length, p = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
      d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
    }
    return closed ? d + 'Z' : d;
  }
  /** Filled shape: colour printed off-register under a wobbly ink line. Returns the fill path for clipping. */
  shape(pts: Pt[], fill: string, o: { line?: number; amp?: number; noLine?: boolean } = {}): string {
    const fd = this.curve(this.jit(pts, o.amp ?? 2.2), true);
    this.out.push(`<path d="${fd}" fill="${fill}" transform="translate(2.6 2.2)"/>`);
    if (!o.noLine) this.out.push(`<path d="${this.curve(this.jit(pts, o.amp ?? 2.2), true)}" fill="none" stroke="${INK}" stroke-width="${o.line ?? 3.2}" stroke-linejoin="round"/>`);
    return fd;
  }
  line(pts: Pt[], w = 3.2, color = INK, amp = 1.6) {
    this.out.push(`<path d="${this.curve(this.jit(pts, amp), false)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  /** Thick limb/tail: coloured stroke with an ink edge. */
  limb(pts: Pt[], w: number, fill: string) {
    const d = this.curve(this.jit(pts, 1.5), false);
    this.out.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 6.4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" transform="translate(1.2 1)"/>`);
  }
  dot(x: number, y: number, rx: number, ry: number, fill: string) { this.out.push(`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${rx}" ry="${ry}" fill="${fill}"/>`); }
  raw(s: string) { this.out.push(s); }
}

const ell = (cx: number, cy: number, rx: number, ry: number, n = 12, rot = 0, scallop = 0): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + rot, k = scallop ? 1 + (i % 2 ? scallop : -scallop * 0.3) : 1;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as Pt;
  });
const rrect = (x: number, y: number, w: number, h: number, r: number): Pt[] => [
  [x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r],
];

// ---------- the cats ----------
type Layout = { head: [number, number, number, number]; body: Pt[]; feet: Pt[]; paws: [Pt, Pt]; tail: Pt[]; arms?: [Pt[], Pt[]] };

function layout(b: Body): Layout {
  switch (b) {
    case 'loaf': return { head: [120, 110, 52, 42], body: ell(120, 174, 72, 34, 14), feet: [], paws: [[98, 204], [142, 204]], tail: [[188, 180], [214, 190], [216, 212], [196, 214]] };
    case 'stand': return { head: [120, 82, 50, 41], body: ell(120, 160, 36, 42, 12), feet: [[104, 204], [136, 204]], paws: [[80, 146], [160, 146]], tail: [[146, 184], [184, 192], [198, 168], [188, 148]],
      arms: [[[98, 136], [86, 144], [80, 146]], [[142, 136], [154, 144], [160, 146]]] };
    case 'long': return { head: [74, 132, 48, 40], body: ell(148, 180, 80, 28, 14), feet: [[206, 206], [180, 208]], paws: [[70, 198], [104, 202]], tail: [[222, 172], [234, 144], [222, 122]] };
    case 'fluff': return { head: [120, 94, 56, 46], body: ell(120, 164, 52, 46, 16, 0, 0.07), feet: [[96, 208], [144, 208]], paws: [[102, 180], [138, 180]], tail: [[164, 196], [204, 200], [216, 172], [204, 150]] };
    default: return { head: [120, 94, 54, 44], body: [[78, 150], [92, 126], [148, 126], [162, 150], [168, 186], [156, 208], [84, 208], [72, 186]], feet: [[96, 208], [144, 208]], paws: [[102, 178], [138, 178]], tail: [[160, 198], [198, 204], [214, 178], [202, 154]] };
  }
}

export function critterSVG(code: string, opts: { size?: number; title?: string } = {}): string {
  const t = TYPE_MAP[code];
  const sp = SPECS[code] ?? SPECS.BLSH;
  let seed = 7;
  for (const c of code) seed = seed * 131 + c.charCodeAt(0);
  const pen = new Pen(seed);
  const accent = t?.color ?? '#ec3750';
  const fur = shade(accent, 0.22);
  const furDark = shade(accent, -0.22);
  const L = layout(sp.body);
  const [hx, hy, hrx, hry] = L.head;
  const id = `c${code}`;
  const clip = (d: string, name: string) => pen.raw(`<clipPath id="${id}${name}"><path d="${d}" transform="translate(2.6 2.2)"/></clipPath>`);

  // shadow
  pen.raw(`<ellipse cx="${sp.body === 'long' ? 140 : 120}" cy="216" rx="${sp.body === 'long' ? 96 : 70}" ry="7" fill="${INK}" opacity=".12"/>`);
  // tail, feet, body
  pen.limb(L.tail, 13, fur);
  L.feet.forEach(([x, y]) => pen.shape(ell(x, y, 14, 8, 8), furDark));
  const bodyD = pen.shape(L.body, fur, { amp: sp.body === 'fluff' ? 3 : 2.2 });
  clip(bodyD, 'b');
  // coat on body
  const coatBody: string[] = [];
  const cb = (s: string) => coatBody.push(s);
  if (sp.coat === 'tuxedo' || sp.coat === 'points') cb(`<path d="${pen.curve(pen.jit(ell(120 + (sp.body === 'long' ? 20 : 0), 186, 26, 30, 10), 2), true)}" fill="${CREAM}"/>`);
  if (sp.coat === 'tabby') for (let i = 0; i < 4; i++) cb(`<path d="${pen.curve(pen.jit([[60 + i * 34, 140], [70 + i * 34, 165], [62 + i * 34, 190]], 2), false)}" stroke="${furDark}" stroke-width="7" fill="none" stroke-linecap="round"/>`);
  if (sp.coat === 'calico') cb(`<path d="${pen.curve(pen.jit(ell(96, 160, 26, 20, 9), 4), true)}" fill="#f29b4b"/><path d="${pen.curve(pen.jit(ell(156, 186, 24, 18, 9), 4), true)}" fill="#3d3450"/>`);
  if (sp.coat === 'spots') for (let i = 0; i < 6; i++) cb(`<ellipse cx="${80 + ((i * 37) % 90)}" cy="${150 + ((i * 23) % 56)}" rx="7" ry="6" fill="${furDark}"/>`);
  if (sp.coat === 'stars') for (let i = 0; i < 7; i++) cb(`<circle cx="${58 + ((i * 41) % 130)}" cy="${150 + ((i * 29) % 48)}" r="${i % 3 ? 1.8 : 2.8}" fill="${YEL}"/>`);
  if (coatBody.length) pen.raw(`<g clip-path="url(#${id}b)">${coatBody.join('')}</g>`);

  // arms (standing cats) go behind the head
  L.arms?.forEach((a) => pen.limb(a, 11, fur));

  // ears
  const ear = (side: -1 | 1) => {
    const b1: Pt = [hx + side * hrx * 0.95, hy - hry * 0.18], tip: Pt = [hx + side * hrx * 0.8, hy - hry * 1.42], b2: Pt = [hx + side * hrx * 0.22, hy - hry * 0.9];
    if (sp.fold) {
      pen.shape([b1, [hx + side * hrx * 0.98, hy - hry * 0.75], [hx + side * hrx * 0.7, hy - hry * 0.98], b2], furDark);
      return;
    }
    pen.shape([b1, [b1[0] * 0.35 + tip[0] * 0.65, b1[1] * 0.35 + tip[1] * 0.65], tip, [tip[0] * 0.6 + b2[0] * 0.4, tip[1] * 0.6 + b2[1] * 0.4], b2], sp.coat === 'points' ? furDark : fur);
    const c: Pt = [(b1[0] + tip[0] + b2[0]) / 3, (b1[1] + tip[1] + b2[1]) / 3 + 5];
    const s = (p: Pt): Pt => [c[0] + (p[0] - c[0]) * 0.5, c[1] + (p[1] - c[1]) * 0.5];
    pen.raw(`<path d="${pen.curve(pen.jit([s(b1), s(tip), s(b2)], 1.5), true)}" fill="${PINK}"/>`);
  };
  ear(-1); ear(1);

  // head
  const headD = pen.shape(ell(hx, hy, hrx, hry, sp.body === 'fluff' ? 18 : 12, 0, sp.body === 'fluff' ? 0.06 : 0), fur, { amp: sp.body === 'fluff' ? 3 : 2.2 });
  clip(headD, 'h');
  const coatHead: string[] = [];
  const ch = (s: string) => coatHead.push(s);
  if (sp.coat === 'tuxedo') ch(`<path d="${pen.curve(pen.jit([[hx - 22, hy + hry], [hx - 14, hy + 4], [hx, hy - 8], [hx + 14, hy + 4], [hx + 22, hy + hry]], 2), true)}" fill="${CREAM}"/>`);
  if (sp.coat === 'points') ch(`<path d="${pen.curve(pen.jit(ell(hx, hy + 14, 30, 22, 10), 2), true)}" fill="${furDark}" opacity=".75"/>`);
  if (sp.coat === 'tabby') for (const dx of [-10, 0, 10]) ch(`<path d="M${hx + dx} ${hy - hry}L${hx + dx * 0.8} ${hy - hry + 16}" stroke="${furDark}" stroke-width="5" stroke-linecap="round"/>`);
  if (sp.coat === 'calico') ch(`<path d="${pen.curve(pen.jit(ell(hx - hrx * 0.55, hy - hry * 0.5, 26, 22, 9), 4), true)}" fill="#f29b4b"/><path d="${pen.curve(pen.jit(ell(hx + hrx * 0.6, hy - hry * 0.4, 22, 20, 9), 4), true)}" fill="#3d3450"/>`);
  if (sp.coat === 'spots') ch(`<ellipse cx="${hx + hrx * 0.5}" cy="${hy - hry * 0.5}" rx="9" ry="7" fill="${furDark}"/><ellipse cx="${hx - hrx * 0.6}" cy="${hy - hry * 0.2}" rx="6" ry="5" fill="${furDark}"/>`);
  if (sp.coat === 'stars') ch(`<circle cx="${hx - 26}" cy="${hy - 24}" r="2.4" fill="${YEL}"/><circle cx="${hx + 30}" cy="${hy - 18}" r="1.8" fill="${YEL}"/><circle cx="${hx + 12}" cy="${hy - 32}" r="1.6" fill="${YEL}"/>`);
  ch(`<ellipse cx="${hx}" cy="${hy + hry * 0.42}" rx="${hrx * 0.38}" ry="${hry * 0.28}" fill="#fff" opacity=".5"/>`);
  pen.raw(`<g clip-path="url(#${id}h)">${coatHead.join('')}</g>`);

  // ---------- face ----------
  const ex = hrx * 0.42, ey = hy + hry * 0.08;
  const eye = (x: number, y: number, kind: Eyes, side: -1 | 1) => {
    switch (kind) {
      case 'happy': pen.line([[x - 7, y + 3], [x, y - 4], [x + 7, y + 3]], 3.4); break;
      case 'sleepy': pen.line([[x - 7, y], [x, y + 4], [x + 7, y]], 3.4); pen.line([[x - 8, y - 5], [x + 6, y - 3]], 2.4); break;
      case 'sparkle': pen.dot(x, y, 7.5, 9, INK); pen.dot(x + 2.6, y - 3.4, 3.2, 3.2, '#fff'); pen.dot(x - 2.4, y + 3.6, 1.6, 1.6, '#fff'); break;
      case 'determined': pen.dot(x, y + 1, 4.8, 5.8, INK); pen.dot(x + 1.5, y - 1, 1.6, 1.6, '#fff'); pen.line([[x - 8 * side, y - 12], [x + 7 * side, y - 8]], 3.2); break;
      case 'mad': if (side < 0) { pen.shape(ell(x, y, 10, 10, 10), '#fff', { line: 2.6 }); pen.dot(x + 2, y + 1, 4.5, 4.5, INK); } else pen.dot(x, y, 3.4, 3.8, INK); break;
      case 'derp': pen.dot(x, y + (side < 0 ? -2 : 3), 4.6, 5.6, INK); pen.dot(x + 1.4, y + (side < 0 ? -4 : 1), 1.5, 1.5, '#fff'); break;
      case 'wink': if (side < 0) { pen.dot(x, y, 5, 6, INK); pen.dot(x + 1.6, y - 2, 1.8, 1.8, '#fff'); } else pen.line([[x - 7, y], [x + 1, y - 3], [x + 7, y - 1]], 3.4); break;
      case 'lens': if (side < 0) { pen.dot(x, y, 4.6, 5.6, INK); } else { pen.dot(x, y, 9, 11, INK); pen.dot(x + 3, y - 4, 3.6, 3.6, '#fff'); } break;
      default: pen.dot(x, y, 4.8, 5.8, INK); pen.dot(x + 1.6, y - 1.8, 1.7, 1.7, '#fff');
    }
  };
  pen.dot(hx - ex - 10, ey + 14, 9, 5, PINK); pen.dot(hx + ex + 10, ey + 14, 9, 5, PINK);
  eye(hx - ex, ey, sp.eyes, -1); eye(hx + ex, ey, sp.eyes, 1);
  const ny = ey + 12;
  pen.raw(`<path d="M${hx - 4} ${ny - 1}Q${hx} ${ny - 3} ${hx + 4} ${ny - 1}Q${hx + 2} ${ny + 3} ${hx} ${ny + 3}Q${hx - 2} ${ny + 3} ${hx - 4} ${ny - 1}Z" fill="${PINK}" stroke="${INK}" stroke-width="2"/>`);
  const my = ny + 5;
  switch (sp.mouth) {
    case 'open': pen.shape([[hx - 8, my], [hx, my + 2], [hx + 8, my], [hx + 5, my + 10], [hx - 5, my + 10]], '#ff7a8a', { line: 2.6, amp: 1 }); break;
    case 'smirk': pen.line([[hx - 6, my + 1], [hx + 2, my + 4], [hx + 9, my - 1]], 2.8); break;
    case 'o': pen.shape(ell(hx, my + 4, 3.6, 4.2, 8), INK, { line: 2, amp: 0.6 }); break;
    case 'grin': pen.shape([[hx - 12, my], [hx, my + 3], [hx + 12, my], [hx + 6, my + 9], [hx - 6, my + 9]], '#fff', { line: 2.6, amp: 1 }); break;
    case 'blep': pen.raw(`<path d="M${hx - 3} ${my + 2}q3 9 6 0z" fill="#ff7a8a" stroke="${INK}" stroke-width="2"/>`); pen.line([[hx - 8, my], [hx - 4, my + 3], [hx, my]], 2.8, INK, 0.6); pen.line([[hx, my], [hx + 4, my + 3], [hx + 8, my]], 2.8, INK, 0.6); break;
    default: pen.line([[hx - 8, my], [hx - 4, my + 4], [hx, my]], 2.8, INK, 0.6); pen.line([[hx, my], [hx + 4, my + 4], [hx + 8, my]], 2.8, INK, 0.6);
  }
  for (const s of [-1, 1] as const) {
    pen.line([[hx + s * (ex + 14), ny + 2], [hx + s * (ex + 30), ny - 2]], 2, INK, 1.2);
    pen.line([[hx + s * (ex + 14), ny + 7], [hx + s * (ex + 30), ny + 9]], 2, INK, 1.2);
  }
  if (sp.glasses === 'round') {
    pen.shape(ell(hx - ex, ey, 13, 12, 10), 'none', { line: 2.8, amp: 1.2 });
    pen.shape(ell(hx + ex, ey, 13, 12, 10), 'none', { line: 2.8, amp: 1.2 });
    pen.line([[hx - ex + 13, ey - 2], [hx, ey - 6], [hx + ex - 13, ey - 2]], 2.6, INK, 0.8);
  } else if (sp.glasses === 'half') {
    for (const s of [-1, 1]) pen.line([[hx + s * ex - 12, ey + 4], [hx + s * ex, ey + 12], [hx + s * ex + 12, ey + 4]], 2.6, INK, 0.8);
    pen.line([[hx - ex + 12, ey + 4], [hx + ex - 12, ey + 4]], 2.4, INK, 0.6);
  }

  // ---------- character extras: hats + the object each cat is using ----------
  const [pl, pr] = L.paws;
  const paw = (p: Pt) => { pen.shape(ell(p[0], p[1], 11, 9, 8), fur, { line: 3 }); pen.dot(p[0], p[1] + 2, 3.4, 2.6, PINK); };
  const top = hy - hry;
  switch (code) {
    case 'BLIP': // blueprint sheet
      pen.shape([[80, 158], [160, 154], [164, 206], [76, 208]], '#4f8fd6'); for (const x of [96, 112, 128, 144]) pen.line([[x, 160], [x, 204]], 1, '#9cc6f2', 0.3); for (const y of [170, 186]) pen.line([[80, y], [162, y]], 1, '#9cc6f2', 0.3);
      pen.line([[100, 198], [100, 180], [120, 166], [140, 180], [140, 198], [100, 198]], 2.4, '#fff', 0.6); pen.line([[116, 198], [116, 186], [124, 186], [124, 198]], 2, '#fff', 0.4);
      paw([80, 168]); paw([160, 164]); break;
    case 'BLIH': // wrench + bandage
      pen.shape([[150, 176], [196, 150], [204, 156], [160, 186]], '#b8c2cc'); pen.shape(ell(204, 150, 11, 10, 8, 0.6), '#b8c2cc'); pen.dot(208, 146, 5, 5, CREAM);
      pen.shape(rrect(hx - 44, top + 14, 22, 9, 4), CREAM, { line: 2.4 }); paw(pl); paw(pr); break;
    case 'BLSP': // captain hat + clipboard
      pen.shape([[hx - 40, top + 8], [hx - 34, top - 18], [hx + 34, top - 18], [hx + 40, top + 8]], '#fff'); pen.shape(rrect(hx - 44, top + 2, 88, 12, 6), INK, { line: 2 }); pen.dot(hx, top - 6, 7, 6, YEL);
      pen.shape(rrect(144, 126, 36, 46, 4), '#d9a066'); pen.shape(rrect(149, 133, 26, 34, 2), '#fff', { line: 2 }); for (const y of [142, 150, 158]) pen.line([[154, y], [170, y]], 1.8, accent, 0.4);
      paw(pl); break;
    case 'BLSH': // red bandana + tiny laptop covered in stickers
      pen.shape([[hx - hrx + 2, top + 26], [hx + hrx - 2, top + 26], [hx + hrx - 4, top + 38], [hx - hrx + 4, top + 38]], '#ec3750', { line: 2.6 });
      pen.shape([[hx + hrx - 6, top + 32], [hx + hrx + 16, top + 26], [hx + hrx + 10, top + 44]], '#ec3750', { line: 2.6 });
      pen.shape([[88, 172], [152, 172], [156, 200], [84, 200]], '#e8ebf0'); pen.shape([[76, 198], [164, 198], [170, 210], [70, 210]], '#c9ced6');
      pen.dot(104, 184, 5, 5, accent); pen.dot(136, 188, 6, 4, YEL); pen.dot(122, 182, 4, 4, '#33d6a6'); paw([82, 196]); paw([158, 196]); break;
    case 'BCIP': // beret + paintbrush + paint dot on nose
      pen.shape(ell(hx + 10, top + 4, 30, 10, 10, -0.15), '#3d3450'); pen.line([[hx + 14, top - 6], [hx + 16, top - 13]], 3);
      pen.line([[150, 206], [196, 156]], 6, '#d9a066'); pen.shape([[192, 160], [204, 146], [210, 152], [198, 166]], '#ec3750', { line: 2.6 });
      pen.dot(hx + 3, ny - 6, 4, 3, '#ec3750'); paw(pl); paw(pr); break;
    case 'BCIH': // goggles + glowing bulb
      pen.line([[hx - hrx + 2, top + 16], [hx + hrx - 2, top + 16]], 5, INK, 1); pen.shape(ell(hx - 18, top + 14, 13, 11, 10), '#9fe8ff'); pen.shape(ell(hx + 18, top + 14, 13, 11, 10), '#9fe8ff');
      for (const a of [0, 1, 2, 3, 4]) { const ang = -Math.PI / 2 + (a - 2) * 0.45; pen.line([[120 + Math.cos(ang) * 32, 150 + Math.sin(ang) * 32], [120 + Math.cos(ang) * 42, 150 + Math.sin(ang) * 42]], 3, '#f1c40f'); }
      pen.shape(ell(120, 158, 18, 20, 10), YEL); pen.shape(rrect(111, 174, 18, 12, 3), '#b8c2cc', { line: 2.6 }); paw(pl); paw(pr); break;
    case 'BCSP': // headset + gamepad
      pen.line([[hx - hrx + 4, hy], [hx - hrx + 2, top - 4], [hx + hrx - 2, top - 4], [hx + hrx - 4, hy]], 5, INK, 1);
      pen.shape(rrect(hx - hrx - 8, hy - 12, 16, 26, 8), '#3d3450'); pen.line([[hx - hrx, hy + 12], [hx - 26, hy + 30]], 3);
      pen.shape([[80, 150], [160, 150], [172, 176], [150, 184], [90, 184], [68, 176]], '#5a5f7a'); pen.dot(98, 164, 5, 5, '#fff'); pen.dot(144, 160, 4, 4, '#ec3750'); pen.dot(152, 168, 4, 4, '#33d6a6');
      paw([72, 166]); paw([168, 166]); break;
    case 'BCSH': // party hat + popper + confetti
      pen.shape([[hx + 10, top - 34], [hx - 12, top + 10], [hx + 28, top + 8]], '#ec3750'); pen.dot(hx + 10, top - 36, 6, 6, YEL);
      pen.shape([[150, 190], [178, 150], [190, 158], [162, 198]], '#a633d6');
      for (const [x, y, c] of [[194, 130, YEL], [206, 146, '#33d6a6'], [182, 118, '#338eda'], [214, 124, '#ec3750'], [36, 120, '#338eda'], [28, 150, YEL]] as [number, number, string][]) pen.raw(`<rect x="${x}" y="${y}" width="7" height="4" rx="1" fill="${c}" transform="rotate(${(x * 7) % 90} ${x} ${y})"/>`);
      paw(pl); paw(pr); break;
    case 'ELIP': // big folded map
      pen.shape([[70, 158], [112, 150], [150, 160], [190, 150], [196, 202], [154, 210], [114, 200], [72, 208]], '#fdf1d6');
      pen.line([[112, 150], [114, 200]], 2, INK, 0.6); pen.line([[150, 160], [154, 210]], 2, INK, 0.6);
      pen.line([[84, 186], [104, 170], [128, 182], [150, 174], [178, 188]], 2.6, '#ec3750', 1); pen.raw(`<path d="M172 182l8 8m0-8l-8 8" stroke="#ec3750" stroke-width="3" stroke-linecap="round"/>`);
      paw(pl); paw(pr); break;
    case 'ELIH': // deerstalker + magnifier over one eye
      pen.shape([[hx - 44, top + 12], [hx - 30, top - 20], [hx + 30, top - 20], [hx + 44, top + 12]], '#a0764c'); pen.line([[hx - 30, top - 4], [hx + 30, top - 4]], 2, '#6d4d2f', 1);
      pen.shape([[hx + 30, top - 2], [hx + 56, top - 10], [hx + 48, top + 8]], '#8a6440');
      pen.line([[hx + ex + 10, ey + 12], [170, 176]], 7, '#6d4d2f'); pen.shape(ell(hx + ex, ey, 17, 17, 12), 'none', { line: 4.5 });
      pen.raw(`<ellipse cx="${hx + ex}" cy="${ey}" rx="15" ry="15" fill="#bfefff" opacity=".35"/>`); paw([170, 178]); paw(pl); break;
    case 'ELSP': // scarf + book
      pen.shape([[hx - 44, hy + 30], [hx + 44, hy + 30], [hx + 40, hy + 44], [hx - 40, hy + 44]], '#ec3750'); pen.shape([[hx + 18, hy + 40], [hx + 30, hy + 40], [hx + 34, hy + 72], [hx + 20, hy + 72]], '#ec3750');
      pen.shape([[78, 168], [120, 176], [162, 168], [162, 204], [120, 210], [78, 204]], '#fff'); pen.line([[120, 176], [120, 210]], 2.4, INK, 0.5);
      for (const y of [184, 192]) { pen.line([[88, y], [110, y + 2]], 1.6, '#8492a6', 0.4); pen.line([[130, y + 2], [152, y]], 1.6, '#8492a6', 0.4); }
      paw([80, 186]); paw([160, 186]); break;
    case 'ELSH': // explorer hat + backpack strap + flag
      pen.shape(ell(hx, top + 6, 58, 11, 12), '#d9c08a'); pen.shape([[hx - 32, top + 6], [hx - 26, top - 22], [hx + 26, top - 22], [hx + 32, top + 6]], '#d9c08a'); pen.line([[hx - 30, top - 2], [hx + 30, top - 2]], 4, '#a0764c', 0.6);
      pen.line([[160, 150], [160, 74]], 4.2, '#6d4d2f'); pen.shape([[162, 76], [200, 86], [162, 100]], '#ec3750'); pen.line([[110, 126], [126, 196]], 7, '#a0764c', 1);
      paw(pl); paw([160, 146]); break;
    case 'ECIP': // nightcap + moon + notebook
      pen.shape([[hx - 42, top + 14], [hx - 8, top - 30], [hx + 34, top - 46], [hx + 26, top - 26], [hx + 40, top + 14]], '#3b4bb0'); pen.dot(hx + 36, top - 46, 7, 7, '#fff');
      pen.raw(`<path d="M44 56a20 20 0 1 0 22 26a15 15 0 1 1 -22 -26z" fill="${YEL}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`);
      pen.shape(rrect(92, 172, 58, 34, 4), '#fdf1d6'); pen.line([[100, 184], [140, 182]], 1.6, '#8492a6', 0.4); pen.line([[100, 194], [132, 194]], 1.6, '#8492a6', 0.4);
      pen.line([[150, 196], [176, 166]], 5, YEL); paw(pl); paw(pr); break;
    case 'ECIH': // spray can + glitch offset
      pen.raw(`<g opacity=".55">${pen.out.slice(-1)[0]}</g>`);
      pen.shape(rrect(150, 150, 24, 44, 6), '#5bc0de'); pen.shape(rrect(156, 140, 12, 12, 3), '#fff', { line: 2.4 });
      for (const [x, y, c] of [[184, 132, '#ff5fa2'], [194, 142, '#33d6a6'], [188, 120, YEL]] as [number, number, string][]) pen.dot(x, y, 5, 5, c);
      pen.raw(`<path d="M44 108h12m-6 -6v12M200 92h10" stroke="#5bc0de" stroke-width="3" stroke-linecap="round"/>`);
      paw([150, 170]); paw(pl); break;
    case 'ECSP': // bow tie + picture frame
      pen.shape([[hx, hy + hry - 4], [hx - 16, hy + hry - 14], [hx - 16, hy + hry + 8]], '#3d3450'); pen.shape([[hx, hy + hry - 4], [hx + 16, hy + hry - 14], [hx + 16, hy + hry + 8]], '#3d3450');
      pen.shape(rrect(84, 160, 72, 50, 4), '#e8a33d'); pen.shape(rrect(92, 167, 56, 36, 2), '#bfe3ff', { line: 2 }); pen.line([[96, 198], [112, 184], [124, 194], [136, 178], [146, 196]], 2.2, '#2e9e5b', 0.8); pen.dot(134, 176, 4, 4, YEL);
      paw([84, 182]); paw([156, 182]); break;
    case 'ECSH': // juggling dice, upside-down energy
      for (const [x, y, r] of [[108, 72, -12], [150, 52, 18], [192, 82, -6]] as [number, number, number][]) {
        pen.raw(`<g transform="rotate(${r} ${x} ${y})">`); pen.shape(rrect(x - 11, y - 11, 22, 22, 5), '#fff', { line: 2.6 }); pen.dot(x - 4, y - 4, 2.2, 2.2, INK); pen.dot(x + 4, y + 4, 2.2, 2.2, INK); pen.raw('</g>');
      }
      pen.line([[118, 82], [140, 60]], 1.8, '#8492a6', 1); pen.line([[160, 60], [182, 76]], 1.8, '#8492a6', 1);
      paw([104, 196]); paw([140, 170]); break;
    default: paw(pl); paw(pr);
  }

  const size = opts.size ? ` width="${opts.size}" height="${opts.size}"` : '';
  const title = opts.title ? `<title>${opts.title}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"${size}>${title}<g transform="rotate(${sp.tilt} 120 140)">${pen.out.join('')}</g></svg>`;
}

export const critterDataURL = (code: string) =>
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(critterSVG(code, { size: 960 }));
