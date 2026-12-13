'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '@/components/Providers';
import { Icon } from '@/components/Icon';
import { Critter } from '@/components/Critter';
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
  const pct = Math.round(((done ? QUESTION_COUNT : answered) / QUESTION_COUNT) * 100);

  return (
    <div className="flex min-h-dvh flex-col">
      {/* top bar */}
      <div className="sticky top-0 z-10 bg-[var(--bg)]/90 px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))] backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          {index > 0 ? (
            <button type="button" onClick={back} className="grid h-11 w-11 flex-none place-items-center rounded-full bg-[var(--sunken)] shadow-[inset_0_0_0_1.5px_var(--line)]" aria-label={t(S.back)}>
              <Icon glyph="view-back" size={28} />
            </button>
          ) : (
            <Link href="/" className="grid h-11 w-11 flex-none place-items-center rounded-full bg-[var(--sunken)] shadow-[inset_0_0_0_1.5px_var(--line)]" aria-label={t(S.exit)}>
              <Icon glyph="view-close" size={28} />
            </Link>
          )}
          <div className="flex-1">
            <div className="h-3.5 overflow-hidden rounded-full bg-[var(--sunken)] shadow-[inset_0_0_0_1.5px_var(--line)]"
              role="progressbar" aria-label={t(S.progressLabel)} aria-valuemin={0} aria-valuemax={QUESTION_COUNT} aria-valuenow={done ? QUESTION_COUNT : answered}>
              <div className="h-full rounded-full bg-red transition-[width] duration-500 ease-out" style={{ width: `${Math.max(pct, 3)}%` }} />
            </div>
          </div>
          <span className="w-14 flex-none text-right font-bold tabular-nums" aria-hidden>{index + 1}/{QUESTION_COUNT}</span>
          <button type="button" onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')} className="h-11 flex-none rounded-full px-3 text-sm font-bold shadow-[inset_0_0_0_1.5px_var(--line)]"
            aria-label={t(S.lang)} lang={locale === 'zh' ? 'en' : 'zh-Hant-TW'}>
            {locale === 'zh' ? 'EN' : '中文'}
          </button>
        </div>
      </div>

      <main id="main" className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-10 pt-4">
        <p className="sr-only" aria-live="polite">{fmt(t(S.of), { n: index + 1, total: QUESTION_COUNT })}</p>
        {ready && (
          <div key={index} className="flex flex-1 flex-col" style={{ animation: `${dir > 0 ? 'qin' : 'qback'} .38s cubic-bezier(.2,.8,.2,1) both` }}>
            <div className="mt-2 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red text-white shadow-[0_4px_0_#b52539]"><Icon glyph={q.icon} size={30} /></span>
              <span className="text-sm font-bold uppercase tracking-widest text-muted">{fmt(t(S.question), { n: index + 1 })}</span>
            </div>
            <h1 ref={headingRef} tabIndex={-1} className="hc-title mt-4 text-[1.85rem] leading-tight outline-none sm:text-4xl">{t(q.prompt)}</h1>

            <div className="mt-7 grid gap-4" role="group" aria-label={t(q.prompt)}>
              {q.options.map((o, i) => {
                const sel = picked === i || (picked === null && answers[index] === i);
                return (
                  <button key={i} type="button" onClick={() => choose(i as 0 | 1)} aria-pressed={answers[index] === i}
                    className={`group flex min-h-24 w-full items-center gap-4 rounded-3xl border-[3px] p-5 text-left text-lg font-bold leading-snug transition-all duration-150 active:scale-[.98] sm:text-xl
                      ${sel ? 'border-red bg-red text-white shadow-[0_5px_0_#b52539]' : 'border-[var(--line)] bg-[var(--sheet)] shadow-[0_5px_0_var(--line)] hover:-translate-y-0.5 hover:border-red'}`}>
                    <span className={`grid h-10 w-10 flex-none place-items-center rounded-full text-base ${sel ? 'bg-white text-red' : 'bg-[var(--sunken)] text-[var(--soft)] shadow-[inset_0_0_0_2px_var(--line)] group-hover:text-red'}`}>
                      {sel ? <Icon glyph="checkmark" size={26} /> : i + 1}
                    </span>
                    <span>{t(o.text)}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-auto hidden pt-10 text-center text-sm text-muted sm:block">{t(S.keyHint)}</p>
          </div>
        )}
      </main>

      {done && <Calculating label={t(S.calculating)} />}
    </div>
  );
}

function Calculating({ label }: { label: string }) {
  const codes = ['BLSH', 'ECIP', 'ELIH', 'BCSP'];
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--bg)]" role="status" aria-live="assertive">
      <div className="text-center">
        <div className="relative mx-auto h-40 w-40">
          {codes.map((c, i) => (
            <div key={c} className="absolute inset-0" style={{ animation: `cycle 1.2s ${i * 0.3}s infinite both` }}>
              <Critter code={c} className="h-full w-full" />
            </div>
          ))}
        </div>
        <p className="mt-4 text-xl font-bold">{label}</p>
      </div>
    </div>
  );
}
