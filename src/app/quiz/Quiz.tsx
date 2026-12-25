'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '@/components/Providers';
import { Edge } from '@/components/Edge';
import { Icon } from '@/components/Icon';
import { HeroCard } from '@/components/HeroCard';
import { Phrases } from '@/components/Phrases';
import { ground, tint } from '@/lib/look';
import { TYPES } from '@/lib/types';
import { S, fmt } from '@/lib/strings';
import { QUESTIONS, QUESTION_COUNT, score, encodePct, type Answers } from '@/lib/hti';
import { loadProgress, saveProgress, clearProgress, saveResult } from '@/lib/storage';

const empty = (): Answers => Array(QUESTION_COUNT).fill(null);

export function Quiz() {
  const { t, locale, setLocale } = useApp();
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(empty);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [picked, setPicked] = useState<0 | 1 | null>(null); // brief highlight before advancing
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    const p = loadProgress();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (p) { setAnswers(p.answers); setIndex(p.index); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (first.current) { first.current = false; return; }
    headingRef.current?.focus({ preventScroll: true });
  }, [index, ready]);

  const finish = useCallback((final: Answers) => {
    const r = score(final);
    saveResult({ ...r, at: Date.now() });
    clearProgress();
    setDone(true);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => router.push(`/result/${r.code}/?s=${encodePct(r.pct)}&reveal=1`), reduce ? 50 : 1400);
  }, [router]);

  const choose = useCallback((choice: 0 | 1) => {
    if (busy.current || done) return;
    busy.current = true;
    const next = [...answers];
    next[index] = choice;
    setAnswers(next);
    setPicked(choice);
    const isLast = index === QUESTION_COUNT - 1;
    const firstOpen = next.findIndex((a) => a === null);
    saveProgress({ answers: next, index: isLast ? index : index + 1 });
    setTimeout(() => {
      setPicked(null);
      busy.current = false;
      if (!isLast) { setDir(1); setIndex(index + 1); }
      else if (firstOpen === -1) finish(next);
      else { setDir(-1); setIndex(firstOpen); }
    }, 260);
  }, [answers, index, done, finish]);

  const back = useCallback(() => {
    if (index === 0 || busy.current) return;
    setDir(-1);
    setIndex(index - 1);
    saveProgress({ answers, index: index - 1 });
  }, [index, answers]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === '1' || k === 'a') { e.preventDefault(); choose(0); }
      else if (k === '2' || k === 'b') { e.preventDefault(); choose(1); }
      else if (k === 'arrowleft' || k === 'backspace') { e.preventDefault(); back(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose, back]);

  const q = QUESTIONS[index];
  const answered = answers.filter((a) => a !== null).length;

  return (
    <div className="tint field flex min-h-dvh flex-col transition-colors duration-500" style={tint(TYPES[index].color)}>
      <i className="tone tone-round tone-low transition-colors duration-500" aria-hidden />
      <Edge light={done ? '#17171d' : ground(TYPES[index].color).bg} />
      {/* top bar */}
      <div className="sticky top-0 z-10 bg-[var(--field)] px-3 pb-2 pt-[max(8px,env(safe-area-inset-top))] transition-colors duration-500 sm:px-5">
        <div className="mx-auto flex max-w-2xl items-center gap-2">
          {index > 0 ? (
            <button type="button" onClick={back} className="grid h-12 w-12 flex-none place-items-center" aria-label={t(S.back)}>
              <Icon glyph="view-back" size={38} />
            </button>
          ) : (
            <Link href="/" className="grid h-12 w-12 flex-none place-items-center" aria-label={t(S.exit)}>
              <Icon glyph="view-close" size={38} />
            </Link>
          )}
          <div className="cells flex-1" role="progressbar" aria-label={t(S.progressLabel)} aria-valuemin={0} aria-valuemax={QUESTION_COUNT} aria-valuenow={done ? QUESTION_COUNT : answered}>
            {answers.map((a, i) => <i key={i} data-on={done || a !== null || undefined} data-now={i === index || undefined} />)}
          </div>
          <span className="heavy w-[3.25rem] flex-none text-right text-lg tabular-nums" aria-hidden>{index + 1}/{QUESTION_COUNT}</span>
          <button type="button" onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')} className="h-12 flex-none px-2 font-bold"
            aria-label={t(S.lang)} lang={locale === 'zh' ? 'en' : 'zh-Hant-TW'}>
            {locale === 'zh' ? 'EN' : '中文'}
          </button>
        </div>
      </div>

      <main id="main" className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-8 pt-4 sm:justify-center sm:px-5 sm:pb-16">
        <p className="sr-only" aria-live="polite">{fmt(t(S.of), { n: index + 1, total: QUESTION_COUNT })}</p>
        {ready && (
          <div key={index} className="flex flex-1 flex-col sm:flex-none" style={{ animation: `${dir > 0 ? 'qin' : 'qback'} .38s cubic-bezier(.2,.8,.2,1) both` }}>
            <p className="heavy flex items-center gap-2 text-xl"><Icon glyph={q.icon} size={38} />{fmt(t(S.question), { n: index + 1 })}</p>
            <h1 ref={headingRef} tabIndex={-1} className="heavy mt-3 text-[clamp(1.5rem,7vw,1.875rem)] outline-none sm:text-[2.75rem]"><Phrases>{t(q.prompt)}</Phrases></h1>

            <div className="duel mt-7 flex-1 sm:mt-9 sm:flex-none" role="group" aria-label={t(q.prompt)}>
              {q.options.map((o, i) => {
                const sel = picked === i || (picked === null && answers[index] === i);
                return (
                  <button key={i} type="button" onClick={() => choose(i as 0 | 1)} aria-pressed={answers[index] === i} data-on={sel || undefined}
                    className={`pick ${i ? 'duel-b' : 'duel-a'}`}>
                    <span className="pick-n">{sel ? <Icon glyph="checkmark" size={56} /> : i + 1}</span>
                    <span className="text-balance"><Phrases>{t(o.text)}</Phrases></span>
                  </button>
                );
              })}
            </div>
            <p className="mt-8 hidden text-center font-bold sm:block">{t(S.keyHint)}</p>
          </div>
        )}
      </main>

      {done && <Calculating label={t(S.calculating)} />}
    </div>
  );
}

function Calculating({ label }: { label: string }) {
  return (
    <div className="field hero-dark fixed inset-0 z-50 grid place-items-center" role="status" aria-live="assertive">
      <i className="tone tone-round" aria-hidden />
      <div className="text-center">
        <HeroCard code={SHUFFLE} mode="spin" className="mx-auto w-52 sm:w-60" />
        <p className="heavy mt-10 text-2xl">{label}</p>
      </div>
    </div>
  );
}
const SHUFFLE = ['BLSH', 'ECIP', 'ELIH', 'BCSP'];
