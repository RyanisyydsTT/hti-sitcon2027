'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useApp } from '@/components/Providers';
import { Critter } from '@/components/Critter';
import { Icon } from '@/components/Icon';
import { S, fmt } from '@/lib/strings';
import { TYPES, TYPE_MAP, textColor } from '@/lib/types';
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
    QRCode.toString(u, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1f2140', light: '#ffffff' } }).then(setQr);
  }, []);

  useEffect(() => {
    if (!STATS_URL) return;
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch(STATS_URL + '/stats', { cache: 'no-store' });
        const j = (await r.json()) as Stats;
        if (alive) { setStats(j); setError(false); }
      } catch { if (alive) setError(true); }
    };
    load();
    const id = setInterval(load, 10000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  // swap language every 20 s so both audiences can read it
  useEffect(() => {
    const id = setInterval(() => setLocale(locale === 'zh' ? 'en' : 'zh'), 20000);
    return () => clearInterval(id);
  }, [locale, setLocale]);

  const rows = TYPES.map((ty) => ({ ty, n: stats?.counts[ty.code] ?? 0 })).sort((a, b) => b.n - a.n || a.ty.no - b.ty.no);
  const max = Math.max(1, ...rows.map((r) => r.n));
  const top = stats && stats.total > 0 ? TYPE_MAP[rows[0].ty.code] : null;

  return (
    <main className="sketch-wash relative flex min-h-dvh flex-col overflow-hidden p-6 lg:p-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset('/stickers/background.webp')} alt="" aria-hidden className="sketch-img pointer-events-none absolute inset-x-0 bottom-0 w-full" />
      <button type="button" onClick={() => document.documentElement.requestFullscreen?.()} className="btn btn-ghost absolute right-4 top-4 z-10 min-h-10 px-4 py-1 text-sm">
        <Icon glyph="expand" size={20} />{t(S.fullscreen)}
      </button>
      <div className="relative grid flex-1 gap-8 lg:grid-cols-[minmax(320px,1fr)_2fr]">
        {/* left: identity + QR */}
        <section className="flex flex-col">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset('/brand/flag-orpheus-top.svg')} alt="Hack Club" width={180} height={101} className="-mt-6 h-auto w-[180px] lg:-mt-10" />
          <p className="mt-4 font-bold text-red">Hack Club × SITCON 2027</p>
          <h1 className="hc-title mt-1 text-5xl xl:text-6xl">What’s Your <span className="text-red">Hacker</span> Type?</h1>
          <p className="mt-2 text-xl text-[var(--soft)]">{t(S.tagline)}</p>
          <div className="mt-6 flex items-center gap-5">
            <div className="w-56 flex-none rounded-3xl border-[3px] border-ink bg-white p-3 shadow-[0_6px_0_#1f2140] xl:w-72 [&>svg]:h-auto [&>svg]:w-full"
              role="img" aria-label={`QR code: ${url}`} dangerouslySetInnerHTML={{ __html: qr }} />
            <div>
              <p className="text-2xl font-bold">{t(S.scanToPlay)}</p>
              <p className="mt-2 font-mono text-[var(--soft)]">{url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</p>
            </div>
          </div>
          {STATS_URL && (
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="card p-5">
                <p className="text-sm font-bold uppercase tracking-widest text-muted">{locale === 'zh' ? '參與人數' : 'Participants'}</p>
                <p className="mt-1 text-6xl font-bold tabular-nums">{stats?.total ?? '—'}</p>
                <p className="text-sm text-[var(--soft)]">{fmt(t(S.participants), { n: stats?.total ?? 0 })}</p>
              </div>
              <div className="card flex items-center gap-3 p-5">
                {top ? (
                  <>
                    <Critter code={top.code} className="h-20 w-20 flex-none animate-bob" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold uppercase tracking-widest text-muted">{t(S.mostCommon)}</p>
                      <p className="text-3xl font-bold">{top.code}</p>
                      <p className="truncate text-sm">{t(top.name)}</p>
                    </div>
                  </>
                ) : <p className="text-[var(--soft)]">{t(S.noData)}</p>}
              </div>
            </div>
          )}
        </section>

        {/* right: distribution or gallery */}
        <section className="card p-5 lg:p-7">
          {STATS_URL ? (
            <>
              <h2 className="hc-title text-2xl">{locale === 'zh' ? '16 種類型分布' : 'Distribution of the 16 types'}</h2>
              {error && <p className="mt-1 text-sm text-red">{t(S.tallyFail)}</p>}
              <ul className="mt-4 grid gap-1.5" aria-hidden>
                {rows.map(({ ty, n }, i) => (
                  <li key={ty.code} className="grid grid-cols-[2.5rem_4rem_1fr_3rem] items-center gap-2" title={`${ty.code} ${t(ty.name)}: ${n}`}>
                    <Critter code={ty.code} className="h-10 w-10" />
                    <span className="font-bold tracking-wider">{ty.code}</span>
                    <span className="relative h-6">
                      <span className="absolute inset-y-0 left-0 rounded-r transition-[width] duration-700"
                        style={{ width: `${(n / max) * 100}%`, minWidth: n ? 4 : 0, background: i === 0 && n ? '#ec3750' : 'var(--soft)', opacity: i === 0 && n ? 1 : 0.55 }} />
                    </span>
                    <span className="text-right font-bold tabular-nums">{n}</span>
                  </li>
                ))}
              </ul>
              <table className="sr-only">
                <caption>{locale === 'zh' ? '各類型人數' : 'Count per type'}</caption>
                <tbody>{rows.map(({ ty, n }) => <tr key={ty.code}><th>{ty.code} {t(ty.name)}</th><td>{n}</td></tr>)}</tbody>
              </table>
            </>
          ) : (
            <>
              <p className="mb-4 rounded-xl bg-[var(--sunken)] p-3 text-sm text-[var(--soft)]">{t(S.statsOff)}</p>
              <ul className="grid grid-cols-4 gap-3">
                {TYPES.map((ty) => (
                  <li key={ty.code} className="text-center">
                    <Critter code={ty.code} className="mx-auto aspect-square w-full max-w-36 animate-bob" />
                    <span className="block font-bold tracking-widest" style={{ color: textColor(ty.color) }}>{ty.code}</span>
                    <span className="block text-sm">{t(ty.name)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
