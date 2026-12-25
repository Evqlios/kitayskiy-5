const { NAME, oldNext } = require('./cur.js'); const OLD = oldNext();
// Новое, включённое только на next.html (NEXT): подсказка гостю войти и стартовый тест. На beta.html ничего этого нет.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..', '..'), bad = [], br = await chromium.launch();
  const open = async (name) => { const p = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e))); await p.goto('file://' + (name === 'next.html' ? OLD : path.join(root, name))); await p.waitForTimeout(700); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove()); return p; };
  // beta: новое включено и там (после проверки владельцем): подсказка гостю видна после первого упражнения
  let p = await open(NAME); await p.evaluate(() => { st.pt = { '1:intro': { s: 2, n: 1 } }; save(); st.tab = 'path'; route(); }); await p.waitForTimeout(300);
  if (!(await p.evaluate(() => !!document.querySelector('.login116')))) bad.push('beta: нет подсказки гостю');
  await p.close();
  // next: подсказка гостю после первого упражнения, «Позже» её прячет
  p = await open('next.html'); await p.evaluate(() => { st.pt = { '1:intro': { s: 2, n: 1 } }; save(); st.tab = 'path'; route(); }); await p.waitForTimeout(300);
  if (!(await p.$('.login116:not(.place117c)'))) bad.push('next: нет подсказки войти');
  await p.click('#lx116'); await p.evaluate(() => route()); await p.waitForTimeout(200);
  if (await p.$('#lg116')) bad.push('next: подсказка вернулась после «Позже»');
  await p.close();
  // next: карточки появляются уже на ПЕРВОМ показе экрана при загрузке (раньше первый route() шёл до модулей 116–119)
  { const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }); await ctx.addInitScript(() => { try{ if(!localStorage.getItem('hz5v1')) localStorage.setItem('hz5v1', JSON.stringify({ tab: 'path', pt: { '1:intro': { s: 2, n: 1 } } })); }catch(e){} });
    const q = await ctx.newPage(); await q.goto('file://' + OLD); await q.waitForTimeout(900); await q.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove()); await q.waitForTimeout(200);
    if (!(await q.$('#lg116'))) bad.push('next: подсказка гостю не видна на первом показе экрана'); await ctx.close(); }
  // next: стартовый тест — 6 верных подряд (группы уроков 1, 3, 5) → начать с урока 6; прогресс слов не пишется
  p = await open('next.html'); await p.evaluate(() => { st.tab = 'path'; route(); }); await p.waitForTimeout(300);
  if (!(await p.$('#pl117s'))) bad.push('next: нет карточки стартового теста');
  await p.click('#pl117s'); await p.waitForTimeout(300);
  const total = await p.evaluate(() => SS.total); if (total !== 12) bad.push('вопросов в тесте: ' + total);
  for (let i = 0; i < 12; i++) { await p.evaluate(i => { const t = SS.q[0]; if (!t) return; const idx = t.opts.findIndex(o => i < 6 ? o.ok : !o.ok); document.querySelectorAll('#view .opt')[idx].click(); const n = [...document.querySelectorAll('#view button')].find(b => /Дальше|Итог|Далее/.test(b.textContent)); n && n.click(); }, i); await p.waitForTimeout(100); }
  await p.waitForTimeout(300);
  if (!(await p.$('#pl117go'))) bad.push('нет экрана результата'); else { await p.click('#pl117go'); await p.waitForTimeout(300); }
  const r = await p.evaluate(() => ({ sl: st.sl, next: nextNode().L, prog: Object.keys(st.prog).length }));
  if (r.sl !== 6 || r.next !== 6) bad.push('стартовый урок: ' + JSON.stringify(r)); if (r.prog) bad.push('тест записал прогресс слов: ' + r.prog);
  // все неверно → с урока 1 (st.sl не ставится)
  const pl = await p.evaluate(() => window.placeStart117({})); if (pl !== 1) bad.push('placeStart({}) = ' + pl);
  const all = await p.evaluate(() => window.placeStart117({ 1: 2, 3: 2, 5: 2, 7: 2, 10: 2, 13: 2 })); if (all !== 14) bad.push('все верно → ' + all);
  if (p.errs.length) bad.push('ошибки: ' + p.errs[0]);
  await p.close();
  console.log(JSON.stringify({ problems: bad })); await br.close(); if (bad.length) process.exit(1);
})();
