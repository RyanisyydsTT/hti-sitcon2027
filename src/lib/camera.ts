// The camera over the drawing in the quiz: which stretch of it to show, and a calm way from one stretch to the next.

/** `x`, `y`: the point of the drawing (in its own pixels) in the middle of the window. `s`: screen pixels per pixel of the drawing. */
export type View = { x: number; y: number; s: number };
export type Box = readonly [number, number, number, number];
type Size = { w: number; h: number };

const between = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));

/** One part, about as large as it fits comfortably in the window. The left, right and lower end of the sheet stay out of sight. */
export function frame([x0, y0, x1, y1]: Box, win: Size, sheet: Size, zoom: [number, number]): View {
  const s = between(Math.min((win.w * 0.6) / (x1 - x0), (win.h * 0.74) / (y1 - y0)), Math.max(zoom[0], win.w / sheet.w), zoom[1]);
  const mx = win.w / 2 / s, my = win.h / 2 / s;
  return { x: between((x0 + x1) / 2, mx, sheet.w - mx), y: Math.min((y0 + y1) / 2, sheet.h - my), s };
}

/** Van Wijk and Nuij, "Smooth and efficient zooming and panning" (2003): over a long way it rises to see both ends, then comes down.
 *  Returns the way itself (t from 0 to 1) and its length, which is what the time it takes should follow. */
export function travel(a: View, b: View, win: Size, rho = 1.15): { at: (t: number) => View; length: number } {
  const w0 = win.w / a.s, w1 = win.w / b.s, dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2), r2 = rho * rho;
  if (d < 1e-3) {
    const length = Math.log(w1 / w0) / rho, k = length < 0 ? -1 : 1;
    return { length: Math.abs(length), at: (t) => ({ x: a.x + t * dx, y: a.y + t * dy, s: win.w / (w0 * Math.exp(k * rho * t * Math.abs(length))) }) };
  }
  const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d2) / (2 * w0 * r2 * d), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d2) / (2 * w1 * r2 * d);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), length = (r1 - r0) / rho;
  return {
    length,
    at: (t) => {
      const s = t * length, u = (w0 / (r2 * d)) * (Math.cosh(r0) * Math.tanh(rho * s + r0) - Math.sinh(r0));
      return { x: a.x + u * dx, y: a.y + u * dy, s: win.w / ((w0 * Math.cosh(r0)) / Math.cosh(rho * s + r0)) };
    },
  };
}
