"""Traces Hack Club's drawing of a parts kit (public/stickers/background.webp, from hackclub.com) into vector files:

  public/kit.svg         the whole drawing, for the pages where it is only a background
  public/kit-frame.svg   for the quiz: the drawing without the 15 parts below
  src/lib/kit.json       for the quiz: the 15 parts that light up, one per question (`body`: the filled shape, `ink`: its lines;
                         `alone`: the same part made whole, for the three that the edge of the picture cuts off)

Needs: pip install pillow numpy scipy vtracer.   Run from the repo root: python scripts/make-kit.py
"""
import gzip, json, re
import numpy as np, vtracer
from PIL import Image, ImageDraw
from scipy import ndimage as nd

SRC, W, H, K = 'public/stickers/background.webp', 1920, 840, 3   # K: how much larger the tracing is than the picture

# The outlines were read off enlarged pieces of the picture: at(left, top, scale) turns those numbers back into the picture's own.
at = lambda left, top, z: lambda *p: [(left + x / z, top + y / z) for x, y in p]
A, B = at(0, 0, 1.5), at(920, 0, 1.5)
AA, EAR, IRON, RING, BULB, STRIP, PHONE = at(1450, 675, 4), at(1490, 370, 5), at(200, 680, 4), at(200, 595, 5), at(1780, 630, 5), at(630, 365, 4.4), at(1160, 590, 4.4)
fill, hole, wire = (lambda p: ('fill', p)), (lambda p: ('hole', p)), (lambda p, w=9: ('wire', p, w))

