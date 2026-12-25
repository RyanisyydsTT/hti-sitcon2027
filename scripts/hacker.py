# Draws "Hacker" for the headline on the web pages (src/lib/hacker.ts): the headline's own heavy letters redrawn on a grid of 16 rows,
# each standing on a red block, and the same block for the other words. The shared pictures keep the plain lettering (src/lib/lockup.ts). scripts/swaps.py draws what the letters turn into.
# Run from the project root, after scripts/lockup.py: python3 scripts/hacker.py   (needs: pip install fonttools shapely)
import json, re
from fontTools.svgLib.path import parse_path
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import RecordingPen
from shapely.geometry import MultiPoint, Polygon, box
from shapely.affinity import translate
from shapely.ops import unary_union

LETTERS = {
 'H': ['................'] + ['#####......#####'] * 6 + ['################'] * 3 + ['#####......#####'] * 6,
 'a': ['.' * 14] * 5 + ['..#########...', '.###########..', '.############.', '......#######.', '..###########.', '.############.', '#####...#####.', '#####...#####.', '##############', '.#############', '..#####..#####'],
 'c': ['.' * 13] * 5 + ['...########..', '.###########.', '#############', '######..#####', '#####........', '#####........', '#####........', '######..#####', '#############', '.###########.', '...########..'],
 'k': ['#####..........'] * 5 + ['#####...######.', '#####..######..', '#####.######...', '###########....', '##########.....', '##########.....', '###########....', '#####.######...', '#####..######..', '#####...######.', '#####....######'],
 'e': ['.' * 14] * 5 + ['...########...', '.############.', '#####....#####', '#####....#####', '##############', '##############', '#####.........', '######...#####', '##############', '.############.', '...########...'],
 'r': ['.' * 11] * 5 + ['#####..####', '#####.#####', '###########', '##########.', '######.....'] + ['#####......'] * 6,
}
ROWS, GAP, DEPTH = 16, 1, (-1.15, 1.75) # in cells: between two letters; how far the block goes back, down to the left
for c, g in LETTERS.items(): assert len(g) == ROWS and len({len(r) for r in g}) == 1, c

def path(shape, tol=.004):
    out = ''
    for p in getattr(shape, 'geoms', [shape]):
        if p.geom_type != 'Polygon' or p.area < 0.02: continue
        for ring in [p.exterior, *p.interiors]:
            out += 'M' + 'L'.join(f'{a:.2f} {b:.2f}' for a, b in list(ring.simplify(tol).coords)[:-1]) + 'Z'
    return re.sub(r'\.?0+(?=[^\d.])', '', out)

def letter(c): # in cells, from its own left top corner
    face = unary_union([box(i, j, i + 1.001, j + 1.001) for j, r in enumerate(LETTERS[c]) for i, v in enumerate(r) if v == '#'])
    # the block, from the front backwards: what a small step down uncovers is an underside, what a small step to the left uncovers is a flank
    N = 70; dx, dy = DEPTH[0] / N, DEPTH[1] / N; seen, now, under, flank = face, face, [], []
    for _ in range(N):
        down = translate(now, 0, dy); under.append(down.difference(seen)); seen = seen.union(down)
        now = translate(down, dx, 0); flank.append(now.difference(seen)); seen = seen.union(now)
    under, flank = (unary_union([g.buffer(0.012, join_style='mitre') for g in p if not g.is_empty]).buffer(0) for p in (under, flank))
    return {'w': len(LETTERS[c][0]), 'face': path(face), 'ink': path(seen.buffer(0.02, join_style='mitre'), .05), 'under': path(under, .05), 'flank': path(flank, .05)}

letters = [letter(c) for c in 'Hacker']; COLS = sum(l['w'] + GAP for l in letters) - GAP
src = open('src/lib/lockup.ts').read(); L = json.loads(src[src.index('{'):src.rindex('}') + 1]); place = {}
for k in ('phone', 'wide'):
    pen = BoundsPen(None); parse_path(next(r['d'] for r in L[k]['rows'] if r['foil']), pen); x0, y0, x1, y1 = pen.bounds
    s = (x1 - x0) / COLS; place[k] = {'cell': round(s, 4), 'x': round(x0, 1), 'y': round((y0 + y1) / 2 - ROWS * s / 2, 1)} # as wide as the plain word, on the same middle line

