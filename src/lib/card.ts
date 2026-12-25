// Share image renderer (Canvas 2D → PNG): story, post and link preview.
// Everything is drawn on the canvas, so output is pixel-exact and works offline. The card itself is the same
// foil card as on the page, drawn once by the WebGL renderer; without WebGL the flat picture of the card is used.
import QRCode from 'qrcode';
import foilTexture from '@/app/tex/foil.webp';
import { cardFiles, cardImg } from './cards';
import { CARD, Foil, type Pose } from './foil';
import { DIMENSIONS, type Locale, type Result } from './hti';
import { LETTERS } from './letters';
import { LOCKUP } from './lockup';
import { ground } from './look';
import { asset } from './site';
import { TYPE_MAP, onColor } from './types';

export type CardFormat = 'story' | 'post' | 'og';
export const CARD_SIZE: Record<CardFormat, [number, number]> = { story: [1080, 1920], post: [1080, 1080], og: [1200, 630] };

type Ctx = CanvasRenderingContext2D;
type Align = 'left' | 'right';
const INK = '#17171d', RED = '#ec3750', REST = '#34343f', DIM = '#a3a3b0';
const SLANT = (5.6 * Math.PI) / 180, SLOPE = Math.tan(SLANT); // the slant of the names on the cards
const SANS = '"Noto TC", "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';
const heavy = (px: number) => `900 ${px}px ${SANS}`;
const display = (px: number) => `400 ${px}px "Dela", ${SANS}`;

let fontsReady: Promise<void> | null = null;
export function ensureFonts() {
  if (!fontsReady) {
    fontsReady = (async () => {
      if (typeof document === 'undefined' || !document.fonts) return;
      const sample = 'Hacker Type 你是哪種建造探索邏輯創意獨立社交規劃即興 75%';
      await Promise.all([document.fonts.load(display(40), sample), document.fonts.load(heavy(40), sample)]).catch(() => {});
      await document.fonts.ready;
    })();
  }
  return fontsReady;
}

const imgCache = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string): Promise<HTMLImageElement> {
  let p = imgCache.get(src);
  if (!p) {
    p = new Promise((res, rej) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => res(im);
      im.onerror = () => { imgCache.delete(src); rej(new Error('image failed: ' + src.slice(0, 60))); };
      im.src = src;
    });
    imgCache.set(src, p);
  }
  return p;
}

/* ---------- the foil card ---------- */

const PAD = 0.1; // room around the card for its tilt and shadow, as a part of its height
type Shot = { im: HTMLCanvasElement; h: number }; // h: height of the card itself inside the picture

/** Pictures of foil cards, each card `h` pixels tall. One WebGL context for the whole batch, given back at the end. */
async function shoot(list: { code: string; pose: Pose }[], locale: Locale, h: number): Promise<Shot[]> {
  const w = (h * CARD.w) / CARD.h, r = (h * CARD.r) / CARD.h, H = Math.round(h * (1 + 2 * PAD)), W = Math.round(w + 2 * PAD * h);
  const sizes = h > 620 ? (['l', 's'] as const) : (['s'] as const);
  let foil: Foil | null = null;
  try { foil = new Foil(document.createElement('canvas')); foil.resize(W, H); } catch { foil = null; }
  const out: Shot[] = [];
  for (const { code, pose } of list) {
    const im = document.createElement('canvas');
    im.width = W; im.height = H;
    const c = im.getContext('2d')!;
    let done = false;
    for (const z of sizes) {
      if (!foil || done) break;
      try {
        const tex = await foil.load(cardFiles(code, locale, z), z === 'l' ? 4 : 2);
        foil.draw(W, H, h / H, pose, tex, null, 0.36);
        c.drawImage(foil.canvas, 0, 0);
        done = true;
      } catch { /* offline: the large files may be missing, try the small ones */ }
    }
    if (!done) {
      const flat = await loadImage(cardImg(code, locale, 's')), x = (W - w) / 2, y = (H - h) / 2;
      c.save(); c.shadowColor = 'rgba(0,0,0,.36)'; c.shadowBlur = h * 0.05; c.shadowOffsetY = h * 0.02;
      c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.restore();
      c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); c.drawImage(flat, x, y, w, h);
    }
    out.push({ im, h });
  }
  foil?.dispose();
  return out;
}

const POSE: Pose = { yaw: -0.3, pitch: 0.075 };
const shots = new Map<string, Promise<Shot>>(); // story and post share one picture of the card
function bigShot(code: string, locale: Locale) {
  const k = `${code}-${locale}`;
  let p = shots.get(k);
  if (!p) {
    shots.clear();
    p = shoot([{ code, pose: POSE }], locale, 960).then((s) => s[0]);
    shots.set(k, p);
    p.catch(() => shots.delete(k));
  }
  return p;
}