# One part per question, in the order of the questions (src/lib/hti.ts).
#   inside: the outline only keeps the frame around the part out, the shape follows the drawn lines
#   drawn:  the lines of the drawing are open somewhere, so the shape is given
PARTS = [
  ('keyboard', 'drawn', [fill(A((-12, 402), (75, 369), (84, 375), (186, 565), (182, 582), (-12, 676)))]),
  ('cable', 'drawn', [
    fill(RING((370,65),(440,75),(510,110),(580,160),(640,230),(690,320),(715,400),(715,500),(700,560),(690,620),(640,700),(560,770),(480,812),(410,845),(350,853),(280,830),(210,780),(150,700),(95,610),(75,500),(70,380),(90,280),(140,210),(230,110),(300,80))),
    hole(RING((300,180),(380,166),(480,179),(545,250),(580,312),(553,310),(548,400),(575,460),(602,492),(580,560),(520,580),(470,640),(430,715),(380,720),(310,690),(230,640),(180,590),(162,520),(165,430),(195,330),(240,250))),
    fill(RING((610,420),(785,420),(797,445),(930,443),(941,468),(930,495),(797,490),(785,507),(620,500))), fill(RING((640,690),(700,622),(732,662),(728,690),(806,742),(800,782),(772,786),(715,706)))]),
  ('watch', 'inside', A((372,499),(445,464),(477,515),(471,533),(400,557),(402,583),(387,615),(355,627),(318,627),(300,611),(191,667),(183,712),(152,746),(125,774),(83,736),(89,710),(130,694),(165,649),(180,619),(210,597),(279,565),(273,530),(290,513))),
  ('battery', 'drawn', [fill(AA((44,366),(140,300),(280,210),(418,118),(528,40),(552,48),(576,66),(594,55),(624,76),(656,122),(657,146),(640,158),(648,202),(534,272),(420,346),(288,434),(150,524),(122,500),(86,448),(52,400)))]),
  ('pot', 'inside', A((213,789),(233,783),(253,824),(297,815),(315,862),(303,883),(262,903),(237,897),(231,872),(212,856))),
  ('iron', 'drawn', [fill(IRON((322,598),(640,427),(808,312),(870,268),(895,268),(935,290),(960,270),(1195,128),(1212,132),(1315,66),(1385,53),(1385,62),(1340,118),(1238,182),(1236,200),(1010,332),(965,345),(968,395),(955,430),(893,460),(878,440),(612,598)))]),
  ('earphones', 'drawn', [
    fill(EAR((128,490),(100,480),(72,450),(68,400),(100,350),(160,325),(205,300),(240,300),(262,345),(290,440),(250,460),(195,484))), fill(EAR((258,340),(310,305),(380,310),(400,292),(432,312),(400,400),(365,560),(345,640),(318,620),(285,520),(245,440))),
    wire(EAR((262,460),(320,600),(345,690),(375,760),(383,860),(392,960),(430,1040),(500,1088),(560,1108),(620,1110),(700,1080))), wire(EAR((336,650),(318,760),(300,860),(300,960),(322,1050),(370,1130),(440,1172),(505,1168),(560,1120))),
    wire(EAR((588,1090),(597,960),(625,830),(680,725),(745,640),(805,560),(842,480),(843,400),(806,310),(735,238),(660,218),(600,238),(560,300),(550,380),(570,460),(625,545),(705,630))),
    wire(EAR((552,320),(560,240),(600,175),(660,133),(740,125),(820,150),(890,220),(935,310),(955,420),(957,520),(945,640),(915,760),(890,835))), wire(EAR((740,660),(800,662),(850,620),(880,540),(905,470),(945,438))),
    wire(EAR((950,425),(1040,420),(1110,440),(1162,510),(1202,600),(1222,700),(1213,790),(1180,843),(1090,872),(1010,915),(960,985),(940,1070),(945,1180))),
    fill(EAR((663,1038),(850,818),(912,860),(735,1087))), fill(EAR((920,1190),(990,1174),(1006,1290),(994,1315),(945,1332))), wire(EAR((975,1320),(1005,1420),(1025,1468)), 9)]),
  ('cassette', 'inside', A((295,700),(520,570),(538,577),(605,690),(599,705),(386,838),(367,835),(296,716))),
  ('stick', 'inside', A((868,928),(960,872),(970,880),(1112,1112),(1100,1125),(1124,1180),(1064,1210),(1036,1160),(1000,1172))),
  ('gameboy', 'inside', B((25,875),(120,814),(133,823),(205,940),(203,968),(120,1021),(105,1018),(57,930))),
  ('strip', 'drawn', [fill(STRIP((40,258),(90,212),(200,157),(362,58),(490,260),(560,385),(660,590),(745,755),(876,930),(850,942),(660,1062),(560,1112),(450,1180),(395,1082),(370,1040),(250,850),(245,830),(265,690),(268,640),(240,580),(100,350)))]),
  ('bulb', 'drawn', [fill(BULB((330,97),(400,105),(470,130),(530,175),(575,240),(605,310),(617,400),(617,500),(625,560),(645,620),(690,640),(720,650),(720,800),(612,832),(530,700),(500,640),(440,615),(330,605),(270,580),(200,520),(150,440),(132,350),(145,260),(180,190),(230,145),(260,125)))]),
  ('pet', 'inside', A((575,823),(620,810),(683,840),(728,895),(748,945),(738,988),(692,1021),(640,1031),(597,1018),(567,960),(550,900),(547,862),(518,873),(518,903),(490,915),(467,895),(472,867),(500,851),(530,832))),
  ('notebook', 'inside', B((597,846),(604,836),(795,714),(972,985),(788,1113),(741,1103),(741,1080),(597,870))),
  ('phone', 'drawn', [fill(PHONE((45,290),(55,260),(100,228),(200,166),(345,82),(385,60),(425,78),(456,124),(470,190),(490,230),(560,360),(620,480),(705,612),(790,708),(832,780),(806,822),(760,842),(590,932),(428,932),(385,855),(330,740),(180,520),(145,460),(90,380),(50,320)))]),
]

