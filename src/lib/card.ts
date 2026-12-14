// Collectible character-card renderer (Canvas 2D → PNG).
// Drawn directly with canvas primitives instead of screenshotting DOM, so output is
// pixel-exact, works offline, and never misses fonts or images.
import QRCode from 'qrcode';
import { mascotSrc } from './mascots';
import { DIMENSIONS, type Locale, type Result } from './hti';
import { TYPE_MAP, TYPES, onColor, shade } from './types';
import { asset } from './site';

export type CardFormat = 'story' | 'post' | 'og';
export const CARD_SIZE: Record<CardFormat, [number, number]> = { story: [1080, 1920], post: [1080, 1080], og: [1200, 630] };

const INK = '#1f2140';
const CREAM = '#fffdf8';
const FONT = '"Phantom Sans", "HC Huninn", "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';
const f = (px: number, bold = true) => `${bold ? 700 : 400} ${px}px ${FONT}`;

let fontsReady: Promise<void> | null = null;
export function ensureFonts() {
  if (!fontsReady) {
    fontsReady = (async () => {
      if (typeof document === 'undefined' || !document.fonts) return;
      const sampleZh = '你是哪種駭客建造探索邏輯創意獨立社交規劃即興';
      await Promise.all([
        document.fonts.load(`700 40px "Phantom Sans"`, 'Hacker Type'),
        document.fonts.load(`400 40px "Phantom Sans"`, 'Hacker Type'),
        document.fonts.load(`400 40px "HC Huninn"`, sampleZh),
      ]).catch(() => {});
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
      im.onerror = () => rej(new Error('image failed: ' + src.slice(0, 60)));
      im.src = src;
    });
    imgCache.set(src, p);
  }
  return p;
}
const critterImg = (code: string) =>
  loadImage(mascotSrc(code));
/** Draw an image letterboxed ("contain") into a square box, keeping its aspect ratio. */
function drawContain(ctx: CanvasRenderingContext2D, im: HTMLImageElement, x: number, y: number, size: number) {
  const w = im.naturalWidth || size, h = im.naturalHeight || size, k = size / Math.max(w, h);
  ctx.drawImage(im, x + (size - w * k) / 2, y + (size - h * k) / 2, w * k, h * k);
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const tokens = text.match(/[⺀-鿿豈-﫿＀-￯　-〿][，。、！？」』）…]*|[^\s⺀-鿿豈-﫿＀-￯　-〿]+\s*|\s+/g) ?? [text];
  const lines: string[] = [];
  let cur = '';
  for (const tk of tokens) {
    const test = cur + tk;
    if (ctx.measureText(test.trimEnd()).width > maxW && cur) {
      lines.push(cur.trimEnd());
      cur = tk.trimStart();
    } else cur = test;
  }
  if (cur.trim()) lines.push(cur.trimEnd());
  return lines;
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxW: number, size: number, bold = true) {
  let s = size;
  ctx.font = f(s, bold);
  while (ctx.measureText(text).width > maxW && s > 12) { s -= 2; ctx.font = f(s, bold); }
  return s;
}

function background(ctx: CanvasRenderingContext2D, W: number, H: number, accent: string) {
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, H);
  // diagonal stripes
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 22;
  for (let x = -H; x < W + H; x += 70) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + H, H); ctx.stroke();
  }
  ctx.restore();
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = r * 0.22; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
}

function cardFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.save();
  rr(ctx, x, y + 18, w, h, r); ctx.fillStyle = INK; ctx.fill();
  rr(ctx, x, y, w, h, r); ctx.fillStyle = CREAM; ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

