'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from './Providers';
import { Icon } from './Icon';
import { S, fmt } from '@/lib/strings';
import { renderCard, canvasToBlob, type CardFormat } from '@/lib/card';
import { encodePct, type Result } from '@/lib/hti';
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

export function ShareStudio({ code, pct }: { code: string; pct: Result['pct'] }) {
  const { t, locale } = useApp();
  const type = TYPE_MAP[code];
  const [format, setFormat] = useState<CardFormat>('story');
  const [blobs, setBlobs] = useState<Partial<Record<CardFormat, { blob: Blob; url: string }>>>({});
  const [toast, setToast] = useState('');
  const [hold, setHold] = useState<string | null>(null); // image URL shown full-screen for press-and-hold
  const urls = useRef<string[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const home = shareOrigin() + '/';
  const resultLink = `${shareOrigin()}/result/${code}/?s=${encodePct(pct)}`;
  const caption = fmt(t(S.caption), { name: t(type.name), code, url: home });

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBlobs({});
    (async () => {
      for (const fm of ['story', 'post'] as CardFormat[]) {
        try {
          const canvas = await renderCard({ code, pct, locale, url: home, format: fm });
          const blob = await canvasToBlob(canvas);
          if (cancelled) return;
          const u = URL.createObjectURL(blob);
          urls.current.push(u);
          setBlobs((b) => ({ ...b, [fm]: { blob, url: u } }));
        } catch (e) { console.error(e); }
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, pct.join(), locale]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const say = useCallback((m: string) => {
    setToast(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), Math.max(3500, m.length * 90));
  }, []);

  const current = blobs[format];
  const fileName = `hacker-type-${code}-${format === 'story' ? '1080x1920' : '1080x1080'}.png`;

  const download = useCallback(() => {
    if (!current) return;
    const a = document.createElement('a');
    a.href = current.url; a.download = fileName;
    document.body.appendChild(a); a.click(); a.remove();
    say(t(S.downloaded));
  }, [current, fileName, say, t]);

  const share = useCallback(async () => {
    if (!current) return;
    const file = new File([current.blob], fileName, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'What’s Your Hacker Type?', text: caption }); } catch (e) {
        if ((e as Error).name !== 'AbortError') { download(); say(t(S.shareFallback)); }
      }
    } else if (isPhone()) {
      setHold(current.url);
    } else {
      download();
      say(t(S.shareFallback));
    }
  }, [current, fileName, caption, download, say, t]);

  // Instagram: web pages can't open the Stories composer directly, but the system share sheet can hand
  // Instagram the 9:16 image. Share the file alone (adding text hides Instagram on some phones) and put
  // the result link on the clipboard first, ready for a Link sticker.
  const shareToIG = useCallback(async () => {
    const story = blobs.story;
    if (!story) return;
    setFormat('story');
    const file = new File([story.blob], `hacker-type-${code}-1080x1920.png`, { type: 'image/png' });
    const canFiles = navigator.canShare?.({ files: [file] });
    void copyText(resultLink); // don't await: keep the user gesture for navigator.share
    if (canFiles) {
      say(t(S.igHint));
      try { await navigator.share({ files: [file] }); say(t(S.igHint)); } catch (e) {
        if ((e as Error).name !== 'AbortError') setHold(story.url);
      }
    } else if (isPhone()) {
      setHold(story.url); // in-app browsers (IG, LINE…) can't share files: press-and-hold works everywhere
    } else {
      const a = document.createElement('a');
      a.href = story.url; a.download = file.name;
      document.body.appendChild(a); a.click(); a.remove();
      say(t(S.igDesktop));
    }
  }, [blobs.story, code, resultLink, say, t]);

  return (
    <section className="card p-5 sm:p-7" aria-labelledby="share-title">
      <h2 id="share-title" className="hc-title flex items-center gap-2 text-2xl"><Icon glyph="share" size={30} className="text-red" />{t(S.shareTitle)}</h2>
      <p className="mt-1 text-[var(--soft)]">{t(S.shareSub)}</p>

      <div role="group" aria-label="format" className="mt-4 inline-flex rounded-full bg-[var(--sunken)] p-1 shadow-[inset_0_0_0_1.5px_var(--line)]">
        {(['story', 'post'] as const).map((fm) => (
          <button key={fm} type="button" aria-pressed={format === fm} onClick={() => setFormat(fm)}
            className={`min-h-10 rounded-full px-4 text-sm font-bold ${format === fm ? 'bg-[var(--fg)] text-[var(--bg)]' : 'text-[var(--soft)]'}`}>
            {t(fm === 'story' ? S.story : S.post)}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-col items-center gap-6 md:flex-row md:items-start">
        <div className="flex flex-none flex-col items-center gap-2">
        <div className={`relative grid flex-none place-items-center overflow-hidden rounded-2xl bg-[var(--sunken)] ${format === 'story' ? 'aspect-[9/16] w-56 sm:w-64' : 'aspect-square w-72 sm:w-80'}`}>
          {current ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current.url} alt={fmt(t(S.cardAlt), { name: t(type.name), code })} className="h-full w-full object-contain animate-pop" />
          ) : (
            <span className="p-4 text-center text-sm text-muted" role="status">{t(S.generating)}</span>
          )}
        </div>
        <p className="text-center text-xs text-muted md:hidden">{t(S.holdTip)}</p>
        </div>
        <div className="grid w-full gap-3">
          <button type="button" onClick={shareToIG} disabled={!blobs.story}
            className="btn text-lg text-white shadow-[0_6px_0_#8a2a6e] [background:linear-gradient(45deg,#f9ce34,#ee2a7b_45%,#6228d7)]">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
            {t(S.igBtn)}
          </button>
          <button type="button" onClick={share} disabled={!current} className="btn btn-red text-lg"><Icon glyph="share" size={26} />{t(S.shareBtn)}</button>
          <button type="button" onClick={download} disabled={!current} className="btn btn-dark"><Icon glyph="download" size={26} />{t(S.download)}</button>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={async () => say((await copyText(resultLink)) ? t(S.copied) : resultLink)} className="btn btn-ghost px-3 text-sm"><Icon glyph="link" size={22} />{t(S.copyLink)}</button>
            <button type="button" onClick={async () => say((await copyText(caption)) ? t(S.copied) : caption)} className="btn btn-ghost px-3 text-sm"><Icon glyph="copy" size={22} />{t(S.copyCaption)}</button>
          </div>
          <pre className="whitespace-pre-wrap rounded-2xl bg-[var(--sunken)] p-4 font-sans text-sm text-[var(--soft)] shadow-[inset_0_0_0_1.5px_var(--line)]">{caption}</pre>
        </div>
      </div>
      {hold && (
        <div role="dialog" aria-modal="true" aria-labelledby="hold-title" onClick={() => setHold(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-[#17171d]/95 p-5 text-white backdrop-blur-sm">
          <h3 id="hold-title" className="hc-title text-2xl">{t(S.holdTitle)}</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hold} alt={fmt(t(S.cardAlt), { name: t(type.name), code })} onClick={(e) => e.stopPropagation()}
            className="max-h-[58vh] w-auto max-w-full rounded-2xl shadow-2xl [-webkit-touch-callout:default] [user-select:auto]" />
          <p className="max-w-sm whitespace-pre-line text-center text-base leading-relaxed">{t(S.holdSteps)}</p>
          <button type="button" onClick={() => setHold(null)} className="btn btn-ghost min-w-32 bg-white text-ink">{t(S.close)}</button>
        </div>
      )}
      <p role="status" aria-live="polite" className={`fixed bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-full bg-[var(--fg)] px-5 py-3 text-center text-sm font-bold text-[var(--bg)] shadow-lg transition-all ${toast ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}>
        {toast}
      </p>
    </section>
  );
}