a = np.asarray(Image.open(SRC).convert('RGBA')).astype(float) / 255
red = a[..., 3] * np.clip((1 - np.minimum(a[..., 1], a[..., 2])) / 0.76, 0, 1)
line = nd.gaussian_filter(np.asarray(Image.fromarray((red * 255).astype('uint8')).resize((W * K, H * K), Image.BICUBIC)) / 255, 1.1) > 0.34
disk = lambda r: (lambda y, x: x * x + y * y <= r * r)(*np.ogrid[-r:r + 1, -r:r + 1])
area = lambda p: [(x * K, y * K) for x, y in p]


def path(mask, speckle, at=(0, 0)):
    """One path with every shape of a mask, in steps of 1/K of the picture's pixels: relative, and without spaces that are not needed."""
    ys, xs = np.nonzero(mask); lx, ly = xs.min() - 4, ys.min() - 4; ox, oy = lx + at[0] * K, ly + at[1] * K
    m = np.pad(mask, 8)[ly + 8:ys.max() + 13, lx + 8:xs.max() + 13]; m = np.where(m, 0, 255).astype('uint8')
    cfg = vtracer.Config(clustering='bw', mode='spline', filter_speckle=speckle, corner_threshold=70, length_threshold=5.0, splice_threshold=50, path_precision=1, simplify=0.8, optimize=0)
    svg, out, cur, start = vtracer.convert_pixels(np.dstack([m, m, m, np.full_like(m, 255)]).tobytes(), m.shape[1], m.shape[0], cfg), [], [0, 0], [0, 0]
    for d in re.findall(r'<path d="([^"]+)"', svg):
        for c, nums in re.findall(r'([MLCZ])([^MLCZ]*)', d):
            v = [float(n) for n in re.findall(r'-?\d*\.?\d+', nums)]; p = [(round(v[i] + ox), round(v[i + 1] + oy)) for i in range(0, len(v), 2)]
            if c == 'Z': out.append(('z', [])); cur = list(start); continue
            step = 3 if c == 'C' else 1
            for i in range(0, len(p), step):
                q = [(x - cur[0], y - cur[1]) for x, y in p[i:i + step]]
                if c != 'M' and all(z == (0, 0) for z in q): continue
                out.append((c.lower(), q)); cur = list(p[i + step - 1])
            if c == 'M': start = list(cur)
    s = last = ''
    for c, q in out:
        t = ''.join(('' if n < 0 or k == 0 else ' ') + str(n) for k, n in enumerate(v for z in q for v in z))
        s += (c if c != last or c in 'mz' else '' if t[:1] == '-' else ' ') + t; last = c
    return s


def shape(kind, how):
    """(body, the area its lines may come from)"""
    if kind == 'drawn':
        im = Image.new('L', (W * K, H * K), 0); d = ImageDraw.Draw(im)
        for what, p, *w in how:
            if what == 'wire':
                d.line(area(p), fill=255, width=round(w[0] * K), joint='curve')
                for x, y in (area(p)[0], area(p)[-1]): r = w[0] * K / 2; d.ellipse((x - r, y - r, x + r, y + r), fill=255)
            else: d.polygon(area(p), fill=255 if what == 'fill' else 0)
        body = nd.gaussian_filter(np.asarray(im).astype(float) / 255, 5) > 0.5
        return body, nd.binary_dilation(body, disk(9))
    im = Image.new('L', (W * K, H * K), 0); ImageDraw.Draw(im).polygon(area(how), fill=255); inside = np.asarray(im) > 0
    ys, xs = np.nonzero(inside); box = np.s_[max(0, ys.min() - 60):ys.max() + 60, max(0, xs.min() - 60):xs.max() + 60]
    b = np.pad((line & inside)[box], 60); b = nd.binary_opening(nd.binary_fill_holes(nd.binary_closing(b, disk(14))), disk(5))
    lab, n = nd.label(b); size = nd.sum(b, lab, range(1, n + 1)); b = np.isin(lab, 1 + np.nonzero(size > 0.03 * size.max())[0])
    b = (nd.gaussian_filter(nd.binary_dilation(b, disk(2)).astype(float), 2.5) > 0.5)[60:-60, 60:-60]
    body = np.zeros_like(line); body[box] = b
    return body, nd.binary_dilation(body, disk(4)) & inside