/** Puts a card picture down with its centre at cx, cy and the card `h` tall. */
function place(ctx: Ctx, s: Shot, cx: number, cy: number, h: number) {
  const w = (s.im.width * h) / s.h, t = (s.im.height * h) / s.h;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(s.im, cx - w / 2, cy - t / 2, w, t);
}

/* ---------- parts ---------- */

/** Solid colour with halftone dots that grow away from cx, cy; no dots behind the flag (an oval: x, y, radius x, radius y). */
function field(ctx: Ctx, W: number, H: number, color: string, dot: string, cx: number, cy: number, pitch: number, flag: [number, number, number, number]) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = dot;
  ctx.beginPath();
  const dy = (pitch * Math.sqrt(3)) / 2, rx = Math.max(cx, W - cx), ry = Math.max(cy, H - cy), part = (v: number) => Math.min(1, Math.max(0, v));
  for (let j = 0; (j - 1) * dy < H; j++) for (let i = 0; (i - 1) * pitch < W; i++) {
    const x = (i + (j % 2) / 2) * pitch, y = j * dy;
    const open = part((Math.hypot((x - flag[0]) / flag[2], (y - flag[1]) / flag[3]) - 0.85) / 0.35);
    const r = pitch * 0.42 * open * part((Math.hypot((x - cx) / rx, (y - cy) / ry) - 0.38) / 0.85);
    if (r > 0.6) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
  }
  ctx.fill();
}

function poly(ctx: Ctx, fill: string, ...pts: [number, number][]) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx: Ctx, s: string, x: number, y: number, font: string, color: string, align: Align = 'left') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align;
  ctx.fillText(s, x, y);
  ctx.textAlign = 'left';
}

/** The font at `px`, or smaller if the text would be wider than maxW. */
function fit(ctx: Ctx, s: string, maxW: number, px: number, font: (px: number) => string) {
  ctx.font = font(px);
  const w = ctx.measureText(s).width;
  return font(w > maxW ? Math.floor((px * maxW) / w) : px);
}

/** Lines no wider than maxW: broken after punctuation where possible, otherwise between characters or words. */
function wrap(ctx: Ctx, s: string, maxW: number): string[] {
  const fits = (v: string) => ctx.measureText(v.trimEnd()).width <= maxW, lines: string[] = [];
  let cur = '';
  const flush = () => { if (cur.trim()) lines.push(cur.trim()); cur = ''; };
  for (const phrase of s.match(/[^，。、！？]+[，。、！？」”]*|[，。、！？」”]+/g) ?? [s]) {
    if (fits(cur + phrase)) { cur += phrase; continue; }
    flush();
    for (const bit of phrase.match(/[⺀-鿿豈-﫿＀-￯　-〿][，。、！？」』）…]*|[^\s⺀-鿿豈-﫿＀-￯　-〿]+\s*|\s+/g) ?? [phrase]) {
      if (cur && !fits(cur + bit)) flush();
      cur += bit;
    }
  }
  flush();
  return lines;
}

/** “What’s Your Hacker Type?” as lettering, `w` wide, slanted, "Hacker" in foil. x, y: top left before the slant. */
function lockup(ctx: Ctx, foil: HTMLImageElement, kind: 'phone' | 'wide', x: number, y: number, w: number, outline: boolean) {
  const L = LOCKUP[kind], k = w / L.w, paths = L.rows.map((r) => new Path2D(r.d));
  ctx.save();
  ctx.translate(x + w / 2, y + (L.h * k) / 2); ctx.rotate(-SLANT); ctx.scale(k, k); ctx.translate(-L.w / 2, -L.h / 2);
  if (outline) {
    ctx.lineJoin = 'round'; ctx.lineWidth = L.line; ctx.strokeStyle = ctx.fillStyle = INK;
    paths.forEach((p) => { ctx.stroke(p); ctx.fill(p); });
  }
  paths.forEach((p, i) => {
    if (!L.rows[i].foil) { ctx.fillStyle = '#fff'; ctx.fill(p); return; }
    ctx.save(); ctx.clip(p); ctx.drawImage(foil, -L.w * 0.1, -L.h * 0.3, L.w * 1.3, L.w * 0.65); ctx.restore();
  });
  ctx.restore();
}

/** The four letters: white on an ink outline, like on the card. x = left edge, base = baseline. */
function letters(ctx: Ctx, code: string, x: number, base: number, px: number) {
  const paths: Path2D[] = [];
  let at = 0;
  for (const c of code) { const p = new Path2D(); p.addPath(new Path2D(LETTERS[c].d), new DOMMatrix([1, 0, 0, 1, at, 0])); paths.push(p); at += LETTERS[c].w; }
  ctx.save();
  ctx.translate(x, base); ctx.scale(px / 1000, px / 1000);
  ctx.lineJoin = 'round'; ctx.lineWidth = 176; ctx.strokeStyle = INK; ctx.fillStyle = '#fff';
  paths.forEach((p) => ctx.stroke(p)); paths.forEach((p) => ctx.fill(p));
  ctx.restore();
}

