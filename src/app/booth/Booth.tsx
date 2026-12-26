'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useApp } from '@/components/Providers';
import { Critter } from '@/components/Critter';
import { Edge } from '@/components/Edge';
import { FoilCard } from '@/components/FoilCard';
import { Icon } from '@/components/Icon';
import { Lines } from '@/components/Lines';
import { Lockup } from '@/components/Lockup';
import { Phrases } from '@/components/Phrases';
import { S, fmt } from '@/lib/strings';
import { TYPES, TYPE_MAP } from '@/lib/types';
import { STATS_URL, shareOrigin, asset } from '@/lib/site';

type Stats = { total: number; counts: Record<string, number> };

export function Booth() {
  const { t, locale, setLocale } = useApp();
  const [qr, setQr] = useState('');
  const [url, setUrl] = useState('');
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const u = shareOrigin() + '/';
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(u);
    QRCode.toString(u, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#17171d', light: '#ffffff' } }).then(setQr);
  }, []);

  useEffect(() => {
    if (!STATS_URL) return;
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch(STATS_URL + '/stats', { cache: 'no-store' });
        const j = (await r.json()) as Partial<Stats>;
        if (!r.ok || typeof j.total !== 'number' || !j.counts) throw new Error(String(r.status));
        if (alive) { setStats({ total: j.total, counts: j.counts }); setError(false); }
      } catch { if (alive) setError(true); }
    };
    load();
    const id = setInterval(load, 10000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  // swap language every 20 s so both audiences can read it. Not remembered: the next quiz on this computer keeps its own language
  useEffect(() => {
    const id = setInterval(() => setLocale(locale === 'zh' ? 'en' : 'zh', false), 20000);
    return () => clearInterval(id);
  }, [locale, setLocale]);

  const rows = TYPES.map((ty) => ({ ty, n: stats?.counts[ty.code] ?? 0 })).sort((a, b) => b.n - a.n || a.ty.no - b.ty.no);
  const max = Math.max(1, ...rows.map((r) => r.n));
  const top = stats && stats.total > 0 ? TYPE_MAP[rows[0].ty.code] : null;

  // --u scales the whole screen with the monitor, so the QR code is never cut off
  return (
    <main className={`booth bigcard flex min-h-dvh flex-col ${STATS_URL ? 'booth-stats' : ''}`}>
      <Edge light="#ec3750" dark="#ec3750" />
      <div className="field hero flex flex-1 flex-col p-6 wide:p-[calc(2.5*var(--u))] wide:pr-0" style={{ borderRadius: 'clamp(12px, 1.6vw, 22px)' }}>
        <Lines className="booth-lines" />
        <button type="button" onClick={() => document.documentElement.requestFullscreen?.()} className="btn btn-dark absolute right-5 top-5 z-10 min-h-12 px-4 text-base">
          <Icon glyph="expand" size={24} />{t(S.fullscreen)}
        </button>
        <div className="grid flex-1 grid-rows-[auto_1fr] gap-10 wide:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] wide:grid-rows-none wide:gap-14">
          {/* left: identity + QR */}
          <section className="flex flex-col justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset('/brand/flag-orpheus-top.svg')} alt="Hack Club" width={280} height={158} className="booth-flag absolute left-6 top-0 h-auto w-[max(150px,calc(13*var(--u)))] wide:left-[calc(2.5*var(--u))]" />
            <p className="heavy mt-[calc(3rem+5*var(--u))] text-[max(1.25rem,calc(1.67*var(--u)))] wide:mt-[calc(4.5*var(--u))]">Hack Club × SITCON 2027</p>
            <h1 className="mt-[calc(1.6*var(--u))] pr-4 min-[700px]:max-w-[calc(47*var(--u))]">
              <span className="sr-only">What’s Your Hacker Type?</span>
              <Lockup />
            </h1>
            <p className="heavy mt-[calc(1.4*var(--u))] text-[max(1.25rem,calc(1.67*var(--u)))]">{t(S.tagline)}</p>
            <div className="slab mt-[calc(1.9*var(--u))] w-fit p-[max(1rem,calc(1.1*var(--u)))] min-[700px]:pr-[calc(2.4*var(--u))]">
              <div className="flex flex-wrap items-center gap-[calc(1rem+1.1*var(--u))] min-[700px]:flex-nowrap">
                <div className="w-[max(15rem,calc(18.5*var(--u)))] wide:w-[calc(17*var(--u))] flex-none rounded-[6px] bg-white p-1.5 [&>svg]:h-auto [&>svg]:w-full"
                  role="img" aria-label={`QR code: ${url}`} dangerouslySetInnerHTML={{ __html: qr }} />
                <div className="min-[700px]:w-[max(15.5rem,calc(19.5*var(--u)))]">
                  <p className="heavy text-[max(1.75rem,calc(2.2*var(--u)))]"><Phrases>{t(S.scanToPlay)}</Phrases></p>
                  <p className="mt-[calc(0.8*var(--u))] text-[max(1.125rem,calc(1.25*var(--u)))] font-bold">{url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</p>
                </div>
              </div>
              {STATS_URL && (
                <div className="mt-[max(1.25rem,calc(1.6*var(--u)))] grid gap-[calc(1.25rem+1.4*var(--u))] px-1.5 pb-1 min-[480px]:grid-cols-[auto_minmax(0,1fr)]">
                  <div>
                    <p className="heavy text-[max(0.9375rem,calc(1.25*var(--u)))]">{locale === 'zh' ? '參與人數' : 'Participants'}</p>
                    <p className="display mt-1 text-[max(3rem,calc(4.2*var(--u)))] tabular-nums">{stats?.total ?? '—'}</p>
                    <p className="mt-1 text-[max(0.875rem,calc(1.05*var(--u)))] font-bold">{fmt(t(S.participants), { n: stats?.total ?? 0 })}</p>
                  </div>
                  <div className="flex items-center gap-5">
                    {top ? (
                      <>
                        <FoilCard code={top.code} className="booth-top w-[max(5.5rem,calc(7*var(--u)))] flex-none" />
                        <div className="min-w-0">
                          <p className="heavy text-[max(0.9375rem,calc(1.25*var(--u)))]">{t(S.mostCommon)}</p>
                          <p className="display mt-1 text-[max(1.5rem,calc(2.2*var(--u)))]">{top.code}</p>
                          <p className="heavy text-balance text-[max(0.9375rem,calc(1.25*var(--u)))]">{t(top.name)}</p>
                        </div>
                      </>
                    ) : <p className="heavy text-[max(0.9375rem,calc(1.25*var(--u)))]"><Phrases>{t(S.noData)}</Phrases></p>}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* right: distribution or gallery */}
          {STATS_URL ? (
            <section className="booth-board slab my-auto p-6 wide:mr-[calc(2.5*var(--u))] wide:p-[calc(2*var(--u))]">
              <h2 className="display text-[max(1.75rem,calc(2.2*var(--u)))]">{locale === 'zh' ? '16 種類型分布' : 'Distribution of the 16 types'}</h2>
              {error && <p className="mt-2 font-bold text-red">{t(S.tallyFail)}</p>}
              <ul className="mt-[calc(1.2*var(--u))] grid gap-[calc(0.35*var(--u))]" aria-hidden>
                {rows.map(({ ty, n }) => (
                  <li key={ty.code} className="grid grid-cols-[2.75rem_5.5rem_1fr_3.5rem] items-center gap-3 text-[max(1rem,calc(1.15*var(--u)))]" title={`${ty.code} ${t(ty.name)}: ${n}`}>
                    <Critter code={ty.code} className="h-[max(1.75rem,calc(2.4*var(--u)))] w-11" />
                    <span className="display">{ty.code}</span>
                    <span className="relative h-[calc(1.9*var(--u))]">
                      <span className="absolute inset-y-0 left-0 transition-[width] duration-700"
                        style={{ width: `${(n / max) * 100}%`, minWidth: n ? 14 : 0, background: ty.color, clipPath: 'polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%)' }} />
                    </span>
                    <span className="display text-right tabular-nums">{n}</span>
                  </li>
                ))}
              </ul>
              <table className="sr-only">
                <caption>{locale === 'zh' ? '各類型人數' : 'Count per type'}</caption>
                <tbody>{rows.map(({ ty, n }) => <tr key={ty.code}><th>{ty.code} {t(ty.name)}</th><td>{n}</td></tr>)}</tbody>
              </table>
            </section>
          ) : (
            <section className="wall-window">
              {/* all 16, on three slanted columns that keep moving */}
              <div className="wall">
                {[TYPES.slice(0, 6), TYPES.slice(6, 11), TYPES.slice(11)].map((set, c) => (
                  <ul key={c}>
                    {[...set, ...set].map((ty, i) => <li key={i} aria-hidden={i >= set.length || undefined}><FoilCard code={ty.code} eager label={i < set.length ? `${ty.code} ${t(ty.name)}` : undefined} /></li>)}
                  </ul>
                ))}
              </div>
              {/* a note for whoever is setting the site up, not for the visitors */}
              {process.env.NODE_ENV !== 'production' && <p className="absolute bottom-2 right-4 z-10 max-w-sm bg-[var(--hero)] px-3 py-2 text-right text-sm font-bold wide:-bottom-6">{t(S.statsOff)}</p>}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
