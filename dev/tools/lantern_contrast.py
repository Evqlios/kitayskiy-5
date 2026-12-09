#!/usr/bin/env python3
"""Токены «Фонари и панда» (раунд 3) и проверка контраста WCAG.
Палитра T и функция fit перенесены без изменений из docs/design-options/src/gen3.py
(ветка claude/optimistic-shannon-kmcxca, коммит eeb2523). Добавлены только пары, которых в макете не было
(фокус-кольцо, панель, тост, неактивный текст). Запуск: python3 dev/tools/lantern_contrast.py [--css]
Без ключа печатает отчёт контраста (JSON); с --css — блок переменных для src/css/lantern.css. Падает (assert), если пара ниже нормы."""
import sys, colorsys, json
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
    # темнит (светлая тема) или осветляет (тёмная) цвет по светлоте HLS, пока контраст ко ВСЕМ фонам не станет ≥ target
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
    # --- пары, добавленные при переносе на сайт ---
    r['текст / карточка и плашка 2']=min(cr(p['ink'],p['surface']),cr(p['ink'],p['surface2']))
    r['второстепенный / плашка 2']=cr(p['mut'],p['surface2'])
    r['заголовок красный / карточка']=min(cr(p['head'],p['surface']),cr(p['head'],p['surface2']))
    r['кольцо фокуса (head) / фон и карточка (≥3)']=min(cr(p['head'],x) for x in (p['bg1'],p['bg2'],p['surface']))
    r['текст панели / панель']=min(cr(p['mut'],p['navbg']),cr(p['ink'],p['navbg']))
    r['коралл (кольцо прогресса) / карточка (≥3)']=cr(p['coral2'],p['surface']) if th=='dark' else cr(p['head'],p['surface'])
    REP[th]={k:round(v,2) for k,v in r.items()}
    for k,v in r.items(): assert v>=(3.0 if '≥3' in k else 4.5),(th,k,round(v,2))
def css():
    out=[]
    for th,p in T.items():
        v=''.join(f'--lp-{n}:{c};' for n,c in p.items() if n!='tones')+''.join(f'--lp-t{[1,2,3,4,0][i]}:{c};' for i,c in enumerate(p['tones']))
        out.append((th,v))
    return out
if __name__=='__main__':
    if '--css' in sys.argv:
        for th,v in css(): print(th, v)
    else: print(json.dumps(REP,ensure_ascii=False,indent=1))
