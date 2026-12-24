// Снимки прототипов. Запуск: node dev/tools/shot_protos.js <папка вывода> [v1,v2…] [ширины через запятую]
// Открывает экраны #home #lesson #task #end #dict #stats, проверяет ошибки, горизонтальную прокрутку и цели касания меньше 44 px.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../prototypes'), OUT = process.argv[2] || '/tmp/protos';
const VS = (process.argv[3] || 'v1,v2,v3,v4,v5').split(','), WS = (process.argv[4] || '390').split(',').map(Number);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.css': 'text/css' };
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const port = srv.address().port, px = process.env.HTTPS_PROXY;
  const b = await chromium.launch(px ? { proxy: { server: px, bypass: '127.0.0.1' } } : {});
  await Promise.all(VS.flatMap(v => WS.map(async w => {
    const mob = w < 900, c = await b.newContext({ viewport: { width: w, height: mob ? (w < 360 ? 568 : 844) : 900 }, isMobile: mob, hasTouch: mob, deviceScaleFactor: +process.env.DPR || 1 }), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/${v}/`); await p.waitForTimeout(900);
    for (const s of await p.evaluate(() => [...document.querySelectorAll('[data-screen]')].map(x => x.dataset.screen))) {
      await p.evaluate(s => go(s), s); await p.waitForTimeout(s === 'end' ? 1500 : 500);
      await p.screenshot({ path: `${OUT}/${v}-${s}-${w}.png` });
      const r = await p.evaluate(() => ({ h: document.documentElement.scrollWidth > innerWidth + 1, small: [...document.querySelectorAll('button,a,input')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.height && (q.height < 43.5 || q.width < 43.5) && !e.closest('p'); }).map(e => (e.className || e.textContent).toString().slice(0, 20) + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).slice(0, 5) }));
      if (r.h || r.small.length) console.log(v, s, w, JSON.stringify(r));
    }
    console.log(v, w, 'ошибки:', errs.length ? errs : 'нет'); await c.close();
  })));
  await b.close(); srv.close();
})();
