#!/usr/bin/env python3
"""Превью, раунд 2: три направления с РАЗНЫМ каркасом экрана (не просто перекраска).  python3 gen2.py local|web"""
import sys, colorsys, json
MODE = sys.argv[1] if len(sys.argv) > 1 else 'local'
FONTS = '/tmp/claude-0/s/736433418167/scratchpad/fonts/node_modules'
def lin(c):
    c=c/255; return c/12.92 if c<=0.03928 else ((c+0.055)/1.055)**2.4
def lum(h):
    h=h.lstrip('#'); r,g,b=[int(h[i:i+2],16) for i in (0,2,4)]; return 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b)
def cr(a,b):
    la,lb=lum(a),lum(b)
    if la<lb: la,lb=lb,la
    return (la+0.05)/(lb+0.05)
def hexs(r,g,b): return '#%02X%02X%02X'%(round(r*255),round(g*255),round(b*255))
def mix(a,b,t):  # t доля a поверх b
    A=[int(a.lstrip('#')[i:i+2],16) for i in (0,2,4)]; B=[int(b.lstrip('#')[i:i+2],16) for i in (0,2,4)]
    return '#%02X%02X%02X'%tuple(round(A[i]*t+B[i]*(1-t)) for i in range(3))
def fit(color,bg,target,step=0.01):
    h=color.lstrip('#'); r,g,b=[int(h[i:i+2],16)/255 for i in (0,2,4)]; H,L,S=colorsys.rgb_to_hls(r,g,b); dark=lum(bg)<0.4
    for _ in range(100):
        c=hexs(*colorsys.hls_to_rgb(H,L,S))
        if cr(c,bg)>=target: return c
        L=min(1,L+step) if dark else max(0,L-step)
    return c

# ---------------- палитры (плоские значения; полупрозрачные слои пересчитаны в итоговый цвет для проверки контраста) ----------------
P = {}
P['a'] = dict(
 light=dict(bg='#F6F6F3', ink='#0A0A0A', mut='#55554F', edge='#8C8C85', hair='#D9D9D3', mark='#FFE14D', onmark='#0A0A0A', bad='#C01F1F', cta='#0A0A0A', oncta='#F6F6F3'),
 dark =dict(bg='#0C0C0C', ink='#F4F4F0', mut='#A6A6A0', edge='#6E6E69', hair='#262624', mark='#FFE14D', onmark='#0A0A0A', bad='#FF7B6B', cta='#F4F4F0', oncta='#0C0C0C'))
# стекло: base — фон под панелью; panel — панель после наложения прозрачности (для расчёта контраста)
def glass(th):
    if th=='light':
        base='#E4EBEE'; panel=mix('#FFFFFF',base,0.62)
        return dict(bg=base, panel=panel, ink='#0F1A22', mut='#43525C', edge='#6E8089', pri='#0E6F67', onpri='#FFFFFF', ok='#0B6B4B', okp=mix('#B8F0D8',base,0.55), bad='#A4262F', badp=mix('#FFC9CD',base,0.55), tones=['#0A6A93','#8A5A00','#6B3FD1','#B0267A','#43525C'])
    base='#0D141B'; panel=mix('#FFFFFF',base,0.08)
    return dict(bg=base, panel=panel, ink='#EEF4F7', mut='#9FB0BA', edge='#6A7F8B', pri='#7FE0D2', onpri='#06201C', ok='#6FE3B0', okp=mix('#2FD08E',base,0.22), bad='#FF8E98', badp=mix('#FF6B78',base,0.22), tones=['#6FD0F2','#F0C25A','#BBA2FF','#FF92CC','#9FB0BA'])
