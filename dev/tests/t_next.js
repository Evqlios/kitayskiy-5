const { NAME } = require('./cur.js');
// Тестовая страница next.html собрана из src/app: закрыта от поисковиков и не ставит service worker (он вытеснил бы воркер боевой страницы).
// Боевая страница: флаг NEXT выключен, метки «ТЕСТ» нет.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { serve } = require('./app_lib.js');
(async () => {
  const root = path.resolve(__dirname, '..', '..'), bad = [], srv = await serve(root), br = await chromium.launch();
  if (!/<meta name="robots" content="noindex">/.test(fs.readFileSync(path.join(root, 'next.html'), 'utf8'))) bad.push('next.html не закрыта от поисковиков');
  const p = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(srv.url + 'next.html'); await p.waitForTimeout(800);
  if (await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)) bad.push('next.html поставила service worker');
  await p.goto('file://' + path.join(root, NAME)); await p.waitForTimeout(800);
  const r = await p.evaluate(() => ({ flag: NEXT, badge: !!document.querySelector('.nxbadge') })); if (r.flag || r.badge) bad.push(NAME + ': ' + JSON.stringify(r));
  if (errs.length) bad.push('ошибки: ' + errs[0]);
  console.log(JSON.stringify({ problems: bad })); await br.close(); srv.close(); if (bad.length) process.exit(1);
})();
