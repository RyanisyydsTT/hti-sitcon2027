// Emits each mascot as a static, cacheable SVG file at build time: /critters/BLIP.svg …
import { ALL_CODES } from '@/lib/hti';
import { critterSVG } from '@/lib/critter';
export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams() { return ALL_CODES.map((c) => ({ file: `${c}.svg` })); }
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  return new Response(critterSVG(file.replace(/\.svg$/, '')), { headers: { 'content-type': 'image/svg+xml' } });
}
