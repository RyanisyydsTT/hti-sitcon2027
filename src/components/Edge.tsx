'use client';
import { useEffect } from 'react';
import { useApp } from './Providers';

/** The parts of a page marked `data-under`, the lower one first, and where on the screen each of them counts: what is at the very top of it.
 *  `top` (the header) only until the bar above the page has gone; `end` (the last line of the footer) as soon as it shows, for when the page is pulled past its end. */
const PARTS: [kind: string, reach: string][] = [['end', '0px'], ['foot', '0px 0px -98% 0px'], ['wedge', '0px 0px -98% 0px'], ['top', '-18px 0px 0px 0px'], ['first', '0px 0px -98% 0px']];

/** Pages with the flag: red above the page, so on a phone the leg comes out from under a red bar on all of them. */
export const RED = { light: '#ec3750', dark: '#ec3750' };

/** The colour around the page. Phones show it behind the status bar and the browser's own bars, and when the page is pulled past its ends.
 *  It starts as the colour of the first screen; further down it follows what is at the top of the screen (see `[data-edge]` in globals.css). */
export function Edge({ light = '#f1c40f', dark = '#17171d' }: { light?: string; dark?: string }) {
  const { theme } = useApp();
  useEffect(() => {
    // the theme picked on the site wins over the one of the phone
    const color = document.documentElement.dataset.theme === 'dark' ? dark : light;
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', color));
  }, [theme, light, dark]);

  useEffect(() => {
    const root = document.documentElement, parts = [...document.querySelectorAll<HTMLElement>('[data-under]')], on = new Set<string>();
    let reports = 0;
    const eyes = parts.map((el) => {
      const kind = el.dataset.under!;
      const eye = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) on.add(kind); else on.delete(kind);
        if (++reports < parts.length) return;
        const now = PARTS.find(([k]) => on.has(k))?.[0] ?? 'paper';
        root.dataset.edge = now === 'end' ? 'foot' : now;
      }, { rootMargin: PARTS.find(([k]) => k === kind)![1] });
      eye.observe(el);
      return eye;
    });
    return () => { eyes.forEach((e) => e.disconnect()); delete root.dataset.edge; };
  }, []);

  return (
    <>
      <style>{`:root{--edge:${light}}[data-theme="dark"]{--edge:${dark}}`}</style>
      <meta name="theme-color" media="(prefers-color-scheme: light)" content={light} />
      <meta name="theme-color" media="(prefers-color-scheme: dark)" content={dark} />
    </>
  );
}
