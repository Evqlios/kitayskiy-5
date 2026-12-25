// Навигация «Фонари и панда»: панель «Путь · Учить · Занятие · Статистика», банк слов в шапке, аппаратный «Назад».
// Проверяет: размеры касаний ≥44 px и панель в пределах экрана (360 px); «Занятие» начинает упражнение одним касанием с любого раздела;
// «Назад» поднимает на уровень выше и не закрывает сайт до «Пути»; «Назад» в упражнении по-прежнему спрашивает «Выйти?»; А1 живёт своим адресом.
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const b = await chromium.launch(); const bad = []; const errs = [];
  const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, hasTouch: true }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('about:blank'); await p.goto(cur.URL); await p.waitForTimeout(900);
  await p.evaluate(() => { document.getElementById('welcome')?.remove(); localStorage.setItem('hz5how', '1'); });
  const S = () => p.evaluate(() => (st.tab + '/' + st.ls + (SS ? '/SS' : '') + (location.hash || '')));
  // 1. панель
  const nav = await p.evaluate(() => [...document.querySelectorAll('#nav button')].map(x => { const r = x.getBoundingClientRect(); return { t: x.textContent.trim(), w: r.width, h: r.height, in: r.left >= 0 && r.right <= innerWidth }; }));
  if (nav.map(x => x.t).join('|') !== 'Путь|Учить|Занятие|Статистика') bad.push('панель: ' + nav.map(x => x.t).join('|'));
  nav.forEach(x => { if (x.h < 44 || x.w < 44 || !x.in) bad.push('касание/край: ' + JSON.stringify(x)); });
  // С выпуска 48 (src/css/atlas-course.css, «4 равные колонки») «Занятие» — третья из четырёх колонок, а не кнопка по центру экрана.
  // Поэтому проверяем не центр экрана, а то, что колонки равны и «Занятие» стоит по центру своей колонки.
  const cols = nav.map(x => x.w); if (Math.max(...cols) - Math.min(...cols) > 6) bad.push('колонки панели не равны: ' + cols.map(Math.round));
  const goC = await p.evaluate(() => { const n = document.querySelector('#nav').getBoundingClientRect(), r = document.querySelector('#nav [data-tab=go]').getBoundingClientRect(); return Math.abs((r.left + r.right) / 2 - (n.left + n.width * 5 / 8)); });
  if (goC > 8) bad.push('«Занятие» не по центру своей колонки: ' + goC.toFixed(1) + ' px');
  const bank = await p.evaluate(() => { const e = document.querySelector('.lp-bank'); const r = e && e.getBoundingClientRect(); return r ? [r.width, r.height] : null; });
  if (!bank || bank[0] < 44 || bank[1] < 44) bad.push('кнопка банка слов: ' + bank);
  // 2. «Занятие» из «Статистики» — одно касание
  await p.tap('#nav >> text=Статистика'); await p.waitForTimeout(300);
  await p.tap('#nav [data-tab=go]'); await p.waitForTimeout(400);
  if (!(await p.evaluate(() => !!SS))) bad.push('«Занятие» не начало упражнение');
  // «Назад» в упражнении — вопрос «Выйти?», «Остаться» оставляет упражнение
  await p.goBack().catch(() => {}); await p.waitForTimeout(400);
  if (!(await p.$('#dlg106'))) bad.push('«Назад» в упражнении не спросил «Выйти?»');
  else { await p.click('#dlg106 [data-r="stay"]'); await p.waitForTimeout(200); if (!(await p.evaluate(() => !!SS))) bad.push('«Остаться» закрыл упражнение'); }
  await p.evaluate(() => exitSession106()); await p.waitForTimeout(600);
  if ((await S()) !== 'path/hub') bad.push('после выхода из упражнения: ' + (await S()));
  // 3. «Назад» по уровням: Путь → Учить → Письмо, назад → Учить, назад → Путь, назад → со страницы
  await p.tap('#nav >> text=Учить'); await p.waitForTimeout(300);
  await p.evaluate(() => { st.ls = 'write'; save(); route(); }); await p.waitForTimeout(300);
  await p.goBack().catch(() => {}); await p.waitForTimeout(400); const s1 = await S();
  if (s1 !== 'study/hub') bad.push('Назад из «Письма»: ' + s1);
  await p.goBack().catch(() => {}); await p.waitForTimeout(400); const s2 = await S();
  if (s2 !== 'path/hub') bad.push('Назад из «Учить»: ' + s2);
  if (!/beta\.html|next\.html|site\d+\.html/.test(p.url())) bad.push('сайт закрылся раньше «Пути»: ' + p.url());
  // банк слов из шапки, назад → «Путь»
  await p.tap('.lp-bank'); await p.waitForTimeout(300); const s3 = await S();
  if (s3 !== 'study/dict') bad.push('банк слов открыл: ' + s3);
  await p.goBack().catch(() => {}); await p.waitForTimeout(400); const s4 = await S();
  if (s4 !== 'path/hub') bad.push('Назад из «Слов»: ' + s4);
  // 4. А1: Учить → А1 (адрес #oral-a1), назад → «Учить», назад → «Путь»
  await p.tap('#nav >> text=Учить'); await p.waitForTimeout(300);
  await p.click('.a1-entry'); await p.waitForTimeout(500);
  if (!(await p.evaluate(() => location.hash === '#oral-a1' && !!document.querySelector('#oral-a1')))) bad.push('А1 не открылся');
  await p.goBack().catch(() => {}); await p.waitForTimeout(500); const s5 = await S();
  if (s5 !== 'study/hub') bad.push('Назад из А1: ' + s5);
  await p.goBack().catch(() => {}); await p.waitForTimeout(500); const s6 = await S();
  if (s6 !== 'path/hub') bad.push('Назад после А1: ' + s6);
  // 5. на «Пути» «Назад» уходит со страницы (сайт не держит пользователя)
  await p.goBack().catch(() => {}); await p.waitForTimeout(500);
  if (p.url() !== 'about:blank') bad.push('с «Пути» «Назад» не ушёл со страницы: ' + p.url());
  console.log(JSON.stringify({ bad, errs }));
  await b.close(); if (bad.length || errs.length) process.exit(1);
})();
