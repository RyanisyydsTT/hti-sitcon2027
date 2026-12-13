// Original cat mascots for the 16 Hacker Types.
// One consistent art direction (hand-drawn ink outlines, white sticker border — like Hack Club stickers),
// where every letter of the code changes a visible trait:
//   B Builder  → chunky "loaf" cat          E Explorer → tall sitting cat
//   L Logical  → round glasses              C Creative → big sparkly eyes + sparkle
//   I Independent → headphones, holds prop  S Social   → waving paw, open smile
//   P Planner  → neat little beret          H Hacker   → messy tuft + lightning sticker
// Plus a per-type accent colour and a Hack Club icon "prop" sticker.
// Returns a self-contained SVG string, so the same art is used in the DOM and in canvas exports.

import { GLYPHS } from './glyphs';
import { TYPE_MAP, onColor, shade } from './types';

const INK = '#1f2140';
const YEL = '#ffd43b';
const PINK = '#ff8fa3';

type Pt = [number, number];

export function critterSVG(code: string, opts: { size?: number; title?: string } = {}): string {
  const t = TYPE_MAP[code];
  const accent = t?.color ?? '#ec3750';
  const dark = shade(accent, -0.28);
  const light = shade(accent, 0.55);
  const [m, th, co, wf] = code.split('');
  const builder = m === 'B', logical = th === 'L', solo = co === 'I', planner = wf === 'P';

  // ---------- geometry ----------
  const top = builder ? 86 : 70;
  const fy = builder ? 132 : 134;
  const body = builder
    ? 'M88 86H152Q186 86 186 120V172Q186 204 152 204H88Q54 204 54 172V120Q54 86 88 86Z'
    : 'M120 70C160 70 180 112 180 154C180 188 156 206 120 206C84 206 60 188 60 154C60 112 80 70 120 70Z';
  // ears: [outer base, tip, inner base]
  const earL: [Pt, Pt, Pt] = builder ? [[58, 116], [66, 50], [106, 88]] : [[64, 126], [72, 54], [112, 74]];
  const earR = earL.map(([x, y]) => [240 - x, y]) as [Pt, Pt, Pt];
  const ear = ([o, tip, i]: [Pt, Pt, Pt]) => {
    const dir = tip[0] < 120 ? 1 : -1;
    return `M${o[0]} ${o[1]}L${tip[0] - 2 * dir} ${tip[1] + 6}Q${tip[0]} ${tip[1] - 4} ${tip[0] + 7 * dir} ${tip[1] + 2}L${i[0]} ${i[1]}Z`;
  };
  const earInner = ([o, tip, i]: [Pt, Pt, Pt]) => {
    const c: Pt = [(o[0] + tip[0] + i[0]) / 3, (o[1] + tip[1] + i[1]) / 3 + 4];
    const s = (p: Pt): Pt => [c[0] + (p[0] - c[0]) * 0.52, c[1] + (p[1] - c[1]) * 0.52];
    const [a, b, d] = [s(o), s(tip), s(i)];
    return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${d[0]} ${d[1]}Z`;
  };
  const feet = `<ellipse cx="96" cy="206" rx="17" ry="10"/><ellipse cx="144" cy="206" rx="17" ry="10"/>`;
  const armL = 'M70 158L50 176';
  const armR = solo ? 'M170 158L190 174' : 'M172 140L198 108';
  const badge = solo ? { x: 198, y: 190 } : { x: 40, y: 192 };
  const tail = solo ? 'M66 198C30 206 16 178 28 164' : 'M176 192C210 196 220 162 202 148';
  const band = `M56 ${fy - 2}C54 ${top - 16} 186 ${top - 16} 184 ${fy - 2}`;
  const tuft = [
    `M114 ${top + 4}C108 ${top - 8} 118 ${top - 14} 112 ${top - 24}`,
    `M121 ${top + 3}C124 ${top - 12} 134 ${top - 14} 132 ${top - 28}`,
  ];
  const sparkleAt: Pt = builder ? [36, 104] : [40, 108];
  let h = 0;
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) % 997;
  const tilt = ((h % 7) - 3) * 0.9;

  // ---------- silhouette (sticker border + shadow) ----------
  const sil = (fill: string, sw: number) => `
    <g fill="${fill}" stroke="${fill}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">
      <path d="${ear(earL)}"/><path d="${ear(earR)}"/>
      <path d="${body}"/>${feet}
      <path d="${tail}" fill="none" stroke-width="${sw + 18}"/>
      <path d="${armL}" stroke-width="${sw + 22}"/><path d="${armR}" stroke-width="${sw + 22}"/>
      ${planner ? `<ellipse cx="122" cy="${top - 2}" rx="30" ry="12"/><circle cx="124" cy="${top - 16}" r="6"/>`
                : tuft.map((d) => `<path d="${d}" fill="none" stroke-width="${sw + 5}"/>`).join('') + `<circle cx="150" cy="${top - 4}" r="13"/>`}
      ${solo ? `<path d="${band}" fill="none" stroke-width="${sw + 10}"/><rect x="44" y="${fy - 20}" width="22" height="40" rx="10"/><rect x="174" y="${fy - 20}" width="22" height="40" rx="10"/>`
             : `<circle cx="210" cy="96" r="10"/>`}
      <circle cx="${badge.x}" cy="${badge.y}" r="27"/>
      ${!logical ? `<circle cx="${sparkleAt[0]}" cy="${sparkleAt[1]}" r="12"/>` : ''}
    </g>`;

  // ---------- parts ----------
  const limb = (d: string, w = 12) =>
    `<path d="${d}" stroke="${INK}" stroke-width="${w + 10}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${accent}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;

  const eyes = logical
    ? `<g stroke="${INK}" stroke-width="4.5">
         <circle cx="100" cy="${fy}" r="15" fill="#fff"/><circle cx="140" cy="${fy}" r="15" fill="#fff"/>
         <path d="M115 ${fy - 1}Q120 ${fy - 5} 125 ${fy - 1}" fill="none" stroke-linecap="round"/>
       </g>
       <ellipse cx="101" cy="${fy + 1}" rx="6" ry="7" fill="${INK}"/><ellipse cx="141" cy="${fy + 1}" rx="6" ry="7" fill="${INK}"/>
       <circle cx="103.5" cy="${fy - 2}" r="2.2" fill="#fff"/><circle cx="143.5" cy="${fy - 2}" r="2.2" fill="#fff"/>`
    : `<ellipse cx="100" cy="${fy}" rx="11" ry="13" fill="${INK}"/><ellipse cx="140" cy="${fy}" rx="11" ry="13" fill="${INK}"/>
       <circle cx="104" cy="${fy - 5}" r="4.6" fill="#fff"/><circle cx="144" cy="${fy - 5}" r="4.6" fill="#fff"/>
       <circle cx="96" cy="${fy + 5}" r="2" fill="#fff"/><circle cx="136" cy="${fy + 5}" r="2" fill="#fff"/>`;

  const sparkle = (x: number, y: number, r: number) =>
    `<path d="M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z" fill="${YEL}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

  const ny = fy + 17;
  const nose = `<path d="M115 ${ny - 3}Q120 ${ny - 5} 125 ${ny - 3}Q122 ${ny + 3} 120 ${ny + 3}Q118 ${ny + 3} 115 ${ny - 3}Z" fill="${PINK}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const mouth = solo
    ? `<path d="M110 ${ny + 5}Q115 ${ny + 12} 120 ${ny + 4}Q125 ${ny + 12} 130 ${ny + 5}" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M110 ${ny + 5}Q115 ${ny + 10} 120 ${ny + 4}Q125 ${ny + 10} 130 ${ny + 5}Q126 ${ny + 22} 120 ${ny + 22}Q114 ${ny + 22} 110 ${ny + 5}Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
       <path d="M114 ${ny + 17}Q120 ${ny + 12} 126 ${ny + 17}Q120 ${ny + 23} 114 ${ny + 17}Z" fill="#ff7a8a"/>`;
  const whiskers = `<g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" opacity=".75">
      <path d="M78 ${ny}L56 ${ny - 5}M78 ${ny + 6}L56 ${ny + 8}M162 ${ny}L184 ${ny - 5}M162 ${ny + 6}L184 ${ny + 8}"/></g>`;
  const cheeks = `<ellipse cx="82" cy="${fy + 16}" rx="9" ry="5.5" fill="${PINK}" opacity=".85"/><ellipse cx="158" cy="${fy + 16}" rx="9" ry="5.5" fill="${PINK}" opacity=".85"/>`;
  const stripes = `<g stroke="${dark}" stroke-width="4.5" stroke-linecap="round"><path d="M112 ${top + 10}L114 ${top + 22}M120 ${top + 8}V${top + 22}M128 ${top + 10}L126 ${top + 22}"/></g>`;

  const topper = planner
    ? `<ellipse cx="122" cy="${top - 2}" rx="30" ry="12" fill="${light}" stroke="${INK}" stroke-width="4.5"/>
       <path d="M96 ${top + 1}Q122 ${top + 9} 148 ${top + 1}" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
       <circle cx="124" cy="${top - 16}" r="5" fill="${INK}"/>`
    : tuft.map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join('') +
      `<g transform="translate(150 ${top - 4}) rotate(14)"><path d="M1 -12L-7 2H-1L-3 12L7 -3H1Z" fill="${YEL}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;

  const phones = solo
    ? `<path d="${band}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
       <path d="${band}" fill="none" stroke="${light}" stroke-width="3" stroke-linecap="round" opacity=".9"/>
       <rect x="44" y="${fy - 20}" width="22" height="40" rx="10" fill="${INK}"/><rect x="174" y="${fy - 20}" width="22" height="40" rx="10" fill="${INK}"/>
       <rect x="49" y="${fy - 13}" width="5" height="18" rx="2.5" fill="${accent}"/><rect x="186" y="${fy - 13}" width="5" height="18" rx="2.5" fill="${accent}"/>`
    : `<path d="M206 86q9 6 7 17M214 76q14 10 10 28" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;

  // little paw pads on the waving hand
  const paw = solo ? '' : `<circle cx="198" cy="108" r="11" fill="${accent}" stroke="${INK}" stroke-width="4"/><circle cx="198" cy="110" r="3.4" fill="${PINK}"/>`;

  const glyph = GLYPHS[t?.glyph ?? 'idea'] ?? '';
  const prop = `
    <circle cx="${badge.x}" cy="${badge.y}" r="25" fill="#fff" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="${badge.x}" cy="${badge.y}" r="18.5" fill="${accent}"/>
    <g transform="translate(${badge.x - 16} ${badge.y - 16})" fill="${onColor(accent)}">${glyph}</g>`;

  const size = opts.size ? ` width="${opts.size}" height="${opts.size}"` : '';
  const title = opts.title ? `<title>${opts.title}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"${size}>${title}
  <g transform="rotate(${tilt} 120 130)">
    <ellipse cx="120" cy="224" rx="70" ry="8" fill="${INK}" opacity=".12"/>
    <g transform="translate(0 5)" opacity=".13">${sil(INK, 16)}</g>
    ${sil('#fff', 16)}
    ${limb(tail, 13)}
    <g fill="${accent}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"><path d="${ear(earL)}"/><path d="${ear(earR)}"/></g>
    <path d="${earInner(earL)}" fill="${PINK}"/><path d="${earInner(earR)}" fill="${PINK}"/>
    <g fill="${dark}" stroke="${INK}" stroke-width="4.5">${feet}</g>
    ${limb(armL)}
    <path d="${body}" fill="${accent}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="120" cy="${builder ? 180 : 182}" rx="${builder ? 40 : 34}" ry="${builder ? 19 : 19}" fill="#fff" opacity=".32"/>
    ${stripes}
    ${limb(armR)}${paw}
    ${cheeks}${whiskers}${eyes}${nose}${mouth}
    ${phones}
    ${topper}
    ${!logical ? sparkle(sparkleAt[0], sparkleAt[1], 12) : ''}
    ${prop}
  </g>
</svg>`;
}

export const critterDataURL = (code: string) =>
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(critterSVG(code, { size: 960 }));
