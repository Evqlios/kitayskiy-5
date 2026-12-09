// Экраны «Фонари и панда» (этап 3): только представление, поведение прежнее.
// Проверяет: в занятии шапка и нижнее меню скрыты; после ответа ярлык «Верно/Твой ответ» и нет старых «✓/×»;
// итог занятия с плитками и пандой; «Учить» назван как вкладка; диалог выхода — Escape = «Остаться», фокус внутри
// и возвращается на «✕»; плашка «Нет подключения» появляется и исчезает; пустой поиск — панда над прежней подсказкой.
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const b = await chromium.launch(); const P = []; const errs = []; const bad = s => P.push(s);
  const ctx = await b.newContext({ viewport: { width: 360, height: 800 } }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('about:blank'); await p.goto(cur.URL); await p.waitForTimeout(900);
  await p.evaluate(() => { document.getElementById('welcome')?.remove(); localStorage.setItem('hz5how', '1'); });

  // 1. занятие: шапка и меню скрыты, после неверного ответа — ярлыки
  await p.evaluate(() => startSession(1, 'listen', true)); await p.waitForTimeout(300);
  const hid = await p.evaluate(() => [getComputedStyle(document.getElementById('nav')).display, getComputedStyle(document.querySelector('header')).display]);
  if (hid.join() !== 'none,none') bad('в занятии видны меню/шапка: ' + hid);
  await p.evaluate(() => { let g = 0; while (SS.q[0].k !== 'mc' && g++ < 30) document.getElementById('snx')?.click(); const t = SS.q[0]; const i = t.opts.findIndex(o => !o.ok); document.querySelectorAll('#view .opt')[i].click(); });
  await p.waitForTimeout(300);
  const tags = await p.evaluate(() => ({ r: document.querySelector('#stask .opt.right .lp-tag')?.textContent, w: document.querySelector('#stask .opt.wrong .lp-tag')?.textContent,
    old: getComputedStyle(document.querySelector('#stask .opt.wrong'), '::after').content }));
  if (tags.r !== 'Верно' || tags.w !== 'Твой ответ') bad('ярлыки вариантов: ' + JSON.stringify(tags));
  if (tags.old !== 'none' && tags.old !== 'normal') bad('старый значок после варианта виден: ' + tags.old);

  // Шапка на 360 px: выбор темпа виден, форма жалобы не перекрыта, фокус внутри.
  await p.evaluate(() => document.getElementById('snx')?.click());
  await p.locator('.lp-morebtn').click();
  const rate = p.locator('.lp-menu #rate22');
  const rateBox = await rate.boundingBox();
  if (!rateBox || rateBox.height < 44) bad('темп звука скрыт или меньше 44 px');
  else { const value = await rate.locator('option').last().getAttribute('value'); await rate.selectOption(value); if (await rate.inputValue() !== value) bad('темп не меняется'); }
  await p.locator('.lp-menu .top13').click();
  if (await p.locator('.lp-menu').isVisible()) bad('меню перекрывает форму');
  const cat = p.locator('.rep13top [data-rp="type"]').first();
  await cat.click({timeout:2000});
  await p.locator('.rep13top [data-rp="cancel"]').click();

  // 2. диалог выхода: Escape = «Остаться», фокус возвращается на «✕»
  await p.evaluate(() => document.getElementById('snx')?.click());
  await p.waitForTimeout(200); await p.click('#sx2'); await p.waitForTimeout(250);
  const d1 = await p.evaluate(() => { const d = document.getElementById('dlg106'); return d && { lab: d.getAttribute('aria-labelledby'), f: document.activeElement.dataset.r }; });
  if (!d1 || d1.lab !== 'dlg106h' || d1.f !== 'stay') bad('диалог: ' + JSON.stringify(d1));
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  const trap = await p.evaluate(() => !!document.activeElement.closest('#dlg106'));
  if (!trap) bad('Tab увёл фокус из диалога');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  const d2 = await p.evaluate(() => ({ open: !!document.getElementById('dlg106'), ss: !!SS, f: document.activeElement.id }));
  if (d2.open || !d2.ss || d2.f !== 'sx2') bad('Escape: ' + JSON.stringify(d2));

  // 3. итог занятия
  await p.evaluate(() => { let g = 0; while (SS && g++ < 200) { const t = SS.q[0]; if (!t) break; if (document.querySelector('#stask .fb') || t.k === 'show') { document.getElementById('snx').click(); continue; } if (t.k === 'mc') { const i = t.opts.findIndex(o => o.ok); document.querySelectorAll('#view .opt')[i].click(); continue; } break; } });
  await p.waitForTimeout(600);
  const end = await p.evaluate(() => ({ lp: !!document.querySelector('.card.end107.lp-end'), panda: !!document.querySelector('.lp-end .lp-panda'), tiles: document.querySelectorAll('.lp-trio .lp-tile').length, nav: getComputedStyle(document.getElementById('nav')).display }));
  if (!end.lp || !end.panda || end.tiles < 2) bad('итог: ' + JSON.stringify(end));
  if (end.nav !== 'none') bad('на итоге видно меню поверх кнопок');

  // 4. «Учить»
  await p.evaluate(() => { stopAll(); SS = null; st.tab = 'study'; st.ls = 'hub'; save(); route(); }); await p.waitForTimeout(300);
  const ht = await p.evaluate(() => view.querySelector('h1.ptitle')?.textContent);
  if (ht !== 'Учить') bad('заголовок раздела: ' + ht);

  // 5. пустой поиск
  await p.evaluate(() => { st.ls = 'dict'; save(); route(); }); await p.waitForTimeout(300);
  await p.fill('#dq', 'zzzzqq'); await p.waitForTimeout(400);
  const em = await p.evaluate(() => ({ panda: !!document.querySelector('#dres .lp-empty .lp-panda'), txt: /Ничего не найдено/.test(document.getElementById('dres').textContent) }));
  if (!em.panda || !em.txt) bad('пустой поиск: ' + JSON.stringify(em));

  // 6. нет сети
  await ctx.setOffline(true); await p.waitForTimeout(200);
  const off = await p.evaluate(() => ({ hidden: document.getElementById('lpnet').hidden, role: document.getElementById('lpnet').getAttribute('role') }));
  await ctx.setOffline(false); await p.waitForTimeout(200);
  const on = await p.evaluate(() => document.getElementById('lpnet').hidden);
  if (off.hidden || off.role !== 'status' || !on) bad('плашка сети: ' + JSON.stringify({ off, on }));

  console.log(JSON.stringify({ hid, tags, d1, d2, end, ht, em, off, on }));
  console.log('problems', P, 'errs', errs);
  await b.close(); if (P.length || errs.length) process.exit(1);
})();
