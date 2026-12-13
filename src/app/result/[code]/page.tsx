import { SITE_URL } from '@/lib/site';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_CODES, isCode } from '@/lib/hti';
import { TYPE_MAP } from '@/lib/types';
import { ResultView } from './ResultView';

export const dynamicParams = false;
export function generateStaticParams() { return ALL_CODES.map((code) => ({ code })); }

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const t = TYPE_MAP[code];
  if (!t) return {};
  const title = `${t.name.zh} ${t.name.en} (${code})`;
  const description = `${t.tagline.zh} ${t.tagline.en} — 你是哪種 Hacker？What’s your hacker type?`;
  const image = { url: `${SITE_URL}/og/${code}.png`, width: 1200, height: 630, alt: `${t.name.en} (${code})` };
  return {
    title, description,
    alternates: { canonical: `${SITE_URL}/types/${code}/` },
    openGraph: { title, description, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!isCode(code)) notFound();
  return <ResultView code={code} />;
}
