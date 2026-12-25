const { NAME } = require('./cur.js');
// Тестовая страница next.html: флаг NEXT включён, видна метка «ТЕСТ», воркер не регистрируется (он вытеснил бы воркер боевой страницы);
// боевая beta.html: флаг выключен, метки нет. Обе страницы собираются из одних исходников и отличаются только именем версии.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..', '..'), bad = [];
  const a = fs.readFileSync(path.join(root, NAME), 'utf8'), b = fs.readFileSync(path.join(root, 'next.html'), 'utf8');
  if (b.replace("VERSION25 = 'Next'", "VERSION25 = '"+NAME.replace(/\.html$/,'')+"'") !== a) bad.push('next.html отличается от beta.html не только именем версии');
  const br = await chromium.launch();
  for (const [name, want] of [[NAME, false], ['next.html', true]]) {
    const p = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + path.join(root, name)); await p.waitForTimeout(800);
    const r = await p.evaluate(() => ({ flag: NEXT, badge: !!document.querySelector('.nxbadge'), ver: VERSION25 }));
    if (r.flag !== want || r.badge !== want) bad.push(name + ': ' + JSON.stringify(r));
    if (errs.length) bad.push(name + ' ошибки: ' + errs[0]);
    await p.close();
  }
  console.log(JSON.stringify({ problems: bad })); await br.close(); if (bad.length) process.exit(1);
})();
