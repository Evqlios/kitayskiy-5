"""Вырезает чёрно-белую гравюру с зелёного фона.
Рисунок серый (R=G=B), фон зелёный, поэтому прозрачность считается точно, а не подбирается:
пиксель = a*рисунок + (1-a)*фон. Разница G-R у рисунка почти 0, у фона максимальна, отсюда a.
Запуск: python3 dev/tools/cut_green.py вход.png выход.png
Библиотеки: Pillow (картинки), numpy (расчёты)."""
import sys
import numpy as np
from PIL import Image, ImageFilter

def cut(path):
    im = np.asarray(Image.open(path).convert('RGB'), float)
    diff = im[..., 1] - (im[..., 0] + im[..., 2]) / 2
    bg = np.median(im[diff > 200], axis=0)                       # настоящий цвет фона, а не обещанный #00FF00
    full = bg[1] - (bg[0] + bg[2]) / 2
    a = 1 - np.clip(diff / full, 0, 1)
    a = np.clip((a - .06) / .88, 0, 1)                           # убираем шум: почти фон -> 0, почти рисунок -> 1
    rgb = np.where(a[..., None] > .02, (im - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .02), 0)
    g = np.clip((rgb[..., 0] + rgb[..., 2]) / 2, 0, 255)         # зелёный канал не берём: в нём остатки фона
    dark = np.asarray(Image.fromarray(g.astype('uint8')).filter(ImageFilter.MinFilter(5)), float)
    g = np.where(a < .97, dark, g)                                # край контура чёрный: без этого на тёмном фоне виден серый ореол
    t = np.clip((g - 26) / (238 - 26), 0, 1)[..., None]          # чёрное и белое тянем к цветам сайта
    out = (1 - t) * np.array([9, 9, 9]) + t * np.array([248, 247, 242])
    return Image.fromarray(np.dstack([out, a * 255]).round().astype('uint8'), 'RGBA'), bg

if __name__ == '__main__':
    im, bg = cut(sys.argv[1]); im.save(sys.argv[2])
    a = np.asarray(im)[..., 3]
    print('фон', bg.round(), 'размер', im.size, 'непрозрачно %.1f%%' % ((a > 250).mean() * 100), 'полутона края %.1f%%' % (((a > 5) & (a <= 250)).mean() * 100))
