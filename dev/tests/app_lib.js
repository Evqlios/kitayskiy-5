/* Общее для тестов новой страницы (t_app_*.js): сервер как GitHub Pages (Range, gzip), запуск страницы с доступом к внутренним функциям (window.KT). */
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), ROOT = path.resolve(__dirname, '..', '..');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
// где лежат звуковые пакеты: корень (в CI их туда копируют) или соседний репозиторий kitayskiy-audio; нет — null, такие проверки пропускаются с пометкой
const AUDIO = [process.env.AUDIO_DIR, ROOT, path.join(ROOT, 'audio'), path.join(ROOT, '..', 'evqlios', 'kitayskiy-audio'), path.join(ROOT, '..', 'kitayskiy-audio')].filter(Boolean).find(d => fs.existsSync(path.join(d, 'pack2_ym.mp3'))) || null;
function serve(root, o){
  o = o || {}; const hits = [];
  const srv = http.createServer((q, r) => {
    const name = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'; hits.push(name + (q.headers.range ? ' ' + q.headers.range : ''));
    if(o.down && o.down(name)){ r.writeHead(503); return r.end(); }
    let f = path.join(root, name); if(/^pack2_/.test(path.basename(name)) && AUDIO) f = path.join(AUDIO, path.basename(name));
    if(!fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); }
    const h = { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), size = fs.statSync(f).size;
    const send = () => {
      if(m){ const a = +m[1], e = Math.min(size - 1, m[2] ? +m[2] : size - 1); r.writeHead(206, Object.assign(h, { 'Content-Range': `bytes ${a}-${e}/${size}`, 'Content-Length': e - a + 1 })); return fs.createReadStream(f, { start: a, end: e }).pipe(r); }
      if(/html|javascript|json/.test(h['Content-Type']) && /gzip/.test(q.headers['accept-encoding'] || '')){ r.writeHead(200, Object.assign(h, { 'Content-Encoding': 'gzip' })); return r.end(zlib.gzipSync(fs.readFileSync(f), { level: 1 })); }
      r.writeHead(200, Object.assign(h, { 'Content-Length': size })); fs.createReadStream(f).pipe(r);
    };
    o.delay ? setTimeout(send, o.delay(name)) : send();
  });
  return new Promise(z => srv.listen(0, '127.0.0.1', () => z({ url: 'http://127.0.0.1:' + srv.address().port + '/', hits, close: () => { srv.closeAllConnections && srv.closeAllConnections(); srv.close(); } })));
}
// Свой опрос вместо page.waitForFunction: в Playwright 1.49 (версия CI) повторная проверка идёт через eval, а политика безопасности страницы его запрещает
function poll(p){
  p.waitForFunction = async (fn, arg, o) => {
    const end = Date.now() + ((o && o.timeout) || 30000);
    for(;;){
      try{ if(await p.evaluate(fn, arg)) return; }catch(e){ if(!/context was destroyed|navigation/i.test(e.message)) throw e; }   // страница как раз перезагружается — спросим ещё раз
      if(Date.now() > end) throw new Error('условие не выполнено: ' + String(fn).slice(0, 120)); await new Promise(z => setTimeout(z, 50));
    }
  };
  return p;
}
// страница с подменой: seed — что положить в localStorage до запуска; init — функция, которая выполнится до скриптов страницы
async function open(ctx, url, seed, init, arg){
  const p = poll(await ctx.newPage()); p.errs = []; p.on('pageerror', e => p.errs.push(e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim()));
  p.on('console', m => { if(m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) p.errs.push('console: ' + m.text().slice(0, 200)); });
  await p.addInitScript(s => { window.__KT = o => { window.KT = o; }; if(window.__AUDIO_BASE == null) window.__AUDIO_BASE = './'; if(s && !sessionStorage.seeded){ sessionStorage.seeded = 1; for(const k in s) localStorage.setItem(k, typeof s[k] === 'string' ? s[k] : JSON.stringify(s[k])); } }, seed || null);
  if(init) await p.addInitScript(init, arg); await p.goto(url); await p.waitForFunction(() => window.KT); return p;
}
module.exports = { ROOT, AUDIO, serve, open, poll, done(name, bad, note){ console.log(JSON.stringify({ test: name, problems: bad, note })); process.exitCode = bad.length ? 1 : 0; } };
