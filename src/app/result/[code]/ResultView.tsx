'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/Providers';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Critter } from '@/components/Critter';
import { Icon } from '@/components/Icon';
import { DimensionBars } from '@/components/DimensionBars';
import { TypeProfile } from '@/components/TypeProfile';
import { ShareStudio } from '@/components/ShareStudio';
import { TallyConsent } from '@/components/TallyConsent';
import { S } from '@/lib/strings';
import { decodePct, defaultPct, DIMENSIONS, type Result } from '@/lib/hti';
import { TYPE_MAP, onColor } from '@/lib/types';
import { clearProgress, loadResult, type SavedResult } from '@/lib/storage';

export function ResultView({ code }: { code: string }) {
  const { t, locale } = useApp();
  const router = useRouter();
  const type = TYPE_MAP[code];
  const [state, setState] = useState<{ mine: boolean; pct: Result['pct']; hasScores: boolean; saved: SavedResult | null; reveal: boolean } | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const saved = loadResult();
    const fromUrl = decodePct(code, q.get('s'));
    const mine = !!saved && saved.code === code && (!fromUrl || fromUrl.join() === saved.pct.join());
    const pct = fromUrl ?? (mine ? saved!.pct : defaultPct(code));
    const reveal = q.get('reveal') === '1' && mine && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ mine, pct, hasScores: !!fromUrl || mine, saved: mine ? saved : null, reveal });
    if (q.has('reveal')) { q.delete('reveal'); history.replaceState(null, '', `${location.pathname}${q.size ? '?' + q : ''}`); }
  }, [code]);

  const retake = () => { clearProgress(); router.push('/quiz/'); };
  const fg = onColor(type.color);

  return (
    <>
      <Header />
      {state?.reveal && <Reveal code={code} onDone={() => setState((s) => (s ? { ...s, reveal: false } : s))} />}
      <main id="main" className="mx-auto max-w-4xl px-4 pb-6 sm:px-6">
        {/* hero */}
        <section className="relative mt-2 overflow-hidden rounded-[32px] border-[3px] border-ink px-5 pb-8 pt-6 text-center shadow-[0_8px_0_#1f2140] sm:px-10"
          style={{ background: type.color, color: fg }}>
          <div className="dots pointer-events-none absolute inset-0 opacity-15" aria-hidden />
          <p className="relative text-sm font-bold uppercase tracking-widest opacity-90">
            {state && !state.mine ? t(S.theyAre) : t(S.youAre)}
          </p>
          <Critter code={code} label={`${t(type.name)} (${code})`} className="relative mx-auto mt-2 aspect-square w-60 animate-pop sm:w-72" />
          <h1 className="relative">
            <span className="flex justify-center gap-1.5 sm:gap-2" aria-label={code}>
              {code.split('').map((l, i) => (
                <span key={i} className="grid h-16 w-14 place-items-center rounded-2xl border-[3px] border-ink bg-white text-4xl font-bold text-ink shadow-[0_5px_0_#1f2140] sm:h-20 sm:w-16 sm:text-5xl"
                  style={{ animation: `flip .5s ${0.1 * i}s both` }} title={t(DIMENSIONS[i].a === l ? DIMENSIONS[i].aName : DIMENSIONS[i].bName)} aria-hidden>
                  {l}
                </span>
              ))}
            </span>
            <span className="hc-title mt-5 block text-4xl sm:text-5xl">{t(type.name)}</span>
            <span className="mt-1 block text-lg font-normal opacity-85">{locale === 'zh' ? type.name.en : type.name.zh}</span>
          </h1>
          <p className="relative mx-auto mt-4 max-w-xl text-xl font-bold">{locale === 'zh' ? `「${t(type.tagline)}」` : `“${t(type.tagline)}”`}</p>
        </section>

        {state?.mine && state.saved && <StaffPanel at={state.saved.at} code={code} />}

        {state && !state.mine && (
          <section className="mt-6 flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-red/60 bg-red/5 p-5 text-center sm:flex-row sm:text-left">
            <p className="flex-1 font-bold">{t(S.sharedNote)}</p>
            <Link href="/quiz/" className="btn btn-red">{t(S.takeQuiz)} <Icon glyph="view-forward" size={26} /></Link>
          </section>
        )}

        <div className="mt-6 grid gap-5">
          {state && (
            <section className="card p-6">
              <h2 className="hc-title text-2xl">{t(state.hasScores ? S.scores : S.typicalScores)}</h2>
              <div className="mt-5"><DimensionBars code={code} pct={state.pct} color={type.color} animate /></div>
            </section>
          )}
          {state?.mine && <ShareStudio code={code} pct={state.pct} />}
          <TypeProfile type={type} personal={!!state?.mine} />
          {state?.mine && <TallyConsent code={code} />}

          <nav className="card grid gap-3 p-5 sm:grid-cols-2" aria-label="actions">
            <a href="https://hackclub.com/" className="btn btn-red"><Icon glyph="view-forward" size={24} />{t(S.exploreHC)}</a>
            {state?.mine ? (
              <button type="button" onClick={() => document.getElementById('share-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="btn btn-dark">
                <Icon glyph="share" size={24} />{t(S.shareBtn)} / {t(S.download)}
              </button>
            ) : (
              <Link href="/quiz/" className="btn btn-dark"><Icon glyph="view-forward" size={24} />{t(S.takeQuiz)}</Link>
            )}
            <button type="button" onClick={retake} className="btn btn-ghost"><Icon glyph="view-reload" size={24} />{t(S.retake)}</button>
            <Link href="/types/" className="btn btn-ghost"><Icon glyph="grid" size={24} />{t(S.viewAll)}</Link>
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}

function StaffPanel({ at, code }: { at: number; code: string }) {
  const { t, locale } = useApp();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const when = new Date(at).toLocaleString(locale === 'zh' ? 'zh-TW' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const clock = new Date(now).toLocaleTimeString(locale === 'zh' ? 'zh-TW' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  return (
    <section className="relative mt-6 overflow-hidden rounded-3xl border-[3px] border-dashed border-green bg-green/10 p-5 sm:p-6" aria-labelledby="staff-title">
      <div className="flex items-start gap-4">
        <span className="grid h-14 w-14 flex-none place-items-center rounded-full bg-green text-white shadow-[0_4px_0_#1f9d7a]"><Icon glyph="checkmark" size={38} /></span>
        <div className="flex-1">
          <h2 id="staff-title" className="hc-title text-2xl">{t(S.staffTitle)}</h2>
          <p className="mt-1 font-bold">{t(S.staffBody)}</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--soft)]">
            <span>✓ {t(S.staffDone)}</span>
            <span>{t(S.completedAt)}：{when}</span>
            <span className="font-mono tabular-nums" aria-hidden>{clock}</span>
          </p>
        </div>
      </div>
      <span className="pointer-events-none mt-3 inline-block rounded-xl border-4 border-red px-3 py-1 text-xl font-bold tracking-widest text-red opacity-80 sm:absolute sm:right-5 sm:top-4 sm:mt-0"
        style={{ animation: 'stamp .6s .4s both' }} aria-hidden>
        {code} ✓
      </span>
    </section>
  );
}

function Reveal({ code, onDone }: { code: string; onDone: () => void }) {
  const type = TYPE_MAP[code];
  const { t } = useApp();
  useEffect(() => { const id = setTimeout(onDone, 3200); return () => clearTimeout(id); }, [onDone]);
  const bits = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return { dx: Math.cos(a) * (140 + (i % 3) * 50), dy: Math.sin(a) * (140 + (i % 4) * 40), rot: (i * 47) % 360,
      c: ['#ec3750', '#ff8c37', '#f1c40f', '#33d6a6', '#338eda', '#a633d6'][i % 6], s: i % 2 ? 'rounded-full' : 'rounded-sm' };
  });
  return (
    <div className="fixed inset-0 z-50 grid cursor-pointer place-items-center" style={{ background: type.color, animation: 'fadeout .5s 2.7s both' }}
      onClick={onDone} role="presentation">
      <div className="text-center" style={{ color: onColor(type.color) }}>
        <p className="text-lg font-bold opacity-80">{t(S.youAre)}</p>
        <div className="mt-3 flex justify-center gap-2">
          {code.split('').map((l, i) => (
            <span key={i} className="grid h-20 w-16 place-items-center rounded-2xl border-[3px] border-ink bg-white text-5xl font-bold text-ink shadow-[0_6px_0_#1f2140]"
              style={{ animation: `flip .45s ${0.25 + i * 0.3}s both` }}>{l}</span>
          ))}
        </div>
        <div className="relative mx-auto mt-6 h-56 w-56">
          {bits.map((b, i) => (
            <span key={i} className={`absolute left-1/2 top-1/2 h-4 w-4 ${b.s}`}
              style={{ background: b.c, ['--dx' as string]: `${b.dx}px`, ['--dy' as string]: `${b.dy}px`, ['--rot' as string]: `${b.rot}deg`, animation: `burst 1s 1.55s cubic-bezier(.1,.7,.3,1) both` }} />
          ))}
          <div style={{ animation: 'pop .6s 1.5s cubic-bezier(.3,1.5,.5,1) both' }}><Critter code={code} className="h-56 w-56" /></div>
        </div>
        <p className="hc-title mt-4 text-4xl" style={{ animation: 'rise .5s 1.9s both' }}>{t(type.name)}</p>
      </div>
    </div>
  );
}