P['b']=dict(light=glass('light'), dark=glass('dark'))
P['c'] = dict(
 light=dict(bg='#D8D6CF', cap='#E9E7E1', capedge='#A29E93', lcd='#CBD3BE', lcdink='#161B11', ink='#1B1B19', mut='#4D4B45', edge='#7B776C', orange='#FF5A1F', onorange='#17120E', led='#FF5A1F', ok='#146229', okcap='#D4E7CC', bad='#B3261E', badcap='#EBD3CE', well='#CBC9C1'),
 dark =dict(bg='#1B1B1D', cap='#323235', capedge='#0A0A0B', lcd='#D3DAC6', lcdink='#141A0F', ink='#ECECE8', mut='#A5A5A0', edge='#6C6C70', orange='#FF6A33', onorange='#17120E', led='#FF6A33', ok='#58D68A', okcap='#27382C', bad='#FF8A80', badcap='#3D2826', well='#141416'))

# проверка: (метка, цвет текста, цвет фона, порог)
def checks(k, th):
    p = P[k][th]; r = {}
    if k=='a':
        r['текст/фон']=cr(p['ink'],p['bg']); r['второстепенный/фон']=cr(p['mut'],p['bg']); r['текст на маркере']=cr(p['onmark'],p['mark']); r['«ошибка» (слово)/фон']=cr(p['bad'],p['bg']); r['кнопка']=cr(p['oncta'],p['cta']); r['граница управляющих/фон (≥3)']=cr(p['edge'],p['bg'])
    if k=='b':
        r['текст/панель']=cr(p['ink'],p['panel']); r['второстепенный/панель']=cr(p['mut'],p['panel']); r['кнопка']=cr(p['onpri'],p['pri']); r['«верно»/плашка']=cr(p['ok'],p['okp']); r['«неверно»/плашка']=cr(p['bad'],p['badp']); r['граница/фон (≥3)']=cr(p['edge'],p['bg'])
    if k=='c':
        r['текст/ЖК-экран']=cr(p['lcdink'],p['lcd']); r['текст/клавиша']=cr(p['ink'],p['cap']); r['второстепенный/корпус']=cr(p['mut'],p['bg']); r['оранжевая клавиша']=cr(p['onorange'],p['orange']); r['«ОК»/клавиша']=cr(p['ok'],p['okcap']); r['«ERR»/клавиша']=cr(p['bad'],p['badcap']); r['контур клавиши/корпус (≥3)']=cr(p['edge'],p['bg'])
    return r
REP={}
for k in P:
    for th in ('light','dark'):
        p=P[k][th]
        if k=='b': p['tones']=[fit(fit(t,p['panel'],4.5),p['badp'],4.5) if False else fit(fit(fit(t,p['panel'],4.5),p['okp'],4.5),p['badp'],4.5) for t in p['tones']]
        c=checks(k,th); REP[f'{k} {th}']={a:round(b,2) for a,b in c.items()}
        for a,b in c.items(): assert b>=(3.0 if '≥3' in a else 4.5), (k,th,a,round(b,2))
json.dump(REP,open('contrast2.json','w'),ensure_ascii=False,indent=1)

# ---------------- иконки ----------------
def svg(path,w=24,cls=''): return f'<svg class="ic {cls}" width="{w}" height="{w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{path}</svg>'
IC=dict(x='<path d="M18 6 6 18M6 6l12 12"/>',spk='<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',ok='<path d="m5 12.5 4.5 4.5L19 7.5"/>',arr='<path d="M5 12h14M13 6l6 6-6 6"/>',play='<path d="M7 5v14l11-7Z"/>')
I=lambda n,w=24,cls='':svg(IC[n],w,cls)
TONE={'ā':1,'ē':1,'ī':1,'ō':1,'ū':1,'ǖ':1,'á':2,'é':2,'í':2,'ó':2,'ú':2,'ǘ':2,'ǎ':3,'ě':3,'ǐ':3,'ǒ':3,'ǔ':3,'ǚ':3,'à':4,'è':4,'ì':4,'ò':4,'ù':4,'ǜ':4}
def tone(s): return next((TONE[c] for c in s if c in TONE),0)
# контур тона: маленький график высоты голоса под слогом (цвет не нужен)
CONT={1:'M1 3H15',2:'M1 9 15 2',3:'M1 4Q5 11 8 10T15 2',4:'M1 2 15 10',0:'M6 6h4'}
def contour(t): return f'<svg class="cn" width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="{CONT[t]}"/></svg>'
def py_a(syls): return ''.join(f'<span class="sy">{s}{contour(tone(s))}</span>' for s in syls)
def py_b(syls): return ''.join(f'<span class="t{tone(s)}">{s}</span>' for s in syls)
def py_c(syls): return ''.join(f'<span class="sy">{s}<sup>{tone(s) or ""}</sup></span>' for s in syls)

