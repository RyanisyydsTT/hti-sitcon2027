'use client';
import Link from 'next/link';
import { Outlined } from '@/components/Outlined';
import { useState } from 'react';
import { useApp } from '@/components/Providers';
import { Edge } from '@/components/Edge';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FoilCard } from '@/components/FoilCard';
import { Phrases } from '@/components/Phrases';
import { Icon } from '@/components/Icon';
import { S } from '@/lib/strings';
import { TYPES } from '@/lib/types';
import { DIMENSIONS } from '@/lib/hti';

/** 「16 種 Hacker Type」 → 16 種 / Hacker Type; “All 16 Hacker Types” → All 16 / Hacker Types */
const galleryWords = (s: string) => { const i = s.indexOf('Hacker'); return [s.slice(0, i).trim(), s.slice(i)]; };

export function Gallery() {
  const { t, locale } = useApp();
  const [filter, setFilter] = useState<(string | null)[]>([null, null, null, null]);
  const shown = TYPES.filter((ty) => filter.every((f, i) => !f || ty.code[i] === f));
  return (
    <>
      <Edge light="#f1c40f" />
      <Header />
      <main id="main">
        <div data-under="first" className="field hero edge-bottom -mt-20 !rounded-none px-4 pb-[calc(var(--cut)+2.75rem)] pt-32 text-center sm:pt-24">
          <i className="tone tone-round tone-flag" aria-hidden />
          <h1 className="slam">
            {/* two lines on a phone, one on a desktop: slanted like the names on the cards */}
            <span className="sr-only">{t(S.galleryTitle)}</span>
            <span className={`tilt flex flex-wrap items-center justify-center gap-x-[0.34em] gap-y-[0.3em] ${locale === 'zh' ? 'text-[clamp(2.5rem,12.2vw,3.25rem)]' : 'text-[10.6vw]'} sm:text-[5.75rem]`} aria-hidden>
              {galleryWords(t(S.galleryTitle)).map((w) => <Outlined silent key={w}>{w}</Outlined>)}
            </span>
          </h1>
          <p className="heavy mx-auto mt-7 max-w-3xl text-lg sm:mt-10 sm:text-[1.375rem]"><Phrases>{t(S.gallerySub)}</Phrases></p>
          <div className={`mx-auto mt-7 grid max-w-6xl ${locale === 'zh' ? 'grid-cols-2' : 'min-[480px]:grid-cols-2'} gap-2.5 sm:mt-10 lg:grid-cols-4 lg:gap-5`} role="group" aria-label={t(S.letters)}>
            {DIMENSIONS.map((d, i) => (
              <div key={d.id} className="pair">
                {[d.a, d.b].map((l, k) => {
                  const on = filter[i] === l;
                  return (
                    <button key={l} type="button" aria-pressed={on} onClick={() => setFilter((f) => f.map((x, j) => (j === i ? (on ? null : l) : x)))}>
                      <span className="display text-[1.5rem] leading-none sm:text-[1.75rem]">{l}</span>{t(k ? d.bShort : d.aShort)}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ul className="mt-5 grid grid-cols-2 gap-x-3.5 gap-y-4 sm:mt-8 sm:gap-x-7 sm:gap-y-9 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((ty, i) => (
            <li key={ty.code} className="in" style={{ animationDelay: `${i * 0.03}s` }}>
              <Link href={`/types/${ty.code}/`} className="lift block" aria-label={`No.${String(ty.no).padStart(2, '0')} ${ty.code} ${t(ty.name)}`}>
                <FoilCard code={ty.code} eager={i < 6} />
                <span className="heavy mt-2 block text-center text-base sm:mt-3 sm:text-lg" aria-hidden>No.{String(ty.no).padStart(2, '0')}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-12 text-center sm:mt-20">
          <Link href="/quiz/" className="btn btn-red min-h-[4.5rem] px-12 text-[1.375rem] sm:text-[1.625rem]">{t(S.start)} <Icon glyph="view-forward" size={32} className="go" /></Link>
        </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
