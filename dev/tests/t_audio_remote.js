const { NAME } = require('./cur.js');
// Звуковые пакеты с ДРУГОГО адреса (отдельный репозиторий аудио): страница на одном порту, пакеты на другом с CORS и Range.
// Проверяет: клип по индексу берётся с чужого хоста (Range 206), то же через сервис-воркер после перезагрузки, пакет целиком кладётся в кэш по полному адресу.
if (!require('fs').existsSync(require('path').resolve(__dirname, '..', '..', 'pack2_yn.mp3'))) { console.log('SKIP: нет pack2_*.mp3 в корне (пакеты лежат в репозитории Evqlios/kitayskiy-audio; скопируй их в корень, чтобы запустить этот тест)'); process.exit(0); }
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'); const ROOT = path.resolve(__dirname, '..', '..');
const mk = (cors, log) => http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); }
  const st = fs.statSync(f), m = /bytes=(\d+)-(\d+)/.exec(q.headers.range || ''), h = cors ? { 'Access-Control-Allow-Origin': '*' } : {}; if(log) log.push((m ? 'R ' : 'F ') + q.url);
  if(m){ const a = +m[1], b = Math.min(+m[2], st.size - 1); r.writeHead(206, { ...h, 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); }
  else { r.writeHead(200, { ...h, 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : 'audio/mpeg', 'Content-Length': st.size }); fs.createReadStream(f).pipe(r); } });
(async () => {
  const hits = [], B = mk(true, hits); await new Promise(r => B.listen(0, r)); const pb = B.address().port, base = `http://localhost:${pb}/`;
  // сервер страницы: в CSP вместо github.io подставляется адрес тестового сервера пакетов (в бою там github.io)
  const A = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); } let d = fs.readFileSync(f); if(f.endsWith('/'+NAME)) d = Buffer.from(d.toString('utf8').split('https://evqlios.github.io').join(base.slice(0, -1))); r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.png') ? 'image/png' : 'application/octet-stream' }); r.end(d); });
  await new Promise(r => A.listen(0, r)); const pa = A.address().port, out = { problems: [] }, errs = [];
  const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 220)); });
  await p.addInitScript(u => { window.__AUDIO_BASE = u; }, base);
  const clip = async () => p.evaluate(async () => { const e = AIDX.yn.w001, u = await blobUrl('yn', 'w001'), bl = await (await fetch(u)).blob(); return { want: e[1], got: bl.size, base: AUDIO_BASE }; });
  await p.goto(`http://localhost:${pa}/${NAME}`); await p.waitForTimeout(2500);
  let c = await clip(); if (c.got !== c.want) out.problems.push('клип с чужого хоста: ' + JSON.stringify(c)); if (!hits.some(h => h.startsWith('R ') && /pack2_yn\.mp3/.test(h))) out.problems.push('не было Range-запроса к чужому хосту: ' + hits.join(','));
  await p.reload(); await p.waitForTimeout(2500);   // теперь страницей управляет сервис-воркер
  const ctl = await p.evaluate(() => !!navigator.serviceWorker.controller); if (!ctl) out.problems.push('воркер не управляет страницей');
  hits.length = 0; c = await clip(); if (c.got !== c.want) out.problems.push('клип через воркер: ' + JSON.stringify(c)); if (!hits.length) out.problems.push('через воркер нет запросов к чужому хосту');
  // целый пакет: кладётся в кэш по полному адресу, дальше клип идёт из кэша без Range к сети
  const full = await p.evaluate(async b => { const r = await fetch(packUrl('ys')); await r.arrayBuffer(); await new Promise(x => setTimeout(x, 400)); return !!(await caches.match(packUrl('ys'))); }, base);
  if (!full) out.problems.push('целый пакет не лёг в кэш');
  console.log(JSON.stringify(out), 'errs', errs); await b.close(); if (out.problems.length || errs.length) process.exit(1); process.exit(0);
})();
