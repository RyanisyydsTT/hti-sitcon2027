import { SITE_URL } from '@/lib/site';
import type { Metadata } from 'next';
import { Gallery } from './Gallery';
export const metadata: Metadata = { title: '16 種 Hacker Type｜All 16 Hacker Types', alternates: { canonical: `${SITE_URL}/types/` } };
export default function Page() { return <Gallery />; }
