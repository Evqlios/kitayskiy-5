#!/usr/bin/env python3
"""Генератор превью трёх визуальных направлений. python3 gen.py local|web  -> opts.html
local: шрифты из node_modules (для моих скриншотов); web: Google Fonts (для файла в репозитории)."""
import sys, colorsys, json
MODE = sys.argv[1] if len(sys.argv) > 1 else 'local'
FONTS = '/tmp/claude-0/s/736433418167/scratchpad/fonts/node_modules'

# ---------- расчёт контраста WCAG (формула из dev/DESIGN.md) ----------
def lin(c):
    c = c/255; return c/12.92 if c <= 0.03928 else ((c+0.055)/1.055)**2.4
def lum(h):
    h = h.lstrip('#'); r,g,b = [int(h[i:i+2],16) for i in (0,2,4)]
    return 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b)
def cr(a,b):
    la, lb = lum(a), lum(b)
    if la < lb: la, lb = lb, la
    return (la+0.05)/(lb+0.05)
def hexs(r,g,b): return '#%02X%02X%02X' % (round(r*255),round(g*255),round(b*255))
def fit(color, bg, target, step=0.01):
    """двигает яркость цвета от фона, пока контраст не достигнет target"""
    h = color.lstrip('#'); r,g,b = [int(h[i:i+2],16)/255 for i in (0,2,4)]
    H,L,S = colorsys.rgb_to_hls(r,g,b); dark_bg = lum(bg) < 0.4
    for _ in range(100):
        c = hexs(*colorsys.hls_to_rgb(H,L,S))
        if cr(c,bg) >= target: return c
        L = min(1,L+step) if dark_bg else max(0,L-step)
    return c

# ---------- палитры ----------
def pal(name, mode, base):
    p = dict(base); card = p['surface']
    # тоны: не красный/зелёный, чтобы не путать с «верно/неверно» (и тон всегда ещё отмечен знаком над гласной)
    tone = p['tones']
    p['tones'] = [fit(t, card, 4.5) for t in tone]
    return p

V = {}
V['v1'] = dict(
  title='Вариант 1 · «Объём»', style='Soft UI Evolution + Bento Box Grid', color_src='цвета: Study Together/Virtual Coworking (cobalt + session green), ключ colors.csv', font_src='Onest (ui) · Noto Sans SC (иероглифы)',
  light=dict(bg='#F2F5FB', surface='#FFFFFF', surface2='#E7EDF8', ink='#0E1A33', mut='#465671', line='#C9D4EA', pri='#2150D9', onpri='#FFFFFF', ok='#0B7A53', okbg='#DCF5E9', bad='#B42334', badbg='#FDE3E6', acc='#B45309',
             tones=['#0A6CA0','#9A5B00','#6B3FD1','#B0267A','#5A6679']),
  dark=dict(bg='#0A1020', surface='#131B30', surface2='#1B2642', ink='#EAF0FF', mut='#9DABC9', line='#2A3757', pri='#7C9BFF', onpri='#0A1020', ok='#52DDA1', okbg='#0F2F26', bad='#FF8592', badbg='#3A1822', acc='#F5B04C',
             tones=['#5CC8FF','#F2C14E','#B79CFF','#FF8AC8','#9DABC9']))
V['v2'] = dict(
  title='Вариант 2 · «Блоки»', style='Neubrutalism + Vibrant & Block-based', color_src='цвета: Educational App (orange) + Online Course (teal), colors.csv', font_src='Unbounded (заголовки) · Onest (текст) · Noto Sans SC',
  light=dict(bg='#FFF1D6', surface='#FFFFFF', surface2='#FFE2A8', ink='#16110C', mut='#55493B', line='#16110C', pri='#FF7A1A', onpri='#16110C', ok='#34D399', okbg='#34D399', bad='#FF5C6C', badbg='#FF5C6C', acc='#3A5BFF',
             tones=['#0A6CA0','#8A5200','#6B3FD1','#B0267A','#55493B']),
  dark=dict(bg='#14110E', surface='#201B16', surface2='#2C2520', ink='#FFF1D6', mut='#CDBFA8', line='#FFF1D6', pri='#FF8A33', onpri='#14110E', ok='#3DDC97', okbg='#3DDC97', bad='#FF6B78', badbg='#FF6B78', acc='#8EA2FF',
             tones=['#5CC8FF','#F2C14E','#B79CFF','#FF8AC8','#CDBFA8']))
