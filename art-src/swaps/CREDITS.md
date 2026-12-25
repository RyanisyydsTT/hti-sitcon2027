# Pictures the letters of "Hacker" turn into

- `hc-macintosh`, `hc-sprig`, `hc-pixel-apple`: Hack Club, [hackclub/stickers-v3](https://github.com/hackclub/stickers-v3), MIT
- `hc-logo`, `hc-boba`: Hack Club, same files as `public/stickers/hero_sticker2.webp` and `cut-boba.webp`
- `fl-*`: Microsoft [fluentui-emoji](https://github.com/microsoft/fluentui-emoji) (3D), MIT
- `a-mesh`, `a-clay`, `a-gloss`: made for this site, `scripts/letter-a.py` (Blender)
- The code signs come from Dela Gothic One (SIL OFL 1.1); the flag is drawn in `scripts/swaps.py`

`python3 scripts/swaps.py` puts them on one sheet (`src/app/tex/swaps.webp`). Which letter becomes what, and when: `SHOWS` in `src/components/Lockup.tsx`.
