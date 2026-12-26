'use client';
import Link from 'next/link';
import { Outlined } from '@/components/Outlined';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '@/components/Providers';
import { Assemble } from '@/components/Assemble';
import { Edge, RED } from '@/components/Edge';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HeroCard } from '@/components/HeroCard';
import { Phrases } from '@/components/Phrases';
import { Icon } from '@/components/Icon';
import { Lines } from '@/components/Lines';
import { DimensionBars } from '@/components/DimensionBars';
import { TypeProfile } from '@/components/TypeProfile';
import { ShareStudio } from '@/components/ShareStudio';
import { TallyConsent } from '@/components/TallyConsent';
import { S } from '@/lib/strings';
import { decodePct, defaultPct, type Result } from '@/lib/hti';
import { tint } from '@/lib/look';
import { TYPE_MAP } from '@/lib/types';
import { clearProgress, loadResult, type SavedResult } from '@/lib/storage';

export function ResultView({ code }: { code: string }) {
  const { t, locale } = useApp();
  const router = useRouter();
  const type = TYPE_MAP[code];
  const [state, setState] = useState<{ mine: boolean; pct: Result['pct']; saved: SavedResult | null; reveal: boolean; covered: boolean } | null>(null);

  // before the first paint, or the page would show for a moment and give the result away before the reveal
  useLayoutEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const saved = loadResult();
    const fromUrl = decodePct(code, q.get('s'));
    const mine = !!saved && saved.code === code && (!fromUrl || fromUrl.join() === saved.pct.join());
    const pct = fromUrl ?? (mine ? saved!.pct : defaultPct(code));
    const reveal = q.get('reveal') === '1' && mine && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ mine, pct, saved: mine ? saved : null, reveal, covered: reveal });
  }, [code]);

  // The reveal plays once, so it goes out of the address, but only when all effects are through: after a full load Next takes over the history
  // in one of them, and with a change made before that the browser's Back button would lead nowhere.
  useEffect(() => {
    const id = setTimeout(() => {
      const q = new URLSearchParams(window.location.search);
      if (!q.has('reveal')) return;
      q.delete('reveal');
      const rest = q.toString();
      window.history.replaceState(null, '', window.location.pathname + (rest ? '?' + rest : ''));
    });
    return () => clearTimeout(id);
  }, [code]);

  const retake = () => { clearProgress(); router.push('/quiz/'); };

  return (
    <div style={tint(type.color)}>
      <Edge {...(state?.covered ? {} : RED)} />
      <Header />
      {state?.reveal && <Reveal code={code} onLeave={() => setState((s) => (s ? { ...s, covered: false } : s))} onDone={() => setState((s) => (s ? { ...s, reveal: false, covered: false } : s))} />}
      <main id="main">
        {/* hero */}
        <section data-under="first" className="field edge-bottom -mt-20 px-4 pb-[6.5rem] pt-24 text-center sm:pb-[calc(var(--cut)+5.5rem)]">
          <Lines />
          <p className="display text-[1.625rem] sm:text-4xl">{state ? t(state.mine ? S.youAre : S.theyAre) : '\u00a0'}</p>
          <div className="stand mt-4 sm:mt-9 lg:mt-6">
            {[code.slice(0, 2), code.slice(2)].map((two, k) => <Outlined silent key={k} className="giant">{two}</Outlined>)}
            <HeroCard code={code} hold={state?.covered} label={`${t(type.name)} (${code})`} className="slam card-fit" />
          </div>
          <h1 className="sr-only">{code} {t(type.name)} {locale === 'zh' ? type.name.en : type.name.zh}</h1>
          <p className="sr-only">{locale === 'zh' ? `「${t(type.tagline)}」` : `“${t(type.tagline)}”`}</p>
        </section>

        <div className="gut mx-auto max-w-4xl px-4 sm:px-6 lg:max-w-5xl">
          {state?.mine && state.saved && <StaffPanel at={state.saved.at} code={code} />}

          {state && !state.mine && (
            <section className="slab relative z-10 -mt-[4.5rem] flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:gap-5 sm:p-8 sm:text-left">
              <p className="heavy flex-1 text-xl sm:text-2xl"><Phrases>{t(S.sharedNote)}</Phrases></p>
              <Link href="/quiz/" className="btn btn-red min-h-16 px-8 text-xl max-sm:w-full sm:min-w-[15rem]">{t(S.takeQuiz)} <Icon glyph="view-forward" size={28} className="go" /></Link>
            </section>
          )}

          <div className="mt-12 grid gap-14 sm:mt-20 sm:gap-24">
            {state && (
              <section>
                <h2 className="display fit-h2">{t(state.mine ? S.scores : S.typicalScores)}</h2>
                <div className="mt-6 sm:mt-10"><DimensionBars code={code} pct={state.pct} color={type.color} animate /></div>
              </section>
            )}
            {state?.mine && <ShareStudio code={code} pct={state.pct} wait={state.reveal} />}
            <TypeProfile type={type} personal={!!state?.mine} />
            {state?.mine && <TallyConsent code={code} />}

            <nav className="grid grid-cols-2 gap-3 max-sm:[&>:nth-child(-n+2)]:col-span-2" aria-label="actions">
              <a href="https://hackclub.com/" className="btn btn-red min-h-16">{t(S.exploreHC)}<Icon glyph="view-forward" size={26} className="go" /></a>
              {state?.mine ? (
                <button type="button" onClick={() => document.getElementById('share-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="btn btn-dark min-h-16">
                  <Icon glyph="share" size={26} />{t(S.shareBtn)} / {t(S.download)}
                </button>
              ) : (
                <Link href="/quiz/" className="btn btn-dark min-h-16">{t(S.takeQuiz)}<Icon glyph="view-forward" size={26} className="go" /></Link>
              )}
              {state?.mine && <button type="button" onClick={retake} className="btn btn-ghost btn-half min-h-16"><Icon glyph="view-reload" size={26} />{t(S.retake)}</button>}
              <Link href="/types/" className={`btn btn-ghost min-h-16 ${state?.mine ? 'btn-half' : 'col-span-2'}`}><Icon glyph="grid" size={26} />{t(S.viewAll)}</Link>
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
    <section className="ticket relative z-10 -mt-[4.5rem] lg:-mt-24" aria-labelledby="staff-title">
      <div className="ticket-top">
        <h2 id="staff-title" className="display text-[clamp(1.25rem,6.3vw,1.75rem)] sm:text-[2.75rem] lg:text-[2.25rem]"><Phrases>{t(S.staffTitle)}</Phrases></h2>
        <Icon glyph="checkmark" size={64} className="ticket-check" />
        <p className="text-[1.0625rem] font-bold leading-snug sm:text-balance sm:text-xl"><Phrases flow>{t(S.staffBody)}</Phrases></p>
      </div>
      <div className="ticket-stub">
        <div className="min-w-0">
          <p className="display whitespace-nowrap text-[clamp(1.125rem,6vw,1.75rem)] tabular-nums sm:text-[2.75rem] lg:text-[1.625rem]" aria-hidden>{clock}</p>
          <p className="mt-1.5 flex flex-wrap gap-x-4 lg:mt-3 lg:flex-col text-[0.875rem] font-bold leading-normal text-[var(--slab-soft)] sm:text-base">
            <span className="max-sm:w-full"><Icon glyph="checkmark" size={24} className="-my-1 -ml-1 inline-block align-[-6px]" />{t(S.staffDone)}</span>
            <span>{t(S.completedAt)}{locale === 'zh' ? '：' : ': '}{when}</span>
          </p>
        </div>
        <span className="stamp display" aria-hidden>{code}<Icon glyph="checkmark" size={34} className="my-[-0.1em] h-[1.15em] w-[1.15em] max-[299px]:hidden" /></span>
      </div>
    </section>
  );
}

/** The parts of the quiz come together and the new card is there, face down; its four letters land, it turns over and goes to its place on the page.
 *  onLeave: it is about to arrive; onDone: it is gone. */
function Reveal({ code, onLeave, onDone }: { code: string; onLeave: () => void; onDone: () => void }) {
  const type = TYPE_MAP[code];
  const { t } = useApp();
  const [place, setPlace] = useState<HTMLElement | null>(null); // set: the parts are on their way to the card
  const [leaving, setLeaving] = useState(false);
  const card = useRef<HTMLDivElement>(null), calls = useRef({ onLeave, onDone });
  useEffect(() => { calls.current = { onLeave, onDone }; });

  // the first picture is the last one of the quiz, so it can wait until the card's pictures are there
  const start = useCallback(() => setPlace(card.current), []);
  useEffect(() => { const id = setTimeout(start, 2500); return () => clearTimeout(id); }, [start]);

  useEffect(() => {
    if (!place) return;
    // leaving: the card grows into the one on the page, which takes over at the same place and angle
    const fly = setTimeout(() => {
      const from = place.getBoundingClientRect(), to = document.querySelector('.stand > .foil-hero')?.getBoundingClientRect();
      setLeaving(true);
      if (!to) return;
      place.animate({ transform: ['none', `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(${to.width / from.width})`] }, { duration: FLIGHT, easing: 'cubic-bezier(.45,0,.15,1)', fill: 'forwards' });
      place.animate({ opacity: [1, 0] }, { delay: FLIGHT, duration: BLEND, fill: 'forwards' });
    }, SHOWN), a = setTimeout(() => calls.current.onLeave(), SHOWN + FLIGHT - 60), b = setTimeout(() => calls.current.onDone(), SHOWN + FLIGHT + BLEND + 30);
    return () => { clearTimeout(fly); clearTimeout(a); clearTimeout(b); };
  }, [place]);

  const skip = () => { calls.current.onLeave(); setTimeout(() => calls.current.onDone(), 60); }; // the card on the page needs a moment to draw
  const gone = leaving ? { animation: 'fadeout .16s both' } : undefined;
  return (
    <div className="fixed inset-y-0 left-0 z-50 w-screen cursor-pointer overflow-hidden" onClick={skip} role="presentation">
      <div className="absolute inset-0 bg-[var(--hero)]" style={leaving ? { animation: 'fadeout .36s .2s both' } : undefined} />
      <Assemble into={place} />
      <p className="parts-label" style={place ? { animation: 'fadeout .2s both' } : undefined}>{t(S.calculating)}</p>
      <div className={`absolute inset-0 grid place-items-center text-center ${place ? '' : 'invisible'}`}>
        <div>
          <div style={gone}>
            <p className="display text-[1.625rem] sm:text-4xl" style={place ? { animation: 'appear .3s .5s both' } : undefined}>{t(S.youAre)}</p>
            <div className="mt-5 flex justify-center gap-[0.12em] text-[5.25rem] sm:text-[8rem]">
              {code.split('').map((l, i) => (
                <span key={i} className="inline-block" style={place ? { animation: `letter .4s ${0.62 + i * 0.14}s cubic-bezier(.2,.9,.3,1) both` } : undefined}><Outlined>{l}</Outlined></span>
              ))}
            </div>
          </div>
          <div ref={card} className="mx-auto mt-8 w-[min(58vw,15rem,36dvh)] sm:w-[min(16rem,36dvh)]" style={place ? { animation: 'born .45s .36s cubic-bezier(.2,1.4,.4,1) both' } : undefined}>
            <HeroCard code={code} mode="deal" delay={1300} onReady={start} />
          </div>
          <p className="sr-only">{t(type.name)}</p>
        </div>
      </div>
    </div>
  );
}
const SHOWN = 2650, FLIGHT = 600, BLEND = 180; // ms