V['v3'] = dict(
  title='Вариант 3 · «Бумага и тушь»', style='E-Ink / Paper + Editorial Grid + Nature Distilled', color_src='цвета: Book & Reading Tracker (paper/amber) + печать-киноварь; ключ colors.csv', font_src='Source Serif 4 (заголовки) · Manrope (текст) · Noto Serif SC',
  light=dict(bg='#F3ECDD', surface='#FBF7EC', surface2='#EBE2CE', ink='#211B14', mut='#5B5143', line='#CFC3AA', pri='#211B14', onpri='#FBF7EC', ok='#166A45', okbg='#DDEFE2', bad='#A8261F', badbg='#F6DFD8', acc='#B8321F',
             tones=['#0A6CA0','#8A5200','#6B3FD1','#B0267A','#5B5143']),
  dark=dict(bg='#10151C', surface='#19212B', surface2='#222C38', ink='#EEE7D8', mut='#A9A397', line='#303B49', pri='#EEE7D8', onpri='#10151C', ok='#5FD3A1', okbg='#143127', bad='#FF8A7D', badbg='#3B1D1B', acc='#FF7B5C',
             tones=['#5CC8FF','#F2C14E','#B79CFF','#FF8AC8','#A9A397']))

# проверка и вывод контраста
REPORT = {}
for k, v in V.items():
    for th in ('light','dark'):
        p = v[th]
        def fitall(t):
            for bgc in (p['surface'], p['okbg'], p['badbg'], p['surface2']):
                if k == 'v2' and bgc in (p['okbg'], p['badbg']): continue
                t = fit(t, bgc, 4.5)
            return t
        p['tones'] = [fitall(t) for t in p['tones']]
        e = p['line']
        if k != 'v2':
            e = fit(fit(e, p['bg'], 3.0), p['surface'], 3.0)
        p['edge'] = e
        pairs = {
          'текст на фоне': cr(p['ink'], p['bg']), 'мелкий текст на карточке': cr(p['mut'], p['surface']),
          'кнопка: текст на основном': cr(p['onpri'], p['pri']), 'верно: текст на плашке': cr(p['ok'], p['okbg']) if k!='v2' else cr(p['onpri'], p['ok']),
          'неверно: текст на плашке': cr(p['bad'], p['badbg']) if k!='v2' else cr(p['onpri'], p['bad']),
          'границы управляющих (edge, не текст)': cr(p['edge'], p['bg']),
        }
        REPORT[k+' '+th] = {a: round(b,2) for a,b in pairs.items()}
        p['tones_cr'] = [round(cr(t, p['surface']),2) for t in p['tones']]
json.dump(REPORT, open('contrast.json','w'), ensure_ascii=False, indent=1)

# ---------- иконки (контурные, один штрих 2px, один набор) ----------
def svg(path, w=24, cls=''):
    return f'<svg class="ic {cls}" width="{w}" height="{w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{path}</svg>'
IC = dict(
  x='<path d="M18 6 6 18M6 6l12 12"/>',
  spk='<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  ok='<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  no='<path d="M18 6 6 18M6 6l12 12"/>',
  arr='<path d="M5 12h14M13 6l6 6-6 6"/>',
  flame='<path d="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 .2 1.3.9 2 1.7 2C10.2 8 11 5.5 12 3Z"/>',
  book='<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  route='<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
  grid='<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
)
I = lambda n, w=24, cls='': svg(IC[n], w, cls)

TONE = {'ā':1,'ē':1,'ī':1,'ō':1,'ū':1,'ǖ':1,'á':2,'é':2,'í':2,'ó':2,'ú':2,'ǘ':2,'ǎ':3,'ě':3,'ǐ':3,'ǒ':3,'ǔ':3,'ǚ':3,'à':4,'è':4,'ì':4,'ò':4,'ù':4,'ǜ':4}
def pyhtml(syls):
    out = ''
    for s in syls:
        t = next((TONE[c] for c in s if c in TONE), 0)
        out += f'<span class="t{t}">{s}</span>'
    return out