OPT=[('老师',['lǎo','shī'],'bad'),('同学们',['tóng','xué','men'],''),('同学',['tóng','xué'],'ok'),('您好',['nín','hǎo'],'')]
EXH='我们是同学。'
# ---------- каркас A «Маркер»: без карточек, строки со штрихами, огромный иероглиф ----------
def phone_a(th):
    rows=''
    for i,(hz,py,st) in enumerate(OPT):
        lab={'bad':f'{I("x",16)}ТВОЙ ОТВЕТ','ok':f'{I("ok",16)}ВЕРНО'}.get(st,'')
        rows+=f'<button class="row {st}" type="button"><span class="ix">{i+1:02d}</span><span class="rhz"><span class="hl">{hz}</span></span><span class="rpy">{py_a(py)}</span><span class="rl">{lab}</span></button>'
    return f'''<div class="phone a {th}"><i class="prog"><b></b></i>
<div class="top"><button class="xb" type="button" aria-label="Выйти">{I('x',22)}</button><span class="mono">Задание 04 / 12</span><button class="pyb" type="button"><b>拼</b> вкл</button></div>
<section class="hero"><span class="mono">Слушай и выбери знак</span><div class="hzx">同学</div><div class="pyx">{py_a(['tóng','xué'])}</div><div class="rux">одноклассник</div><button class="lis" type="button">{I('spk',20)}<u>Слушать ещё раз</u></button></section>
<div class="rows">{rows}</div>
<section class="fb"><h3>Не то.</h3><p>Ты выбрал <b class="zh">老师</b> — «учитель». Здесь нужно <b class="zh">同学</b> — «одноклассник».</p><div class="ex"><span class="zh">{EXH}</span><span class="exp">{py_a(['wǒ','men'])}{py_a(['shì'])}{py_a(['tóng','xué'])}</span><span class="exr">мы одноклассники · Топик 4</span></div></section>
<button class="cta" type="button"><span>Дальше</span>{I('arr',24)}</button></div>'''
# ---------- каркас B «Стекло»: слои, панели у большого пальца, шторка обратной связи ----------
def phone_b(th):
    pills=''
    for hz,py,st in OPT:
        ic={'bad':I('x',20),'ok':I('ok',20)}.get(st,'')
        pills+=f'<button class="pill {st}" type="button"><span class="phz">{hz}</span><span class="ppy">{py_b(py)}</span><span class="pst">{ic}</span></button>'
    return f'''<div class="phone b {th}"><i class="orb o1"></i><i class="orb o2"></i>
<div class="top"><button class="gl xb" type="button" aria-label="Выйти">{I('x',22)}</button><div class="dash" role="progressbar" aria-valuenow="4" aria-valuemax="12">{''.join('<i class="on"></i>' if i<4 else '<i></i>' for i in range(12))}</div><button class="gl pyb" type="button"><b>拼</b> вкл</button></div>
<section class="hero"><div class="hzx">同学</div><div class="pyx">{py_b(['tóng','xué'])}</div><div class="rux">одноклассник</div><button class="gl spk" type="button" aria-label="Послушать ещё раз">{I('spk',26)}</button></section>
<div class="pills">{pills}</div>
<section class="gl sheet"><i class="grab"></i><div class="sh"><b>Не то</b></div><p>Ты выбрал <b class="zh">老师</b> — «учитель». Здесь нужно <b class="zh">同学</b> — «одноклассник».</p><div class="ex"><span class="zh">{EXH}</span> <span class="exp">{py_b(['wǒ','men'])} {py_b(['shì'])} {py_b(['tóng','xué'])}</span><span class="exr">мы одноклассники · Топик 4</span></div><button class="pri" type="button">Дальше {I('arr',22)}</button></section></div>'''
# ---------- каркас C «Пульт»: ЖК-экран, физические клавиши, светодиоды ----------
def phone_c(th):
    keys=''
    for hz,py,st in OPT:
        led={'ok':'<em class="led g"></em><span class="kl">OK</span>','bad':'<em class="led r"></em><span class="kl">ERR</span>'}.get(st,'')
        keys+=f'<div class="kw"><button class="key {st}" type="button"><span class="khz">{hz}</span><span class="kpy">{py_c(py)}</span>{led}</button></div>'
    return f'''<div class="phone c {th}">
<div class="top"><button class="key sm xb" type="button" aria-label="Выйти">{I('x',20)}</button><div class="leds" role="progressbar" aria-valuenow="4" aria-valuemax="12">{''.join('<i class="on"></i>' if i<4 else '<i></i>' for i in range(12))}</div><span class="mono cnt">04/12</span><button class="sw" type="button" aria-label="Пиньинь включён" aria-pressed="true"><i></i><span class="mono">拼</span></button></div>
<section class="lcd"><span class="mono">СЛУШАЙ И ВЫБЕРИ ЗНАК</span><div class="lrow"><div><div class="hzx">同学</div><div class="pyx">{py_c(['tóng','xué'])}</div></div><button class="key round spk" type="button" aria-label="Послушать ещё раз">{I('spk',28)}</button></div><div class="rux mono">ОДНОКЛАССНИК</div></section>
<div class="keys">{keys}</div>
<section class="well"><span class="mono">СООБЩЕНИЕ</span><h3>Не то</h3><p>Ты выбрал <b class="zh">老师</b> — «учитель». Здесь нужно <b class="zh">同学</b> — «одноклассник».</p><div class="ex"><span class="zh">{EXH}</span><span class="exp">{py_c(['wǒ','men'])} {py_c(['shì'])} {py_c(['tóng','xué'])}</span><span class="exr mono">мы одноклассники · Топик 4</span></div></section>
<button class="key orange" type="button"><span>ДАЛЬШЕ</span>{I('arr',22)}</button></div>'''
PH={'a':phone_a,'b':phone_b,'c':phone_c}

