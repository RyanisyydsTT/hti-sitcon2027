import { asset } from '@/lib/site';

/** Mascot for a hacker type, served as a static SVG (/critters/CODE.svg). Decorative unless `label` is given. */
export function Critter({ code, label, className, eager }: { code: string; label?: string; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={asset(`/critters/${code}.svg`)} alt={label ?? ''} aria-hidden={label ? undefined : true} width={240} height={240}
      loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} className={'block select-none object-contain ' + (className ?? '')} />
  );
}
