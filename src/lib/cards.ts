// The 16 character cards (public/cards). `s` = 504 px wide, used in lists; `l` = 1008 px wide, used when one card fills the screen.
import type { CardUrls } from './foil';
import type { Locale } from './hti';
import { asset } from './site';

export type CardSize = 's' | 'l';
const end = (z: CardSize) => (z === 's' ? '-s' : '');
export const cardImg = (code: string, l: Locale, z: CardSize = 's') => asset(`/cards/${code}-${l}${end(z)}.webp`);
export const cardFiles = (code: string, l: Locale, z: CardSize = 's'): CardUrls => ({ art: cardImg(code, l, z), map: asset(`/cards/${code}-${l}-map${end(z)}.webp`), field: asset(`/cards/${code}.bin`) });
export const backFiles = (l: Locale, z: CardSize = 'l'): CardUrls => ({ art: cardImg('back', l, z), map: asset(`/cards/back-map${end(z)}.webp`), field: asset('/cards/back.bin') });