def toks(k,th):
    p=P[k][th]; css=''
    for n,v in p.items():
        if n=='tones':
            css+=''.join(f'--t{i+1 if i<4 else 0}:{c};' for i,c in enumerate(v))
        else: css+=f'--{n}:{v};'
    return f'.{k}.{th}{{{css}}}'
TOK=''.join(toks(k,th) for k in P for th in ('light','dark'))
CSS=open('opts2.css',encoding='utf8').read()

if MODE=='local':
    CY='U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'
    LA='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
    LX='U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
    def fam(name,pkg):
        b=f'{FONTS}/@fontsource-variable/{pkg}/files/{pkg}-'
        return ''.join(f"@font-face{{font-family:'{name}';font-weight:100 900;font-display:swap;src:url('file://{b}{s}-wght-normal.woff2') format('woff2');unicode-range:{ur}}}" for s,ur in (('cyrillic',CY),('latin',LA),('latin-ext',LX)))
    FONTSTYLE='<style>'+fam('Inter Tight','inter-tight')+fam('Geologica','geologica')+fam('JetBrains Mono','jetbrains-mono')+fam('IBM Plex Sans','ibm-plex-sans')+'</style>'+''.join(f"<link rel='stylesheet' href='file://{FONTS}/@fontsource/noto-sans-sc/{w}.css'>" for w in (400,500,700))