/** The four results, on ink: the bar is cut on the slant where the answers fell. `stacked` puts the names above the bars. */
function bars(ctx: Ctx, pct: Result['pct'], code: string, locale: Locale, color: string, o: { x: number; y: number; w: number; row: number; px: number; stacked: boolean }) {
  const { x, w, px } = o, letter = display(px * 1.12), bh = Math.round(px * (o.stacked ? 1.06 : 1.3)), lean = bh * 0.42;
  ctx.font = heavy(px * 0.84);
  const size = DIMENSIONS.map((d) => [d.aShort[locale], d.bShort[locale]].map((s) => ctx.measureText(s).width));
  // English names are long: keep the bars at least half the width, and two names on one line apart
  const small = Math.min(1, o.stacked ? (w - px * 3.4) / Math.max(...size.map(([a, b]) => a + b)) : (w * 0.25 - px * 1.75) / Math.max(...size.flat()));
  const name = heavy(px * 0.84 * small), widest = Math.max(...size.flat()) * small;
  DIMENSIONS.forEach((d, i) => {
    const top = o.y + i * o.row, aWin = code[i] === d.a, win = aWin ? pct[i] : 100 - pct[i];
    const base = o.stacked ? top + px * 0.84 : top + bh / 2 + px * 0.4;
    const side = (l: string, s: string, on: boolean, align: Align) => {
      const c = on ? '#fff' : DIM, edge = align === 'left' ? x : x + w, step = (align === 'left' ? 1 : -1) * px * 1.3;
      text(ctx, l, edge, base, letter, c, align);
      text(ctx, s, edge + step, base - px * 0.03, name, c, align);
    };
    side(d.a, d.aShort[locale], aWin, 'left'); side(d.b, d.bShort[locale], !aWin, 'right');
    const gut = o.stacked ? 0 : Math.round(px * 1.75 + widest), l = x + gut, r = x + w - gut, by = o.stacked ? top + Math.round(px * 1.12) : top, len = ((r - l) * Math.max(win, 24)) / 100;
    ctx.fillStyle = REST;
    ctx.fillRect(l, by, r - l, bh);
    if (aWin) poly(ctx, color, [l, by], [l + len, by], [l + len - lean, by + bh], [l, by + bh]);
    else poly(ctx, color, [r - len + lean, by], [r, by], [r, by + bh], [r - len, by + bh]);
    text(ctx, `${win}%`, aWin ? l + px * 0.4 : r - px * 0.4, by + bh / 2 + px * 0.3, display(px * 0.82), onColor(color), aWin ? 'left' : 'right');
  });
}

function qr(ctx: Ctx, url: string, x: number, y: number, size: number) {
  const q = QRCode.create(url, { errorCorrectionLevel: 'M' }), n = q.modules.size, cell = Math.floor(size / (n + 4)), at = Math.round((size - cell * n) / 2);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.roundRect(x, y, size, size, size * 0.04); ctx.fill();
  ctx.fillStyle = INK;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.modules.get(r, c)) ctx.fillRect(x + at + c * cell, y + at + r * cell, cell, cell);
}

const quote = (s: string, l: Locale) => (l === 'zh' ? `「${s}」` : `“${s}”`);
const prettyUrl = (u: string) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
const flagH = (w: number) => (w * 158) / 280;

/* ---------- the pictures ---------- */

export type CardInput = { code: string | null; pct?: Result['pct']; locale: Locale; url: string; format: CardFormat };

