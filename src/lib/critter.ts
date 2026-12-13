// Original "critter" mascots for the 16 Hacker Types.
// One consistent art direction (hand-drawn ink outlines, white sticker border — like Hack Club stickers),
// where every letter of the code changes a visible trait:
//   B Builder  → sturdy block body        E Explorer → tall egg body
//   L Logical  → round glasses            C Creative → big sparkly eyes + sparkle
//   I Independent → headphones, holds prop S Social   → waving, open smile
//   P Planner  → neat beanie with pompom  H Hacker   → messy tuft + lightning sticker
// Plus a per-type accent colour and a Hack Club icon "prop" sticker.
// Returns a self-contained SVG string, so the same art is used in the DOM and in canvas exports.

import { GLYPHS } from './glyphs';
import { TYPE_MAP, onColor, shade } from './types';

const INK = '#1f2140';
const YEL = '#ffd43b';

export function critterSVG(code: string, opts: { size?: number; title?: string } = {}): string {
  const t = TYPE_MAP[code];
  const accent = t?.color ?? '#ec3750';
  const dark = shade(accent, -0.28);
  const light = shade(accent, 0.55);
  const [m, th, co, wf] = code.split('');
  const builder = m === 'B', logical = th === 'L', solo = co === 'I', planner = wf === 'P';

  const top = builder ? 74 : 60;
  const fy = builder ? 122 : 124;
  const body = builder
    ? 'M98 74H142Q178 74 178 110V168Q178 202 144 202H96Q62 202 62 168V110Q62 74 98 74Z'
    : 'M120 60C158 60 182 112 182 152C182 186 156 204 120 204C84 204 58 186 58 152C58 112 82 60 120 60Z';
  const feet = `<ellipse cx="98" cy="204" rx="16" ry="9"/><ellipse cx="142" cy="204" rx="16" ry="9"/>`;
  const armL = 'M68 150L46 172';
  const armR = solo ? 'M172 150L192 170' : 'M172 134L200 102';
  const badge = solo ? { x: 198, y: 186 } : { x: 40, y: 190 };
  const bw = builder ? 0 : 6; // beanie inset for the narrower egg top
  const beanieDome = `M${84 + bw} ${top + 8}Q${86 + bw} ${top - 36} 120 ${top - 36}Q${154 - bw} ${top - 36} ${156 - bw} ${top + 8}Z`;
  const beanieCuff = `<rect x="${80 + bw}" y="${top + 2}" width="${80 - 2 * bw}" height="16" rx="8"/>`;
  const tuft = [
    `M112 ${top + 6}C104 ${top - 12} 118 ${top - 20} 110 ${top - 32}`,
    `M120 ${top + 4}C122 ${top - 18} 138 ${top - 22} 134 ${top - 38}`,
    `M128 ${top + 6}C138 ${top - 4} 150 ${top - 8} 154 ${top - 20}`,
  ];
  const band = `M60 ${fy - 2}C56 ${top - 56} 184 ${top - 56} 180 ${fy - 2}`;
  let h = 0;
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) % 997;
  const tilt = ((h % 9) - 4) * 0.9;

  // ---------- silhouette (sticker border + shadow) ----------
  const sil = (fill: string, sw: number) => `
    <g fill="${fill}" stroke="${fill}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">
      <path d="${body}"/>${feet}
      <path d="${armL}" stroke-width="${sw + 20}"/><path d="${armR}" stroke-width="${sw + 20}"/>
      ${planner ? `<path d="${beanieDome}"/>${beanieCuff}<circle cx="120" cy="${top - 40}" r="10"/>`
                : tuft.map((d) => `<path d="${d}" fill="none" stroke-width="${sw + 5}"/>`).join('') + `<circle cx="168" cy="${top + 8}" r="14"/>`}
      ${solo ? `<path d="${band}" fill="none" stroke-width="${sw + 10}"/><rect x="48" y="${fy - 20}" width="22" height="40" rx="10"/><rect x="170" y="${fy - 20}" width="22" height="40" rx="10"/>`
             : `<circle cx="212" cy="88" r="10"/>`}
      <circle cx="${badge.x}" cy="${badge.y}" r="27"/>
      ${!logical ? `<circle cx="${builder ? 66 : 74}" cy="${top + 4}" r="10"/>` : ''}
    </g>`;

  // ---------- parts ----------
  const arm = (d: string) =>
    `<path d="${d}" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path d="${d}" stroke="${accent}" stroke-width="11.5" stroke-linecap="round"/>`;

  const eyes = logical
    ? `<g stroke="${INK}" stroke-width="4.5">
         <circle cx="100" cy="${fy}" r="15" fill="#fff"/><circle cx="140" cy="${fy}" r="15" fill="#fff"/>
         <path d="M115 ${fy - 1}Q120 ${fy - 5} 125 ${fy - 1}" fill="none" stroke-linecap="round"/>
         <path d="M85 ${fy - 3}L70 ${fy - 7}M155 ${fy - 3}L170 ${fy - 7}" stroke-linecap="round"/>
       </g>
       <circle cx="102" cy="${fy + 2}" r="5.5" fill="${INK}"/><circle cx="142" cy="${fy + 2}" r="5.5" fill="${INK}"/>
       <circle cx="104" cy="${fy}" r="1.8" fill="#fff"/><circle cx="144" cy="${fy}" r="1.8" fill="#fff"/>`
    : `<ellipse cx="100" cy="${fy}" rx="9.5" ry="12.5" fill="${INK}"/><ellipse cx="140" cy="${fy}" rx="9.5" ry="12.5" fill="${INK}"/>
       <circle cx="103.5" cy="${fy - 4.5}" r="3.8" fill="#fff"/><circle cx="143.5" cy="${fy - 4.5}" r="3.8" fill="#fff"/>
       <circle cx="97" cy="${fy + 5}" r="1.7" fill="#fff"/><circle cx="137" cy="${fy + 5}" r="1.7" fill="#fff"/>`;

  const sparkle = (x: number, y: number, r: number) =>
    `<path d="M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z" fill="${YEL}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

  const mouth = solo
    ? `<path d="M110 ${fy + 25}Q120 ${fy + 33} 130 ${fy + 25}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`
    : `<path d="M107 ${fy + 21}Q120 ${fy + 42} 133 ${fy + 21}Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
       <path d="M113 ${fy + 31}Q120 ${fy + 26} 127 ${fy + 31}Q120 ${fy + 37} 113 ${fy + 31}Z" fill="#ff7a8a"/>`;

  const cheeks = `<ellipse cx="80" cy="${fy + 17}" rx="8" ry="5" fill="#ff8fa3" opacity=".8"/><ellipse cx="160" cy="${fy + 17}" rx="8" ry="5" fill="#ff8fa3" opacity=".8"/>`;

  const topper = planner
    ? `<path d="${beanieDome}" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
       <path d="M${92 + bw} ${top - 12}Q120 ${top - 22} ${148 - bw} ${top - 12}" fill="none" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>
       ${beanieCuff.replace('/>', ` fill="${dark}" stroke="${INK}" stroke-width="4.5"/>`)}
       <circle cx="120" cy="${top - 40}" r="10" fill="${light}" stroke="${INK}" stroke-width="4.5"/>`
    : tuft.map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`).join('') +
      `<g transform="translate(168 ${top + 8}) rotate(14)"><path d="M1 -13L-8 2H-1L-3 13L8 -3H1Z" fill="${YEL}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;

  const phones = solo
    ? `<path d="${band}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
       <path d="${band}" fill="none" stroke="${light}" stroke-width="3" stroke-linecap="round" opacity=".9"/>
       <rect x="48" y="${fy - 20}" width="22" height="40" rx="10" fill="${INK}"/><rect x="170" y="${fy - 20}" width="22" height="40" rx="10" fill="${INK}"/>
       <rect x="53" y="${fy - 13}" width="5" height="18" rx="2.5" fill="${accent}"/><rect x="182" y="${fy - 13}" width="5" height="18" rx="2.5" fill="${accent}"/>`
    : `<path d="M207 80q9 6 7 17M215 70q14 10 10 28" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;

  const glyph = GLYPHS[t?.glyph ?? 'idea'] ?? '';
  const prop = `
    <circle cx="${badge.x}" cy="${badge.y}" r="25" fill="#fff" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="${badge.x}" cy="${badge.y}" r="18.5" fill="${accent}"/>
    <g transform="translate(${badge.x - 16} ${badge.y - 16})" fill="${onColor(accent)}">${glyph}</g>`;

  const size = opts.size ? ` width="${opts.size}" height="${opts.size}"` : '';
  const title = opts.title ? `<title>${opts.title}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"${size}>${title}
  <g transform="rotate(${tilt} 120 130)">
    <ellipse cx="120" cy="222" rx="66" ry="8" fill="${INK}" opacity=".12"/>
    <g transform="translate(0 5)" opacity=".13">${sil(INK, 16)}</g>
    ${sil('#fff', 16)}
    <g fill="${dark}" stroke="${INK}" stroke-width="4.5">${feet}</g>
    ${arm(armL)}
    <path d="${body}" fill="${accent}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="120" cy="${builder ? 172 : 176}" rx="${builder ? 38 : 34}" ry="${builder ? 21 : 20}" fill="#fff" opacity=".28"/>
    <path d="M${builder ? 76 : 82} ${builder ? 100 : 104}Q${builder ? 80 : 88} ${builder ? 86 : 84} ${builder ? 94 : 104} ${builder ? 82 : 72}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
    ${arm(armR)}
    ${cheeks}${eyes}${mouth}
    ${topper}
    ${phones}
    ${!logical ? sparkle(builder ? 66 : 74, top + 4, 11) : ''}
    ${prop}
  </g>
</svg>`;
}

export const critterDataURL = (code: string) =>
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(critterSVG(code, { size: 960 }));
