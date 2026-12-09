#!/usr/bin/env python3
"""Раунд 3: направление по референсу (тёплый персик, коралл, мята, китайские фонари, панда). python3 gen3.py local|web"""
import sys, colorsys, json
import art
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
def fit(color,bgs,target,step=0.01):
    bgs=[bgs] if isinstance(bgs,str) else bgs
    h=color.lstrip('#'); r,g,b=[int(h[i:i+2],16)/255 for i in (0,2,4)]; H,L,S=colorsys.rgb_to_hls(r,g,b); dark=lum(bgs[0])<0.4
    for _ in range(120):
        c=hexs(*colorsys.hls_to_rgb(H,L,S))
        if min(cr(c,x) for x in bgs)>=target: return c
        L=min(1,L+step) if dark else max(0,L-step)
    return c

T={}
T['light']=dict(bg1='#FFF4ED',bg2='#FDE5DA',surface='#FFFBF8',surface2='#FCEBE3',ink='#2B1B18',mut='#7A5148',head='#9E2A22',line='#F0D2C6',
  coral1='#FFB0A3',coral2='#FF8A7C',oncoral='#4A100C',okbg='#D8F0E8',ok='#0E6B5A',badbg='#FBDCDC',bad='#9B1C22',goldtext='#8A5600',
  cloud='#F7CDBD',cloud2='#EFB9A8',navbg='#FFFFFF',coinhole='#FFF4ED',
  tones=['#0F7C8A','#A15F00','#7A3FA0','#B0306A','#7A5148'])
T['dark']=dict(bg1='#1C1318',bg2='#2B1B21',surface='#2F2027',surface2='#3B2931',ink='#FFF0E8',mut='#D6B4AA',head='#FFA697',line='#44323C',
  coral1='#FFB0A3',coral2='#FF8A7C',oncoral='#4A100C',okbg='#173B34',ok='#7BE3CB',badbg='#47242B',bad='#FFA3AA',goldtext='#F6C96E',
  cloud='#3B2730',cloud2='#4B323D',navbg='#2F2027',coinhole='#2B1B21',
  tones=['#6FD3E4','#F0C25A','#C9A4F2','#FF93C4','#D6B4AA'])
REP={}
for th,p in T.items():
    s=[p['surface'],p['okbg'],p['badbg'],p['surface2'],p['bg2']]
    p['tones']=[fit(t,s,4.5) for t in p['tones']]
    # граница управляющих ≥3:1 к фону и карточке
    p['edge']=fit('#B98A7C' if th=='light' else '#8E6C66',[p['bg2'],p['surface'],p['bg1']],3.0)
    r={}
    r['текст / фон (мин. по градиенту)']=min(cr(p['ink'],p['bg1']),cr(p['ink'],p['bg2']))
    r['второстепенный / карточка']=cr(p['mut'],p['surface'])
    r['второстепенный / фон']=min(cr(p['mut'],p['bg1']),cr(p['mut'],p['bg2']))
    r['заголовок красный / фон']=min(cr(p['head'],p['bg1']),cr(p['head'],p['bg2']))
    r['кнопка: текст / коралл (оба края)']=min(cr(p['oncoral'],p['coral1']),cr(p['oncoral'],p['coral2']))
    r['«верно» / плашка']=cr(p['ok'],p['okbg']); r['«неверно» / плашка']=cr(p['bad'],p['badbg'])
    r['золотой текст / карточка']=cr(p['goldtext'],p['surface'])
    r['граница / фон (≥3)']=min(cr(p['edge'],p['bg2']),cr(p['edge'],p['surface']))
    r['тоны / любая плашка (мин.)']=min(cr(t,x) for t in p['tones'] for x in s)
    REP[th]={k:round(v,2) for k,v in r.items()}
    for k,v in r.items(): assert v>=(3.0 if '≥3' in k else 4.5),(th,k,round(v,2))
json.dump(REP,open('contrast3.json','w'),ensure_ascii=False,indent=1)

def svg(path,w=24,cls=''): return f'<svg class="ic {cls}" width="{w}" height="{w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{path}</svg>'
IC=dict(x='<path d="M18 6 6 18M6 6l12 12"/>',spk='<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',ok='<path d="m5 12.5 4.5 4.5L19 7.5"/>',arr='<path d="M5 12h14M13 6l6 6-6 6"/>',
 flame='<path d="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 .2 1.3.9 2 1.7 2C10.2 8 11 5.5 12 3Z"/>',user='<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 book='<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',route='<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
 grid='<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
 chev='<path d="m9 6 6 6-6 6"/>',clock='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',lock='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',repeat='<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>')
