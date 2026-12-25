"""Готовит гравюры владельца для сайта: из папки с PNG делает src/app/art/*.webp и записи в art.json.
1. Рисунки на зелёном фоне вырезает (cut_green.py), лишние поля обрезает.
2. На сценах уроков убирает красный круг: он читается как флаг Японии. Круг заливается ночным небом, облако и крыши перед ним остаются.
3. Красным делает китайские предметы на самих сценах: фонари, ворота, камень печати. Белое внутри контура становится красным, чёрная штриховка сохраняется.
Запуск: python3 dev/tools/make_art.py ПАПКА_С_PNG
Библиотеки: Pillow (картинки), numpy (расчёты)."""
import glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cut_green import cut

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = os.path.join(ROOT, 'src/app/art')
RED, INK = np.array([245, 50, 24.]), np.array([16, 16, 16.])
SRC = 'сгенерировано владельцем проекта в ChatGPT по промту из docs/redesign-2027/prompts.html, 25.12.2026'
# имя на сайте: (номер файла, ширина для компьютера, ширина для телефона)
CUT = {'tiger': (1, 1400, 800), 'cliff': (2, 900, 560), 'cliff2': (3, 900, 560), 'pavilion': (4, 900, 560), 'cup': (6, 560, 380), 'tea': (7, 1000, 700), 'mic': (8, 460, 320), 'slips': (9, 620, 420)}   # рисунок 9: бамбуковая книга, прислана отдельно вместо оригами
# Координаты сняты с листа, где рисунок уменьшен в K раз. e — овал (центр, радиусы), r — прямоугольник, p — многоугольник (P — то же в точках самого рисунка), lan — фонарь (центр, радиусы, низ кисти)
K = 3072 / 2300
SCENES = {
  1: [('P', 344, 248, 414, 306, 414, 938, 355, 928, 300, 878, 284, 852, 264, 824, 264, 352, 300, 299), ('P', 1174, 261, 1198, 285, 1224, 320, 1238, 350, 1232, 818, 1209, 851, 1197, 869, 1150, 922, 1107, 940, 1107, 316)],
  2: [('p', 260, 335, 430, 332, 430, 522, 350, 530, 262, 505), ('e', 188, 505, 60, 25)],
  3: [('p', 980, 333, 1060, 388, 1030, 403, 1030, 466, 925, 466, 925, 403, 897, 388), ('e', 762, 196, 14, 6)],
  4: [('lan', 139, 153, 98, 82, 360), ('lan', 277, 238, 41, 43, 360), ('lan', 334, 296, 23, 28, 364)],
  5: [('p', 258, 470, 345, 463, 353, 546, 275, 556, 262, 515), ('p', 521, 486, 590, 480, 596, 552, 530, 561), ('p', 706, 506, 760, 500, 764, 561, 712, 569)],
  6: [('p', 297, 160, 305, 190, 372, 215, 355, 228, 382, 245, 365, 262, 362, 296, 232, 296, 232, 262, 218, 248, 245, 228, 232, 212, 290, 190)],
  7: [('lan', 575, 123, 55, 40, 216), ('lan', 449, 242, 17, 15, 262), ('lan', 701, 244, 17, 15, 264)],
  8: [('p', 760, 452, 772, 434, 800, 430, 905, 448, 955, 468, 974, 500, 974, 540, 935, 551, 880, 536, 762, 492)],
  9: [('lan', 296, 222, 87, 70, 420), ('lan', 455, 270, 45, 38, 370), ('lan', 564, 318, 36, 33, 393), ('lan', 664, 350, 29, 29, 402), ('lan', 742, 368, 25, 22, 415), ('lan', 808, 385, 22, 20, 422), ('lan', 871, 395, 19, 19, 435), ('lan', 935, 410, 27, 25, 472), ('lan', 1022, 362, 29, 35, 442), ('lan', 405, 402, 31, 28, 476), ('lan', 492, 395, 22, 22, 425), ('lan', 552, 411, 19, 20, 440), ('lan', 612, 418, 17, 15, 440), ('lan', 665, 425, 15, 15, 450), ('lan', 493, 464, 17, 14, 490)],
  10: [('lan', 259, 135, 65, 55, 310)],
  11: [('lan', 470, 184, 63, 50, 320), ('p', 958, 501, 1036, 523, 1028, 622, 943, 563)],
  12: [('p', 422, 418, 447, 430, 478, 510, 522, 590, 552, 695, 543, 702, 478, 610, 452, 525, 412, 440)],
  13: [('lan', 109, 228, 73, 68, 392), ('lan', 351, 300, 42, 39, 405), ('lan', 524, 352, 24, 22, 412), ('lan', 633, 396, 17, 16, 432), ('lan', 1106, 352, 31, 28, 414), ('lan', 965, 403, 13, 14, 430)],
  14: [('lan', 477, 115, 79, 60, 240)],
  15: [('lan', 309, 70, 78, 72, 236), ('lan', 627, 153, 52, 49, 270), ('e', 755, 512, 29, 19)],
}

