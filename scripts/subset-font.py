# Cuts the site's two typefaces down to the characters used anywhere in src/ (both SIL OFL 1.1):
#   Noto Sans TC, weights 500 and 900   -> text, buttons, questions
#   Dela Gothic One                     -> headlines, type names, letters (changed under the OFL: 揪 and 哪 added from the font's own parts, the gaps in 麼 opened up)
# Run after changing any copy:  python3 scripts/subset-font.py   (needs: pip install fonttools brotli)
import pathlib, re
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
root = pathlib.Path(__file__).resolve().parent.parent
src = {p: p.read_text(encoding='utf8') for p in (root / 'src').rglob('*') if p.suffix in ('.ts', '.tsx') and p.name not in ('foil.ts', 'glyphs.ts')}
ascii_ = ''.join(map(chr, range(0x20, 0x7f)))
every = set(c for t in src.values() for c in t if ord(c) > 0x7e) | set(ascii_ + '，。、：；！？（）「」『』—…・～％上午下午早上中午晚上凌晨清晨月日')
# Dela only sets short, large text: collect quoted strings of up to 22 characters
short = set(ascii_ + '，。、：！？「」…×’“”上午下午早上中午晚上凌晨清晨')  # the clock on the result page: phones say more than 上午 and 下午
lib = {p.name: t for p, t in src.items()}
for t in re.findall(r"name: \{ en: '[^']*', zh: '([^']+)'", lib['types.ts']): short |= set(t)
for t in re.findall(r"^  \w+: \{ zh: '([^'\n]{1,18})'", lib['strings.ts'], re.M): short |= set(t)
for t in re.findall(r"zh: '([^']{1,12})'", lib['hti.ts'].split('export type DimIndex')[0]): short |= set(t)
for n in ('not-found.tsx', 'Booth.tsx', 'Landing.tsx'): short |= set(''.join(re.findall(r'[\u4e00-\u9fff]+', lib[n]))[:120])

def cut(font, chars, out):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'pwid', 'locl', 'ccmp', 'liga']; o.hinting = False; o.name_IDs += [13, 14]  # keep the licence
    o.drop_tables += ['vhea', 'vmtx', 'VORG', 'BASE']
    s = subset.Subsetter(o); s.populate(text=''.join(sorted(chars))); s.subset(font); font.flavor = 'woff2'
    path = root / 'public' / 'fonts' / out; font.save(path); print(f'{out}: {len(chars)} chars, {path.stat().st_size // 1024} KB')

for w in (500, 900):
    f = instancer.instantiateVariableFont(TTFont(root / 'fonts-src' / 'NotoSansTC-wght.ttf'), {'wght': w})
    # curly quotes only occur in English copy: use the font's narrow versions instead of the full-width ones
    pw = {}
    for r in f['GSUB'].table.FeatureList.FeatureRecord:
        if r.FeatureTag == 'pwid':
            for i in r.Feature.LookupListIndex:
                for st in f['GSUB'].table.LookupList.Lookup[i].SubTable: pw.update(getattr(getattr(st, 'ExtSubTable', st), 'mapping', {}))
    for t in f['cmap'].tables:
        for c in '‘’“”':
            if ord(c) in t.cmap: t.cmap[ord(c)] = pw.get(t.cmap[ord(c)], t.cmap[ord(c)])
    cut(f, every, f'noto-{w}.woff2')
d = TTFont(root / 'fonts-src' / 'DelaGothicOne-plus.ttf'); have = d.getBestCmap()
missing = ''.join(sorted(c for c in short if ord(c) not in have and ord(c) > 32))
print('not in Dela (do not use these in headlines):', missing)
cut(d, {c for c in short if ord(c) in have}, 'dela.woff2')
