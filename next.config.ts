import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Fully static site: deploy `out/` to Cloudflare Pages, Vercel, GitHub Pages, or any static host.
  output: 'export',
  // Set by the GitHub Pages workflow (e.g. "/hti-sitcon2027"); empty when served from a domain root.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
};

export default nextConfig;
