import { asset } from '@/lib/site';
import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'What’s Your Hacker Type? — Hack Club × SITCON 2027',
    short_name: 'Hacker Type',
    description: '16 種人格，無限種創作可能。16 personalities. Infinite things to build.',
    start_url: asset('/'), scope: asset('/'), display: 'standalone', background_color: '#ffffff', theme_color: '#ec3750', lang: 'zh-Hant-TW',
    icons: [
      { src: asset('/brand/icon-rounded.svg'), sizes: 'any', type: 'image/svg+xml' },
      { src: asset('/icons/icon-512.png'), sizes: '512x512', type: 'image/png' },
      { src: asset('/icons/apple-touch-icon.png'), sizes: '180x180', type: 'image/png' },
    ],
  };
}