# ---------- the same block for the plain words, whose letters are round: a side counts as underside or flank by the way it faces ----------
def flat(d, n=8): # the outline as straight pieces
    pen = RecordingPen(); parse_path(d, pen); rings, c = [], []
    for op, a in pen.value:
        if op == 'moveTo': c = [a[0]]
        elif op == 'lineTo': c.append(a[0])
        elif op == 'qCurveTo':
            p0 = c[-1]
            for i in range(len(a) - 1):
                q, e = a[i], a[-1] if i == len(a) - 2 else tuple((a[i][k] + a[i + 1][k]) / 2 for k in (0, 1))
                c += [tuple((1 - t / n) ** 2 * p0[k] + 2 * t / n * (1 - t / n) * q[k] + (t / n) ** 2 * e[k] for k in (0, 1)) for t in range(1, n + 1)]; p0 = e
        elif op == 'curveTo':
            p0, (u, v, e) = c[-1], a
            c += [tuple((1 - t / n) ** 3 * p0[k] + 3 * t / n * (1 - t / n) ** 2 * u[k] + 3 * (t / n) ** 2 * (1 - t / n) * v[k] + (t / n) ** 3 * e[k] for k in (0, 1)) for t in range(1, n + 1)]
        else: rings.append(c)
    g = Polygon()
    for r in rings:
        if len(r) > 2: g = g.symmetric_difference(Polygon(r).buffer(0))
    return g
def word(d, s): # in the units of the lettering; the block is as deep as the one of "Hacker"
    face, N = flat(d), 24; dx, dy = DEPTH[0] * s / N, DEPTH[1] * s / N; low = []
    for p in getattr(face, 'geoms', [face]):
        for n, ring in enumerate([p.exterior, *p.interiors]):
            q = list(ring.coords); ccw = ring.is_ccw == (n == 0)
            for (ax, ay), (bx, by) in zip(q, q[1:]):
                nx, ny = (by - ay, ax - bx) if ccw else (ay - by, bx - ax) # outwards
                if ny > 0 and ny >= -nx: low.append(MultiPoint([(ax, ay), (bx, by), (ax + dx, ay + dy), (bx + dx, by + dy)]).convex_hull.buffer(.02))
    low, seen, under, flank = unary_union(low), face, [], []
    for i in range(N):
        now = translate(face, dx * (i + 1), dy * (i + 1)); new, l = now.difference(seen), translate(low, dx * i, dy * i); under.append(new.intersection(l)); flank.append(new.difference(l)); seen = seen.union(now)
    under, flank = (unary_union([g.buffer(.08, join_style='mitre') for g in p if not g.is_empty]).buffer(.35).buffer(-.35) for p in (under, flank))
    short = lambda g, t: re.sub(r'\.(\d)\d', r'.\1', path(g, t))
    return {'ink': short(seen, .3), 'under': short(under, .15), 'flank': short(flank, .15)}
words = {k: [word(r['d'], place[k]['cell']) for r in L[k]['rows'] if not r['foil']] for k in place}

open('src/lib/hacker.ts', 'w').write('// Generated by scripts/hacker.py: "Hacker" on a grid of 16 rows, each letter on a red block, in cells. After Dela Gothic One, SIL OFL 1.1.\n'
    + 'export const ROWS = ' + str(ROWS) + ', COLS = ' + str(COLS) + ';\nexport const PLACE = ' + json.dumps(place) + ';\nexport const LETTERS = ' + json.dumps(letters, indent=1) + ';\n/** What "Hacker" stands on, for the other rows of LOCKUP, in its units. */\nexport const WORDS = ' + json.dumps(words, indent=1) + ';\n')
print(COLS, place, len(json.dumps(letters)), len(json.dumps(words)))