def phone(vk, th):
    p = V[vk][th]
    opts = [('老师', ['lǎo','shī'], 'bad', 'Твой ответ'), ('同学们', ['tóng','xué','men'], '', ''), ('同学', ['tóng','xué'], 'ok', 'Верно'), ('您好', ['nín','hǎo'], '', '')]
    ohtml = ''
    for hz, py, state, tag in opts:
        icon = I('ok',18) if state=='ok' else I('no',18) if state=='bad' else ''
        tg = f'<span class="tag">{icon}{tag}</span>' if tag else ''
        ohtml += f'<button class="opt {state}" type="button"><span class="ohz">{hz}</span><span class="opy">{pyhtml(py)}</span>{tg}</button>'
    return f'''<div class="phone {vk} {th}">
<div class="top"><button class="xbtn" type="button" aria-label="Выйти">{I('x',22)}</button><div class="bar" role="progressbar" aria-valuenow="4" aria-valuemax="12"><i></i></div><span class="cnt">4<small>/12</small></span><span class="pychip" aria-label="Пиньинь включён"><b>拼</b>вкл</span></div>
<section class="hero"><span class="lbl">Послушай и выбери знак</span><div class="hrow"><button class="spk" type="button" aria-label="Послушать ещё раз">{I('spk',26)}</button><div><div class="hzbig">同学</div><div class="pybig">{pyhtml(['tóng','xué'])}</div></div></div><div class="ru">одноклассник</div></section>
<div class="opts">{ohtml}</div>
<section class="fb"><div class="fbh"><span class="fbi">{I('no',18)}</span><b>Не то</b></div><p>Ты выбрал <b class="hzi">老师</b> <span class="pyi">{pyhtml(['lǎo','shī'])}</span> — «учитель». Здесь нужно <b class="hzi">同学</b> — «одноклассник».</p><div class="ex"><span class="exhz">我们是同学。</span><span class="expy">{pyhtml(['wǒ','men'])} {pyhtml(['shì'])} {pyhtml(['tóng','xué'])}</span><span class="exru">мы одноклассники · Топик 4</span></div></section>
<button class="cta" type="button">Дальше {I('arr',22)}</button>
</div>'''

def tokens_css(vk, th):
    p = V[vk][th]
    t = p['tones']
    css = ''.join(f'--{k}:{p[k]};' for k in ('bg','surface','surface2','ink','mut','line','edge','pri','onpri','ok','okbg','bad','badbg','acc'))
    css += ''.join(f'--t{i+1 if i<4 else 0}:{t[i]};' for i in range(5))
    return f'.{vk}.{th}{{{css}}}'

TOK = ''.join(tokens_css(vk, th) for vk in V for th in ('light','dark'))

if MODE == 'local':
    def ff(fam, files, weight='100 900'):
        return ''.join(f"@font-face{{font-family:'{fam}';font-weight:{weight};font-display:swap;src:url('file://{FONTS}/{f}') format('woff2');unicode-range:{ur}}}" for f, ur in files)
    CY = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'
    LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
    LX = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
    def fam(name, pkg, wr='100 900'):
        b = f'@fontsource-variable/{pkg}/files/{pkg}-'
        return ff(name, [(b+'cyrillic-wght-normal.woff2', CY), (b+'latin-wght-normal.woff2', LA), (b+'latin-ext-wght-normal.woff2', LX)], wr)
    FONTCSS = fam('Onest','onest') + fam('Unbounded','unbounded','200 900') + fam('Manrope','manrope','200 800') + fam('Source Serif 4','source-serif-4','200 900')
    FONTCSS += f"<link rel='stylesheet' href='file://{FONTS}/@fontsource/noto-sans-sc/500.css'><link rel='stylesheet' href='file://{FONTS}/@fontsource/noto-sans-sc/700.css'><link rel='stylesheet' href='file://{FONTS}/@fontsource/noto-serif-sc/500.css'><link rel='stylesheet' href='file://{FONTS}/@fontsource/noto-serif-sc/700.css'>"
    FONTCSS = FONTCSS.replace("<link", "</style><link", 1) if False else FONTCSS
    HEADLINKS = ''
    FONTSTYLE = '<style>' + ''.join(x for x in FONTCSS.split("<link")[:1]) + '</style>' + ''.join('<link' + x for x in FONTCSS.split('<link')[1:])
