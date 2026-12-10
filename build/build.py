#!/usr/bin/env python3
"""Сборка site1004.html и next.html из src/ (простая склейка файлов по src/manifest.txt, без разделителей).
    python3 build/build.py            — собрать site1004.html в корне
    python3 build/build.py --check    — убедиться, что beta.html совпадает с исходниками (для CI)
Правки вносить в src/, потом собрать и закоммитить И src/, И site1004.html (GitHub Pages раздаёт готовый site1004.html)."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
names = [l.strip() for l in open(os.path.join(SRC, 'manifest.txt'), encoding='utf8') if l.strip() and not l.startswith('#')]
out = ''.join(open(os.path.join(SRC, n), encoding='utf8', newline='').read() for n in names)
# Две страницы из одних исходников: site1004.html (боевая) и next.html (тестовая «Next»: флаг NEXT включает новое до проверки владельцем)
MARK = "const VERSION25 = 'Beta';"
assert MARK in out, 'в src нет строки VERSION25 = Beta'
pages = [('site1004.html', out.replace(MARK, "const VERSION25 = 'site1004';", 1)), ('next.html', out.replace(MARK, "const VERSION25 = 'Next';", 1))]
if '--check' in sys.argv:
    for name, text in pages:
        cur = open(os.path.join(ROOT, name), encoding='utf8', newline='').read()
        if cur != text:
            print('%s НЕ совпадает с src/: запусти python3 build/build.py' % name); sys.exit(1)
    print('ok: site1004.html и next.html совпадают с src/ (%d файлов, %d байт)' % (len(names), len(out.encode('utf8'))))
else:
    for name, text in pages:
        open(os.path.join(ROOT, name), 'w', encoding='utf8', newline='').write(text)
    print('собраны site1004.html и next.html: %d файлов, %d байт' % (len(names), len(out.encode('utf8'))))
