import type { Metadata } from 'next';
import { OgRender } from './OgRender';
export const metadata: Metadata = { robots: { index: false } };
/** Build helper: scripts/gen-og.mjs opens this page and saves the rendered PNGs into public/og/. */
export default function Page() { return <OgRender />; }