function artWindow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, accent: string, critter: HTMLImageElement, size: number) {
  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = shade(accent, 0.72); ctx.fill();
  ctx.clip();
  // halftone dots
  ctx.fillStyle = accent; ctx.globalAlpha = 0.28;
  for (let yy = y + 10; yy < y + h; yy += 26) for (let xx = x + ((yy / 26) % 2 ? 13 : 0); xx < x + w; xx += 26) {
    ctx.beginPath(); ctx.arc(xx, yy, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // sunburst
  ctx.translate(x + w / 2, y + h * 0.52);
  ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.35;
  for (let i = 0; i < 16; i++) {
    ctx.rotate((Math.PI * 2) / 16);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-w * 0.09, -Math.max(w, h)); ctx.lineTo(w * 0.09, -Math.max(w, h)); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  drawContain(ctx, critter, x + w / 2 - size / 2, y + h * 0.53 - size / 2, size);
  ctx.save();
  rr(ctx, x, y, w, h, r); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

function pill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, bg: string, fg: string, align: 'left' | 'right' = 'left') {
  ctx.font = f(size);
  const w = ctx.measureText(text).width + size * 1.4, h = size * 1.75;
  const px = align === 'right' ? x - w : x;
  rr(ctx, px, y, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  ctx.fillText(text, px + w / 2, y + h / 2 + size * 0.04);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  return w;
}

function bigCode(ctx: CanvasRenderingContext2D, code: string, cx: number, baseline: number, size: number, accent: string, align: CanvasTextAlign = 'center') {
  ctx.font = f(size);
  ctx.textAlign = align;
  ctx.lineJoin = 'round';
  // sticker-style: accent offset shadow, ink letters
  ctx.fillStyle = accent; ctx.fillText(code, cx + size * 0.045, baseline + size * 0.045);
  ctx.lineWidth = size * 0.035; ctx.strokeStyle = INK; ctx.strokeText(code, cx + size * 0.045, baseline + size * 0.045);
  ctx.fillStyle = INK; ctx.fillText(code, cx, baseline);
  ctx.textAlign = 'left';
}

function bars(ctx: CanvasRenderingContext2D, pct: Result['pct'], code: string, locale: Locale, x: number, y: number, w: number, rowH: number, fs: number, accent: string) {
  DIMENSIONS.forEach((d, i) => {
    const cy = y + i * rowH + rowH / 2;
    const left = `${d.a} ${d.aShort[locale]}`, right = `${d.bShort[locale]} ${d.b}`;
    const aWin = code[i] === d.a;
    const labelW = fs * (locale === 'zh' ? 3.4 : 6.6);
    ctx.textBaseline = 'middle';
    ctx.font = f(fs, aWin); ctx.fillStyle = aWin ? INK : '#8492a6'; ctx.textAlign = 'left';
    ctx.fillText(left, x, cy);
    ctx.font = f(fs, !aWin); ctx.fillStyle = !aWin ? INK : '#8492a6'; ctx.textAlign = 'right';
    ctx.fillText(right, x + w, cy);
    const bx = x + labelW, bw = w - labelW * 2, bh = fs * 0.72;
    rr(ctx, bx, cy - bh / 2, bw, bh, bh / 2); ctx.fillStyle = '#ece7dc'; ctx.fill();
    const p = pct[i] / 100;
    const winW = Math.max(bh, bw * (aWin ? p : 1 - p));
    rr(ctx, aWin ? bx : bx + bw - winW, cy - bh / 2, winW, bh, bh / 2); ctx.fillStyle = accent; ctx.fill();
    rr(ctx, bx, cy - bh / 2, bw, bh, bh / 2); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.font = f(fs * 0.62); ctx.textAlign = 'center'; ctx.fillStyle = onColor(accent);
    const pv = aWin ? pct[i] : 100 - pct[i];
    ctx.fillText(`${pv}%`, aWin ? bx + winW / 2 : bx + bw - winW / 2, cy + 1);
  });
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
}

function qr(ctx: CanvasRenderingContext2D, url: string, x: number, y: number, size: number) {
  const q = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const n = q.modules.size, quiet = 2, cell = size / (n + quiet * 2);
  rr(ctx, x, y, size, size, size * 0.08); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (q.modules.get(r, c)) ctx.fillRect(Math.floor(x + (c + quiet) * cell), Math.floor(y + (r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
  }
}

const q = (s: string, l: Locale) => (l === 'zh' ? `「${s}」` : `“${s}”`);
const prettyUrl = (u: string) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

export type CardInput = { code: string | null; pct?: Result['pct']; locale: Locale; url: string; format: CardFormat };

export async function renderCard({ code, pct, locale, url, format }: CardInput): Promise<HTMLCanvasElement> {
  await ensureFonts();
  const [W, H] = CARD_SIZE[format];
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const flag = await loadImage(asset('/brand/flag-orpheus-top.svg'));

  if (!code) { await drawDefaultOG(ctx, W, H, flag, locale); return canvas; }

  const t = TYPE_MAP[code];
  const accent = t.color;
  const p = pct ?? (DIMENSIONS.map((d, i) => (code[i] === d.a ? 75 : 25)) as Result['pct']);
  const critter = await critterImg(code);
  const other: Locale = locale === 'zh' ? 'en' : 'zh';
  const no = `No. ${String(t.no).padStart(2, '0')} / 16`;
  background(ctx, W, H, accent);

  if (format === 'story') {
    sparkle(ctx, 60, 1890, 26, '#ffd43b');
    cardFrame(ctx, 56, 56, 968, 1790, 64);
    ctx.drawImage(flag, 104, 56, 230, 230 * 158 / 280);
    pill(ctx, no, 976, 92, 28, INK, '#fff', 'right');
    ctx.font = f(24); ctx.fillStyle = '#8492a6'; ctx.textAlign = 'right';
    ctx.fillText('HACKER TYPE INDICATOR', 976, 182); ctx.textAlign = 'left';
    artWindow(ctx, 104, 212, 872, 760, 44, accent, critter, 740);
    sparkle(ctx, 950, 240, 30, '#ffd43b');
    bigCode(ctx, code, 540, 1172, 200, accent);
    const nameSize = fitText(ctx, t.name[locale], 860, 70);
    ctx.font = f(nameSize); ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(t.name[locale], 540, 1262);
    ctx.font = f(36, false); ctx.fillStyle = '#5a6577';
    ctx.fillText(t.name[other], 540, 1316);
    ctx.font = f(38, false); ctx.fillStyle = INK;
    const tl = wrap(ctx, q(t.tagline[locale], locale), 820).slice(0, 2);
    tl.forEach((ln, i) => ctx.fillText(ln, 540, 1384 + i * 50));
    ctx.textAlign = 'left';
    bars(ctx, p, code, locale, 120, 1460, 840, 52, 30, accent);
    // footer
    ctx.setLineDash([14, 12]); ctx.lineWidth = 4; ctx.strokeStyle = '#d8d1c2';
    ctx.beginPath(); ctx.moveTo(104, 1690); ctx.lineTo(976, 1690); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = f(46); ctx.fillStyle = INK; ctx.fillText('What’s Your Hacker Type?', 108, 1764);
    ctx.font = f(30); ctx.fillStyle = '#ec3750'; ctx.fillText('Hack Club × SITCON 2027', 108, 1808);
    qr(ctx, url, 836, 1704, 140);
    ctx.font = f(24, false); ctx.fillStyle = '#5a6577'; ctx.textAlign = 'right';
    ctx.fillText(locale === 'zh' ? `掃我測測看 → ${prettyUrl(url)}` : `Take the quiz → ${prettyUrl(url)}`, 816, 1808);
    ctx.textAlign = 'left';
  } else if (format === 'post') {
    cardFrame(ctx, 40, 36, 1000, 990, 56);
    ctx.drawImage(flag, 84, 36, 180, 180 * 158 / 280);
    artWindow(ctx, 84, 150, 450, 640, 36, accent, critter, 470);
    pill(ctx, no, 996, 70, 22, INK, '#fff', 'right');
    ctx.font = f(20); ctx.fillStyle = '#8492a6'; ctx.textAlign = 'right'; ctx.fillText('HACKER TYPE INDICATOR', 996, 140); ctx.textAlign = 'left';
    bigCode(ctx, code, 570, 300, 150, accent, 'left');
    const ns = fitText(ctx, t.name[locale], 420, 54);
    ctx.font = f(ns); ctx.fillStyle = INK; ctx.fillText(t.name[locale], 572, 382);
    ctx.font = f(28, false); ctx.fillStyle = '#5a6577'; ctx.fillText(t.name[other], 572, 426);
    ctx.font = f(30, false); ctx.fillStyle = INK;
    wrap(ctx, q(t.tagline[locale], locale), 420).slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 572, 490 + i * 40));
    bars(ctx, p, code, locale, 572, 606, 424, 46, 24, accent);
    ctx.setLineDash([12, 10]); ctx.lineWidth = 4; ctx.strokeStyle = '#d8d1c2';
    ctx.beginPath(); ctx.moveTo(84, 826); ctx.lineTo(996, 826); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = f(44); ctx.fillStyle = INK; ctx.fillText('What’s Your Hacker Type?', 88, 900);
    ctx.font = f(28); ctx.fillStyle = '#ec3750'; ctx.fillText('Hack Club × SITCON 2027', 88, 944);
    ctx.font = f(22, false); ctx.fillStyle = '#5a6577';
    ctx.fillText(locale === 'zh' ? `掃描 QR Code 測測看：${prettyUrl(url)}` : `Scan to take the quiz: ${prettyUrl(url)}`, 88, 982);
    qr(ctx, url, 866, 846, 136);
  } else {
    cardFrame(ctx, 28, 24, 1144, 566, 44);
    artWindow(ctx, 64, 60, 400, 494, 30, accent, critter, 410);
    ctx.drawImage(flag, 960, 24, 170, 170 * 158 / 280);
    ctx.font = f(30); ctx.fillStyle = '#ec3750'; ctx.fillText('What’s Your Hacker Type?', 504, 112);
    bigCode(ctx, code, 502, 262, 150, accent, 'left');
    const ns = fitText(ctx, t.name[locale], 620, 60);
    ctx.font = f(ns); ctx.fillStyle = INK; ctx.fillText(t.name[locale], 506, 344);
    ctx.font = f(32, false); ctx.fillStyle = '#5a6577'; ctx.fillText(t.name[other], 506, 392);
    ctx.font = f(30, false); ctx.fillStyle = INK;
    wrap(ctx, q(t.tagline[locale], locale), 620).slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 506, 452 + i * 40));
    ctx.font = f(26); ctx.fillStyle = '#8492a6'; ctx.fillText('Hack Club × SITCON 2027', 506, 540);
  }
  return canvas;
}

async function drawDefaultOG(ctx: CanvasRenderingContext2D, W: number, H: number, flag: HTMLImageElement, locale: Locale) {
  background(ctx, W, H, '#ec3750');
  cardFrame(ctx, 28, 24, W - 56, H - 70, 44);
  ctx.drawImage(flag, 64, 24, 200, 200 * 158 / 280);
  ctx.font = f(84); ctx.fillStyle = INK; ctx.fillText('What’s Your', 70, 230);
  ctx.fillStyle = '#ec3750'; ctx.fillText('Hacker', 70, 318);
  ctx.fillStyle = INK; ctx.fillText(' Type?', 70 + ctx.measureText('Hacker').width, 318);
  ctx.font = f(34, false); ctx.fillStyle = '#5a6577';
  ctx.fillText(locale === 'zh' ? '16 種人格，無限種創作可能。' : '16 personalities. Infinite things to build.', 72, 380);
  ctx.fillText(locale === 'zh' ? '16 personalities. Infinite things to build.' : '16 種人格，無限種創作可能。', 72, 428);
  ctx.font = f(30); ctx.fillStyle = '#ec3750'; ctx.fillText('Hack Club × SITCON 2027', 72, 520);
  const picks = ['BLSH', 'ECIP', 'BCSP', 'ELIH', 'BCIH', 'ELSP'];
  const ims = await Promise.all(picks.map(critterImg));
  ims.forEach((im, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    drawContain(ctx, im, 626 + col * 152 + (row ? 40 : 0), 96 + row * 210 + (col % 2 ? 26 : 0), 168);
  });
}

export const canvasToBlob = (c: HTMLCanvasElement) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'));

export const ALL_TYPE_CODES = TYPES.map((t) => t.code);
