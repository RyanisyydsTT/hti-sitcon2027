import type { MetadataRoute } from 'next';
import { ALL_CODES } from '@/lib/hti';
import { SITE_URL } from '@/lib/site';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/types/`, priority: 0.8 },
    ...ALL_CODES.map((c) => ({ url: `${SITE_URL}/types/${c}/`, priority: 0.6 })),
  ];
}
