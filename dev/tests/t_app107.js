// Ночная работа 28–29.11: новый «Путь», меню «Практика», «Профиль» с наградами, два шага приветствия, режим раздела (подробности свёрнуты, подтверждение выхода)
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = [], out = { problems: [] };
  p.on('pageerror', e => errs.push(String(e))); const bad = m => out.problems.push(m);
  await p.goto(cur.URL); await p.waitForTimeout(900); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove());
  // приветствие
  await p.evaluate(() => { localStorage.setItem('hz5ask', ''); window.hzAuthReady(null); }); await p.waitForTimeout(300);
  if (!(await p.$('#wnext'))) bad('нет кнопки «Начать»'); else { await p.click('#wnext'); await p.waitForTimeout(200); if (!(await p.$('#wvoice'))) bad('нет выбора голоса на 2-м шаге'); await p.click('#wlater'); await p.waitForTimeout(300); }
  if (await p.$('#welcome')) bad('приветствие не закрылось');
  if (!(await p.evaluate(() => !!SS && SS.node === 'intro' && SS.L === 1))) bad('новый ученик не попал сразу в первый раздел');
  await p.evaluate(() => { stopAll(); SS = null; route(); }); await p.waitForTimeout(300);
  // путь: герой и уровни
  const hero = await p.evaluate(() => ({ cta: !!document.querySelector('.cta107'), ring: !!document.querySelector('.hero107 .ring107'), units: document.querySelectorAll('.unit107').length, banners: document.querySelectorAll('.bs107').length, open: document.querySelectorAll('.unit107.open').length }));
  if (!hero.cta || !hero.ring || hero.units !== 15 || hero.banners !== 3 || hero.open !== 1) bad('путь: ' + JSON.stringify(hero));
  const lv = await p.evaluate(() => [0, 59, 60, 159, 160, 5000].map(x => level107(x).n)); if (lv.join() !== '1,1,2,2,3,10') bad('уровни: ' + lv);
  // раскрытие другого урока
  await p.click('.uh107[data-les="3"]'); await p.waitForTimeout(300); if ((await p.evaluate(() => st.open)) !== 3) bad('урок 3 не раскрылся');
  // практика: меню
  await p.click('#nav >> text=Учить'); await p.waitForTimeout(400);   // «Практика» переименована в «Учить» (редизайн «Фонари и панда»)
  if ((await p.$$('[data-hub]')).length !== 8) bad('в меню практики не 8 действий');
  await p.click('[data-hub="quiz"]'); await p.waitForTimeout(400); if ((await p.evaluate(() => st.ls)) !== 'quiz') bad('плитка «Тест» не открыла тест');
  await p.click('#sub [data-sub="hub"]'); await p.waitForTimeout(300); if ((await p.evaluate(() => st.ls)) !== 'hub') bad('«‹ Меню» не вернуло в меню');
  // профиль и награды
  await p.click('#nav >> text=Статистика');   // профиль = «Статистика» в панели await p.waitForTimeout(500);
  const pr = await p.evaluate(() => ({ me: !!document.querySelector('.me107'), ach: document.querySelectorAll('.ai107').length, set: !!document.getElementById('setPm') && !!document.getElementById('setRR') }));
  if (!pr.me || pr.ach !== 16 || !pr.set) bad('профиль: ' + JSON.stringify(pr));
  // награда выдаётся при выполнении условия
  const ach = await p.evaluate(() => { st.ach = {}; st.pt = { '1:intro': { s: 3, n: 1 } }; checkAch107(); return Object.keys(st.ach); });
  if (!ach.includes('first') || !ach.includes('perfect')) bad('награды не выданы: ' + ach);
  // раздел: ответ короткий, «Подробнее» свёрнуто
  await p.evaluate(() => startSession(1, 'listen', true)); await p.waitForTimeout(500);
  await p.evaluate(() => { const q = SS.q[0], i = q.opts.findIndex(o => o.ok); document.querySelectorAll('#view .opt')[i].click(); }); await p.waitForTimeout(400);
  const fb = await p.evaluate(() => { const d = document.querySelector('#stask .fb details.more107'); return { det: !!d, open: d && d.open, title: (document.querySelector('#stask .fb .t') || {}).textContent }; });
  if (!fb.det || fb.open || !/!/.test(fb.title || '')) bad('разбор после ответа: ' + JSON.stringify(fb));
  const e2 = errs.filter(e => !/file:/.test(e));
  console.log(JSON.stringify(out), JSON.stringify({ hero, lv, pr }), 'errs', e2); await b.close(); if (out.problems.length || e2.length) process.exit(1);
})();