I=lambda n,w=24,cls='':svg(IC[n],w,cls)
TONE={'ā':1,'ē':1,'ī':1,'ō':1,'ū':1,'ǖ':1,'á':2,'é':2,'í':2,'ó':2,'ú':2,'ǘ':2,'ǎ':3,'ě':3,'ǐ':3,'ǒ':3,'ǔ':3,'ǚ':3,'à':4,'è':4,'ì':4,'ò':4,'ù':4,'ǜ':4}
py=lambda syls:''.join(f'<span class="t{next((TONE[c] for c in s if c in TONE),0)}">{s}</span>' for s in syls)
def ring(pc,label,size=64):
    C=2*3.14159*26
    return f'<span class="ring" style="width:{size}px;height:{size}px"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="rt" cx="32" cy="32" r="26"/><circle class="rv" cx="32" cy="32" r="26" style="stroke-dasharray:{C:.1f};stroke-dashoffset:{C*(1-pc):.1f}"/></svg><b>{label}</b></span>'
NAV=lambda active:'<nav class="nav" aria-label="Разделы">'+''.join(f'<button type="button" class="nt{" on" if k==active else ""}"{" aria-current=\"page\"" if k==active else ""}>{I(i,22)}<span>{n}</span></button>' for k,i,n in (('dict','book','Справочник'),('path','route','Путь'),('prac','grid','Практика')))+'</nav>'

def lessons():
    rows=[(1,'Привет!','你好！','с. 2–4',0.0,True),(2,'Меня зовут Ван Цзямин','我是王家明','с. 8–10',0,False),(3,'Спасибо!','谢谢！','с. 15–17',0,False)]
    h=''
    for n,ru,zh,pg,pc,cur in rows:
        h+=f'<article class="lesson{" cur" if cur else ""}"><span class="lno">{ring(pc,n,52)}</span><div>{"<em class=now>Сейчас</em>" if cur else ""}<small>Урок {n} · {pg}</small><b>{ru}</b><span class="zh">{zh}</span></div><span class="chev">{I("chev",20)}</span></article>'
    return h

def phone_path(th):
    return f'''<div class="phone path {th}"><div class="wm" aria-hidden="true">学</div>
<div class="lan l1">{art.lantern(58,uid="p1"+th)}</div><div class="lan l2">{art.lantern(44,uid="p2"+th,long=True)}</div><div class="coins">{art.coin(30,"p3"+th)}</div>
<div class="topchips"><span class="chip">{I('flame',18)}<b>0</b></span><button class="chip btn" type="button"><b class="zh">拼</b> вкл</button><button class="chip round" type="button" aria-label="Профиль">{I('user',20)}</button></div>
<section class="hero"><div class="txt"><span class="eyebrow">Урок 1 · Слова</span><h1>Китайский шаг за шагом</h1><p>6 минут в день, по учебнику 5 класса</p><button class="cta" type="button">Продолжить</button></div>
<div class="mascot">{art.cloud(210)}{art.panda('hold',176)}</div></section>
<section class="stats"><div class="stat">{ring(0,'0/6',52)}<span><b>Сегодня</b><small>минут занятий</small></span></div><div class="stat"><span class="sico">{I('flame',22)}</span><span><b>0 дней</b><small>серия</small></span></div></section>
<h2 class="sec">Курс</h2><div class="lessons">{lessons()}</div>{NAV('path')}</div>'''

def phone_task(th):
    opts=[('老师',['lǎo','shī'],'bad'),('同学们',['tóng','xué','men'],''),('同学',['tóng','xué'],'ok'),('您好',['nín','hǎo'],'')]
    o=''
    for hz,p_,st in opts:
        tag={'bad':f'<span class="tag">{I("x",16)}Твой ответ</span>','ok':f'<span class="tag">{I("ok",16)}Верно</span>'}.get(st,'')
        o+=f'<button class="opt {st}" type="button"><span class="ohz zh">{hz}</span><span class="opy">{py(p_)}</span>{tag}</button>'
    return f'''<div class="phone task {th}"><div class="wm" aria-hidden="true">同</div>
<div class="top"><button class="circ" type="button" aria-label="Выйти">{I('x',22)}</button><div class="pbar" role="progressbar" aria-valuenow="4" aria-valuemax="12"><i></i><em></em></div><span class="cnt">4<small>/12</small></span></div>
<section class="card q"><span class="lbl">Послушай и выбери знак</span><div class="qrow"><button class="spk" type="button" aria-label="Послушать ещё раз">{I('spk',26)}</button><div><div class="hzbig zh">同学</div><div class="pybig">{py(['tóng','xué'])}</div></div></div><span class="ru">одноклассник</span></section>
<div class="opts">{o}</div>
<section class="card fb"><div class="fbav">{art.panda('think',60)}</div><div><b class="fbt">Не то</b><p>Ты выбрал <b class="zh">老师</b> — «учитель». Здесь нужно <b class="zh">同学</b> — «одноклассник».</p><div class="ex"><span class="zh">我们是同学。</span><span class="exp">{py(['wǒ','men'])} {py(['shì'])} {py(['tóng','xué'])}</span><span class="exr">мы одноклассники · Топик 4</span></div></div></section>
<button class="cta wide" type="button">Дальше {I('arr',22)}</button></div>'''

