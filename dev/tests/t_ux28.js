// Правки по жалобам владельца 28.11: пять вкладок, «Словарь» с поиском, «Теория» отдельной вкладкой, большая кнопка «Продолжить»,
// переключатель пиньиня (сохраняется, прячет пиньинь), задания СГУ иероглифами вместо «голого» пиньиня, новые слова ПЕРЕД заданиями.
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = [], out = { problems: [] };
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(cur.URL); await p.waitForTimeout(900); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove());
  const bad = m => out.problems.push(m);
  // навигация
  const nav = await p.$$eval('#nav button', e => e.map(x => x.textContent.trim()));
  if (nav.join(',') !== 'Путь,Учить,Занятие,Статистика') bad('вкладки: ' + nav);
  const w = await p.evaluate(() => { const r = [...document.querySelectorAll('#nav button')].map(x => x.getBoundingClientRect()); return r.every(x => x.right <= innerWidth + 1 && x.left >= 0); });
  if (!w) bad('вкладки выходят за экран');
  const cont = await p.evaluate(() => (document.querySelector('.cta107') || {}).textContent || ''); if (!/Продолжить/.test(cont) || !/Урок \d+/.test(cont)) bad('нет большой кнопки «Продолжить»: ' + cont);
  // словарь
  await p.click('header .lp-bank'); await p.waitForTimeout(400);   // банк слов — кнопка в шапке
  if (await p.$('#how29')) bad('на «Словаре» открылась справка «Как тут учиться»');
  await p.fill('#dq', 'карандаш'); await p.waitForTimeout(200); let t = await p.evaluate(() => document.getElementById('dres').innerText); if (!/铅笔/.test(t)) bad('поиск по-русски: ' + t.slice(0, 80));
  await p.fill('#dq', 'qianbi'); await p.waitForTimeout(200); t = await p.evaluate(() => document.getElementById('dres').innerText); if (!/铅笔/.test(t)) bad('поиск по пиньиню без тонов: ' + t.slice(0, 80));
  await p.fill('#dq', '铅'); await p.waitForTimeout(200); t = await p.evaluate(() => document.getElementById('dres').innerText); if (!/铅笔/.test(t)) bad('поиск по иероглифу');
  await p.click('button.fl47-word-text'); await p.waitForTimeout(400); if (!(await p.evaluate(() => getComputedStyle(document.getElementById('sheet')).display !== 'none'))) bad('карточка слова из словаря не открылась');
  await p.evaluate(() => closeSheet && closeSheet());
  // теория отдельной вкладкой
  await p.click('.fl47-switch [data-dsw=theory]'); await p.waitForTimeout(500);
  const th = await p.evaluate(() => ({ on: [...document.querySelectorAll('#nav .on')].map(x => x.textContent.trim()), sub: document.getElementById('sub').style.display, how: !!document.getElementById('how29'), n: document.querySelectorAll('#view .th13c').length }));
  if (th.on.join() !== '' || !(await p.evaluate(() => document.querySelector('.lp-bank').classList.contains('on'))) || th.sub !== 'none' || th.how || th.n < 10) bad('теория: ' + JSON.stringify(th));
  // переключатель пиньиня
  await p.click('#nav >> text=Путь'); await p.waitForTimeout(300);
  await p.click('header .pybtn'); await p.waitForTimeout(200);
  const off = await p.evaluate(() => ({ pm: st.pm, cls: document.body.className, ls: JSON.parse(localStorage.getItem('hz5v1') || '{}').pm }));
  if (off.pm !== 'off' || !/pyoff/.test(off.cls)) bad('переключатель не выключил пиньинь: ' + JSON.stringify(off));
  await p.waitForTimeout(500); if ((await p.evaluate(() => JSON.parse(localStorage.getItem('hz5v1') || '{}').pm)) !== 'off') bad('пиньинь не сохранился');
  await p.click('header .pybtn'); await p.waitForTimeout(200); if ((await p.evaluate(() => st.pm)) !== 'on') bad('не включился обратно');
  // иероглифы вместо пиньиня (задание с. 29 упр. 4)
  const g = await p.evaluate(() => { const t = sguTask(D.sgu.find(x => x.id === 'g467')); return { cv: !!t.cv103, tiles: t.tiles.map(x => x.t), acc: t.acc[0].join(''), pyp: t.pyp }; });
  if (!g.cv || g.pyp || g.acc !== '这不是铅笔这是笔' || g.tiles.some(x => /^[a-zA-Zǎǐǒǔāēīōūáéíóúàèìòù]+$/.test(x))) bad('g467 не сконвертирован: ' + JSON.stringify(g));
  const cover = await p.evaluate(() => { const e = D.sgu.filter(x => x.t === 'build' && x.pyp); return { n: e.length, ok: e.filter(x => convertPyp103(x)).length }; });
  if (cover.ok < 55) bad('сконвертировано мало заданий: ' + JSON.stringify(cover));
  // новые слова до заданий: у раздела СГУ урока 6 первым идёт список, он считается как «посмотрел» и не ломает счёт
  const pre = await p.evaluate(() => { let f; for (let i = 0; i < 10; i++) { stopAll(); SS = null; startSession10(6, 'sgu'); f = SS.q[0]; if (f.nwlist) break; }   /* из 12 случайных заданий иногда нет ни одного нового слова — тогда списка нет, и это правильно: пробуем ещё */ return { show: f.k === 'show', list: !!f.nwlist, n: f.nwlist ? f.nwlist.length : 0 }; });
  if (!pre.show || !pre.list || !pre.n) bad('нет списка новых слов перед заданиями: ' + JSON.stringify(pre));
  await p.waitForTimeout(300);
  const btn = await p.evaluate(() => (document.getElementById('snx') || {}).textContent); if (!/дальше/i.test(btn || '')) bad('кнопка списка: ' + btn);
  await p.click('#snx'); await p.waitForTimeout(300);
  const after = await p.evaluate(() => ({ shows: SS.shows, first: SS.first, ans: SS.answered, banner: !!document.querySelector('.nw21:not(.nwpre)') && [...SS.nwSeen].length > 0 }));
  if (after.shows !== 1 || after.first !== 1 || after.ans !== 1) bad('счёт после списка: ' + JSON.stringify(after));
  console.log(JSON.stringify(out), JSON.stringify({ nav, cover, pre }), 'errs', errs.filter(e => !/file:/.test(e))); await b.close();
  if (out.problems.length || errs.length) process.exit(1);
})();