# Three parts are cut off by the edge of the picture. Where they lie next to the others without the frame they are made whole: the keyboard with copies
# of its own keys, the soldering iron and the light bulb with a few lines more.
KEY, WIDE = [(3, 346), (23, 334), (36, 355), (15, 370)], [(0, 379), (40, 355), (52, 380), (11, 402)]  # one key and one wide key, with the gap around them
ALONE = {
  'keyboard': dict(window=(-100, 225, 150, 475), drop=[(-2, 262), (-2, 455), (4, 455), (4, 436), (2, 410), (10, 402), (0, 380), (10, 370), (-1, 345), (12, 336), (0, 312), (32, 293), (20, 268), (1, 279)],
    copies=[(WIDE, -16, -88), (KEY, -40, -42.5), (KEY, -68.5, -27), (KEY, -22, -20.5), (KEY, -50.5, -5), (WIDE, -39.5, -10), (KEY, -25, 45)],
    strokes=[[(2, 268), (-20, 279), (-45, 291), (-70, 303), (-77, 309), (-76, 317), (-62, 341), (-44, 372), (-26, 403), (-9, 433), (-1, 448), (4, 451), (10, 446)], [(2, 411), (-4, 414), (-5, 418), (1, 430), (5, 438), (8, 436)]],
    body=[(-12, 274), (45, 246), (52, 250), (124, 376), (122, 384), (110, 390), (4, 452), (-2, 449), (-78, 316), (-78, 308), (-72, 303)]),
  'iron': dict(window=(230, 670, 560, 890), drop=[(276, 826), (420, 826), (420, 842), (276, 842)],
    strokes=[[(284, 829), (276, 834), (268, 840), (265, 846), (268, 853), (274, 862), (280, 867), (286, 866), (300, 857), (320, 846), (338, 835), (352, 827)], [(266, 850), (259, 854), (257, 859), (261, 867), (267, 869), (274, 865)]],
    body=[(402, 762), (417.5, 746), (423.7, 747), (440, 747.5), (498.7, 712), (529, 696), (546, 693), (546, 696), (535, 709.5), (509.5, 725.5), (509, 730), (452.5, 763), (442, 778), (440, 787), (423, 795), (419, 790), (352, 828), (320, 847), (286, 867), (280, 868), (268, 870), (260, 868), (256, 859), (259, 853), (265, 850), (264, 845), (268, 839), (284, 829)]),
  'bulb': dict(window=(1780, 630, 1960, 840), drop=[(1912, 757), (1917, 755), (1921, 755), (1921, 806), (1911, 794), (1914, 789), (1920, 780)],
    strokes=[[(1913, 758), (1917, 758), (1920, 764), (1924, 771), (1927, 779), (1928, 784)], [(1913, 773), (1919, 767), (1920, 765)], [(1913, 778), (1920, 772), (1923, 770)], [(1913, 783), (1921, 777), (1925, 774)], [(1903, 796), (1912, 790), (1920, 786), (1928, 782)]],
    blobs=[[(1913, 792), (1921, 787), (1929, 783), (1932, 792), (1929, 801), (1922, 805), (1918, 802)]],
    body=[(1846, 649), (1860, 651), (1874, 656), (1886, 665), (1895, 678), (1901, 692), (1903.5, 710), (1903.5, 730), (1905, 742), (1909, 754), (1916, 756), (1921, 763), (1928, 780), (1933, 792), (1929, 803), (1922, 806), (1917, 803), (1902, 797), (1896, 792), (1886, 772), (1880, 758), (1868, 753), (1846, 751), (1834, 746), (1820, 734), (1810, 718), (1806.5, 700), (1809, 682), (1816, 668), (1826, 659), (1832, 655)]),
}