else:
    FONTSTYLE = ("<link rel='preconnect' href='https://fonts.googleapis.com'><link rel='preconnect' href='https://fonts.gstatic.com' crossorigin>"
      "<link rel='stylesheet' href='https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&family=Unbounded:wght@500;700&family=Manrope:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&family=Noto+Sans+SC:wght@500;700&family=Noto+Serif+SC:wght@500;700&display=swap'>")

CSS = open('opts.css', encoding='utf8').read()

def swatches(vk):
    v = V[vk]; h = ''
    for th, nm in (('light','Светлая'),('dark','Тёмная')):
        p = v[th]
        sw = ''.join(f'<span class="sw"><i style="background:{p[k]}"></i><b>{lab}</b><code>{p[k]}</code></span>' for k, lab in (('bg','фон'),('surface','карточка'),('ink','текст'),('mut','второстепенный'),('pri','главная кнопка'),('ok','верно'),('bad','неверно'),('acc','акцент')))
        tn = ''.join(f'<span class="tsw" style="color:{c}">{["1","2","3","4","0"][i]}<small>{p["tones_cr"][i]}</small></span>' for i, c in enumerate(p['tones']))
        r = REPORT[vk+' '+th]
        rep = ' · '.join(f'{a} {b}' for a, b in list(r.items())[:3])
        h += f'<div class="palrow"><div class="pt">{nm}</div><div class="sws">{sw}</div><div class="tones">Тоны:&nbsp;{tn}</div><div class="crep">Контраст: {rep}</div></div>'
    return h

DESC = {
 'v1': 'Светло и чисто, мягкие тени и «плитки» разного размера. Кобальтовый синий для действий, зелёный только для «верно». Спокойно, похоже на нативное приложение. Меньше всего риска.',
 'v2': 'Крупные цветные блоки, чёрные контуры, жёсткая смещённая тень. Тёплый крем и мандариновый. Самый «не шаблонный» и узнаваемый, лучше всего читается на ярком солнце; но шумнее, чем остальные.',
 'v3': 'Тёплая бумага, чернила, красная печать как акцент, заголовки с засечками, иероглифы шрифтом как в печатном учебнике. Спокойно и по-учебному, без игрового. Тёмная версия: «ночные чернила», не чёрная.'}
FONTS_DESC = {
 'v1': ('Onest', 'Onest Съешь ещё этих мягких булок', 'font-family:Onest'),
 'v2': ('Unbounded + Onest', 'Unbounded Урок 4 Знаки', 'font-family:Unbounded'),
 'v3': ('Source Serif 4 + Manrope', 'Source Serif Мы одноклассники', 'font-family:"Source Serif 4"')}

body = ''
for vk, v in V.items():
    fn, sample, fstyle = FONTS_DESC[vk]
    body += f'''<article class="variant" id="{vk}"><header><h2>{v['title']}</h2><p class="st"><b>Стиль в базе ui-ux-pro-max:</b> {v['style']}<br><b>{v['color_src']}</b><br><b>Шрифты:</b> {v['font_src']}</p><p>{DESC[vk]}</p></header>
<div class="phones">{phone(vk,'light')}{phone(vk,'dark')}</div>
<div class="pal">{swatches(vk)}</div></article>'''

html = f'''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Направления дизайна · kitayskiy-5</title>{FONTSTYLE}<style>{TOK}{CSS}</style></head><body><main>
<h1>Три направления для редизайна</h1><p class="intro">Один и тот же экран: задание «Послушай и выбери знак» после ошибочного ответа. Видны: пиньинь рядом с иероглифом, цвет тона (плюс знак тона над гласной), состояния «верно/неверно» (цвет + иконка + слово), пример из учебника с переводом. Тексты — из данных сайта (слова урока 1, фраза s054 Топика 4).</p>{body}</main></body></html>'''
open('opts.html','w',encoding='utf8').write(html)
print('ok', MODE, len(html))
