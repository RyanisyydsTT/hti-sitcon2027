'use client';
import Link from 'next/link';
import { Outlined } from '@/components/Outlined';
import { useEffect, useState, type CSSProperties } from 'react';
import { useApp } from '@/components/Providers';
import { Edge } from '@/components/Edge';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FoilCard } from '@/components/FoilCard';
import { Icon } from '@/components/Icon';
import { Lines } from '@/components/Lines';
import { Lockup } from '@/components/Lockup';
import { Phrases } from '@/components/Phrases';
import { Strip } from '@/components/Strip';
import { S } from '@/lib/strings';
import { TYPES } from '@/lib/types';
import { DIMENSIONS, QUESTION_COUNT } from '@/lib/hti';
import { clearProgress, loadProgress, loadResult } from '@/lib/storage';
import { asset } from '@/lib/site';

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
        {/* the first screen is laid out like the cards: red frame (not on phones), panel with a picture, black wedge with the text */}
        <div className="bigcard -mt-20">
          {/* ---------- hero ---------- */}
          <section data-under="first" className="field hero home px-4 pt-24 sm:pt-20">
            <Lines className="home-lines" />
            {/* real Hack Club stickers */}
            {STICKERS.map((n, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={n} src={asset(`/stickers/cut-${n}.webp`)} alt="" aria-hidden draggable={false} className={`sticker sticker-${n}`} style={{ animationDelay: `${0.35 + i * 0.09}s` }} />
            ))}

            <div className="relative mx-auto max-w-[72rem] text-center">
              <p className="heavy in text-lg sm:text-2xl lg:text-[1.75rem]">{t(S.eventChip)}</p>
              <h1 className="slam headline mx-auto mt-5 w-full max-w-[27rem] sm:mt-7 sm:max-w-[54rem] lg:max-w-[min(70rem,66vw,124svh)]">
                <span className="sr-only">What’s Your Hacker Type?</span>
                <Lockup />
              </h1>
              {/* the same two short sentences in either language: one line, two on a phone */}
              <p className="heavy in mt-4 text-lg sm:mt-3 sm:text-[1.375rem] lg:text-[1.625rem]" style={{ animationDelay: '.15s' }}>
                {[t(S.headlineSub), ...t(S.tagline).split(/(?<=\.) /)].filter(Boolean).map((s, i) => <span key={s} className="whitespace-nowrap max-sm:block">{i && locale === 'en' ? ' ' : ''}{s}</span>)}
              </p>

              <div className="in mt-6 flex flex-col items-center gap-3" style={{ animationDelay: '.2s' }}>
                {resume ? (
                  <div className="flex justify-center gap-3 max-sm:w-[86%] max-sm:max-w-[22rem] max-sm:flex-col">
                    <Link href="/quiz/" className="btn btn-red text-xl max-sm:min-h-16">
                      {t(S.resume)} · {resume}/{QUESTION_COUNT} <Icon glyph="view-forward" size={28} className="go" />
                    </Link>
                    <Link href="/quiz/" onClick={() => clearProgress()} className="btn btn-white">{t(S.restart)}</Link>
                  </div>
                ) : (
                  <Link href="/quiz/" className="btn btn-red min-h-[4.25rem] whitespace-nowrap text-[1.375rem] max-sm:px-3 max-sm:w-[86%] max-sm:max-w-[22rem] sm:min-h-[4.5rem] sm:min-w-[22rem] sm:text-[1.75rem] lg:min-h-[4.75rem] lg:min-w-[25rem] lg:text-[1.875rem]">
                    {t(S.start)} <Icon glyph="view-forward" size={32} className="go" />
                  </Link>
                )}
                <p className="text-[min(0.9375rem,4vw)] font-bold sm:text-base"><Icon glyph="timer" size={22} className="mr-1 inline-block align-[-5px]" /><Phrases>{t(S.time)}</Phrases></p>
                {last && (
                  <Link href={`/result/${last}/`} className="-my-1.5 py-1.5 font-bold underline decoration-2 underline-offset-4">
                    {locale === 'zh' ? `上次的結果：${last}` : `Your last result: ${last}`}
                  </Link>
                )}
              </div>
            </div>
          </section>

          {/* ---------- booth hint ---------- */}
          <section data-under="wedge" className="wedge">
            <p className="heavy mx-auto max-w-[80rem] text-balance text-[1.0625rem] leading-snug sm:text-[1.375rem]"><Phrases>{t(S.boothHint)}</Phrases></p>
          </section>
        </div>

        {/* ---------- the four letters ---------- */}
        <section>
          <h2 className="display fit-h band-title">{t(S.letters)}</h2>
          <ul className="poles">
            {DIMENSIONS.map((d, i) => (
              <li key={d.id} style={{ '--i': i } as CSSProperties}>
                <p className="poles-label">{t(d.label)}</p>
                {([[d.a, d.aShort, d.aDesc], [d.b, d.bShort, d.bDesc]] as const).map(([letter, name, desc]) => (
                  <div key={letter}>
                    <p className="poles-top"><Outlined className="poles-letter">{letter}</Outlined><b className="heavy">{t(name)}</b></p>
                    <p className="poles-desc"><Phrases>{t(desc)}</Phrases></p>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- parade ---------- */}
        <section className="overflow-hidden pb-6 pt-6 sm:pt-8" aria-label={t(S.seeAll)}>
          <Strip>
            {parade.map((ty, i) => (
              <Link key={i} href={`/types/${ty.code}/`} tabIndex={i >= TYPES.length ? -1 : undefined} aria-hidden={i >= TYPES.length ? true : undefined}
                aria-label={`${ty.code} ${t(ty.name)}`} className="lift mr-4 block w-[172px] flex-none sm:mr-6 sm:w-[216px]">
                <FoilCard code={ty.code} />
              </Link>
            ))}
          </Strip>
          <div className="mt-6 px-4 text-center">
            <Link href="/types/" className="btn btn-dark min-h-16 px-8 text-lg max-sm:w-full sm:min-w-[20.5rem]">{t(S.seeAll)} <Icon glyph="view-forward" size={26} className="go" /></Link>
          </div>
        </section>

        {/* ---------- hack club ---------- */}
        <section className="edge-top relative mt-10 overflow-hidden bg-[var(--foot)] text-white" data-under="foot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset('/stickers/creature1.webp')} alt="" aria-hidden className="pointer-events-none absolute right-[-3.25rem] top-[calc(var(--cut)*0.3)] w-[21.5rem] max-w-none sm:right-[-3rem] sm:w-[34rem] lg:right-0 lg:w-[44rem]" />
          <div className="gut relative mx-auto max-w-5xl px-5 pb-12 sm:pb-16 pt-[calc(var(--cut)+15.5rem)] sm:px-6 sm:pt-[calc(var(--cut)+9rem)] lg:pb-24">
            <div className="max-w-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset('/brand/hackClubLogoRed.svg')} alt="Hack Club" width={190} height={67} className="h-auto w-[190px]" />
              <h2 className="display fit-h mt-6">{t(S.whatIsHC)}</h2>
              <p className="mt-5 text-lg text-[var(--slab-soft)]">{t(S.hcIntro)}</p>
              <ul className="mt-7 grid gap-3">
                {S.hcPoints[locale].map((p, i) => (
                  <li key={p} className="heavy flex items-center gap-3 text-xl">
                    <Icon glyph={['clubs', 'slack', 'bag'][i]} size={34} className="text-red" /> {p}
                  </li>
                ))}
              </ul>
              <a href="https://hackclub.com/" className="btn btn-red mt-9 min-h-16 px-8 max-sm:w-full sm:min-w-[18rem]">{t(S.exploreHC)} <Icon glyph="view-forward" size={26} className="go" /></a>
            </div>
          </div>
        </section>
      </main>
      <Footer flush />
    </>
  );
}

const STICKERS = ['h', 'cola', 'mac', 'boba'];
