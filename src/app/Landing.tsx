'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/Providers';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Critter } from '@/components/Critter';
import { Icon } from '@/components/Icon';
import { S } from '@/lib/strings';
import { TYPES, textColor } from '@/lib/types';
import { DIMENSIONS, QUESTION_COUNT } from '@/lib/hti';
import { clearProgress, loadProgress, loadResult } from '@/lib/storage';
import { asset } from '@/lib/site';

const HERO = ['BLSH', 'ECIP', 'BCSP', 'ELIH', 'BCIH', 'ELSP'];

export function Landing() {
  const { t, locale } = useApp();
  const [resume, setResume] = useState<number | null>(null);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => {
    const p = loadProgress();
    const answered = p ? p.answers.filter((a) => a !== null).length : 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (p && answered > 0 && answered < QUESTION_COUNT) setResume(p.index + 1);
    const r = loadResult();
    if (r?.code) setLast(r.code);
  }, []);

  const parade = [...TYPES, ...TYPES];

  return (
    <>
      <Header />
      <main id="main">
        {/* ---------- hero ---------- */}
        <section className="sketch-wash relative -mt-20 overflow-hidden px-5 pb-10 pt-28 sm:pt-32">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset('/stickers/background.webp')} alt="" aria-hidden className="sketch-img pointer-events-none absolute inset-x-0 bottom-0 w-full" />
          {/* real Hack Club stickers, scattered like hackclub.com */}
          <Sticker src={asset('/stickers/hero_sticker2.webp')} className="left-[3%] top-[30%] hidden w-24 -rotate-12 lg:block xl:w-28" delay="0s" />
          <Sticker src={asset('/stickers/hero_sticker7.webp')} className="right-[3%] top-[24%] hidden w-24 rotate-12 lg:block xl:w-28" delay="-2s" />
          <Sticker src={asset('/stickers/hero_sticker4.webp')} className="bottom-[26%] left-[6%] hidden w-32 rotate-6 lg:block" delay="-1s" />
          <Sticker src={asset('/stickers/hero_sticker5.webp')} className="bottom-[28%] right-[7%] hidden w-24 -rotate-6 lg:block" delay="-3s" />

          <div className="relative mx-auto max-w-3xl text-center">
            <p className="inline-flex animate-rise items-center gap-2 rounded-full bg-[var(--sheet)] px-4 py-1.5 text-sm font-bold shadow-[inset_0_0_0_2px_var(--line)]">
              <span className="h-2 w-2 rounded-full bg-red" aria-hidden /> {t(S.eventChip)}
            </p>
            <h1 className="hc-title mt-5 animate-rise text-[2.9rem] sm:text-7xl lg:text-8xl" style={{ animationDelay: '.05s' }}>
              What’s Your <span className="text-red">Hacker</span> Type?
            </h1>
            {locale === 'zh' && <p className="mt-3 animate-rise text-2xl font-bold sm:text-3xl" style={{ animationDelay: '.1s' }}>{t(S.headlineSub)}</p>}
            <p className="mt-4 animate-rise text-lg text-[var(--soft)] sm:text-xl" style={{ animationDelay: '.15s' }}>
              {locale === 'zh' ? <>16 種人格，<span className="text-red">無限種</span>創作可能。</> : <>16 personalities. <span className="text-red">Infinite</span> things to build.</>}
            </p>

            <div className="mt-8 flex animate-rise flex-col items-center gap-3" style={{ animationDelay: '.2s' }}>
              {resume ? (
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/quiz/" className="btn btn-red text-xl">
                    {t(S.resume)} · {resume}/{QUESTION_COUNT} <Icon glyph="view-forward" size={28} />
                  </Link>
                  <Link href="/quiz/" onClick={() => clearProgress()} className="btn btn-ghost">{t(S.restart)}</Link>
                </div>
              ) : (
                <Link href="/quiz/" className="btn btn-red px-10 text-xl sm:text-2xl">
                  {t(S.start)} <Icon glyph="view-forward" size={30} />
                </Link>
              )}
              <p className="flex items-center gap-1.5 text-sm text-[var(--soft)]"><Icon glyph="timer" size={20} /> {t(S.time)}</p>
              {last && (
                <Link href={`/result/${last}/`} className="text-sm font-bold text-red underline underline-offset-4">
                  {locale === 'zh' ? `上次的結果：${last}` : `Your last result: ${last}`}
                </Link>
              )}
            </div>
          </div>

          {/* critter preview */}
          <ul className="relative mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-2 sm:grid-cols-6" aria-label={t(S.seeAll)}>
            {HERO.map((code, i) => {
              const ty = TYPES.find((x) => x.code === code)!;
              return (
                <li key={code} className="animate-pop" style={{ animationDelay: `${0.25 + i * 0.07}s` }}>
                  <Link href={`/types/${code}/`} className="group block text-center">
                    <Critter code={code} className="mx-auto aspect-square w-full max-w-36 animate-bob transition-transform group-hover:-rotate-6 group-hover:scale-110" />
                    <span className="block text-xs font-bold tracking-widest" style={{ color: textColor(ty.color) }}>{code}</span>
                    <span className="block text-xs text-[var(--soft)]">{t(ty.name)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------- booth hint ---------- */}
        <section className="px-5">
          <div className="mx-auto flex max-w-3xl items-center gap-4 rounded-2xl border-2 border-dashed border-red/60 bg-red/5 p-5">
            <div className="grid h-14 w-14 flex-none place-items-center rounded-full bg-red text-white"><Icon glyph="flag" size={32} /></div>
            <p className="font-bold leading-snug">{t(S.boothHint)}</p>
          </div>
        </section>

        {/* ---------- the four letters ---------- */}
        <section className="mx-auto mt-14 max-w-5xl px-5">
          <h2 className="hc-title text-center text-3xl sm:text-4xl">{t(S.letters)}</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {DIMENSIONS.map((d) => (
              <div key={d.id} className="card p-5">
                <p className="text-sm font-bold uppercase tracking-widest text-muted">{t(d.label)}</p>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  {([['a', d.a, d.aShort, d.aDesc], ['b', d.b, d.bShort, d.bDesc]] as const).map(([k, letter, name, desc]) => (
                    <div key={k}>
                      <p className="text-lg font-bold"><span className="mr-1.5 inline-grid h-8 w-8 place-items-center rounded-lg bg-[var(--fg)] text-[var(--bg)]">{letter}</span>{t(name)}</p>
                      <p className="mt-1 text-sm text-[var(--soft)]">{t(desc)}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- parade ---------- */}
        <section className="mt-14 overflow-hidden py-4" aria-label={t(S.seeAll)}>
          <div className="flex w-max animate-[slide_60s_linear_infinite] gap-4 motion-reduce:animate-none hover:[animation-play-state:paused]">
            {parade.map((ty, i) => (
              <Link key={i} href={`/types/${ty.code}/`} tabIndex={i >= TYPES.length ? -1 : undefined} aria-hidden={i >= TYPES.length ? true : undefined}
                className="card flex w-40 flex-none flex-col items-center p-3 text-center transition-transform hover:-rotate-2 hover:scale-105">
                <Critter code={ty.code} className="aspect-square w-28" />
                <span className="mt-1 font-bold tracking-widest" style={{ color: textColor(ty.color) }}>{ty.code}</span>
                <span className="text-sm">{t(ty.name)}</span>
              </Link>
            ))}
          </div>
          <div className="mt-4 text-center">
            <Link href="/types/" className="btn btn-dark">{t(S.seeAll)} <Icon glyph="view-forward" size={24} /></Link>
          </div>
        </section>

        {/* ---------- hack club ---------- */}
        <section className="mx-auto mt-16 max-w-5xl px-5">
          <div className="card relative overflow-hidden p-6 sm:p-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset('/stickers/creature1.webp')} alt="" aria-hidden className="pointer-events-none absolute -right-10 -top-6 w-56 opacity-90 sm:w-80" />
            <div className="relative max-w-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset('/brand/hackClubLogoRed.svg')} alt="Hack Club" width={150} height={53} className="h-auto w-[150px]" />
              <h2 className="hc-title mt-4 text-3xl sm:text-4xl">{t(S.whatIsHC)}</h2>
              <p className="mt-3 text-lg text-[var(--soft)]">{t(S.hcIntro)}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {S.hcPoints[locale].map((p, i) => (
                  <li key={p} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sunken)] px-3 py-1.5 text-sm font-bold shadow-[inset_0_0_0_1.5px_var(--line)]">
                    <Icon glyph={['clubs', 'slack', 'bag'][i]} size={20} className="text-red" /> {p}
                  </li>
                ))}
              </ul>
              <a href="https://hackclub.com/" className="btn btn-dark mt-6">{t(S.exploreHC)} <Icon glyph="view-forward" size={22} /></a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Sticker({ src, className, delay }: { src: string; className: string; delay: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" aria-hidden className={`pointer-events-none absolute animate-bob drop-shadow-lg ${className}`} style={{ animationDelay: delay }} />
  );
}
