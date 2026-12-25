const { NAME, oldNext } = require('./cur.js'); const OLD = oldNext();
// Цель на день (next.html): по умолчанию 6 минут; выбор 3/5/10/15 меняет круг на «Пути» и подписи; на beta.html выбор не действует.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..', '..'), bad = [], br = await chromium.launch();
  for (const [name, next] of [[NAME, false], ['next.html', true]]) {
    const p = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + (name === 'next.html' ? OLD : path.join(root, name))); await p.waitForTimeout(700); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove());
    const def = await p.evaluate(() => todayParts().label); if (def !== '0/6') bad.push(name + ': по умолчанию ' + def);
    await p.evaluate(() => { st.gm = 10; st.act = { d: today(), s: 125 }; });
    const g = await p.evaluate(() => ({ lab: todayParts().label, h: todayParts().h, pc: Math.round(100 * todayParts().pc) }));
    if (next && (g.lab !== '2/10' || g.pc !== 21 || !/из 10/.test(g.h))) bad.push('next gm=10: ' + JSON.stringify(g));
    if (!next && (g.lab !== '2/10')) bad.push('beta gm=10 должен действовать: ' + JSON.stringify(g));
    {
      await p.evaluate(() => { delete st.gm; st.tab = 'stats'; route(); }); await p.waitForTimeout(300);
  await p.locator('#fs47-setup > summary').click();
      if (!(await p.$('#gmSeg'))) bad.push('нет переключателя цели в профиле');
      else { await p.click('#gmSeg [data-gm="3"]'); const l = await p.evaluate(() => ({ gm: st.gm, lab: todayParts().label })); if (l.gm !== 3 || !/\/3$/.test(l.lab)) bad.push('выбор 3 минут: ' + JSON.stringify(l)); await p.click('#gmSeg [data-gm="6"]'); if (await p.evaluate(() => st.gm !== undefined)) bad.push('6 должно сбрасывать st.gm'); }
    }
    if (errs.length) bad.push(name + ' ошибки: ' + errs[0]);
    await p.close();
  }
  console.log(JSON.stringify({ problems: bad })); await br.close(); if (bad.length) process.exit(1);
})();
