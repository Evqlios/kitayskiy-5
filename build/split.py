#!/usr/bin/env python3
"""ОДНОРАЗОВОЕ разбиение готового beta.html на исходники в src/ (28.11.2026).
Без потерь: build/build.py собирает ровно тот же файл, байт в байт (проверка: python3 build/build.py --check).
Запуск (только чтобы перегенерировать src/ из готового файла; после этого правки вносятся в src/, а не в beta.html):
    python3 build/split.py [beta.html]
Как режется файл:
  1) HTML-оболочка, CSS, три встроенных скрипта (тема, SDK Firebase, HanziWriter) — отдельные файлы;
  2) главный скрипт режется по заголовкам-разделам вида «/* ===== … ===== */» и «/* ----- … ----- */» (95 мест),
     а очень длинные строки с данными (> 20 000 знаков: словари D, D13, HWDATA, индексы звука, теория) — по одному файлу в src/data/.
Порядок файлов задаёт src/manifest.txt (код слоёный: поздние объявления заменяют ранние, порядок менять нельзя)."""
import os, re, sys, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src_html = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'beta.html')
s = open(src_html, encoding='utf8', newline='').read()
OUT = os.path.join(ROOT, 'src')
if os.path.isdir(OUT): shutil.rmtree(OUT)
parts = []   # (путь внутри src, текст)
def add(path, text): parts.append((path, text))
TR = dict(zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя', ['a','b','v','g','d','e','e','zh','z','i','y','k','l','m','n','o','p','r','s','t','u','f','h','c','ch','sh','sch','','y','','e','yu','ya']))
def slug(t, n=38):
    t = ''.join(TR.get(c, c) for c in t.lower())
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:n].strip('-') or 'part'
i_style = s.index('<style>') + len('<style>'); i_style_end = s.index('</style>')
add('html/00-head.html', s[:i_style]); add('css/styles.css', s[i_style:i_style_end])
pos = i_style_end
def tag(open_re, pos):
    m = re.compile(open_re).search(s, pos); return m.start(), m.end()
# скрипт 1: тема
a, b = tag(r'<script>', pos); add('html/10-body.html', s[pos:b]); e = s.index('</script>', b)
add('js/theme-init.js', s[b:e]); pos = e
# скрипт 2: SDK Firebase (text/plain)
a, b = tag(r'<script type="text/plain" id="fbsrc">', pos); add('html/11-between.html', s[pos:b]); e = s.index('</script>', b)
add('vendor/firebase-sdk.js', s[b:e]); pos = e
# скрипт 3: HanziWriter
a, b = tag(r'<script>', pos); add('html/12-between.html', s[pos:b]); e = s.index('</script>', b)
add('vendor/hanzi-writer.js', s[b:e]); pos = e
# скрипт 4: главный (последний </script> в файле)
a, b = tag(r'<script>', pos); add('html/13-between.html', s[pos:b]); e = s.rindex('</script>')
main = s[b:e]; tail = s[e:]
lines = main.split('\n')   # без потери: склейка '\n'.join
cut = set([0])
for i, l in enumerate(lines):
    if re.match(r'^/\* ?(={3,}|-{3,})', l) or re.match(r'^// ={3,}', l): cut.add(i)
    if len(l) > 20000: cut.add(i); cut.add(i + 1)
cut = sorted(c for c in cut if c < len(lines))
bounds = list(zip(cut, cut[1:] + [len(lines)]))
used = set(); n = 0
for a_, b_ in bounds:
    seg = lines[a_:b_]; text = '\n'.join(seg) + ('\n' if b_ < len(lines) else '')
    first = seg[0]
    if len(first) > 20000:
        m = re.search(r'const\s+([A-Za-z0-9_$]+)\s*=', first[:200]); name = (m.group(1) if m else 'data').lower()
        path = 'data/%s.js' % name
    else:
        m = re.match(r'^/\*+\s*=*\s*(.+?)\s*=*\s*\*?/?\s*$', first); title = m.group(1) if m else (first or 'start')
        n += 1; path = 'js/%03d-%s.js' % (n, slug(title))
    k = 2; base = path
    while path in used: path = base.replace('.js', '-%d.js' % k); k += 1
    used.add(path); add(path, text)
add('html/99-tail.html', tail)
man = []
for path, text in parts:
    full = os.path.join(OUT, path); os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w', encoding='utf8', newline='').write(text); man.append(path)
open(os.path.join(OUT, 'manifest.txt'), 'w', encoding='utf8', newline='\n').write(
    '# Порядок сборки beta.html: файлы склеиваются без разделителей, как есть. Порядок менять нельзя.\n' + '\n'.join(man) + '\n')
print('файлов:', len(man), ' js-модулей:', n)
