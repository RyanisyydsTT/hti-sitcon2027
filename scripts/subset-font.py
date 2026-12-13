# Subsets jf open 粉圓 (fonts-src/jf-openhuninn.ttf, SIL OFL 1.1) to the CJK characters
# used anywhere in src/, so the Chinese font is ~100 KB instead of ~5 MB.
# Run after changing any Chinese copy:  python3 scripts/subset-font.py   (needs: pip install fonttools brotli)
import pathlib, sys
from fontTools.ttLib import TTFont
from fontTools import subset
root = pathlib.Path(__file__).resolve().parent.parent
text = ''.join(p.read_text(encoding='utf8') for p in (root / 'src').rglob('*') if p.suffix in ('.ts', '.tsx'))
extra = '，。、：；！？（）「」『』—…・～０１２３４５６７８９％'
chars = sorted(set(c for c in text if ord(c) > 0x2e7f) | set(extra))
f = TTFont(root / 'fonts-src' / 'jf-openhuninn.ttf')
opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = ['*']
s = subset.Subsetter(opt); s.populate(text=''.join(chars)); s.subset(f)
out = root / 'public' / 'fonts' / 'huninn-subset.woff2'
f.flavor = 'woff2'; f.save(out)
print(f'subset {len(chars)} chars -> {out.relative_to(root)} ({out.stat().st_size // 1024} KB)')
