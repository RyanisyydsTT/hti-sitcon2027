// The colours of a type: `tint` for the pages, `ground` for the pictures people share (lib/card.ts).
import type { CSSProperties } from 'react';
import { onColor, shade } from './types';

const FRAME = '#ec3750'; // every card has this red frame: on a ground of the same red it would lose its edge, so that ground is deeper

/** contrast of white text on a colour (WCAG) */
function contrast(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

/** the ground, its halftone dots and readable text */
export function ground(color: string) {
  if (color === FRAME) return { bg: shade(color, -0.4), dot: color, on: '#ffffff' };
  const on = onColor(color);
  if (on !== '#ffffff') return { bg: color, dot: shade(color, -0.2), on };
  let bg = color;
  while (contrast(bg) < 4.5) bg = shade(bg, -0.03); // small white text has to stay readable
  return { bg, dot: shade(bg, -0.28), on };
}

/** For the parts of a page that carry the type's own colour: bars, strengths, big numbers. The ground stays the same for every type. */
export const tint = (color: string): CSSProperties => ({ ['--c' as string]: color });
