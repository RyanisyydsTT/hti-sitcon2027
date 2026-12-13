'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/Providers';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Critter } from '@/components/Critter';
import { Icon } from '@/components/Icon';
import { S } from '@/lib/strings';
import { TYPES, textColor } from '@/lib/types';
import { DIMENSIONS } from '@/lib/hti';

export function Gallery() {
  const { t } = useApp();
  const [filter, setFilter] = useState<(string | null)[]>([null, null, null, null]);
  const shown = TYPES.filter((ty) => filter.every((f, i) => !f || ty.code[i] === f));
  return (
    <>
      <Header />
      <main id="main" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl pt-4 text-center">
          <h1 className="hc-title text-4xl sm:text-6xl">{t(S.galleryTitle)}</h1>
          <p className="mt-3 text-lg text-[var(--soft)]">{t(S.gallerySub)}</p>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2" role="group" aria-label={t(S.letters)}>
          {DIMENSIONS.map((d, i) => (
            <div key={d.id} className="flex rounded-full bg-[var(--sunken)] p-1 shadow-[inset_0_0_0_1.5px_var(--line)]">
              {[d.a, d.b].map((l, k) => {
                const on = filter[i] === l;
                return (
                  <button key={l} type="button" aria-pressed={on}
                    onClick={() => setFilter((f) => f.map((x, j) => (j === i ? (on ? null : l) : x)))}
                    className={`min-h-10 rounded-full px-3 text-sm font-bold ${on ? 'bg-red text-white' : 'text-[var(--soft)]'}`}>
                    {l} · {t(k ? d.bShort : d.aShort)}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((ty, i) => (
            <li key={ty.code} className="animate-rise" style={{ animationDelay: `${i * 0.03}s` }}>
              <Link href={`/types/${ty.code}/`} className="group card flex h-full flex-col overflow-hidden transition-transform hover:-translate-y-1 hover:rotate-[-1deg]">
                <div className="relative grid place-items-center p-3" style={{ background: ty.color }}>
                  <div className="dots absolute inset-0 text-white opacity-20" aria-hidden />
                  <span className="absolute left-3 top-3 rounded-full bg-ink px-2 py-0.5 text-xs font-bold text-white">No.{String(ty.no).padStart(2, '0')}</span>
                  <Critter code={ty.code} className="relative aspect-square w-full max-w-44 transition-transform group-hover:scale-110 group-hover:-rotate-3" />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-xl font-bold tracking-widest" style={{ color: textColor(ty.color) }}>{ty.code}</span>
                  <span className="hc-title text-lg">{t(ty.name)}</span>
                  <span className="mt-1 text-sm text-[var(--soft)]">{t(ty.tagline)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Link href="/quiz/" className="btn btn-red text-xl">{t(S.start)} <Icon glyph="view-forward" size={28} /></Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
