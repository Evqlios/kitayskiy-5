// Запуск сайта из КАЖДОГО возможного сохранённого состояния (вкладка + раздел): страница не должна падать при загрузке,
// кнопка профиля должна быть на месте, три кнопки панели — вести в разные места. Ловит ошибки порядка загрузки модулей
// (раньше при сохранённом «Справочнике»/«Практике» первый показ экрана падал и ломал весь сайт).
const { chromium, devices } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const b = await chromium.launch(); const bad = [];
  const starts = [['path', 'hub'], ['stats', 'hub'], ['study', 'hub'], ['study', 'dict'], ['study', 'theory'], ['study', 'learn'], ['study', 'write'], ['study', 'wlist'], ['study', 'quiz'], ['study', 'build'], ['study', 'voice'], ['study', 'topic'], ['study', 'sit'], ['study', 'dialog13'], ['study', 'roles13']];
  for (const [tab, ls] of starts) {
    const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await p.goto(cur.URL); await p.waitForTimeout(700);
    await p.evaluate(([t, l]) => { document.getElementById('welcome') && document.getElementById('welcome').remove(); st.tab = t; st.ls = l; st.xp = 500; save(); }, [tab, ls]);
    await p.reload(); await p.waitForTimeout(1000); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove());
    const k = tab + '/' + ls;
    if (errs.length) bad.push(k + ' ошибки при загрузке: ' + errs.slice(0, 2).join(' | '));
    if (!(await p.$('.lp-bank'))) bad.push(k + ': нет кнопки «Слова и правила» в шапке');
    const seen = [];
    for (const t of ['Учить', 'Статистика', 'Путь']) { await p.tap('#nav >> text=' + t); await p.waitForTimeout(350); seen.push(await p.evaluate(() => st.tab + '/' + st.ls)); }
    if (new Set(seen).size < 3) bad.push(k + ': кнопки панели ведут в одно место: ' + seen.join(','));
    await p.tap('.lp-bank').catch(() => bad.push(k + ': кнопка «Слова и правила» не нажимается')); await p.waitForTimeout(300);
    if ((await p.evaluate(() => st.tab + '/' + st.ls)) !== 'study/dict') bad.push(k + ': «Слова» не открылись');
    if (errs.length > 0 && !bad.some(x => x.startsWith(k))) bad.push(k + ': ' + errs[0]);
    await ctx.close();
  }
  console.log(JSON.stringify({ problems: bad })); await b.close(); if (bad.length) process.exit(1);
})();
