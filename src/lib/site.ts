/** Sub-path the site is served under, e.g. "/hti-sitcon2027" on GitHub Pages project sites ("" at a domain root). */
export const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '');
/** Prefix a root-relative public asset path with the base path. */
export const asset = (p: string) => BASE + p;
/** Public URL (origin + base path) used for metadata/OG tags. Set NEXT_PUBLIC_SITE_URL in production (see README). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000' + BASE).replace(/\/$/, '');
/** Optional anonymous-stats endpoint for booth mode (stats-worker/). Empty = disabled. */
export const STATS_URL = (process.env.NEXT_PUBLIC_STATS_URL || '').replace(/\/$/, '');
/** Site root people share (no trailing slash): the live origin + base path in the browser, SITE_URL otherwise. */
export const shareOrigin = () => (typeof window !== 'undefined' ? window.location.origin + BASE : SITE_URL);
