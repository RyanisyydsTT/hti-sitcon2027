'use client';
import Link from 'next/link';
import { useApp } from './Providers';
import { S } from '@/lib/strings';
import { asset } from '@/lib/site';

export function Footer() {
  const { t } = useApp();
  return (
    <footer className="mt-16 border-t border-[var(--line)] px-6 py-10 text-center text-sm text-[var(--soft)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset('/brand/hackClubLogoRed.svg')} alt="Hack Club" width={120} height={42} className="mx-auto mb-4 h-auto w-[120px]" />
      <p className="mx-auto max-w-xl">{t(S.disclaimer)}</p>
      <p className="mt-2">
        {t(S.madeBy)} · <a href="https://github.com/RyanisyydsTT/hti-sitcon2027" className="font-bold underline underline-offset-4">{t(S.source)}</a>
      </p>
      <nav className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 font-bold text-[var(--fg)]">
        <Link href="/">{t(S.home)}</Link>
        <Link href="/types/">{t(S.allTypes)}</Link>
        <a href="https://hackclub.com/">hackclub.com</a>
        <a href="https://sitcon.org/">SITCON</a>
      </nav>
    </footer>
  );
}