def mask(size, shapes):
    m = Image.new('L', size); d = ImageDraw.Draw(m)
    for k, *v in shapes:
        v = v if k == 'P' else [x * K for x in v]
        if k in 'pP': d.polygon(v, fill=255)
        if k == 'e': d.ellipse([v[0] - v[2], v[1] - v[3], v[0] + v[2], v[1] + v[3]], fill=255)
        if k == 'lan':
            x, y, rx, ry, low = v
            d.ellipse([x - rx, y - ry, x + rx, y + ry], fill=255); d.rectangle([x - rx * .34, y - ry * 1.16, x + rx * .34, y + ry * 1.22], fill=255); d.rectangle([x - rx * .17, y, x + rx * .17, low], fill=255)
    return np.asarray(m, float)[..., None] / 255

def scene(path, shapes):
    im = np.asarray(Image.open(path).convert('RGB'), float)
    sun = ((im[..., 0] - im[..., 2]) > 60)[..., None]                           # красный пиксель: синего намного меньше
    g = np.where(sun, 0, im.mean(axis=2, keepdims=True)) / 245; g = np.clip((g - .05) / .9, 0, 1)
    light = mask(im.shape[1::-1], shapes); paper = np.array([248, 247, 242.]) * (1 - light) + RED * light
    return Image.fromarray((INK * (1 - g) + paper * g).round().astype('uint8')), int(sun.sum())

def save(im, name, wide, small, q):
    for w, f in ((wide, name), (small, name + '-m')):
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(os.path.join(OUT, f + '.webp'), quality=q, method=6, alpha_quality=80)
    return {'w': wide, 'h': round(im.height * wide / im.width), 'src': SRC}

if __name__ == '__main__':
    src = sys.argv[1]; meta = json.load(open(os.path.join(OUT, 'art.json'), encoding='utf8')); one = lambda n: glob.glob(os.path.join(src, '%02d-*.png' % n))[0]
    for name, (n, w, s) in CUT.items():
        im = cut(one(n))[0]; meta[name] = save(im.crop(im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox()), name, w, s, 62)
    # три облака на одном листе: режем по пустым строкам
    im = cut(one(5))[0]; rows = (np.asarray(im)[..., 3] > 12).any(axis=1); edge = np.flatnonzero(np.diff(np.r_[0, rows.astype(int), 0])); k = 0
    for a, b in zip(edge[::2], edge[1::2]):
        if b - a < 60: continue
        k += 1; c = im.crop((0, a, im.width, b)); meta['cloud%d' % k] = save(c.crop(c.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()), 'cloud%d' % k, 700, 420, 62)
    for L, shapes in SCENES.items():
        im, n = scene(one(9 + L), shapes); meta['les%d' % L] = dict(save(im, 'les%d' % L, 1040, 660, 44), src=SRC + '; красный круг убран, предметы окрашены: dev/tools/make_art.py')
        print('урок', L, 'красных точек убрано', n)
    json.dump(meta, open(os.path.join(OUT, 'art.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
