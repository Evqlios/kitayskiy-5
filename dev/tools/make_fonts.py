#!/usr/bin/env python3
"""Шрифты новой страницы: src/app/fonts/{inter,notosc}.woff2.
  python3 dev/tools/make_fonts.py <InterTight[wght].ttf> <NotoSansSC[wght].ttf>
Оба файла лежат в github.com/google/fonts (ofl/intertight, ofl/notosanssc), лицензия OFL 1.1.
Inter Tight: кириллица, латиница и пиньинь, толщина 400–900. Все тоны (ā á ǎ à, ǖ ǘ ǚ ǜ) в шрифте уже есть, скрипт это проверяет.
Noto Sans SC: только знаки, которые встречаются в курсе и в интерфейсе (список печатает build/app.js --glyphs), толщина 500–900.
Библиотеки: fonttools (разбор шрифтов), brotli (сжатие woff2)."""
import os, subprocess, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'src/app/fonts')
PINYIN = 'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈŌÓǑÒ'

def make(src, weights, features, name, **chars):
    f = instancer.instantiateVariableFont(TTFont(src), {'wght': weights})      # отрезаем лишние толщины
    v = f['gvar'].variations
    for g in f.getGlyphOrder():                                               # у букв без изменений по толщине записи нет, а библиотека её ждёт
        if g not in v: v[g] = []
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = features; o.hinting = False; o.name_IDs = [0, 1, 2, 13, 14]; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(**chars); s.subset(f)                  # оставляем только нужные буквы
    f.flavor = 'woff2'; p = os.path.join(OUT, name); f.save(p)
    return set(f.getBestCmap()), os.path.getsize(p)

latin = [*range(0x20, 0x7F), *range(0xA0, 0x100), *range(0x400, 0x460), 0x490, 0x491] + [ord(c) for c in PINYIN + '–—‘’“”„•…‹›€₽№→←↑↓↗−×']
have, size = make(sys.argv[1], (400, 400, 900), ['kern', 'mark', 'mkmk', 'ccmp', 'tnum', 'locl'], 'inter.woff2', unicodes=latin)
print('Inter Tight', size, 'байт, нет пиньиня:', [c for c in PINYIN if ord(c) not in have])
chars = subprocess.run(['node', os.path.join(ROOT, 'build/app.js'), '--glyphs'], capture_output=True, text=True, check=True).stdout.strip()
have, size = make(sys.argv[2], (500, 500, 900), [], 'notosc.woff2', text=chars)
print('Noto Sans SC', size, 'байт,', len(chars), 'знаков, нет:', [c for c in chars if ord(c) not in have])
