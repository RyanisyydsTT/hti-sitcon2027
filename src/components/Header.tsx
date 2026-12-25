'use client';
import Link from 'next/link';
import { useApp } from './Providers';
import { Icon } from './Icon';
import { S } from '@/lib/strings';
import { asset } from '@/lib/site';

/** `onField`: the header sits on a coloured field, so its controls take that field's text colour. */
export function Header({ compact = false, onField = false }: { compact?: boolean; onField?: boolean }) {
  const { locale, setLocale, t, theme, toggleTheme } = useApp();
  return (
    <header className="relative z-20 flex items-start justify-between px-4 sm:px-8" style={onField ? { color: 'var(--on)', ['--fg' as string]: 'var(--on)', ['--bg' as string]: 'var(--field)' } : undefined}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:font-bold focus:text-white">
        {t(S.skip)}
      </a>
      <a href="https://hackclub.com/" className="block origin-top-left transition-transform hover:-rotate-3" aria-label="Hack Club">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset('/brand/flag-orpheus-top.svg')} alt="" width={compact ? 112 : 140} height={compact ? 63 : 79} className="block h-auto" style={{ width: compact ? 112 : 140 }} />
      </a>
      <div className="mt-3 flex items-center gap-1 sm:gap-3">
        {!compact && (
          <Link href="/types/" className="hidden px-3 py-2 font-bold underline-offset-[6px] hover:underline sm:block">
            {t(S.allTypes)}
          </Link>
        )}
        <div role="group" aria-label={t(S.lang)} className="flex">
          {(['zh', 'en'] as const).map((l) => (
            <button
              key={l}
              type="button"
              lang={l === 'zh' ? 'zh-Hant-TW' : 'en'}
              aria-pressed={locale === l}
              onClick={() => setLocale(l)}
              className="tab min-h-11 min-w-13 px-3 text-[0.9375rem] font-bold"
            >
              {l === 'zh' ? '中文' : 'EN'}
            </button>
          ))}
        </div>
        <button type="button" onClick={toggleTheme} aria-label={t(S.theme)} title={t(S.theme)}
          className="grid h-11 w-11 place-items-center transition-transform hover:rotate-12">
          <Icon glyph={theme === 'dark' ? 'sun' : 'moon'} size={30} />
        </button>
      </div>
    </header>
  );
}