else:
    FONTSTYLE=("<link rel='preconnect' href='https://fonts.googleapis.com'><link rel='preconnect' href='https://fonts.gstatic.com' crossorigin>"
    "<link rel='stylesheet' href='https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&family=Geologica:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;700&family=IBM+Plex+Sans:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;700&display=swap'>")

META={
 'a':('Направление A · «Маркер»','Exaggerated Minimalism + Minimalism & Swiss (база: style)','Нет карточек и скруглений: строки со штрихами, огромный иероглиф, интерфейс как печатный лист. Единственный цвет — жёлтый маркер: как студент выделяет текст. Тон показан не цветом, а маленьким графиком высоты голоса под слогом.','Inter Tight (заголовки и текст) · JetBrains Mono (метки)','Похоже по духу на: Teenage Engineering, Nothing, редакционные сайты. Не похоже на: Duolingo, Notion-карточки.'),
 'b':('Направление B · «Стекло»','Liquid Glass + Spatial UI, только для панелей и кнопок (в базе: «Apply sparingly to navigation and controls»)','Матовое стекло на спокойном глубоком фоне, без ярких бликов. Всё управляемое — внизу, под большим пальцем: варианты стопкой, ответ — шторкой. Тон — цвет (подобран под стекло) плюс знак над гласной.','Geologica (текст и заголовки)','Похоже по духу на: iOS 26, Apple Music, Arc. Условие навыка: «risk:conditional» по доступности: нужен режим «меньше прозрачности».'),
 'c':('Направление C · «Пульт»','Skeuomorphism + Tactile Digital (ближайшие в базе; взрослая «аппаратная» трактовка — моя)','ЖК-экран с иероглифом и физические клавиши с реальным нажатием. Светодиоды вместо прогресс-бара, оранжевая клавиша — единственный яркий элемент. Тон — цифра рядом со слогом (tong²), как на дисплее.','JetBrains Mono (метки) · IBM Plex Sans (текст)','Похоже по духу на: Teenage Engineering, Playdate, старые плееры. Риск: нужно аккуратно с состояниями «нажато» (без сдвига вёрстки).')}
def sw(k):
    h=''
    for th,nm in (('light','Светлая'),('dark','Тёмная')):
        p=P[k][th]; names=[n for n in p if n!='tones']
        chips=''.join(f'<span class="swc"><i style="background:{p[n]}"></i><code>{n} {p[n]}</code></span>' for n in names)
        rep=' · '.join(f'{a}: <b>{b}</b>' for a,b in REP[f'{k} {th}'].items())
        h+=f'<div class="palrow"><b>{nm}</b><div class="sws">{chips}</div><div class="crep">Контраст (WCAG): {rep}</div></div>'
    return h
body=f'''<section class="now"><h2>Сейчас (для сравнения)</h2><div class="phones"><img src="current_light.png" alt="сейчас, светлая" width="260"><img src="current_dark.png" alt="сейчас, тёмная" width="260"></div></section>'''
for k in ('a','b','c'):
    t,s,d,f,r=META[k]
    body+=f'<article class="variant" id="{k}"><header><h2>{t}</h2><p class="st"><b>Стиль в базе ui-ux-pro-max:</b> {s}<br><b>Шрифты:</b> {f}</p><p>{d}</p><p class="ref">{r}</p></header><div class="phones">{PH[k]("light")}{PH[k]("dark")}</div><div class="pal">{sw(k)}</div></article>'
html=f'<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Направления дизайна, раунд 2</title>{FONTSTYLE}<style>{TOK}{CSS}</style></head><body><main><h1>Раунд 2: три разных каркаса экрана</h1><p class="intro">Один и тот же экран задания (после ошибки). Меняется не цвет, а устройство экрана: где иероглиф, как устроены варианты ответа, как показана обратная связь.</p>{body}</main></body></html>'
open('opts2.html','w',encoding='utf8').write(html); print('ok',MODE,len(html))
