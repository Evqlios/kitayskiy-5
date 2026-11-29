// Каркас (ночная работа 28–29.11): ✕ и «Назад» спрашивают подтверждение, выделение/копирование интерфейса отключены, «читается:» скрыто по умолчанию
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const errs = [], out = { problems: [] };
  p.on('pageerror', e => errs.push(String(e))); const bad = m => out.problems.push(m);
  await p.goto(cur.URL); await p.waitForTimeout(900); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove());
  await p.evaluate(() => startSession(1, 'listen', true)); await p.waitForTimeout(500);
  await p.click('#sx2'); await p.waitForTimeout(200);
  if (!(await p.$('#dlg106'))) bad('✕ не спрашивает подтверждение');
  await p.click('#dlg106 [data-r="stay"]'); await p.waitForTimeout(200);
  if (await p.$('#dlg106') || !(await p.evaluate(() => !!SS))) bad('«Остаться» вышло из раздела');
  await p.evaluate(() => history.back()); await p.waitForTimeout(300);
  if (!(await p.$('#dlg106')) || !(await p.evaluate(() => !!SS))) bad('«Назад» не спросил подтверждение');
  await p.click('#dlg106 [data-r="go"]'); await p.waitForTimeout(400);
  if (await p.evaluate(() => !!SS)) bad('«Выйти» не вышло');
  // клавиатура: цифра выбирает вариант, Enter — «Дальше»
  await p.evaluate(() => startSession(1, 'listen', true)); await p.waitForTimeout(400);
  await p.keyboard.press('1'); await p.waitForTimeout(300);
  if (!(await p.$('#stask .fb'))) bad('цифра 1 не выбрала вариант');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  if (await p.$('#stask .fb')) bad('Enter не перешёл дальше');
  await p.evaluate(() => { stopAll(); SS = null; route(); });
  const sel = await p.evaluate(() => getComputedStyle(document.body).userSelect); if (sel !== 'none') bad('выделение разрешено: ' + sel);
  const ta = await p.evaluate(() => { const t = document.createElement('textarea'); document.body.appendChild(t); const v = getComputedStyle(t).userSelect; t.remove(); return v; }); if (ta === 'none') bad('в полях ввода выделение выключено');
  const rr = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'rr'; document.body.appendChild(d); const v = getComputedStyle(d).display; d.remove(); return v; }); if (rr !== 'none') bad('«читается» видно по умолчанию');
  console.log(JSON.stringify(out), 'errs', errs.filter(e => !/file:/.test(e))); await b.close(); if (out.problems.length || errs.length) process.exit(1);
})();
