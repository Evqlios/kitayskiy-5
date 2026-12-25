// Старые ссылки открывают новую версию: корень, index.html, прямой адрес старой страницы. Прогресс на месте. ?old оставляет на старой странице.
// Настоящий адрес сайта подменяется файлами репозитория, в сеть тест не выходит.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { ROOT, done } = require('./app_lib.js');
const SITE = 'https://evqlios.github.io/kitayskiy-5/', TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
(async () => {
  const bad = [], br = await chromium.launch(), page = (/url=(site\d+\.html)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')) || [])[1];
  if(!page || !fs.existsSync(path.join(ROOT, page))) bad.push('index.html ведёт на несуществующую страницу: ' + page);
  if(!fs.existsSync(path.join(ROOT, 'sw-' + page.replace('.html', '.js')))) bad.push('нет офлайн-файла для ' + page);
  await Promise.all([['', page], ['index.html', page], ['site1004.html', page], ['site1004.html?old', 'site1004.html']].map(async ([from, to]) => {
    const c = await br.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    await c.route('**/*', r => { const u = r.request().url().split(/[?#]/)[0], n = decodeURIComponent(u.slice(SITE.length)) || 'index.html', f = path.join(ROOT, n); if(!u.startsWith(SITE) || !fs.existsSync(f)) return r.abort(); return r.fulfill({ status: 200, contentType: TYPE[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { if(!localStorage.hz5v1) localStorage.hz5v1 = JSON.stringify({ prog: { w001: { b: 1, d: 1, n: 1, c: 1 } }, xp: 77, _ts: 1 }); });
    await p.goto(SITE + from).catch(e => { if(!/interrupted|ERR_ABORTED/.test(e.message)) throw e; }); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => ({ at: location.pathname.split('/').pop(), xp: JSON.parse(localStorage.hz5v1).xp, text: document.body.innerText.length }));
    if(r.at !== to) bad.push('«' + from + '» открыла ' + r.at + ' вместо ' + to); if(r.xp !== 77) bad.push('«' + from + '»: прогресс изменился, очков ' + r.xp); if(r.text < 100) bad.push('«' + from + '»: пустой экран'); errs.forEach(e => bad.push('«' + from + '»: ' + e)); await c.close();
  }));
  await br.close(); done('t_app_release', bad);
})();
