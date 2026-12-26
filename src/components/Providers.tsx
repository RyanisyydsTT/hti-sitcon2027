'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { L, Locale } from '@/lib/hti';
import { renderer } from '@/lib/foil-render';
import { asset } from '@/lib/site';
import { getItem, setItem } from '@/lib/storage';

type Ctx = {
  locale: Locale;
  /** `keep`: remember it for the next visit */
  setLocale: (l: Locale, keep?: boolean) => void;
  t: (s: L) => string;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
};
const C = createContext<Ctx | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [locale, setLoc] = useState<Locale>('zh');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // sync with persisted prefs once mounted (static HTML is rendered in zh)
    const saved = getItem('hti:lang');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === 'en' || saved === 'zh') setLoc(saved);
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }, []);

  // the copy for offline use (scripts/gen-sw.mjs) is only fetched when the page itself has all its files
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const start = () => { try { navigator.serviceWorker.register(asset('/sw.js'), { scope: asset('/') }).catch(() => {}); } catch { /* not allowed here */ } };
    if (document.readyState === 'complete') { start(); return; }
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);

  // the first card takes a phone a moment to get ready for: do that in the background while the visitor reads
  useEffect(() => { const id = setTimeout(renderer, 900); return () => clearTimeout(id); }, []);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-Hant-TW' : 'en';
  }, [locale]);

  const setLocale = useCallback((l: Locale, keep = true) => {
    setLoc(l);
    if (keep) setItem('hti:lang', l);
  }, []);
  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    setItem('hti:theme', next);
  }, [theme]);
  const t = useCallback((s: L) => s[locale], [locale]);
  const value = useMemo(() => ({ locale, setLocale, t, theme, toggleTheme }), [locale, setLocale, t, theme, toggleTheme]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useApp() {
  const c = useContext(C);
  if (!c) throw new Error('useApp outside Providers');
  return c;
}

/** Inline, render-blocking script: applies the saved/system theme before first paint. */
export const THEME_SCRIPT = `(function(d,g){var t=g('hti:theme');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;if(g('hti:lang')==='en')d.lang='en'})(document.documentElement,function(k){try{return localStorage.getItem(k)}catch(e){}})`;
