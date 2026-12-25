# What the letters of "Hacker" turn into for a moment (src/components/Lockup.tsx): one sheet of pictures (src/app/tex/swaps.webp) and their outlines (src/lib/swaps.ts).
# Pictures: art-src/swaps (see its CREDITS.md). Run from the project root: python3 scripts/swaps.py   (needs: pip install pillow numpy shapely)
import json, math, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from shapely.geometry import box, Polygon
from shapely.ops import unary_union

U, SIDE, FOOT = 10, 20, 18 # pixels a cell; a picture is 20 x 20 cells and stands on row 18
S = 4 # drawn larger, then reduced
FONT = 'fonts-src/DelaGothicOne-plus.ttf'

def trim(a): return a.crop(a.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
def fit(a, h=None, w=None):
    a = trim(a.convert('RGBA')); s = min((h or 99) * U / a.height, (w or 99) * U / a.width); return a.resize((max(1, round(a.width * s)), max(1, round(a.height * s))), Image.LANCZOS)
def art(name, h, w=None, turn=0, flip=False):
    a = Image.open(f'art-src/swaps/{name}').convert('RGBA'); a = a.transpose(Image.FLIP_LEFT_RIGHT) if flip else a
    return fit(a.rotate(turn, expand=True, resample=Image.BICUBIC), h, w)
def glyph(c, col, h, w=None):
    f = ImageFont.truetype(FONT, 700); a = Image.new('L', (1400, 1400)); ImageDraw.Draw(a).text((300, 200), c, font=f, fill=255)
    o = Image.new('RGBA', a.size, col); o.putalpha(a); return fit(o, h, w)
def flag(t): # red, with the h of Hack Club, in the wind
    w, h = 17 * U * S, 11 * U * S; a = Image.new('RGBA', (w, h), '#ec3750')
    logo = np.array(Image.open('art-src/swaps/hc-logo.webp').convert('RGBA')).astype(int); m = (logo[..., :3].min(2) > 205) & (logo[..., 3] > 200)
    hh = trim(Image.merge('RGBA', [Image.new('L', m.shape[::-1], 255)] * 3 + [Image.fromarray((m * 255).astype('uint8'))])); hh = hh.resize((round(hh.width * h * .7 / hh.height), round(h * .7)), Image.LANCZOS)
    a.alpha_composite(hh, ((w - hh.width) // 2, (h - hh.height) // 2)); src = np.array(a).astype(float); amp = 1.5 * U * S; H = h + int(amp * 3); out = np.zeros((H, w, 4))
    for x in range(w):
        p = 2 * math.pi * (x / w * 1.05 - t); k = .35 + .65 * x / w; y = int(amp * 1.5 + amp * k * math.sin(p)); out[y:y + h, x] = src[:, x]; out[y:y + h, x, :3] *= 1 - .17 * k * (1 + math.cos(p)) / 2 # the side turned away is darker
    o = Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA'); return o.resize((w // S, H // S), Image.LANCZOS)

FRAMES = 6
pics = {
 'hash': glyph('#', '#5bc0de', 15), 'at': glyph('@', '#f1c40f', 15.5), 'brace': glyph('{', '#ff8c37', 18), 'less': glyph('<', '#33d6a6', 13), 'star': glyph('*', '#a633d6', 9), 'starL': glyph('*', '#a633d6', 13),
 'semi': glyph(';', '#ec3750', 14), 'slash': glyph('/', '#ec3750', 17), 'equal': glyph('=', '#5bc0de', 8), 'under': glyph('_', '#33d6a6', 9, 10),
 'mesh': art('a-mesh.png', 13.5), 'clay': art('a-clay.png', 13.5), 'gloss': art('a-gloss.png', 13.5),
 'mac': art('hc-macintosh.webp', 17), 'logo': art('hc-logo.webp', 16), 'sprig': art('hc-sprig.webp', 18), 'apple': art('hc-pixel-apple.webp', 15.5),
 'pizza': art('fl-pizza_3d.png', 15.5, turn=22), 'moon': art('fl-crescent_moon_3d.png', 15.5, flip=True, turn=-45), 'croissant': art('fl-croissant_3d.png', 14.5, turn=45), 'bug': art('fl-lady_beetle_3d.png', 16), 'joystick': art('fl-joystick_3d.png', 16.5),
 'floppy': art('fl-floppy_disk_3d.png', 15.5), 'cookie': art('fl-cookie_3d.png', 15), 'bolt': art('fl-high_voltage_3d.png', 17), 'robot': art('fl-robot_3d.png', 16), 'boba': art('hc-boba.webp', 18),
 **{f'flag{i}': flag(i / FRAMES) for i in range(FRAMES)},
}
LIFT = {'star': 4, 'starL': 2, 'equal': 3, 'less': 1.5, 'brace': -1, 'slash': -.5, 'sprig': -.5, 'boba': -.5} # cells above the line

def outline(a): # the shape as one closed line, in cells, from the middle of the foot
    m = np.array(a.getchannel('A')) > 120; rows = []
    for y in range(0, m.shape[0], 2):
        xs = np.flatnonzero(m[y]); 
        if len(xs):
            for run in np.split(xs, np.flatnonzero(np.diff(xs) > 1) + 1): rows.append(box(run[0], y, run[-1] + 1, y + 2.01))
    g = unary_union(rows).buffer(3).buffer(-3); out = ''
    for p in getattr(g, 'geoms', [g]):
        if p.area > 60: out += 'M' + 'L'.join(f'{(x - a.width / 2) / U:.1f} {y / U:.1f}' for x, y in list(Polygon(p.exterior).simplify(1.1).exterior.coords)[:-1]) + 'Z'
    return re.sub(r'\.0(?=\D)', '', out)

names = list(pics); COLS = 7; ROWS = -(-len(names) // COLS); sheet = Image.new('RGBA', (COLS * SIDE * U, ROWS * SIDE * U)); data = {}
for i, n in enumerate(names):
    a = pics[n]; top = FOOT * U - a.height - round(LIFT.get(n, 0) * U)
    if n.startswith('flag'): top = round(1.6 * U)
    assert top >= 0 and top + a.height <= SIDE * U and a.width <= SIDE * U, (n, a.size, top)
    sheet.alpha_composite(a, (i % COLS * SIDE * U + (SIDE * U - a.width) // 2, i // COLS * SIDE * U + top))
    data[n] = {'at': i, 'w': round(a.width / U, 1), 'top': round(top / U - (FOOT - 16), 2), 'ink': outline(a)}
sheet.save('src/app/tex/swaps.webp', quality=74, alpha_quality=80, method=6)
open('src/lib/swaps.ts', 'w').write('// Generated by scripts/swaps.py: what the letters of "Hacker" turn into, in cells; `at` is the place on the sheet src/app/tex/swaps.webp.\n'
    + f'export const SHEET = {{ cols: {COLS}, rows: {ROWS}, side: {SIDE}, foot: {FOOT} }};\nexport const PICS = ' + json.dumps(data, indent=1) + ' as const;\n')
import os; print(sheet.size, os.path.getsize('src/app/tex/swaps.webp'), {n: d['w'] for n, d in data.items()}, len(json.dumps(data)))
