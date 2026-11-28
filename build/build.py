#!/usr/bin/env python3
"""Сборка beta.html из src/ (простая склейка файлов по src/manifest.txt, без разделителей).
    python3 build/build.py            — собрать beta.html в корне
    python3 build/build.py --check    — убедиться, что beta.html совпадает с исходниками (для CI)
Правки вносить в src/, потом собрать и закоммитить И src/, И beta.html (GitHub Pages раздаёт готовый beta.html)."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
names = [l.strip() for l in open(os.path.join(SRC, 'manifest.txt'), encoding='utf8') if l.strip() and not l.startswith('#')]
out = ''.join(open(os.path.join(SRC, n), encoding='utf8', newline='').read() for n in names)
target = os.path.join(ROOT, 'beta.html')
if '--check' in sys.argv:
    cur = open(target, encoding='utf8', newline='').read()
    if cur != out:
        print('beta.html НЕ совпадает с src/: запусти python3 build/build.py'); sys.exit(1)
    print('ok: beta.html совпадает с src/ (%d файлов, %d байт)' % (len(names), len(out.encode('utf8'))))
else:
    open(target, 'w', encoding='utf8', newline='').write(out)
    print('собран beta.html: %d файлов, %d байт' % (len(names), len(out.encode('utf8'))))
