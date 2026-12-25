'use client';
import Link from 'next/link';
import { Outlined } from '@/components/Outlined';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/Providers';
import { Edge } from '@/components/Edge';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FoilCard } from '@/components/FoilCard';
import { Icon } from '@/components/Icon';
import { Lockup } from '@/components/Lockup';
import { Phrases } from '@/components/Phrases';
import { S } from '@/lib/strings';
import { TYPES, TYPE_MAP } from '@/lib/types';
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
      <Edge light="#ec3750" dark="#ec3750" />
      <Header />
      <main id="main">
        {/* the first screen is laid out like the cards: red frame, colour panel with halftone, black wedge with the text */}
        <div className="bigcard -mt-20" data-under="first">
          {/* ---------- hero ---------- */}
          <section className="field hero relative px-4 pt-24 sm:pt-20">
            <i className="tone tone-round tone-flag" aria-hidden />
            {/* real Hack Club stickers */}
            <Sticker src={asset('/stickers/cut-h.webp')} className="left-[4%] top-[25%] w-32 -rotate-12 xl:w-40" delay=".35s" />
            <Sticker src={asset('/stickers/cut-boba.webp')} className="right-[4%] top-[20%] w-32 rotate-12 xl:w-40" delay=".45s" />
            <Sticker src={asset('/stickers/cut-cola.webp')} className="bottom-[27%] left-[5%] w-44 rotate-6 xl:w-52" delay=".55s" />
            <Sticker src={asset('/stickers/cut-mac.webp')} className="bottom-[25%] right-[6%] w-28 -rotate-6 xl:w-36" delay=".65s" />

            <div className="relative mx-auto max-w-[54rem] text-center">
              <p className="heavy in text-lg sm:text-2xl">{t(S.eventChip)}</p>
              <h1 className="slam mx-auto mt-5 w-[86%] max-w-[22rem] sm:mt-7 sm:w-full sm:max-w-[47rem]">
                <span className="sr-only">What’s Your Hacker Type?</span>
                <Lockup />
              </h1>
              {locale === 'zh' && <p className="display in mt-4 text-[1.75rem] sm:mt-3 sm:text-[2.5rem]" style={{ animationDelay: '.1s' }}>{t(S.headlineSub)}</p>}
              <p className="heavy in mt-1.5 text-lg sm:text-[1.375rem]" style={{ animationDelay: '.15s' }}><Phrases>{t(S.tagline)}</Phrases></p>

              <div className="in mt-6 flex flex-col items-center gap-3" style={{ animationDelay: '.2s' }}>
                {resume ? (
                  <div className="flex flex-wrap justify-center gap-3">
                    <Link href="/quiz/" className="btn btn-red text-xl">
                      {t(S.resume)} · {resume}/{QUESTION_COUNT} <Icon glyph="view-forward" size={28} className="go" />
                    </Link>
                    <Link href="/quiz/" onClick={() => clearProgress()} className="btn btn-white">{t(S.restart)}</Link>
                  </div>
                ) : (
                  <Link href="/quiz/" className="btn btn-red min-h-16 px-10 text-[1.375rem] sm:min-h-[4.5rem] sm:px-14 sm:text-[1.75rem]">
                    {t(S.start)} <Icon glyph="view-forward" size={32} className="go" />
                  </Link>
                )}
                <p className="text-[0.9375rem] font-bold sm:text-base"><Icon glyph="timer" size={22} className="mr-1 inline-block align-[-5px]" /><Phrases>{t(S.time)}</Phrases></p>
                {last && (
                  <Link href={`/result/${last}/`} className="font-bold underline decoration-2 underline-offset-4">
                    {locale === 'zh' ? `上次的結果：${last}` : `Your last result: ${last}`}
                  </Link>
                )}
              </div>
            </div>

            {/* six cards, held like a hand */}
            <ul className="fan mt-9 sm:mt-10" aria-label={t(S.seeAll)}>
              {HERO.map((code, i) => (
                <li key={code} style={{ ['--i' as string]: i - (HERO.length - 1) / 2 }}>
                  <Link href={`/types/${code}/`} aria-label={`${code} ${t(TYPE_MAP[code].name)}`} className="dealt block" style={{ animationDelay: `${0.25 + i * 0.06}s` }}>
                    <FoilCard code={code} eager />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* ---------- booth hint ---------- */}
          <section className="wedge">
            <p className="heavy mx-auto max-w-4xl text-xl sm:text-[1.75rem]"><Phrases>{t(S.boothHint)}</Phrases></p>
          </section>
        </div>

        {/* ---------- the four letters ---------- */}
        <section className="mx-auto max-w-5xl px-4 pt-16 sm:px-6 sm:pt-24">
          <h2 className="display text-center text-[2.125rem] sm:text-6xl">{t(S.letters)}</h2>
          <ul className="mt-8 grid gap-x-8 gap-y-7 sm:mt-12 md:grid-cols-2 md:gap-y-10">
            {DIMENSIONS.map((d) => (
              <li key={d.id}>
                <p className="heavy text-lg">{t(d.label)}</p>
                <div className="versus mt-1.5">
                  {([['a', d.a, d.aShort, d.aDesc], ['b', d.b, d.bShort, d.bDesc]] as const).map(([k, letter, name, desc]) => (
                    <div key={k}>
                      <p className="versus-top"><Outlined className="text-[3.5rem] sm:text-[4.5rem]">{letter}</Outlined><b className="heavy text-[clamp(1.0625rem,5.4vw,1.375rem)] sm:text-2xl">{t(name)}</b></p>
                      <p className="mt-3 text-[0.9375rem] font-bold leading-snug sm:text-base"><Phrases>{t(desc)}</Phrases></p>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- parade ---------- */}
        <section className="overflow-hidden pb-6 pt-14 sm:pt-20" aria-label={t(S.seeAll)}>
          <div className="flex w-max animate-[slide_80s_linear_infinite] py-5 motion-reduce:animate-none hover:[animation-play-state:paused]">
            {parade.map((ty, i) => (
              <Link key={i} href={`/types/${ty.code}/`} tabIndex={i >= TYPES.length ? -1 : undefined} aria-hidden={i >= TYPES.length ? true : undefined}
                aria-label={`${ty.code} ${t(ty.name)}`} className="lift mr-4 block w-[172px] flex-none sm:mr-6 sm:w-[216px]">
                <FoilCard code={ty.code} />
              </Link>
            ))}
          </div>
          <div className="mt-6 px-4 text-center">
            <Link href="/types/" className="btn btn-dark min-h-16 px-8 text-lg">{t(S.seeAll)} <Icon glyph="view-forward" size={26} className="go" /></Link>
          </div>
        </section>

        {/* ---------- hack club ---------- */}
        <section className="edge-top relative mt-10 overflow-hidden bg-[var(--slab)] text-white" data-under="slab">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset('/stickers/creature1.webp')} alt="" aria-hidden className="pointer-events-none absolute right-[-3.25rem] top-[calc(var(--cut)*0.3)] w-[21.5rem] max-w-none sm:right-[-3rem] sm:w-[34rem] lg:right-0 lg:w-[44rem]" />
          <div className="relative mx-auto max-w-5xl px-5 pb-16 pt-[calc(var(--cut)+15.5rem)] sm:px-6 sm:pt-[calc(var(--cut)+9rem)] lg:pb-24">
            <div className="max-w-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset('/brand/hackClubLogoRed.svg')} alt="Hack Club" width={190} height={67} className="h-auto w-[190px]" />
              <h2 className="display mt-6 text-[2.125rem] sm:text-6xl">{t(S.whatIsHC)}</h2>
              <p className="mt-5 text-lg text-[var(--slab-soft)]">{t(S.hcIntro)}</p>
              <ul className="mt-7 grid gap-3">
                {S.hcPoints[locale].map((p, i) => (
                  <li key={p} className="heavy flex items-center gap-3 text-xl">
                    <Icon glyph={['clubs', 'slack', 'bag'][i]} size={34} className="text-red" /> {p}
                  </li>
                ))}
              </ul>
              <a href="https://hackclub.com/" className="btn btn-red mt-9 min-h-16 px-8 text-lg">{t(S.exploreHC)} <Icon glyph="view-forward" size={26} className="go" /></a>
            </div>
          </div>
        </section>
      </main>
      <Footer flush />
    </>
  );
}

function Sticker({ src, className, delay }: { src: string; className: string; delay: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" aria-hidden className={`sticker pointer-events-none absolute hidden lg:block ${className}`} style={{ animationDelay: delay }} />
  );
}
