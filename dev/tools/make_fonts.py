#!/usr/bin/env python3
"""Шрифты новой страницы: src/app/fonts/{golos,notosc}.woff2.
  python3 dev/tools/make_fonts.py <GolosText[wght].ttf> <noto-serif-sc-chinese-simplified-500-normal.woff2>
Golos Text: оставляем кириллицу, латиницу и пиньинь, толщина 400–700. Третьего тона (ǎ ǐ ǒ ǔ) и букв ǖ ǘ ǚ ǜ в шрифте нет —
собираем их из его же частей (буква + надстрочный знак), иначе браузер подставлял бы буквы другого шрифта посреди слога.
Noto Serif SC: только знаки, которые встречаются в курсе и в интерфейсе (список печатает build/app.js --glyphs).
Библиотеки: fonttools, brotli. Оба шрифта под лицензией OFL 1.1, изменение разрешено."""
import copy, os, subprocess, sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphComponent
from fontTools.varLib import instancer
from fontTools import subset
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'src/app/fonts')
f = TTFont(sys.argv[1]); glyf, gvar, hmtx, cmap = f['glyf'], f['gvar'], f['hmtx'], f.getBestCmap()
f = instancer.instantiateVariableFont(f, {'wght': (400, 400, 700)}); glyf, gvar, hmtx, cmap = f['glyf'], f['gvar'], f['hmtx'], f.getBestCmap()
if 'HVAR' in f: del f['HVAR']                      # ширины при изменении толщины берутся из gvar: таблицу HVAR для новых букв не пересчитываем
for t in ('VVAR', 'vhea', 'vmtx'):
    if t in f: del f[t]
def mid(n): g = glyf[n]; return (g.xMin + g.xMax) / 2
def add(ch, src, swap=None, top=None):
    """новая буква ch: копия src; swap=(старый знак, новый знак) или top=знак сверху над всей буквой"""
    name = 'uni%04X' % ord(ch); g = copy.deepcopy(glyf[src]); vs = copy.deepcopy(gvar.variations.get(src, []))
    if swap:
        for c in g.components:
            if c.glyphName == swap[0]: c.x = round(c.x + mid(swap[0]) - mid(swap[1])); c.glyphName = swap[1]
    if top:
        base = g.components[1]; c = GlyphComponent(); c.glyphName = top; c.flags = base.flags; d = glyf[base.glyphName]
        c.x = round(base.x + mid(base.glyphName) - mid(top)); c.y = round(base.y + (d.yMax - glyf[top].yMin) + 45); g.components.append(c)
        n = len(g.components) - 1
        for v in vs: v.coordinates = v.coordinates[:n] + [v.coordinates[1]] + v.coordinates[n:]
    order = f.getGlyphOrder()
    if name not in order: f.setGlyphOrder(order + [name])
    glyf.glyphs[name] = g; glyf.glyphOrder = f.getGlyphOrder(); g.recalcBounds(glyf); gvar.variations[name] = vs; hmtx.metrics[name] = hmtx.metrics[src]
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[ord(ch)] = name
B, C = cmap[0x304], cmap[0x30C]
for ch, src in (('ǎ', 'ā'), ('ǐ', 'ī'), ('ǒ', 'ō'), ('ǔ', 'ū')): add(ch, cmap[ord(src)], swap=(B, C))
for ch, m in (('ǖ', 0x304), ('ǘ', 0x301), ('ǚ', 0x30C), ('ǜ', 0x300)): add(ch, cmap[0xFC], top=cmap[m])
for n in f.getGlyphOrder(): gvar.variations.setdefault(n, [])
f['post'].formatType = 3.0
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'mark', 'mkmk', 'ccmp', 'tnum', 'liga', 'calt', 'locl']; o.name_IDs = ['*']; o.notdef_outline = True
s = subset.Subsetter(o)
s.populate(unicodes=[*range(0x20, 0x7F), *range(0xA0, 0x100), *range(0x400, 0x460), 0x490, 0x491] + [ord(c) for c in 'āǎēěīǐōǒūǔǖǘǚǜĀĒŌ–—‘’“”„•…‹›€₽№→←↑↓−×'])
s.subset(f); f.flavor = 'woff2'; f.save(os.path.join(OUT, 'golos.woff2'))
chars = subprocess.run(['node', os.path.join(ROOT, 'build/app.js'), '--glyphs'], capture_output=True, text=True, check=True).stdout.strip()
n = TTFont(sys.argv[2]); o2 = subset.Options(); o2.flavor = 'woff2'; o2.layout_features = []; o2.hinting = False; o2.name_IDs = ['*']
s2 = subset.Subsetter(o2); s2.populate(text=chars); s2.subset(n); n.flavor = 'woff2'; n.save(os.path.join(OUT, 'notosc.woff2'))
have = set(n.getBestCmap()); print('нет в Noto:', [c for c in chars if ord(c) not in have]); print({x: os.path.getsize(os.path.join(OUT, x)) for x in ('golos.woff2', 'notosc.woff2')}, len(chars), 'знаков')
