'use client';
import { useEffect, useState } from 'react';
import { renderCard } from '@/lib/card';
import { ALL_CODES } from '@/lib/hti';
import { SITE_URL } from '@/lib/site';

declare global { interface Window { __og?: Record<string, string> } }

export function OgRender() {
  const [done, setDone] = useState(0);
  useEffect(() => {
    (async () => {
      const out: Record<string, string> = {};
      for (const code of [null, ...ALL_CODES]) {
        const c = await renderCard({ code, locale: 'zh', url: SITE_URL + '/', format: 'og' });
        out[code ?? 'default'] = c.toDataURL('image/png');
        setDone((d) => d + 1);
      }
      window.__og = out;
    })();
  }, []);
  return <p className="p-6">OG images rendered: {done} / 17</p>;
}
