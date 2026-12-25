'use client';
import { useEffect } from 'react';
import { useApp } from './Providers';

/** Where on the screen a part marked `data-under` counts: the first screen, an ink section, the last line of the footer. */
const REACH: Record<string, string> = { first: '0px 0px -50% 0px', slab: '0px 0px -95% 0px', end: '0px' };

/** The colour around the page. Phones show it behind the status bar and the browser's own bars, and when the page is pulled past its ends.
 *  It starts as the colour of the first screen; further down it follows what is at the top of the screen (see `[data-edge]` in globals.css). */
export function Edge({ light, dark = '#17171d' }: { light: string; dark?: string }) {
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
        if (++reports >= parts.length) root.dataset.edge = on.has('end') || on.has('slab') ? 'slab' : on.has('first') ? 'first' : 'paper';
      }, { rootMargin: REACH[kind] });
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
