'use client';
import { useApp } from './Providers';
import { Outlined } from './Outlined';
import { Icon } from './Icon';
import { Phrases } from './Phrases';
import { S } from '@/lib/strings';
import { RESOURCES, type HackerType, onColor } from '@/lib/types';
import { asset } from '@/lib/site';

export function TypeProfile({ type, personal = false }: { type: HackerType; personal?: boolean }) {
  const { t, locale } = useApp();
  const c = type.color;
  return (
    <div className="grid gap-16 sm:gap-24">
      <section>
        <h2 className="display text-[2rem] sm:text-5xl">{t(S.about)}</h2>
        <p className="mt-5 text-lg leading-[1.8] sm:mt-7 sm:text-[1.375rem]">{t(type.description)}</p>
      </section>

      <div className="split">
        <section style={{ background: c, color: onColor(c) }}>
          <h2 className="display text-[1.75rem] sm:text-4xl">{t(S.strengths)}</h2>
          <ul className="mt-5 grid gap-3.5">
            {type.strengths[locale].map((s) => (
              <li key={s} className="heavy flex gap-2 text-lg sm:text-xl"><Icon glyph="checkmark" size={30} className="-ml-1.5" /><span><Phrases>{s}</Phrases></span></li>
            ))}
          </ul>
        </section>
        <section className="bg-[var(--slab)] text-white">
          <h2 className="display text-[1.75rem] sm:text-4xl">{t(S.challenges)}</h2>
          <ul className="mt-5 grid gap-3.5">
            {type.challenges[locale].map((s) => (
              <li key={s} className="heavy flex gap-2 text-lg sm:text-xl"><Icon glyph="important" size={30} className="-ml-1.5" /><span><Phrases>{s}</Phrases></span></li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <h2 className="display text-[2rem] sm:text-5xl">{t(S.projects)}</h2>
        <ol className="mt-7 grid gap-6 sm:mt-10 sm:grid-cols-3 sm:gap-8">
          {type.projects[locale].map((p, i) => (
            <li key={p} className="flex items-center gap-4 sm:flex-col sm:items-start">
              <Outlined className="num flex-none text-[3.75rem] sm:text-[5.5rem]">{String(i + 1)}</Outlined>
              <p className="heavy text-xl sm:text-[1.375rem]"><Phrases>{p}</Phrases></p>
            </li>
          ))}
        </ol>
      </section>

      <section className="slab overflow-hidden">
        <div className="p-6 pb-2 sm:p-10 sm:pb-4">
          <h2 className="display flex items-center gap-3 text-[1.75rem] sm:text-4xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset('/brand/icon-rounded.svg')} alt="" width={48} height={48} className="h-12 w-12 flex-none" />
            {t(S.resourcesTitle)}
          </h2>
          <p className="mt-5 text-[1.0625rem] text-[var(--slab-soft)] sm:text-lg">{t(S.hcLead)}</p>
          {personal && (
            <ul className="mt-3 grid gap-3 text-[1.0625rem] text-[var(--slab-soft)] sm:text-lg">
              <li>{t(S.hcByDim[type.code[0] as 'B' | 'E'])}</li>
              <li>{t(S.hcByDim[type.code[2] as 'I' | 'S'])}</li>
            </ul>
          )}
        </div>
        <ul className="grid px-3 pb-4 sm:grid-cols-3 sm:px-6 sm:pb-7">
          {type.resources.map((k) => {
            const r = RESOURCES[k];
            return (
              <li key={k}>
                <a href={r.url} className="group flex h-full flex-col rounded-[10px] p-3 transition-colors hover:bg-white/10 sm:p-4">
                  <span className="heavy flex items-center gap-2 text-xl sm:whitespace-nowrap sm:text-[1.125rem] lg:text-xl">
                    <Icon glyph={r.icon} size={32} className="-ml-1 text-red" /> {t(r.name)}
                    <Icon glyph="view-forward" size={24} className="ml-auto transition-transform group-hover:translate-x-1" />
                  </span>
                  <span className="mt-2 text-[var(--slab-soft)]">{t(r.desc)}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
