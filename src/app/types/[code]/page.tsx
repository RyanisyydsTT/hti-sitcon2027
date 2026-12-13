import { SITE_URL } from '@/lib/site';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_CODES, isCode } from '@/lib/hti';
import { TYPE_MAP } from '@/lib/types';
import { TypeDetail } from './TypeDetail';

export const dynamicParams = false;
export function generateStaticParams() { return ALL_CODES.map((code) => ({ code })); }

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const t = TYPE_MAP[code];
  if (!t) return {};
  const title = `${code} ${t.name.zh}｜${t.name.en}`;
  const description = `${t.tagline.zh} ${t.description.zh.slice(0, 80)}…`;
  return {
    title, description,
    alternates: { canonical: `${SITE_URL}/types/${code}/` },
    openGraph: { title, description, images: [{ url: `${SITE_URL}/og/${code}.png`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${SITE_URL}/og/${code}.png`] },
  };
}

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!isCode(code)) notFound();
  return <TypeDetail code={code} />;
}
