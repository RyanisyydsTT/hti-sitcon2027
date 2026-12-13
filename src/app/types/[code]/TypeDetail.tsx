'use client';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Critter } from '@/components/Critter';
import { Icon } from '@/components/Icon';
import { TypeProfile } from '@/components/TypeProfile';
import { S } from '@/lib/strings';
import { DIMENSIONS } from '@/lib/hti';
import { TYPES, TYPE_MAP, onColor, textColor } from '@/lib/types';

export function TypeDetail({ code }: { code: string }) {
  const { t, locale } = useApp();
  const type = TYPE_MAP[code];
  const i = TYPES.indexOf(type);
  const prev = TYPES[(i + 15) % 16], next = TYPES[(i + 1) % 16];
  const fg = onColor(type.color);
  return (
    <>
      <Header />
      <main id="main" className="mx-auto max-w-4xl px-4 sm:px-6">
        <nav className="mb-3 flex items-center justify-between text-sm font-bold">
          <Link href="/types/" className="inline-flex items-center gap-1 rounded-full px-2 py-2 hover:bg-black/5 dark:hover:bg-white/10"><Icon glyph="view-back" size={22} />{t(S.allTypes)}</Link>
          <span className="text-muted">No. {String(type.no).padStart(2, '0')} / 16</span>
        </nav>
        <section className="relative overflow-hidden rounded-[32px] border-[3px] border-ink p-6 shadow-[0_8px_0_#1f2140] sm:p-10" style={{ background: type.color, color: fg }}>
          <div className="dots pointer-events-none absolute inset-0 opacity-15" aria-hidden />
          <div className="relative grid items-center gap-4 sm:grid-cols-[1fr_1.1fr]">
            <Critter code={code} label={`${t(type.name)} (${code})`} className="mx-auto aspect-square w-60 animate-pop sm:w-full" />
            <div className="text-center sm:text-left">
              <h1>
                <span className="block text-5xl font-bold tracking-[.12em] sm:text-7xl">{code}</span>
                <span className="hc-title mt-2 block text-4xl sm:text-5xl">{t(type.name)}</span>
                <span className="mt-1 block text-lg opacity-85">{locale === 'zh' ? type.name.en : type.name.zh}</span>
              </h1>
              <p className="mt-4 text-xl font-bold">{locale === 'zh' ? `「${t(type.tagline)}」` : `“${t(type.tagline)}”`}</p>
              <ul className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
                {DIMENSIONS.map((d, k) => (
                  <li key={d.id} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-sm font-bold text-ink">
                    {code[k]} · {t(code[k] === d.a ? d.aShort : d.bShort)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div className="mt-6"><TypeProfile type={type} /></div>

        <section className="card mt-5 p-6">
          <h2 className="hc-title text-2xl">{t(S.letters)}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {DIMENSIONS.map((d, k) => {
              const a = code[k] === d.a;
              return (
                <li key={d.id} className="flex gap-3">
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-xl text-xl font-bold" style={{ background: type.color, color: fg }}>{code[k]}</span>
                  <span><b>{t(a ? d.aName : d.bName)}</b><br /><span className="text-sm text-[var(--soft)]">{t(a ? d.aDesc : d.bDesc)}</span></span>
                </li>
              );
            })}
          </ul>
        </section>

        <nav className="mt-6 grid grid-cols-2 gap-3" aria-label="types">
          {[prev, next].map((ty, k) => (
            <Link key={ty.code} href={`/types/${ty.code}/`} className={`card flex items-center gap-3 p-3 ${k ? 'flex-row-reverse text-right' : ''}`}>
              <Critter code={ty.code} className="h-16 w-16 flex-none" />
              <span className="min-w-0">
                <span className="block text-xs text-muted">{t(k ? S.nextType : S.prevType)}</span>
                <span className="block font-bold" style={{ color: textColor(ty.color) }}>{ty.code}</span>
                <span className="block truncate text-sm">{t(ty.name)}</span>
              </span>
            </Link>
          ))}
        </nav>
        <div className="mt-8 text-center">
          <Link href="/quiz/" className="btn btn-red text-xl">{t(S.start)} <Icon glyph="view-forward" size={28} /></Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
