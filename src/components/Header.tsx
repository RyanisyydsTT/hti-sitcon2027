'use client';
import Link from 'next/link';
import { useApp } from './Providers';
import { Icon } from './Icon';
import { S } from '@/lib/strings';
import { asset } from '@/lib/site';

export function Header({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t, theme, toggleTheme } = useApp();
  return (
    <header className="relative z-20 flex items-start justify-between px-4 sm:px-6">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-red focus:px-4 focus:py-2 focus:text-white">
        {t(S.skip)}
      </a>
      <a href="https://hackclub.com/" className="block origin-top-left transition-transform hover:-rotate-3" aria-label="Hack Club">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset('/brand/flag-orpheus-top.svg')} alt="" width={compact ? 112 : 140} height={compact ? 63 : 79} className="block h-auto" style={{ width: compact ? 112 : 140 }} />
      </a>
      <div className="mt-3 flex items-center gap-2">
        {!compact && (
          <Link href="/types/" className="hidden rounded-full px-3 py-2 text-sm font-bold hover:bg-black/5 sm:block dark:hover:bg-white/10">
            {t(S.allTypes)}
          </Link>
        )}
        <div role="group" aria-label={t(S.lang)} className="flex rounded-full bg-[var(--sunken)] p-1 shadow-[inset_0_0_0_1.5px_var(--line)]">
          {(['zh', 'en'] as const).map((l) => (
            <button
              key={l}
              type="button"
              lang={l === 'zh' ? 'zh-Hant-TW' : 'en'}
              aria-pressed={locale === l}
              onClick={() => setLocale(l)}
              className={`min-h-10 min-w-12 rounded-full px-3 text-sm font-bold transition-colors ${locale === l ? 'bg-red text-white' : 'text-[var(--soft)] hover:text-[var(--fg)]'}`}
            >
              {l === 'zh' ? '中文' : 'EN'}
            </button>
          ))}
        </div>
        <button type="button" onClick={toggleTheme} aria-label={t(S.theme)} title={t(S.theme)}
          className="grid h-11 w-11 place-items-center rounded-full bg-[var(--sunken)] shadow-[inset_0_0_0_1.5px_var(--line)] transition-transform hover:rotate-12">
          <Icon glyph={theme === 'dark' ? 'sun' : 'moon'} size={26} />
        </button>
      </div>
    </header>
  );
}
