'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '@/components/Providers';
import { Edge } from '@/components/Edge';
import { Icon } from '@/components/Icon';
import { Assemble, type Spot } from '@/components/Assemble';
import { Kit } from '@/components/Kit';
import { Phrases } from '@/components/Phrases';
import { S, fmt } from '@/lib/strings';
import { QUESTIONS, QUESTION_COUNT, score, encodePct, type Answers } from '@/lib/hti';
import { backFiles, cardFiles } from '@/lib/cards';
import { renderer } from '@/lib/foil-render';
import { loadProgress, saveProgress, clearProgress, saveResult } from '@/lib/storage';

const empty = (): Answers => Array(QUESTION_COUNT).fill(null);

export function Quiz() {
  const { t, locale, setLocale } = useApp();
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(empty);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [picked, setPicked] = useState<0 | 1 | null>(null); // brief highlight before advancing
  const [done, setDone] = useState<Spot[] | null>(null); // finished: where the parts were at that moment
  const [ready, setReady] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null), win = useRef<HTMLElement>(null);
  const busy = useRef(false), soon = useRef<ReturnType<typeof setTimeout>>(undefined); // soon: what happens a moment after an answer
  const first = useRef(true);
  useEffect(() => () => clearTimeout(soon.current), []); // unless the visitor has left by then
  // Back from the result, and the browser has kept this page the way it was left: finished, with nothing more to come. Start again, like on any other visit.
  useEffect(() => {
    const show = (e: PageTransitionEvent) => { if (e.persisted && done && !soon.current) window.location.reload(); };
    window.addEventListener('pageshow', show);
    return () => window.removeEventListener('pageshow', show);
  }, [done]);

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
    const w = win.current!.getBoundingClientRect();
    setDone([...document.querySelectorAll('.kit-part')].map((el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, seen: r.bottom > w.top && r.top < w.bottom && r.right > w.left && r.left < w.right }; }));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    soon.current = setTimeout(() => { soon.current = undefined; router.push(`/result/${r.code}/?s=${encodePct(r.pct)}&reveal=1`); }, reduce ? 50 : 1450);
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
    soon.current = setTimeout(() => {
      setPicked(null);
      if (isLast && firstOpen === -1) { finish(next); return; } // still busy: from here on no key may change the answers
      busy.current = false;
      if (!isLast) { setDir(1); setIndex(index + 1); }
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
      const k = e.key.toLowerCase(), n = e.code.replace(/^(Digit|Numpad)/, ''); // n: the key itself, which on a Zhuyin keyboard types ㄅ, not 1
      if (k === '1' || k === 'a' || n === '1') { e.preventDefault(); choose(0); }
      else if (k === '2' || k === 'b' || n === '2') { e.preventDefault(); choose(1); }
      else if (k === 'arrowleft' || k === 'backspace') { e.preventDefault(); back(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose, back]);

  // the last question leaves two possible results: fetch both, so the new card is there when the parts have come together
  const last = index === QUESTION_COUNT - 1 && answers.slice(0, -1).every((a) => a !== null) ? [0, 1].map((c) => score([...answers.slice(0, -1), c] as Answers).code).join() : '';
  useEffect(() => {
    if (!last) return;
    const cards = [...new Set(last.split(','))];
    cards.forEach((code) => router.prefetch(`/result/${code}/`));
    // straight into the graphics memory, in the background; let go some time after the result page has taken over
    const files = [...cards.map((code) => cardFiles(code, locale, 'l')), backFiles(locale)], got = renderer().then((r) => ({ r, all: files.map((f) => r?.load(f, 4).then(() => f, () => null)) }));
    return () => { setTimeout(() => got.then(({ r, all }) => all.forEach((p) => p?.then((f) => { if (f) r?.free(f); }))), 6000); };
  }, [last, locale, router]);

  const q = QUESTIONS[index];
  const answered = answers.filter((a) => a !== null).length;

  const enter = { animation: `${dir > 0 ? 'qin' : 'qback'} .34s cubic-bezier(.2,.8,.2,1) both` };

  return (
    <div className="quiz field">
      <Edge />
      {ready && <Kit answers={answers} now={index} picked={picked !== null} win={win} />}
      <div className="quiz-top px-3 pb-2 pt-[max(8px,env(safe-area-inset-top))] sm:px-5">
        <div className="mx-auto flex max-w-2xl items-center gap-2 lg:max-w-5xl">
          {index > 0 ? (
            <button type="button" onClick={back} className="grid h-12 w-12 flex-none place-items-center" aria-label={t(S.back)}>
              <Icon glyph="view-back" size={38} />
            </button>
          ) : (
            <Link href="/" className="grid h-12 w-12 flex-none place-items-center" aria-label={t(S.exit)}>
              <Icon glyph="view-close" size={38} />
            </Link>
          )}
          <div className="cells flex-1" role="progressbar" aria-label={t(S.progressLabel)} aria-valuemin={0} aria-valuemax={QUESTION_COUNT} aria-valuenow={answered}>
            {answers.map((a, i) => <i key={i} data-on={a !== null || undefined} data-now={i === index || undefined} />)}
          </div>
          <span className="heavy w-[3.25rem] flex-none text-right text-lg tabular-nums" aria-hidden>{index + 1}/{QUESTION_COUNT}</span>
          <button type="button" onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')} className="h-12 flex-none px-2 font-bold"
            aria-label={t(S.lang)} lang={locale === 'zh' ? 'en' : 'zh-Hant-TW'}>
            {locale === 'zh' ? 'EN' : '中文'}
          </button>
        </div>
      </div>

      <div className="bench"><i ref={win} /></div>

      <main id="main" className="ask">
        <p className="sr-only" aria-live="polite">{fmt(t(S.of), { n: index + 1, total: QUESTION_COUNT })}</p>
        {ready && (
          <div className="ask-in">
            <div className="stack">
              <GhostPrompts />
              <div key={index} style={enter}><Prompt n={index + 1} head={headingRef}>{t(q.prompt)}</Prompt></div>
            </div>
            <div className="stack duel-box">
              <GhostOptions />
              {/* the two blocks stay where they are, only their words change */}
              <div className="duel" role="group" aria-label={t(q.prompt)}>
                {q.options.map((o, i) => {
                  const sel = picked === i || (picked === null && answers[index] === i);
                  return (
                    <button key={i} type="button" onClick={() => choose(i as 0 | 1)} aria-pressed={answers[index] === i} data-on={sel || undefined} className={`pick ${i ? 'duel-b' : 'duel-a'}`}>
                      <Option key={index} n={i + 1} on={sel} style={enter}>{t(o.text)}</Option>
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="mt-5 hidden text-center font-bold text-soft [@media(hover:hover)_and_(min-height:640px)]:sm:block">{t(S.keyHint)}</p>
          </div>
        )}
      </main>

      {/* the parts leave their frame and line up: the result page starts from this picture */}
      {done && (
        <div className="fixed inset-0 z-50 bg-[var(--hero)]" style={{ animation: 'appear .26s both' }} />
      )}
      {done && (
        <div className="fixed inset-y-0 left-0 z-50 w-screen overflow-hidden" role="status" aria-live="assertive">
          <Assemble from={done} />
          <p className="parts-label" style={{ animation: 'appear .3s .35s both' }}>{t(S.calculating)}</p>
        </div>
      )}
    </div>
  );
}

// every question, unseen, for the size of the longest: they never change while the questions go by
const GhostPrompts = memo(function GhostPrompts() {
  const { t } = useApp();
  return QUESTIONS.map((g) => <div key={g.id} className="ghost" aria-hidden><Prompt n={1}>{t(g.prompt)}</Prompt></div>);
});
const GhostOptions = memo(function GhostOptions() {
  const { t } = useApp();
  return QUESTIONS.map((g) => <div key={g.id} className="duel ghost" aria-hidden>{g.options.map((o, i) => <span key={i} className={`pick ${i ? 'duel-b' : 'duel-a'}`}><Option n={i + 1}>{t(o.text)}</Option></span>)}</div>);
});

function Prompt({ n, head, children }: { n: number; head?: React.Ref<HTMLHeadingElement>; children: string }) {
  const { t } = useApp(), Tag = head ? 'h1' : 'p';
  return (
    <>
      <p className="ask-n">{fmt(t(S.question), { n })}</p>
      <Tag ref={head} tabIndex={head ? -1 : undefined} className="ask-q"><Phrases>{children}</Phrases></Tag>
    </>
  );
}

function Option({ n, on, style, children }: { n: number; on?: boolean; style?: React.CSSProperties; children: string }) {
  return (
    <>
      <span className="pick-n">{on ? <Icon glyph="checkmark" size={48} /> : n}</span>
      <span className="text-balance" style={style}><Phrases>{children}</Phrases></span>
    </>
  );
}