def phone_result(th):
    return f'''<div class="phone result {th}"><div class="wm" aria-hidden="true">好</div>
<div class="lan l1">{art.lantern(54,uid="r1"+th)}</div><div class="lan l3">{art.lantern(54,uid="r2"+th,long=True)}</div><div class="coins c2">{art.coin(28,"r3"+th)}</div>
<div class="top"><span></span><span></span><button class="circ" type="button" aria-label="Закрыть">{I('x',22)}</button></div>
<section class="rhero"><div class="mascot big">{art.cloud(240)}{art.panda('cheer',210)}</div><span class="eyebrow">Занятие пройдено</span><h1>Хорошая работа!</h1><p>6 минут · 12 заданий</p></section>
<section class="trio"><div class="tile">{ring(0.75,'9/12',64)}<small>верно</small></div><div class="tile"><span class="sico big">{I('flame',28)}</span><b>1 день</b><small>серия</small></div><div class="tile"><span class="coinbig">{art.coin(34,"r4"+th,knot=False)}</span><b>+48</b><small>очков</small></div></section>
<section class="card rev"><b>Повторим завтра</b><div class="rchips"><span class="rc"><b class="zh">老师</b><small>{py(['lǎo','shī'])}</small></span><span class="rc"><b class="zh">您好</b><small>{py(['nín','hǎo'])}</small></span><span class="rc"><b class="zh">同学们</b><small>{py(['tóng','xué','men'])}</small></span></div></section>
<button class="cta wide" type="button">Продолжить урок {I('arr',22)}</button><button class="ghost" type="button">К пути</button></div>'''

def toks(th):
    p=T[th]; css=''
    for n,v in p.items():
        if n=='tones': css+=''.join(f'--t{i+1 if i<4 else 0}:{c};' for i,c in enumerate(v))
        else: css+=f'--{n}:{v};'
    return f'.{th}{{{css}}}'
TOK=toks('light')+toks('dark')
CSS=open('opts3.css',encoding='utf8').read()
if MODE=='local':
    CY='U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'
    LA='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
    LX='U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
    def fam(name,pkg):
        b=f'{FONTS}/@fontsource-variable/{pkg}/files/{pkg}-'
        return ''.join(f"@font-face{{font-family:'{name}';font-weight:100 900;font-display:swap;src:url('file://{b}{s}-wght-normal.woff2') format('woff2');unicode-range:{ur}}}" for s,ur in (('cyrillic',CY),('latin',LA),('latin-ext',LX)))
    FONTSTYLE='<style>'+fam('Onest','onest')+'</style>'+''.join(f"<link rel='stylesheet' href='file://{FONTS}/@fontsource/{x}'>" for x in ('forum/cyrillic-400.css','forum/latin-400.css','forum/latin-ext-400.css','noto-sans-sc/400.css','noto-sans-sc/500.css','noto-sans-sc/700.css'))
else:
    FONTSTYLE="<link rel='preconnect' href='https://fonts.googleapis.com'><link rel='preconnect' href='https://fonts.gstatic.com' crossorigin><link rel='stylesheet' href='https://fonts.googleapis.com/css2?family=Forum&family=Onest:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&display=swap'>"
def sw(th):
    p=T[th]; names=['bg1','bg2','surface','ink','mut','head','coral1','coral2','oncoral','ok','okbg','bad','badbg','goldtext','edge']
    chips=''.join(f'<span class="swc"><i style="background:{p[n]}"></i><code>{n} {p[n]}</code></span>' for n in names)
    tn=''.join(f'<span class="swc"><i style="background:{c}"></i><code>тон{["1","2","3","4","0"][i]} {c}</code></span>' for i,c in enumerate(p['tones']))
    rep=' · '.join(f'{a}: <b>{b}</b>' for a,b in REP[th].items())
    return f'<div class="palrow"><b>{"Светлая" if th=="light" else "Тёмная"}</b><div class="sws">{chips}{tn}</div><div class="crep">Контраст WCAG: {rep}</div></div>'
screens=''
for name,fn in (('Путь (главная)',phone_path),('Задание после ответа',phone_task),('Итог занятия',phone_result)):
    screens+=f'<article class="variant"><h2>{name}</h2><div class="phones">{fn("light")}{fn("dark")}</div></article>'
kit=f'<article class="variant"><h2>Набор иллюстраций</h2><div class="kit light">{art.panda("hold",150)}{art.panda("cheer",150)}{art.panda("think",150)}{art.lantern(60,uid="k1")}{art.lantern(60,uid="k2",long=True)}{art.coin(40,"k3")}{art.cloud(170)}</div></article>'
html=f'<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Направление по референсу</title>{FONTSTYLE}<style>{TOK}{CSS}</style></head><body><main><h1>Направление по референсу: «Фонари и панда»</h1><p class="intro">Тёплый персик, коралл, мята, фонари и монеты, талисман-панда, заголовки Forum. Тот же набор экранов в светлой и тёмной теме. Тексты из данных сайта.</p>{screens}{kit}<article class="variant"><h2>Палитра и контраст</h2><div class="pal">{sw("light")}{sw("dark")}</div><p class="intro" style="margin-top:12px">Шрифты: <b>Forum</b> (заголовки), <b>Onest</b> (текст, кириллица), <b>Noto Sans SC</b> (иероглифы).</p></article></main></body></html>'
open('opts3.html','w',encoding='utf8').write(html); print('ok',MODE,len(html))
