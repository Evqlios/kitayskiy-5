#!/usr/bin/env python3
"""Собирает src/css/fonts.css: шрифты Forum (заголовки) и Onest (текст) встроены как data:-адреса.
Почему встраиваем: CSP страницы разрешает шрифты только из data: (font-src data:), сеть для шрифтов не нужна и не запрашивается.
Источник файлов: npm-пакеты @fontsource/forum 5.3.1 и @fontsource-variable/onest 5.3.2 (лицензия SIL OFL 1.1, docs/redesign/fonts/).
Запуск: python3 dev/tools/lantern_fonts.py <папка с распакованными пакетами>"""
import sys, base64, os
SRC = sys.argv[1]
CY = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'
LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
LX = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
FILES = [  # (семейство, вес, файл, диапазон символов)
  ('Forum', '400', 'fontsource-forum-5.3.1/package/files/forum-cyrillic-400-normal.woff2', CY),
  ('Forum', '400', 'fontsource-forum-5.3.1/package/files/forum-latin-400-normal.woff2', LA),
  ('Onest', '100 900', 'fontsource-variable-onest-5.3.2/package/files/onest-cyrillic-wght-normal.woff2', CY),
  ('Onest', '100 900', 'fontsource-variable-onest-5.3.2/package/files/onest-latin-wght-normal.woff2', LA),
  ('Onest', '100 900', 'fontsource-variable-onest-5.3.2/package/files/onest-latin-ext-wght-normal.woff2', LX),  # пиньинь: ā ǎ ǚ
]
css = '/* Шрифты «Фонари и панда»: Forum и Onest (SIL OFL 1.1), встроены data: — файл собран dev/tools/lantern_fonts.py, вручную не править */\n'
for fam, w, f, ur in FILES:
    b = base64.b64encode(open(os.path.join(SRC, f), 'rb').read()).decode()
    css += "@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n" % (fam, w, b, ur)
open('src/css/fonts.css', 'w', encoding='utf8').write(css)
print('src/css/fonts.css', len(css), 'байт')
