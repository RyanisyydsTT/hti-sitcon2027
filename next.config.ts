import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Fully static site: deploy `out/` to Cloudflare Pages, Vercel, GitHub Pages, or any static host.
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
};

export default nextConfig;
