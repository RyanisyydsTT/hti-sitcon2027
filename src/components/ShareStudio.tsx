'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from './Providers';
import { Icon } from './Icon';
import { Phrases } from './Phrases';
import { S, fmt } from '@/lib/strings';
import { renderCard, canvasToBlob, type CardFormat } from '@/lib/card';
import { encodePct, type L, type Result } from '@/lib/hti';
import { TYPE_MAP } from '@/lib/types';
import { shareOrigin } from '@/lib/site';

async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}

const isPhone = () => typeof window !== 'undefined' && (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || matchMedia('(pointer: coarse)').matches);
/** The browser inside an app (LINE, Instagram, Threads, Facebook…; the last part: any other on an iPhone): it drops downloads without a word. */
const inApp = () => /\b(Line|Instagram|Barcelona|FBAN|FBAV|FB_IAB|wv)\b|iP(hone|ad|od)(?!.*Safari\/)/.test(navigator.userAgent);
const png = (blob: Blob, name: string) => new File([blob], name, { type: 'image/png' });
const sends = (file: File) => !!navigator.canShare?.({ files: [file] });

/** `wait`: the reveal is still playing, so the pictures are drawn after it (they take long enough to make it stutter). */
export function ShareStudio({ code, pct, wait = false }: { code: string; pct: Result['pct']; wait?: boolean }) {
  const { t, locale } = useApp();
  const type = TYPE_MAP[code];
  const [format, setFormat] = useState<CardFormat>('story');
  const [blobs, setBlobs] = useState<Partial<Record<CardFormat, { blob: Blob; url: string }>>>({});
  const [toast, setToast] = useState('');
  const [hold, setHold] = useState<{ url: string; ig?: boolean } | null>(null); // picture shown full-screen for press-and-hold; ig: on its way to Instagram
  const [failed, setFailed] = useState(false), [round, setRound] = useState(0); // round: goes up when the visitor wants another try
  const close = useRef<HTMLButtonElement>(null);
  const urls = useRef<string[]>([]), waited = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const home = shareOrigin() + '/';
  const resultLink = `${shareOrigin()}/result/${code}/?s=${encodePct(pct)}`;
  const caption = fmt(t(S.caption), { name: t(type.name), code, url: home });

  useEffect(() => {
    if (wait) { waited.current = true; return; }
    let cancelled = false;
    const pause = (ms: number) => new Promise<void>((ok) => setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(() => ok(), { timeout: 600 }) : ok()), ms));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBlobs({}); setFailed(false);
    (async () => {
      await pause(waited.current ? 1100 : 60); // after a reveal: let the page finish arriving
      for (const fm of ['story', 'post'] as CardFormat[]) {
        for (let n = 1; ; n++) {
          if (cancelled) return;
          try {
            const canvas = await renderCard({ code, pct, locale, url: home, format: fm });
            const blob = await canvasToBlob(canvas);
            if (cancelled) return;
            const u = URL.createObjectURL(blob);
            urls.current.push(u);
            setBlobs((b) => ({ ...b, [fm]: { blob, url: u } }));
            break;
          } catch (e) {
            console.error(e);
            if (cancelled) return;
            if (n === 4) { setFailed(true); return; }
            await pause(n * 1200); // a file did not arrive: the line may be back in a moment
          }
        }
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, pct.join(), locale, wait, round]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  // the press-and-hold screen can also be left with Esc, and then the focus goes back to where it was
  useEffect(() => {
    if (!hold) return;
    const from = document.activeElement as HTMLElement | null, key = (e: KeyboardEvent) => { if (e.key === 'Escape') setHold(null); };
    close.current?.focus({ preventScroll: true });
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); from?.focus({ preventScroll: true }); };
  }, [hold]);

  const say = useCallback((m: string) => {
    setToast(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), Math.max(3500, m.length * 90));
  }, []);

  const current = blobs[format];
  const fileName = `hacker-type-${code}-${format === 'story' ? '1080x1920' : '1080x1080'}.png`;

  const download = useCallback((note: L = S.downloaded) => {
    if (!current) return;
    if (inApp()) { setHold({ url: current.url }); return; }
    const a = document.createElement('a');
    a.href = current.url; a.download = fileName;
    document.body.appendChild(a); a.click(); a.remove();
    say(t(note));
  }, [current, fileName, say, t]);

  const share = useCallback(async () => {
    if (!current) return;
    const file = png(current.blob, fileName);
    if (!sends(file)) { if (isPhone()) setHold({ url: current.url }); else download(S.shareFallback); return; }
    try { await navigator.share({ files: [file], title: 'What’s Your Hacker Type?', text: caption }); } catch (e) {
      if ((e as Error).name !== 'AbortError') download(S.shareFallback);
    }
  }, [current, fileName, caption, download]);

  // Instagram: web pages can't open the Stories composer directly, but the system share sheet can hand
  // Instagram the 9:16 image. Share the file alone (adding text hides Instagram on some phones) and put
  // the result link on the clipboard first, ready for a Link sticker.
  const shareToIG = useCallback(async () => {
    const story = blobs.story;
    if (!story) return;
    setFormat('story');
    const file = png(story.blob, `hacker-type-${code}-1080x1920.png`);
    const canFiles = sends(file);
    void copyText(resultLink); // don't await: keep the user gesture for navigator.share
    if (canFiles) {
      say(t(S.igHint));
      try { await navigator.share({ files: [file] }); say(t(S.igHint)); } catch (e) {
        if ((e as Error).name !== 'AbortError') setHold({ url: story.url, ig: true });
      }
    } else if (isPhone()) {
      setHold({ url: story.url, ig: true }); // in-app browsers (IG, LINE…) can't share files: press-and-hold works everywhere
    } else {
      const a = document.createElement('a');
      a.href = story.url; a.download = file.name;
      document.body.appendChild(a); a.click(); a.remove();
      say(t(S.igDesktop));
    }
  }, [blobs.story, code, resultLink, say, t]);

  return (
    <section aria-labelledby="share-title">
      <h2 id="share-title" className="display fit-h2 scroll-mt-6">{t(S.shareTitle)}</h2>
      <p className="mt-3 text-lg text-soft max-sm:text-[1.0625rem] max-sm:leading-normal"><Phrases>{t(S.shareSub)}</Phrases></p>

      <div className="mt-5 grid gap-5 md:mt-7 md:grid-cols-[22rem_minmax(0,1fr)] md:gap-8 lg:gap-10">
        <div>
      <div role="group" aria-label="format" className="tabs">
        {(['story', 'post'] as const).map((fm) => (
          <button key={fm} type="button" aria-pressed={format === fm} onClick={() => setFormat(fm)} className="tab min-h-13 px-3 text-base font-bold">
            {t(fm === 'story' ? S.story : S.post)}
          </button>
        ))}
      </div>

        <div className="stage">
          <div className={`relative grid flex-none place-items-center overflow-hidden rounded-[10px] bg-[var(--sunken)] ${format === 'story' ? 'aspect-[9/16] w-[12.75rem]' : 'aspect-square w-[min(74vw,18rem)]'}`}>
            {current ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.url} alt={fmt(t(S.cardAlt), { name: t(type.name), code })} className="in h-full w-full object-contain" />
            ) : (
              <div className="grid justify-items-center gap-4 p-4 text-center">
                <span className="font-bold text-soft" role="status">{failed ? <Phrases>{t(S.cardFailed)}</Phrases> : t(S.generating)}</span>
                {failed && <button type="button" onClick={() => setRound((r) => r + 1)} className="btn btn-dark min-h-12 px-4 text-base">{t(S.tryAgain)}</button>}
              </div>
            )}
          </div>
          <p className={`px-3 text-balance text-center text-[0.875rem] leading-normal text-soft md:hidden ${failed ? 'invisible' : ''}`}>{t(S.holdTip)}</p>
        </div>
        </div>
        <div className="grid w-full content-between gap-3">
          <button type="button" onClick={shareToIG} disabled={!blobs.story} className="btn btn-red min-h-[4.5rem] px-3 text-[clamp(1.0625rem,5.2vw,1.25rem)]">
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
            {t(S.igBtn)}
          </button>
          <button type="button" onClick={share} disabled={!current} className="btn btn-dark min-h-16 px-3 text-[clamp(1rem,4.7vw,1.125rem)]"><Icon glyph="share" size={28} />{t(S.shareBtn)}</button>
          <button type="button" onClick={() => download()} disabled={!current} className="btn btn-dark min-h-16 px-3 text-[clamp(1rem,4.7vw,1.125rem)]"><Icon glyph="download" size={28} />{t(S.download)}</button>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={async () => say((await copyText(resultLink)) ? t(S.copied) : resultLink)} className={`btn btn-ghost px-2 ${locale === 'zh' ? 'text-base' : 'gap-1 text-[0.9375rem]'}`}><Icon glyph="link" size={24} />{t(S.copyLink)}</button>
            <button type="button" onClick={async () => say((await copyText(caption)) ? t(S.copied) : caption)} className={`btn btn-ghost px-2 ${locale === 'zh' ? 'text-base' : 'gap-1 text-[0.9375rem]'}`}><Icon glyph="copy" size={24} />{t(S.copyCaption)}</button>
          </div>
          <div className="mt-1 rounded-[10px] border-2 border-[var(--sunken)] px-4 py-3 text-[0.9375rem] leading-relaxed text-soft">{caption.split('\n').filter(Boolean).map((line) => <p key={line} className="[overflow-wrap:anywhere]">{line}</p>)}</div>
        </div>
      </div>
      {hold && (
        <div role="dialog" aria-modal="true" aria-labelledby="hold-title" onClick={() => setHold(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-ink p-5 text-white">
          <h3 id="hold-title" className="display text-center text-[1.75rem]">{t(hold.ig ? S.holdTitle : S.saveTitle)}</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hold.url} alt={fmt(t(S.cardAlt), { name: t(type.name), code })} onClick={(e) => e.stopPropagation()}
            className="max-h-[56vh] w-auto max-w-full rounded-[10px] [-webkit-touch-callout:default] [user-select:auto]" />
          <p className="max-w-sm whitespace-pre-line text-center font-bold leading-relaxed">{t(hold.ig ? S.holdSteps : S.saveSteps)}</p>
          <button ref={close} type="button" onClick={() => setHold(null)} className="btn btn-white min-w-36">{t(S.close)}</button>
        </div>
      )}
      <p role="status" aria-live="polite" className={`fixed bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-[10px] bg-[#f1c40f] px-5 py-3.5 text-center font-bold text-ink transition-all ${toast ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}>
        {toast}
      </p>
    </section>
  );
}
