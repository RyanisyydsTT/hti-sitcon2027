import { GLYPHS } from '@/lib/glyphs';

/** Hack Club icon (glyphs from @hackclub/icons, extracted by scripts/extract-glyphs.mjs). */
export function Icon({ glyph, size = 24, className }: { glyph: string; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill="currentColor" fillRule="evenodd" clipRule="evenodd" className={'flex-none ' + (className ?? '')}
      aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: GLYPHS[glyph] ?? '' }} />
  );
}