def whole(name, window, body, drop=(), copies=(), strokes=(), blobs=()):
    x0, y0, x1, y1 = window; size = ((x1 - x0) * K, (y1 - y0) * K); rnd = np.random.default_rng(7)
    spot = lambda p, dx=0, dy=0: [((x + dx - x0) * K, (y + dy - y0) * K) for x, y in p]
    def area_(p, dx=0, dy=0): im = Image.new('L', size, 0); ImageDraw.Draw(im).polygon(spot(p, dx, dy), fill=255); return np.asarray(im) > 0
    sheet = np.zeros(size[::-1], bool); a0, b0 = max(0, x0), max(0, y0); a1, b1 = min(W, x1), min(H, y1); sheet[(b0 - y0) * K:(b1 - y0) * K, (a0 - x0) * K:(a1 - x0) * K] = line[b0 * K:b1 * K, a0 * K:a1 * K]
    shape_ = nd.gaussian_filter(area_(body).astype(float), 4) > 0.5
    ink = sheet & nd.binary_dilation(shape_, disk(9)); ink &= ~area_(drop) if len(drop) else True
    for p, dx, dy in copies:
        piece = sheet & area_(p); ink |= nd.shift(piece.astype(float), (dy * K, dx * K), order=1) > 0.5
    im = Image.new('L', size, 0); d = ImageDraw.Draw(im)
    for p in strokes:  # like the lines of the drawing: a little uneven, thicker and thinner
        q = np.array(spot(p)); t = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); n = int(t[-1] // 2) + 2; u = np.linspace(0, t[-1], n)
        wob = lambda s_, amp: nd.gaussian_filter1d(rnd.standard_normal(n), s_, mode='nearest') * amp * np.sqrt(s_)
        xs = nd.gaussian_filter1d(np.interp(u, t, q[:, 0]), 5, mode='nearest') + wob(9, 1.1); ys = nd.gaussian_filter1d(np.interp(u, t, q[:, 1]), 5, mode='nearest') + wob(9, 1.1); rad = np.clip(3.6 + wob(14, 1.6), 2.2, 5.4)
        for x, y, r_ in zip(xs, ys, rad): d.ellipse((x - r_, y - r_, x + r_, y + r_), fill=255)
    for p in blobs: d.polygon(spot(p), fill=255)
    ink |= nd.gaussian_filter(np.asarray(im).astype(float) / 255, 1.2) > 0.45
    ys, xs = np.nonzero(shape_ | ink)
    return dict(box=[int(x0 + xs.min() // K), int(y0 + ys.min() // K), int(x0 + -(-xs.max() // K) + 1), int(y0 + -(-ys.max() // K) + 1)], body=path(shape_, 40, (x0, y0)), ink=path(ink, 6, (x0, y0)))


if __name__ == '__main__':
    taken, parts = np.zeros_like(line), []
    for name, kind, how in PARTS:
        body, near = shape(kind, how); ink = line & near; taken |= ink; ys, xs = np.nonzero(body)
        parts.append(dict(id=name, box=[round(v / K) for v in (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)], body=path(body, 40), ink=path(ink, 6)))
        if name in ALONE: parts[-1]['alone'] = whole(name, **ALONE[name])
    for f, m in (('public/kit.svg', line), ('public/kit-frame.svg', line & ~taken)):
        open(f, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W * K} {H * K}" width="{W}" height="{H}"><path fill="#ec3750" d="{path(m, 8)}"/></svg>')
    json.dump(parts, open('src/lib/kit.json', 'w'), separators=(',', ':'))
    for f in ('public/kit.svg', 'public/kit-frame.svg', 'src/lib/kit.json'): b = open(f, 'rb').read(); print(f, len(b) // 1024, 'KB,', len(gzip.compress(b)) // 1024, 'KB compressed')
