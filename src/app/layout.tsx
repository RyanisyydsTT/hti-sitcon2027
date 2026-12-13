import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers, THEME_SCRIPT } from '@/components/Providers';
import { SITE_URL, asset } from '@/lib/site';

const title = 'What’s Your Hacker Type? 你是哪種 Hacker？｜Hack Club × SITCON 2027';
const description = '16 種人格，無限種創作可能。15 題、2 分鐘，找出你的 Hacker Type！16 personalities. Infinite things to build.';

// Self-hosted fonts (base-path aware, so they also work on GitHub Pages project sites).
const ff = (fam: string, file: string, weight: string, style = 'normal') =>
  `@font-face{font-family:"${fam}";src:url("${asset('/fonts/' + file)}") format("woff2");font-weight:${weight};font-style:${style};font-display:swap}`;
const FONT_CSS = [
  ff('Phantom Sans', 'PhantomSans-Regular.woff2', '400'),
  ff('Phantom Sans', 'PhantomSans-Italic.woff2', '400', 'italic'),
  ff('Phantom Sans', 'PhantomSans-Bold.woff2', '700'),
  // jf open 粉圓 (SIL OFL 1.1), subset to the characters this app uses — see scripts/subset-font.py
  ff('HC Huninn', 'huninn-subset.woff2', '100 900'),
].join('');

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s｜What’s Your Hacker Type?' },
  description,
  applicationName: 'Hacker Type',
  keywords: ['Hack Club', 'SITCON 2027', 'hacker type', 'personality quiz', '人格測驗', '黑客松', 'maker'],
  openGraph: {
    type: 'website', siteName: 'What’s Your Hacker Type?', title, description, locale: 'zh_TW', alternateLocale: ['en_US'],
    images: [{ url: `${SITE_URL}/og/default.png`, width: 1200, height: 630, alt: 'What’s Your Hacker Type? — Hack Club × SITCON 2027' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [`${SITE_URL}/og/default.png`] },
  icons: { icon: [{ url: asset('/brand/icon-rounded.svg'), type: 'image/svg+xml' }], apple: asset('/icons/apple-touch-icon.png') },
  manifest: asset('/manifest.webmanifest'),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#17171d' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant-TW" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: FONT_CSS }} />
        <link rel="preload" href={asset('/fonts/PhantomSans-Bold.woff2')} as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href={asset('/fonts/huninn-subset.woff2')} as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body className="min-h-dvh overflow-x-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
