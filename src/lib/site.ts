/** Public origin used for metadata/OG tags. Set NEXT_PUBLIC_SITE_URL in production (see README). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
/** Optional anonymous-stats endpoint for booth mode (stats-worker/). Empty = disabled. */
export const STATS_URL = (process.env.NEXT_PUBLIC_STATS_URL || '').replace(/\/$/, '');
/** Origin for links people share: the live origin in the browser, SITE_URL otherwise. */
export const shareOrigin = () => (typeof window !== 'undefined' ? window.location.origin : SITE_URL);
