/* Контраст WCAG AA на настоящих экранах, в светлой и тёмной теме: каждая видимая надпись сравнивается со своим фоном.
   Мелкий текст от 4,5:1, крупный (от 24 px или жирный от 18,66 px) от 3:1. Заодно: зоны нажатия от 44 px на телефоне и нет горизонтальной прокрутки. */
const { chromium } = require('playwright'), L = require('./app_lib.js');
const PAGES = ['', 'course', 'lesson/3', 'lesson/3/words', 'lesson/3/rules', 'lesson/3/dialog', 'lesson/3/tasks', 'dict', 'dict/chars', 'word/w033', 'theory', 'practice', 'practice/kinds', 'cards', 'topics', 'roles', 'situations', 'write', 'speak', 'exam', 'report', 'report/lessons', 'report/awards', 'report/rating', 'settings', 'settings/sound', 'settings/study', 'settings/data', 'topics/1', 'cards/run', 'roles/2', 'task/3/listen', 'task/3/sent', 'task/6/sgu', 'write/run/1'];
const check = tap => {
  document.querySelectorAll('details').forEach(d => { d.open = true; });   // свёрнутое проверяем раскрытым
  const lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const rgb = s => { const m = (s.match(/[\d.]+/g) || []).map(Number); return m.length < 3 ? null : [m[0], m[1], m[2], m.length > 3 ? m[3] : 1]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  // фон: складываем полупрозрачные слои от самого элемента вверх до первого непрозрачного
  const back = e => {
    const st = [];
    for(let x = e; x; x = x.parentElement){ const c = rgb(getComputedStyle(x).backgroundColor); if(c && c[3]){ st.push(c); if(c[3] === 1) break; } }
    return st.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]);
  };
  const bad = new Map(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while(w.nextNode()){
    const n = w.currentNode, e = n.parentElement;
    if(!n.data.trim() || !e || /^(SCRIPT|STYLE|OPTION|NOSCRIPT)$/.test(e.tagName) || e.closest('.sr,[hidden],[disabled],.cov')) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect(); if(s.visibility === 'hidden' || !r.width || !r.height) continue;
    let op = 1; for(let x = e; x; x = x.parentElement) op *= +getComputedStyle(x).opacity;
    if(op < 0.05) continue;
    const b = back(e), c = rgb(s.color); c[3] *= op;
    const a = lum(over(c, b)), d = lum(b), k = (Math.max(a, d) + 0.05) / (Math.min(a, d) + 0.05);
    const px = parseFloat(s.fontSize), big = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
    if(k < (big ? 3 : 4.5) - 0.005) bad.set(e.tagName.toLowerCase() + '.' + e.className + ' ' + px + 'px', k.toFixed(2) + ' «' + n.data.trim().slice(0, 24) + '»');
  }
  const out = [...bad].slice(0, 8).map(x => x.join(' '));
  if(tap) for(const e of document.querySelectorAll('a,button,select,input')){
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if(!r.width || e.closest('.sr,.skip') || (e.closest('p,small,.chs') && s.display === 'inline')) continue;   // ссылка внутри строки текста — исключение WCAG 2.5.8
    if((r.height < 43.5 || r.width < 43.5) && out.length < 12) out.push(`зона нажатия ${Math.round(r.width)}×${Math.round(r.height)}: ${e.tagName}.${e.className} «${(e.textContent || '').trim().slice(0, 20)}»`);
  }
  if(document.documentElement.scrollWidth > innerWidth) out.push('горизонтальная прокрутка ' + (document.documentElement.scrollWidth - innerWidth));
  return out;
};
(async () => {
  const bad = [], srv = await L.serve(L.ROOT), b = await chromium.launch(), T = Date.now(), prog = {}, pt = {};
  for(let i = 1; i <= 12; i++) prog['w' + String(i).padStart(3, '0')] = { b: 3, d: T - i * 1e6, n: 4, c: 3, s: 2, df: 5, st: 2, sp: 0, lr: T - 9e7 };
  for(const n of ['intro', 'listen', 'sign']) pt['1:' + n] = { s: 3, n: 1 };
  const run = async (t, w) => {
    const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: t, reducedMotion: 'reduce' });
    const p = await L.open(c, srv.url + 'next.html', { hz5v1: { prog, pt, xp: 10, _ts: T } });
    for(const h of PAGES){
      await p.evaluate(x => { location.hash = x; }, '#/' + h); await p.waitForTimeout(350);
      for(const x of await p.evaluate(check, w < 700)) bad.push(`${t} ${w} #/${h}: ${x}`);
    }
    for(const x of p.errs) bad.push(`${t} ${w}: ${x}`);
    await c.close();
  };
  await Promise.all([run('light', 390), run('light', 1440), run('dark', 390), run('dark', 1440)]);
  await b.close(); srv.close(); L.done('app_contrast', bad, `${PAGES.length} экранов, 2 темы, 2 ширины`);
})();
