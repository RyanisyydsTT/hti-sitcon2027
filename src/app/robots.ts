import type { MetadataRoute } from 'next';
import { SITE_URL, BASE } from '@/lib/site';
export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: `${BASE}/`, disallow: ['/og-render/', '/booth/', '/quiz/'].map((p) => BASE + p) }], sitemap: `${SITE_URL}/sitemap.xml` };
}
