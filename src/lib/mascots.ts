// Official Hack Club character art (Orpheus & Heidi; sources in public/mascots/CREDITS.md) used as the type mascots.
import { asset } from './site';

export const mascotSrc = (code: string) => asset(`/mascots/${code}.webp`);