export async function renderCard({ code, pct, locale, url, format }: CardInput): Promise<HTMLCanvasElement> {
  await ensureFonts();
  const [W, H] = CARD_SIZE[format];
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const [flag, foil] = await Promise.all([loadImage(asset('/brand/flag-orpheus-top.svg')), loadImage(foilTexture.src)]);

  if (!code) { await drawDefaultOG(ctx, W, H, flag, foil, locale); return canvas; }

  const t = TYPE_MAP[code], color = t.color, { bg, dot, on } = ground(color);
  const p = pct ?? (DIMENSIONS.map((d, i) => (code[i] === d.a ? 75 : 25)) as Result['pct']);
  const other: Locale = locale === 'zh' ? 'en' : 'zh';
  const no = `No. ${String(t.no).padStart(2, '0')} / 16`;
  const shot = await bigShot(code, locale);

  if (format === 'story') {
    field(ctx, W, H, bg, dot, 540, 680, 27, [240, 80, 260, 150]);
    ctx.drawImage(flag, 60, 0, 330, flagH(330));
    text(ctx, no, 1012, 112, display(50), on, 'right');
    text(ctx, 'HACKER TYPE INDICATOR', 1012, 154, heavy(26), on, 'right');
    poly(ctx, INK, [0, 1226], [W, 1226 - W * SLOPE], [W, H], [0, H]);
    place(ctx, shot, 540, 692, 960);
    bars(ctx, p, code, locale, color, { x: 68, y: 1268, w: 944, row: 74, px: 42, stacked: false });
    lockup(ctx, foil, 'wide', 68, 1620, 600, false);
    text(ctx, 'Hack Club × SITCON 2027', 68, 1834, heavy(32), '#fff');
    text(ctx, `${locale === 'zh' ? '掃我測測看' : 'Take the quiz'} → ${prettyUrl(url)}`, 68, 1876, heavy(27), DIM);
    qr(ctx, url, 762, 1628, 250);
  } else if (format === 'post') {
    field(ctx, W, H, bg, dot, 310, 560, 23, [150, 50, 190, 110]);
    ctx.drawImage(flag, 44, 0, 230, flagH(230));
    poly(ctx, INK, [664, 0], [W, 0], [W, H], [664 - H * SLOPE, H]);
    place(ctx, shot, 322, 590, 850);
    text(ctx, no, 1036, 84, display(40), '#fff', 'right');
    text(ctx, 'HACKER TYPE INDICATOR', 1036, 120, heavy(22), DIM, 'right');
    bars(ctx, p, code, locale, color, { x: 704, y: 158, w: 332, row: 96, px: 34, stacked: true });
    lockup(ctx, foil, 'phone', 700, 578, 330, false);
    text(ctx, 'Hack Club ×', 652, 966, heavy(27), '#fff');
    text(ctx, 'SITCON 2027', 652, 1001, heavy(27), '#fff');
    qr(ctx, url, 836, 806, 200);
    text(ctx, `${locale === 'zh' ? '掃描 QR Code 測測看：' : 'Scan to take the quiz: '}${prettyUrl(url)}`, 1036, 1048, heavy(20), DIM, 'right');
  } else {
    field(ctx, W, H, bg, dot, 640, 300, 19, [1085, 40, 150, 90]);
    ctx.drawImage(flag, 986, 0, 178, flagH(178));
    place(ctx, shot, 232, 318, 540);
    text(ctx, 'What’s Your Hacker Type?', 486, 92, display(30), on);
    letters(ctx, code, 494, 262, 172);
    text(ctx, t.name[locale], 484, 364, fit(ctx, t.name[locale], 660, 66, display), on);
    text(ctx, t.name[other], 486, 412, heavy(34), on);
    ctx.font = heavy(30);
    wrap(ctx, quote(t.tagline[locale], locale), 660).slice(0, 2).forEach((s, i) => text(ctx, s, 486, 470 + i * 42, heavy(30), on));
    text(ctx, 'Hack Club × SITCON 2027', 486, 584, heavy(26), on);
  }
  return canvas;
}

/** Link preview of the site: the first screen of the home page. */
async function drawDefaultOG(ctx: Ctx, W: number, H: number, flag: HTMLImageElement, foil: HTMLImageElement, locale: Locale) {
  const wall = [['BLIP', 'ELIH', 'BLSH'], ['BCIH', 'BCSP', 'ELSP'], ['ECIP', 'ECIH', 'BLSP']];
  const cards = await shoot(wall.flat().map((code, i) => ({ code, pose: { yaw: [-0.2, 0, 0.2][Math.floor(i / 3)], pitch: [-0.1, 0, 0.1][i % 3] } })), locale, 268);
  ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(14, 14, W - 28, H - 28, 20); ctx.clip();
  field(ctx, W, H, '#f1c40f', '#ff8c37', 330, 330, 17, [170, 40, 170, 100]);
  ctx.translate(956, 315); ctx.rotate(SLANT);
  cards.forEach((s, i) => { const col = Math.floor(i / 3), row = i % 3; place(ctx, s, (col - 1) * 210, (row - 1) * 286 + [-34, 60, -96][col], 268); });
  ctx.restore();
  ctx.drawImage(flag, 62, 0, 214, flagH(214));
  lockup(ctx, foil, 'wide', 66, 226, 540, true);
  const lines = { zh: '16 種人格，無限種創作可能。', en: '16 personalities. Infinite things to build.' }, other: Locale = locale === 'zh' ? 'en' : 'zh';
  text(ctx, lines[locale], 60, 466, heavy(31), INK);
  text(ctx, lines[other], 60, 506, heavy(24), INK);
  text(ctx, 'Hack Club × SITCON 2027', 60, 572, heavy(28), INK);
}

export const canvasToBlob = (c: HTMLCanvasElement) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'));
