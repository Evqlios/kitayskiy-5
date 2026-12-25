const { NAME, oldNext } = require('./cur.js'); const OLD = oldNext();
// Отчёты об ошибках автору (next.html): при включённой настройке ошибка из журнала уходит через window.hzError (здесь подмена), повторы
// склеиваются в один отчёт со счётчиком; при выключенной настройке и на beta.html не уходит ничего.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..', '..'), bad = [], br = await chromium.launch();
  const run = async (name, er) => {
    const p = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + (name === 'next.html' ? OLD : path.join(root, name))); await p.waitForTimeout(700);
    await p.evaluate(er => { document.getElementById('welcome') && document.getElementById('welcome').remove(); window.__got = []; window.hzError = async (k, o) => { window.__got.push([k, o]); return true; }; if (er) st.er = true; else delete st.er; errLog24('error', 'boom ' + Date.now(), 'x.js:1'); }, er);
    await p.evaluate(() => { const m = 'повтор'; errLog24('error', m, 'y.js:2'); errLog24('error', m, 'y.js:2'); errLog24('error', m, 'y.js:2'); });
    await p.waitForTimeout(5600);
    const got = await p.evaluate(() => window.__got); await p.close(); return { got, errs };
  };
  let r = await run('next.html', true);
  if (r.got.length !== 2) bad.push('next+вкл: ушло ' + r.got.length + ' отчётов вместо 2');
  else { const rep = r.got.find(x => x[1].m === 'повтор'); if (!rep || rep[1].n !== 3) bad.push('повторы не склеились: ' + JSON.stringify(rep)); const o = rep[1]; if (o.p !== 'next' || !o.b || !/^[A-Za-z0-9_-]{1,40}$/.test(rep[0]) || typeof o.d !== 'number') bad.push('поля отчёта: ' + JSON.stringify(rep)); if (Object.keys(o).sort().join() !== 'b,d,m,n,p,w') bad.push('лишние поля: ' + Object.keys(o)); }
  r = await run('next.html', false); if (r.got.length) bad.push('next+выкл: ушло ' + r.got.length);
  r = await run(NAME, true); if (r.got.length !== 2) bad.push('beta+вкл: ушло ' + r.got.length + ' вместо 2');
  console.log(JSON.stringify({ problems: bad })); await br.close(); if (bad.length) process.exit(1);
})();
