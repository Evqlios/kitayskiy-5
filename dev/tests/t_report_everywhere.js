// Кнопка «Нашли ошибку? Сообщите» есть на каждом экране практики (карточки, письмо, списки, тест, фразы, голос, топики, ситуации), с номером предмета;
// не дублируется при перерисовке; в упражнении пути её по-прежнему одна.
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const br = await chromium.launch(), bad = [], p = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(cur.URL); await p.waitForTimeout(800); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove());
  const out = {};
  for (const ls of ['learn', 'write', 'wlist', 'quiz', 'build', 'voice', 'topic', 'sit']) {
    await p.evaluate(ls => { stopAll(); SS = null; st.tab = 'study'; st.ls = ls; route(); }, ls); await p.waitForTimeout(450);
    const r = await p.evaluate(() => ({ n: document.querySelectorAll('#view .rep13').length, id: (document.querySelector('#view .rep13') || { dataset: {} }).dataset.rep13 }));
    out[ls] = r; if (r.n !== 1) bad.push(ls + ': кнопок ' + r.n);
  }
  // знак с «в транскрипции имён» в списке: подсказка с пиньинем и примером без самого знака
  const t = await p.evaluate(() => { st.wlm = 'ru'; const c = cById['c025']; return wlPromptHTML(c).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); });
  if (!/mǎ/.test(t) || !/Где встречается/.test(t) || t.includes('玛')) bad.push('подсказка для знака из имён: ' + t);
  // в упражнении пути — одна кнопка
  await p.evaluate(() => { stopAll(); startSession(1, 'listen', true); }); await p.waitForTimeout(300);
  const o = await p.evaluate(() => { const t = SS.q[0]; document.querySelectorAll('#view .opt')[t.opts.findIndex(x => x.ok)].click(); return document.querySelectorAll('#view .rep13').length; });
  if (o !== 1) bad.push('в упражнении кнопок ' + o);
  if (errs.length) bad.push('ошибки: ' + errs[0]);
  console.log(JSON.stringify({ problems: bad, out })); await br.close(); if (bad.length) process.exit(1);
})();
