'use client';
import Link from 'next/link';
import { useApp } from './Providers';
import { Phrases } from './Phrases';
import { S } from '@/lib/strings';
import { asset } from '@/lib/site';

/** `flush`: the section above already has the footer's colour, so no slanted edge in between. */
export function Footer({ flush = false }: { flush?: boolean }) {
  const { t } = useApp();
  return (
    <footer data-under="foot" className={`bg-[var(--foot)] px-5 pb-12 text-center text-[var(--slab-soft)] ${flush ? '-mt-px pt-6' : 'edge-top mt-14 pt-[calc(var(--cut)+44px)]'}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset('/brand/hackClubLogoRed.svg')} alt="Hack Club" width={150} height={53} className={`mx-auto mb-5 h-auto w-[150px] ${flush ? 'hidden' : ''}`} />
      <p className="mx-auto max-w-xl text-balance text-[0.9375rem]"><Phrases>{t(S.disclaimer)}</Phrases></p>
      <p className="mt-2 text-[0.9375rem]">
        <span className="inline-block text-balance">{t(S.madeBy)}</span><span className="max-sm:hidden"> · </span><br className="sm:hidden" /><a href="https://github.com/RyanisyydsTT/hti-sitcon2027" className="-my-2.5 inline-block whitespace-nowrap py-2.5 font-bold text-white underline underline-offset-4">{t(S.source)}</a>
      </p>
      <nav data-under="end" className="mt-3.5 flex flex-wrap justify-center gap-x-1 text-[0.9375rem] font-bold text-white sm:mt-4 sm:gap-x-2 sm:text-base">
        <Link className="px-2 py-2.5 underline-offset-[6px] hover:underline" href="/">{t(S.home)}</Link>
        <Link className="px-2 py-2.5 underline-offset-[6px] hover:underline" href="/types/">{t(S.allTypes)}</Link>
        <a className="px-2 py-2.5 underline-offset-[6px] hover:underline" href="https://hackclub.com/">hackclub.com</a>
        <a className="px-2 py-2.5 underline-offset-[6px] hover:underline" href="https://sitcon.org/">SITCON</a>
      </nav>
    </footer>
  );
}
