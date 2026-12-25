'use client';
import { useEffect, useRef } from 'react';
import { useApp } from './Providers';
import { cardFiles, cardImg } from '@/lib/cards';
import { mountFoil } from '@/lib/foil-stage';
import { TYPE_MAP } from '@/lib/types';

/** A character card. The picture is there from the start (and offline); the foil lights up on top once it has loaded. */
export function FoilCard({ code, className, eager, label }: { code: string; className?: string; eager?: boolean; label?: string }) {
  const { locale } = useApp();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => mountFoil(ref.current!, cardFiles(code, locale), (TYPE_MAP[code]?.no ?? 0) * 1.9), [code, locale]);
  return (
    <span ref={ref} className={'foil ' + (className ?? '')}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cardImg(code, locale)} alt={label ?? ''} aria-hidden={label ? undefined : true} width={504} height={704} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
      <canvas aria-hidden="true" />
    </span>
  );
}
