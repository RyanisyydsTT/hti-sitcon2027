'use client';
import Link from 'next/link';
import { Outlined } from '@/components/Outlined';
import { useApp } from '@/components/Providers';
import { Edge } from '@/components/Edge';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FoilCard } from '@/components/FoilCard';
import { HeroCard } from '@/components/HeroCard';
import { Phrases } from '@/components/Phrases';
import { Icon } from '@/components/Icon';
import { TypeProfile } from '@/components/TypeProfile';
import { S } from '@/lib/strings';
import { DIMENSIONS } from '@/lib/hti';
import { ground, tint } from '@/lib/look';
import { TYPES, TYPE_MAP } from '@/lib/types';

export function TypeDetail({ code }: { code: string }) {
  const { t, locale } = useApp();
  const type = TYPE_MAP[code];
  const i = TYPES.indexOf(type);
  const prev = TYPES[(i + 15) % 16], next = TYPES[(i + 1) % 16];
  return (
    <div className="tint" style={tint(type.color)}>
      <Edge light={ground(type.color).bg} />
      <Header onField />
      <main id="main">
        <div data-under="first" className="field edge-bottom -mt-20 px-4 pb-[calc(var(--cut)+2.5rem)] pt-24 sm:px-6">
          <i className="tone tone-round" aria-hidden />
          <div className="mx-auto max-w-5xl">
            <nav className="flex items-center justify-between font-bold">
              <Link href="/types/" className="-ml-2 inline-flex items-center gap-1 py-2 pr-2 underline-offset-[6px] hover:underline"><Icon glyph="view-back" size={28} />{t(S.allTypes)}</Link>
              <span>No. {String(type.no).padStart(2, '0')} / 16</span>
            </nav>
            <section className="mt-5 grid items-center gap-8 sm:mt-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12 lg:gap-20">
              <HeroCard code={code} label={`${t(type.name)} (${code})`} className="slam mx-auto w-[min(76vw,19.5rem)] sm:w-[19.5rem] lg:w-[22rem]" />
              <div>
                {/* on a phone the card itself carries the code, name and tagline */}
                <div className="max-md:sr-only">
                  <h1>
                    <span className="sr-only">{code}</span><Outlined silent className="text-[5.75rem] lg:text-[8.5rem]">{code}</Outlined>
                    <span className="display mt-5 block text-5xl lg:text-6xl">{t(type.name)}</span>
                    <span className="heavy mt-2 block text-2xl">{locale === 'zh' ? type.name.en : type.name.zh}</span>
                  </h1>
                  <p className="heavy mt-5 text-2xl"><Phrases>{locale === 'zh' ? `「${t(type.tagline)}」` : `“${t(type.tagline)}”`}</Phrases></p>
                </div>
                <ul className="grid grid-cols-4 gap-2 md:mt-9 md:flex md:justify-between lg:justify-start lg:gap-9">
                  {DIMENSIONS.map((d, k) => (
                    <li key={d.id} className="text-center md:text-left">
                      <span className="display block text-[2.5rem] leading-none md:text-5xl">{code[k]}</span>
                      <span className={`heavy mt-1 block ${locale === 'zh' ? 'text-[1.0625rem]' : 'text-[3.6vw]'} md:text-base lg:text-lg`}>{t(code[k] === d.a ? d.aShort : d.bShort)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>

        <div className="mx-auto grid max-w-4xl gap-16 px-4 pt-8 sm:gap-24 sm:px-6 sm:pt-12">
          <TypeProfile type={type} />

          <section>
            <h2 className="display text-[2rem] sm:text-5xl">{t(S.letters)}</h2>
            <ul className="mt-7 grid gap-x-8 gap-y-6 sm:mt-10 sm:grid-cols-2 sm:gap-y-9">
              {DIMENSIONS.map((d, k) => {
                const a = code[k] === d.a;
                return (
                  <li key={d.id} className="flex items-center gap-4 sm:gap-6">
                    <Outlined className="num w-[4.5rem] flex-none text-center text-[4.25rem] sm:w-24 sm:text-[5.5rem]">{code[k]}</Outlined>
                    <span><b className="heavy block text-[1.375rem]">{t(a ? d.aName : d.bName)}</b><span className="text-lg text-soft">{t(a ? d.aDesc : d.bDesc)}</span></span>
                  </li>
                );
              })}
            </ul>
          </section>

          <div>
            <nav className="grid grid-cols-2 gap-4" aria-label="types">
              {[prev, next].map((ty, k) => (
                <Link key={ty.code} href={`/types/${ty.code}/`} className={`lift flex items-center gap-4 sm:gap-6 ${k ? 'flex-row-reverse text-right' : ''}`} aria-label={`${t(k ? S.nextType : S.prevType)} ${ty.code} ${t(ty.name)}`}>
                  <FoilCard code={ty.code} className="w-[5.5rem] flex-none sm:w-40" />
                  <span className="heavy flex min-w-0 flex-col items-center text-lg sm:text-2xl"><Icon glyph={k ? 'view-forward' : 'view-back'} size={44} /><span className="whitespace-nowrap">{t(k ? S.nextType : S.prevType)}</span></span>
                </Link>
              ))}
            </nav>
            <div className="mt-14 text-center">
              <Link href="/quiz/" className="btn btn-red min-h-[4.5rem] px-12 text-[1.375rem] sm:text-[1.625rem]">{t(S.start)} <Icon glyph="view-forward" size={32} className="go" /></Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
