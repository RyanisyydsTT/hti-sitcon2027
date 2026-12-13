// Original chibi-cat mascots for the 16 Hacker Types.
// One consistent art direction (soft pastel fills, rounded outlines, white sticker border — like Hack Club stickers),
// where every letter of the code changes a visible trait:
//   B Builder  → round "mochi loaf" cat     E Explorer → big-head sitting cat with a tail
//   L Logical  → little round glasses       C Creative → sparkly eyes + sparkles
//   I Independent → headphones, hugs prop   S Social   → waving paw, open smile
//   P Planner  → tiny beret                 H Hacker   → ahoge curl + lightning sticker
// Plus a per-type accent colour and a Hack Club icon "prop" sticker.
// Returns a self-contained SVG string, so the same art is used in the DOM and in canvas exports.

import { GLYPHS } from './glyphs';
import { TYPE_MAP, onColor, shade } from './types';

const LINE = '#2b2540';
const YEL = '#ffd43b';
const PINK = '#ff9db0';

export function critterSVG(code: string, opts: { size?: number; title?: string } = {}): string {
  const t = TYPE_MAP[code];
  const accent = t?.color ?? '#ec3750';
  const fill = shade(accent, 0.3);
  const fillDark = shade(accent, 0.05);
  const pale = shade(accent, 0.72);
  const [m, th, co, wf] = code.split('');
  const loaf = m === 'B', logical = th === 'L', solo = co === 'I', planner = wf === 'P';
  const sw = 4;

  // ---------- geometry ----------
  // head top, face centre
  const top = loaf ? 66 : 50;
  const fy = loaf ? 136 : 116;
  const head = loaf
    ? 'M120 66C178 66 206 100 206 150C206 192 176 208 120 208C64 208 34 192 34 150C34 100 62 66 120 66Z'
    : 'M120 50C172 50 198 76 198 112C198 148 168 168 120 168C72 168 42 148 42 112C42 76 68 50 120 50Z';
  const earL = loaf ? 'M54 104Q44 50 60 42Q70 38 104 70Z' : 'M52 92Q42 38 58 30Q68 26 100 56Z';
  const earR = loaf ? 'M186 104Q196 50 180 42Q170 38 136 70Z' : 'M188 92Q198 38 182 30Q172 26 140 56Z';
  const earInL = loaf ? 'M62 92Q58 60 66 54Q72 52 90 70Z' : 'M60 80Q56 46 64 40Q70 38 86 56Z';
  const earInR = loaf ? 'M178 92Q182 60 174 54Q168 52 150 70Z' : 'M180 80Q184 46 176 40Q170 38 154 56Z';
  const bodyE = 'M84 150C80 196 92 214 120 214C148 214 160 196 156 150Z';
  const tail = loaf ? 'M196 182C224 178 224 146 208 138' : 'M154 198C188 206 200 170 180 158';
  const feet = loaf
    ? `<ellipse cx="96" cy="206" rx="14" ry="8"/><ellipse cx="144" cy="206" rx="14" ry="8"/>`
    : `<ellipse cx="104" cy="214" rx="12" ry="7"/><ellipse cx="136" cy="214" rx="12" ry="7"/>`;
  const badge = solo ? (loaf ? { x: 120, y: 196, r: 22 } : { x: 120, y: 186, r: 21 }) : (loaf ? { x: 42, y: 194, r: 21 } : { x: 54, y: 196, r: 21 });
  const hugPaws = solo
    ? `<ellipse cx="${badge.x - 23}" cy="${badge.y + 2}" rx="9" ry="7.5"/><ellipse cx="${badge.x + 23}" cy="${badge.y + 2}" rx="9" ry="7.5"/>`
    : '';
  const wave = loaf ? { arm: 'M190 164L204 136', px: 205, py: 132 } : { arm: 'M152 170L182 146', px: 186, py: 142 };
  let h = 0;
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) % 997;
  const tilt = ((h % 7) - 3) * 0.8;

  // ---------- silhouette (sticker border + shadow) ----------
  const sil = (c: string, w: number) => `
    <g fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">
      <path d="${earL}"/><path d="${earR}"/>${loaf ? '' : `<path d="${bodyE}"/>`}<path d="${head}"/>${feet}
      <path d="${tail}" fill="none" stroke-width="${w + 14}"/>
      ${solo ? `${hugPaws}<path d="M38 ${fy}C38 ${top - 26} 202 ${top - 26} 202 ${fy}" fill="none" stroke-width="${w + 9}"/><rect x="28" y="${fy - 18}" width="20" height="34" rx="10"/><rect x="192" y="${fy - 18}" width="20" height="34" rx="10"/>`
             : `<path d="${wave.arm}" stroke-width="${w + 16}"/><circle cx="${wave.px}" cy="${wave.py}" r="${11 + w / 2}"/>`}
      <circle cx="${badge.x}" cy="${badge.y}" r="${badge.r + 2}"/>
      ${planner ? `<ellipse cx="128" cy="${top + 1}" rx="27" ry="10"/>` : `<path d="M120 ${top + 2}C112 ${top - 14} 132 ${top - 22} 124 ${top - 30}" fill="none" stroke-width="${w + 4}"/>`}
    </g>`;

  // ---------- face ----------
  const ex = 30; // eye offset from centre
  const eyes = logical
    ? `<ellipse cx="${120 - ex}" cy="${fy}" rx="6" ry="7.5" fill="${LINE}"/><ellipse cx="${120 + ex}" cy="${fy}" rx="6" ry="7.5" fill="${LINE}"/>
       <circle cx="${122 - ex}" cy="${fy - 3}" r="2.2" fill="#fff"/><circle cx="${122 + ex}" cy="${fy - 3}" r="2.2" fill="#fff"/>
       <g fill="none" stroke="${LINE}" stroke-width="3.2" stroke-linecap="round">
         <circle cx="${120 - ex}" cy="${fy}" r="15"/><circle cx="${120 + ex}" cy="${fy}" r="15"/>
         <path d="M${135 - ex} ${fy - 2}Q120 ${fy - 8} ${105 + ex} ${fy - 2}"/>
       </g>
       <ellipse cx="${118 - ex}" cy="${fy - 6}" rx="5" ry="2.4" fill="#fff" opacity=".7" transform="rotate(-25 ${118 - ex} ${fy - 6})"/>
       <ellipse cx="${118 + ex}" cy="${fy - 6}" rx="5" ry="2.4" fill="#fff" opacity=".7" transform="rotate(-25 ${118 + ex} ${fy - 6})"/>`
    : `<ellipse cx="${120 - ex}" cy="${fy}" rx="9" ry="11" fill="${LINE}"/><ellipse cx="${120 + ex}" cy="${fy}" rx="9" ry="11" fill="${LINE}"/>
       <circle cx="${123 - ex}" cy="${fy - 4}" r="4" fill="#fff"/><circle cx="${123 + ex}" cy="${fy - 4}" r="4" fill="#fff"/>
       <circle cx="${116 - ex}" cy="${fy + 4}" r="1.8" fill="#fff"/><circle cx="${116 + ex}" cy="${fy + 4}" r="1.8" fill="#fff"/>`;
  const ny = fy + 10;
  const muzzle = `<ellipse cx="120" cy="${ny + 5}" rx="20" ry="12" fill="#fff" opacity=".55"/>`;
  const nose = `<path d="M116 ${ny - 1}Q120 ${ny - 3} 124 ${ny - 1}Q122 ${ny + 3} 120 ${ny + 3}Q118 ${ny + 3} 116 ${ny - 1}Z" fill="${PINK}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`;
  const mouth = solo
    ? `<path d="M113 ${ny + 5}Q116.5 ${ny + 10} 120 ${ny + 4}Q123.5 ${ny + 10} 127 ${ny + 5}" fill="none" stroke="${LINE}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M113 ${ny + 5}Q116.5 ${ny + 9} 120 ${ny + 4}Q123.5 ${ny + 9} 127 ${ny + 5}Q125 ${ny + 16} 120 ${ny + 16}Q115 ${ny + 16} 113 ${ny + 5}Z" fill="${LINE}" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/>
       <path d="M116 ${ny + 13}Q120 ${ny + 9} 124 ${ny + 13}Q120 ${ny + 17} 116 ${ny + 13}Z" fill="#ff7a8a"/>`;
  const blush = `<ellipse cx="${120 - ex - 12}" cy="${fy + 15}" rx="10" ry="5.5" fill="${PINK}" opacity=".7"/><ellipse cx="${120 + ex + 12}" cy="${fy + 15}" rx="10" ry="5.5" fill="${PINK}" opacity=".7"/>`;
  const whiskers = `<g stroke="${LINE}" stroke-width="2" stroke-linecap="round" opacity=".55">
      <path d="M${loaf ? 50 : 58} ${ny - 2}L${loaf ? 38 : 46} ${ny - 5}M${loaf ? 50 : 58} ${ny + 4}L${loaf ? 38 : 46} ${ny + 5}M${loaf ? 190 : 182} ${ny - 2}L${loaf ? 202 : 194} ${ny - 5}M${loaf ? 190 : 182} ${ny + 4}L${loaf ? 202 : 194} ${ny + 5}"/></g>`;

  const sparkle = (x: number, y: number, r: number) =>
    `<path d="M${x} ${y - r}Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y}Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r}Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y}Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z" fill="${YEL}" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/>`;

  // ---------- accessories ----------
  const topper = planner
    ? `<ellipse cx="128" cy="${top + 1}" rx="25" ry="8.5" fill="${pale}" stroke="${LINE}" stroke-width="${sw}" transform="rotate(-8 128 ${top + 1})"/>
       <circle cx="131" cy="${top - 9}" r="3.6" fill="${LINE}"/>`
    : `<path d="M120 ${top + 2}C112 ${top - 14} 132 ${top - 22} 124 ${top - 30}" fill="none" stroke="${LINE}" stroke-width="${sw}" stroke-linecap="round"/>
       <g transform="translate(${loaf ? 166 : 160} ${top + (loaf ? 14 : 10)}) rotate(16) scale(.8)"><path d="M1 -12L-7 2H-1L-3 12L7 -3H1Z" fill="${YEL}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/></g>`;

  const phones = solo
    ? `<path d="M38 ${fy}C38 ${top - 26} 202 ${top - 26} 202 ${fy}" fill="none" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/>
       <path d="M38 ${fy}C38 ${top - 26} 202 ${top - 26} 202 ${fy}" fill="none" stroke="${pale}" stroke-width="2.5" stroke-linecap="round"/>
       <rect x="28" y="${fy - 18}" width="20" height="34" rx="10" fill="${fillDark}" stroke="${LINE}" stroke-width="${sw}"/>
       <rect x="192" y="${fy - 18}" width="20" height="34" rx="10" fill="${fillDark}" stroke="${LINE}" stroke-width="${sw}"/>`
    : `<path d="${wave.arm}" stroke="${LINE}" stroke-width="${12 + 2 * sw}" stroke-linecap="round"/><path d="${wave.arm}" stroke="${fill}" stroke-width="12" stroke-linecap="round"/>
       <circle cx="${wave.px}" cy="${wave.py}" r="11" fill="${fill}" stroke="${LINE}" stroke-width="${sw}"/>
       <ellipse cx="${wave.px}" cy="${wave.py + 2}" rx="4" ry="3.4" fill="${PINK}"/>
       <path d="M${wave.px + 13} ${wave.py - 14}q6 5 4 12M${wave.px + 19} ${wave.py - 23}q9 8 6 20" fill="none" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/>`;

  const glyph = GLYPHS[t?.glyph ?? 'idea'] ?? '';
  const k = (badge.r * 2 * 0.62) / 32;
  const prop = `
    <circle cx="${badge.x}" cy="${badge.y}" r="${badge.r}" fill="#fff" stroke="${LINE}" stroke-width="${sw}"/>
    <circle cx="${badge.x}" cy="${badge.y}" r="${badge.r - 5}" fill="${accent}"/>
    <g transform="translate(${badge.x - 16 * k} ${badge.y - 16 * k}) scale(${k})" fill="${onColor(accent)}">${glyph}</g>`;
  const paws = solo
    ? `<g fill="${fill}" stroke="${LINE}" stroke-width="${sw}">${hugPaws}</g>
       <ellipse cx="${badge.x - 23}" cy="${badge.y + 3}" rx="3.4" ry="2.8" fill="${PINK}"/><ellipse cx="${badge.x + 23}" cy="${badge.y + 3}" rx="3.6" ry="3" fill="${PINK}"/>`
    : '';

  const size = opts.size ? ` width="${opts.size}" height="${opts.size}"` : '';
  const title = opts.title ? `<title>${opts.title}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"${size}>${title}
  <g transform="rotate(${tilt} 120 130)">
    <ellipse cx="120" cy="226" rx="64" ry="7" fill="${LINE}" opacity=".1"/>
    <g transform="translate(0 4)" opacity=".1">${sil(LINE, 16)}</g>
    ${sil('#fff', 16)}
    <path d="${tail}" stroke="${LINE}" stroke-width="${14 + 2 * sw}" stroke-linecap="round" fill="none"/>
    <path d="${tail}" stroke="${fill}" stroke-width="14" stroke-linecap="round" fill="none"/>
    <g fill="${fillDark}" stroke="${LINE}" stroke-width="${sw}">${feet}</g>
    ${loaf ? '' : `<path d="${bodyE}" fill="${fill}" stroke="${LINE}" stroke-width="${sw}" stroke-linejoin="round"/><ellipse cx="120" cy="196" rx="20" ry="12" fill="#fff" opacity=".5"/>`}
    <g fill="${fill}" stroke="${LINE}" stroke-width="${sw}" stroke-linejoin="round"><path d="${earL}"/><path d="${earR}"/><path d="${head}"/></g>
    <path d="${earInL}" fill="${PINK}"/><path d="${earInR}" fill="${PINK}"/>
    ${loaf ? `<ellipse cx="120" cy="188" rx="40" ry="14" fill="#fff" opacity=".45"/>` : ''}
    ${muzzle}${blush}${whiskers}${eyes}${nose}${mouth}
    ${phones}
    ${topper}
    ${!logical ? sparkle(loaf ? 32 : 34, loaf ? 70 : 60, 9) + sparkle(loaf ? 20 : 24, loaf ? 92 : 80, 5) : ''}
    ${prop}${paws}
  </g>
</svg>`;
}

export const critterDataURL = (code: string) =>
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(critterSVG(code, { size: 960 }));
