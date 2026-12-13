'use client';
import { useApp } from './Providers';
import { Icon } from './Icon';
import { S } from '@/lib/strings';
import { RESOURCES, type HackerType, textColor } from '@/lib/types';
import { asset } from '@/lib/site';

function Section({ title, icon, color, children }: { title: string; icon: string; color: string; children: React.ReactNode }) {
  return (
    <section className="card p-6">
      <h2 className="hc-title flex items-center gap-2 text-2xl">
        <span className="grid h-9 w-9 place-items-center rounded-xl text-white" style={{ background: color }}><Icon glyph={icon} size={24} /></span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function TypeProfile({ type, personal = false }: { type: HackerType; personal?: boolean }) {
  const { t, locale } = useApp();
  const c = type.color;
  return (
    <div className="grid gap-5">
      <Section title={t(S.about)} icon="person" color={c}>
        <p className="text-lg leading-relaxed">{t(type.description)}</p>
      </Section>
      <div className="grid gap-5 md:grid-cols-2">
        <Section title={t(S.strengths)} icon="bolt" color={c}>
          <ul className="space-y-2.5">
            {type.strengths[locale].map((s) => (
              <li key={s} className="flex gap-2"><Icon glyph="checkmark" size={24} className="mt-0.5 flex-none" /><span>{s}</span></li>
            ))}
          </ul>
        </Section>
        <Section title={t(S.challenges)} icon="flag" color={c}>
          <ul className="space-y-2.5">
            {type.challenges[locale].map((s) => (
              <li key={s} className="flex gap-2"><Icon glyph="important" size={24} className="mt-0.5 flex-none text-muted" /><span>{s}</span></li>
            ))}
          </ul>
        </Section>
      </div>
      <Section title={t(S.projects)} icon="idea" color={c}>
        <ol className="grid gap-3 sm:grid-cols-3">
          {type.projects[locale].map((p, i) => (
            <li key={p} className="rounded-2xl bg-[var(--sunken)] p-4 shadow-[inset_0_0_0_1.5px_var(--line)]">
              <span className="text-sm font-bold" style={{ color: textColor(c) }}>#{i + 1}</span>
              <p className="mt-1 font-bold leading-snug">{p}</p>
            </li>
          ))}
        </ol>
      </Section>
      <section className="card overflow-hidden">
        <div className="p-6">
          <h2 className="hc-title flex items-center gap-2 text-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset('/brand/icon-rounded.svg')} alt="" width={36} height={36} className="h-9 w-9" />
            {t(S.resourcesTitle)}
          </h2>
          <p className="mt-3 text-[var(--soft)]">{t(S.hcLead)}</p>
          {personal && (
            <ul className="mt-3 space-y-1 text-[var(--soft)]">
              <li>{t(S.hcByDim[type.code[0] as 'B' | 'E'])}</li>
              <li>{t(S.hcByDim[type.code[2] as 'I' | 'S'])}</li>
            </ul>
          )}
        </div>
        <ul className="grid border-t border-[var(--line)] sm:grid-cols-3">
          {type.resources.map((k) => {
            const r = RESOURCES[k];
            return (
              <li key={k} className="border-b border-[var(--line)] sm:border-b-0 sm:border-r last:border-0">
                <a href={r.url} className="group flex h-full flex-col p-5 transition-colors hover:bg-[var(--sunken)]">
                  <span className="flex items-center gap-2 font-bold">
                    <Icon glyph={r.icon} size={28} className="text-red" /> {t(r.name)}
                    <Icon glyph="view-forward" size={18} className="ml-auto text-muted transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <span className="mt-1.5 text-sm text-[var(--soft)]">{t(r.desc)}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
