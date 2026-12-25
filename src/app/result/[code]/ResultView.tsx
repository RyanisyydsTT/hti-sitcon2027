'use client';
import Link from 'next/link';
import { Outlined } from '@/components/Outlined';
import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '@/components/Providers';
import { Edge } from '@/components/Edge';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HeroCard } from '@/components/HeroCard';
import { Phrases } from '@/components/Phrases';
import { Icon } from '@/components/Icon';
import { DimensionBars } from '@/components/DimensionBars';
import { TypeProfile } from '@/components/TypeProfile';
import { ShareStudio } from '@/components/ShareStudio';
import { TallyConsent } from '@/components/TallyConsent';
import { S } from '@/lib/strings';
import { decodePct, defaultPct, type Result } from '@/lib/hti';
import { ground, tint } from '@/lib/look';
import { TYPE_MAP } from '@/lib/types';
import { clearProgress, loadResult, type SavedResult } from '@/lib/storage';

export function ResultView({ code }: { code: string }) {
  const { t, locale } = useApp();
  const router = useRouter();
  const type = TYPE_MAP[code];
  const [state, setState] = useState<{ mine: boolean; pct: Result['pct']; hasScores: boolean; saved: SavedResult | null; reveal: boolean; covered: boolean } | null>(null);

  // before the first paint, or the page would show for a moment and give the result away before the reveal
  useLayoutEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const saved = loadResult();
    const fromUrl = decodePct(code, q.get('s'));
    const mine = !!saved && saved.code === code && (!fromUrl || fromUrl.join() === saved.pct.join());
    const pct = fromUrl ?? (mine ? saved!.pct : defaultPct(code));
    const reveal = q.get('reveal') === '1' && mine && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ mine, pct, hasScores: !!fromUrl || mine, saved: mine ? saved : null, reveal, covered: reveal });
    if (q.has('reveal')) { q.delete('reveal'); history.replaceState(null, '', `${location.pathname}${q.size ? '?' + q : ''}`); }
  }, [code]);

  const retake = () => { clearProgress(); router.push('/quiz/'); };

  return (
    <div className="tint" style={tint(type.color)}>
      <Edge light={ground(type.color).bg} />
      <Header onField />
      {state?.reveal && <Reveal code={code} onLeave={() => setState((s) => (s ? { ...s, covered: false } : s))} onDone={() => setState((s) => (s ? { ...s, reveal: false, covered: false } : s))} />}
      <main id="main">
        {/* hero */}
        <section data-under="first" className="field edge-bottom -mt-20 px-4 pb-[calc(var(--cut)+5.5rem)] pt-28 text-center sm:pt-24">
          <i className="tone tone-round" aria-hidden />
          <p className="display text-[1.625rem] sm:text-4xl">{state && !state.mine ? t(S.theyAre) : t(S.youAre)}</p>
          <div className="stand mt-6 sm:mt-9">
            {[code.slice(0, 2), code.slice(2)].map((two, k) => <Outlined silent key={k} className="giant">{two}</Outlined>)}
            <HeroCard code={code} hold={state?.covered} label={`${t(type.name)} (${code})`} className="slam w-[min(76vw,19.5rem)] sm:w-[21.5rem]" />
          </div>
          <h1 className="sr-only">{code} {t(type.name)} {locale === 'zh' ? type.name.en : type.name.zh}</h1>
          <p className="sr-only">{locale === 'zh' ? `「${t(type.tagline)}」` : `“${t(type.tagline)}”`}</p>
        </section>

        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          {state?.mine && state.saved && <StaffPanel at={state.saved.at} code={code} />}

          {state && !state.mine && (
            <section className="slab relative z-10 -mt-[4.5rem] flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
              <p className="heavy flex-1 text-xl sm:text-2xl"><Phrases>{t(S.sharedNote)}</Phrases></p>
              <Link href="/quiz/" className="btn btn-red min-h-16 px-8 text-xl">{t(S.takeQuiz)} <Icon glyph="view-forward" size={28} className="go" /></Link>
            </section>
          )}

          <div className="mt-14 grid gap-16 sm:mt-20 sm:gap-24">
            {state && (
              <section>
                <h2 className="display text-[2rem] sm:text-5xl">{t(state.hasScores ? S.scores : S.typicalScores)}</h2>
                <div className="mt-7 sm:mt-10"><DimensionBars code={code} pct={state.pct} color={type.color} animate /></div>
              </section>
            )}
            {state?.mine && <ShareStudio code={code} pct={state.pct} wait={state.reveal} />}
            <TypeProfile type={type} personal={!!state?.mine} />
            {state?.mine && <TallyConsent code={code} />}

            <nav className="grid gap-3 sm:grid-cols-2" aria-label="actions">
              <a href="https://hackclub.com/" className="btn btn-red min-h-16"><Icon glyph="view-forward" size={26} />{t(S.exploreHC)}</a>
              {state?.mine ? (
                <button type="button" onClick={() => document.getElementById('share-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="btn btn-dark min-h-16">
                  <Icon glyph="share" size={26} />{t(S.shareBtn)} / {t(S.download)}
                </button>
              ) : (
                <Link href="/quiz/" className="btn btn-dark min-h-16"><Icon glyph="view-forward" size={26} />{t(S.takeQuiz)}</Link>
              )}
              <button type="button" onClick={retake} className="btn btn-ghost min-h-16"><Icon glyph="view-reload" size={26} />{t(S.retake)}</button>
              <Link href="/types/" className="btn btn-ghost min-h-16"><Icon glyph="grid" size={26} />{t(S.viewAll)}</Link>
            </nav>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

/** What visitors show at the booth: made to be recognised from across the table, with a running clock so a screenshot will not do. */
function StaffPanel({ at, code }: { at: number; code: string }) {
  const { t, locale } = useApp();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const when = new Date(at).toLocaleString(locale === 'zh' ? 'zh-TW' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const clock = new Date(now).toLocaleTimeString(locale === 'zh' ? 'zh-TW' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  return (
    <section className="ticket relative z-10 -mt-[4.5rem]" aria-labelledby="staff-title">
      <div className="ticket-top">
        <h2 id="staff-title" className="display text-[clamp(1.375rem,6.6vw,1.75rem)] sm:text-[2.75rem]"><Phrases>{t(S.staffTitle)}</Phrases></h2>
        <Icon glyph="checkmark" size={64} className="ticket-check" />
        <p className="text-[1.0625rem] font-bold leading-snug sm:text-xl"><Phrases>{t(S.staffBody)}</Phrases></p>
      </div>
      <div className="ticket-stub">
        <div className="min-w-0">
          <p className="display text-[1.75rem] tabular-nums sm:text-[2.75rem]" aria-hidden>{clock}</p>
          <p className="mt-1.5 flex flex-wrap gap-x-4 text-[0.9375rem] font-bold text-[var(--slab-soft)] sm:text-base">
            <span>✓ {t(S.staffDone)}</span>
            <span>{t(S.completedAt)}{locale === 'zh' ? '：' : ': '}{when}</span>
          </p>
        </div>
        <span className="stamp display" aria-hidden>{code} ✓</span>
      </div>
    </section>
  );
}

/** The new card is dealt over the page. onLeave: it starts to fade; onDone: it is gone. */
function Reveal({ code, onLeave, onDone }: { code: string; onLeave: () => void; onDone: () => void }) {
  const type = TYPE_MAP[code];
  const { t } = useApp();
  const [leaving, setLeaving] = useState(false);
  const card = useRef<HTMLDivElement>(null), calls = useRef({ onLeave, onDone });
  useEffect(() => { calls.current = { onLeave, onDone }; });
  useEffect(() => {
    // leaving: the card grows into the one on the page, which takes over at the same place and angle
    const fly = setTimeout(() => {
      const from = card.current?.getBoundingClientRect(), to = document.querySelector('.stand > .foil-hero')?.getBoundingClientRect();
      setLeaving(true);
      if (!from || !to) return;
      card.current!.animate({ transform: ['none', `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(${to.width / from.width})`] }, { duration: FLIGHT, easing: 'cubic-bezier(.45,0,.15,1)', fill: 'forwards' });
      card.current!.animate({ opacity: [1, 0] }, { delay: FLIGHT, duration: BLEND, fill: 'forwards' });
    }, 2850), a = setTimeout(() => calls.current.onLeave(), 2850 + FLIGHT - 60), b = setTimeout(() => calls.current.onDone(), 2850 + FLIGHT + BLEND + 30);
    return () => { clearTimeout(fly); clearTimeout(a); clearTimeout(b); };
  }, []);
  const skip = () => { calls.current.onLeave(); setTimeout(() => calls.current.onDone(), 60); }; // the card on the page needs a moment to draw
  return (
    <div className="tint fixed inset-0 z-50 grid cursor-pointer place-items-center overflow-hidden text-[var(--on)]" style={tint(type.color)} onClick={skip} role="presentation">
      <div className="field !absolute inset-0" style={leaving ? { animation: 'fadeout .36s .2s both' } : undefined} aria-hidden>
        <i className="tone tone-round" style={{ animation: 'closein 1.1s 1.1s cubic-bezier(.16,1,.3,1) both' }} />
      </div>
      <div className="relative text-center">
        <div style={leaving ? { animation: 'fadeout .16s both' } : undefined}>
          <p className="display text-[1.625rem] sm:text-4xl">{t(S.youAre)}</p>
          <div className="mt-5 flex justify-center gap-[0.12em] text-[5.25rem] sm:text-[8rem]">
            {code.split('').map((l, i) => (
              <span key={i} className="inline-block" style={{ animation: `letter .4s ${0.15 + i * 0.2}s cubic-bezier(.2,.9,.3,1) both` }}><Outlined>{l}</Outlined></span>
            ))}
          </div>
        </div>
        <div ref={card} className="mx-auto mt-8 w-52 sm:w-60" style={{ animation: 'land .9s .95s cubic-bezier(.16,1,.3,1) both' }}>
          <HeroCard code={code} mode="deal" delay={950} />
        </div>
        <p className="sr-only">{t(type.name)}</p>
      </div>
    </div>
  );
}
const FLIGHT = 600, BLEND = 180; // ms
