'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { L, Locale } from '@/lib/hti';
import { renderer } from '@/lib/foil-render';
import { asset } from '@/lib/site';

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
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
    const saved = localStorage.getItem('hti:lang');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === 'en' || saved === 'zh') setLoc(saved);
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register(asset('/sw.js'), { scope: asset('/') }).catch(() => {});
    }
  }, []);

  // the first card takes a phone a moment to get ready for: do that in the background while the visitor reads
  useEffect(() => { const id = setTimeout(renderer, 900); return () => clearTimeout(id); }, []);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-Hant-TW' : 'en';
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLoc(l);
    localStorage.setItem('hti:lang', l);
  }, []);
  const toggleTheme = useCallback(() => {
    setTheme((cur) => {
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('hti:theme', next);
      return next;
    });
  }, []);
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
export const THEME_SCRIPT = `try{var t=localStorage.getItem('hti:theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;var l=localStorage.getItem('hti:lang');if(l==='en')document.documentElement.lang='en'}catch(e){}`;
