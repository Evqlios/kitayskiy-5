const pollPage = require('./poll_page.cjs');
// Beta: сервис-воркер регистрируется на beta.html (http://localhost), кэширует страницу; подпись версии на экране «Статистика» = Beta;
// откатная страница siteNN.html (самая новая в репозитории) регистрирует свой воркер и заменяет воркер Beta (откат работает)
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const cur = require('./cur.js');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const audioRequests = new Map();
let rolledBack = false;
let offlineOrigin = false;
const previous = fs.readdirSync(cur.ROOT).filter(f => /^site\d+\.html$/.test(f) && parseInt(f.slice(4)) < parseInt(cur.NAME.slice(4))).sort((a,b)=>parseInt(a.slice(4))-parseInt(b.slice(4))).pop();
const previousWorker = 'sw-'+previous.replace(/\.html$/,'')+'.js';
const srv = http.createServer((q, r) => {
  if (/^\/assets\/a1\/mandarin-v8-(?:female|male)\.mp3$/.test(q.url)) audioRequests.set(q.url,(audioRequests.get(q.url)||0)+1);
  const pathname = q.url.split('?')[0];
  if (offlineOrigin) { r.writeHead(503); return r.end('offline fixture'); }
  if(pathname === '/' || pathname === '/index.html'){
    r.writeHead(200,{'Content-Type':types['.html']});
    return r.end(rolledBack ? '<meta http-equiv="refresh" content="0;url='+previous+'">' : cur.INDEX);
  }
  if(rolledBack && pathname === '/sw-'+cur.NAME.replace(/\.html$/,'')+'.js'){
    const script = fs.readFileSync(path.join(cur.ROOT,previousWorker),'utf8').replace(/^const CACHE = .*$/m, "const CACHE = 'hz5-rollback-prev';");
    r.writeHead(200,{'Content-Type':types['.js']});
    return r.end(script);
  }
  let f = path.join(cur.ROOT, decodeURIComponent(pathname)); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(cur.ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(ok => srv.listen(8766, ok)); const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const out = { problems: [] };
  await p.goto('http://localhost:8766/beta.html'); await p.evaluate(() => localStorage.setItem('hz5how', '1')); await p.reload(); await p.waitForTimeout(2500);
  const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const a = r && (r.active || r.waiting || r.installing); const ks = await caches.keys(); const c = ks.includes('hz5-beta') ? (await (await caches.open('hz5-beta')).keys()).map(x => x.url) : []; return { script: a && a.scriptURL, caches: ks, cached: c }; });
  out.sw = sw; if (!/sw-beta\.js$/.test(sw.script || '')) out.problems.push('воркер Beta не зарегистрирован: ' + sw.script); if (!sw.cached.some(u => /beta\.html$/.test(u))) out.problems.push('страница не в кэше');
  const sprites = ['/assets/a1/mandarin-v8-female.mp3','/assets/a1/mandarin-v8-male.mp3'];
  // Never open the exam, never fetch audio from the page before this check.
  await pollPage(p,async urls => {
    const cache = await caches.open('hz5-static');
    return (await Promise.all(urls.map(u=>cache.match(new URL(u,location.href))))).every(Boolean);
  }, sprites, {timeout:10000});
  await p.reload(); // No redownload even on a second visit.
  await pollPage(p,()=>!!navigator.serviceWorker.controller);
  offlineOrigin = true; await ctx.setOffline(true);
  const offline = await p.evaluate(async urls => Promise.all(urls.map(async u => {
    const whole = await fetch(u), range = await fetch(u,{headers:{Range:'bytes=0-1023'}});
    return {ok:whole.ok,bytes:(await whole.arrayBuffer()).byteLength,status:range.status,range:(await range.arrayBuffer()).byteLength};
  })), sprites);
  await ctx.setOffline(false); offlineOrigin = false;
  out.a1AudioCached = offline.every(i=>i.ok && i.bytes>1000 && i.status===206 && i.range===1024);
  if (!out.a1AudioCached || sprites.some(u=>audioRequests.get(u)!==1)) out.problems.push('предзагрузка/повторный визит А1: '+JSON.stringify({offline,requests:[...audioRequests]}));
  out.label = await p.evaluate(() => { st.tab = 'stats'; route(); return (document.getElementById('ver25') || {}).textContent; }); if (!/Beta/.test(out.label || '')) out.problems.push('подпись версии: ' + out.label);
  // откат: самая новая страница siteNN.html ставит свой воркер поверх (имя берём из репозитория, а не из константы: аудит 1.3)
  const RB = previous; const RBN = RB.replace('.html', '');
  await p.goto('http://localhost:8766/' + RB); await p.waitForTimeout(2500);
  out.rollback = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const a = r && (r.active || r.waiting || r.installing); return a && a.scriptURL; });
  if (!new RegExp('sw-' + RBN + '\\.js$').test(out.rollback || '')) out.problems.push('откат: воркер ' + out.rollback);
  // Переход на новый отдельный файл, даже если в браузере уже был старый worker.
  await p.goto('http://localhost:8766/index.html');
  await p.waitForURL('**/'+cur.NAME);
  const releaseWorker = 'sw-'+cur.NAME.replace(/\.html$/,'')+'.js';
  await pollPage(p,n=>navigator.serviceWorker.controller?.scriptURL.endsWith('/'+n),releaseWorker);
  out.index = p.url();
  await p.goto('http://localhost:8766/beta.html');
  await p.waitForTimeout(750);
  if (!(await p.evaluate(n=>navigator.serviceWorker.controller?.scriptURL.endsWith('/'+n),releaseWorker))) out.problems.push('старая закладка заменила worker');
  offlineOrigin = true; await ctx.setOffline(true);
  await p.goto('http://localhost:8766/');
  const offlineShell = await p.evaluate(n=>VERSION25===n && !!document.querySelector('#nav .lp-go'),cur.NAME.replace(/\.html$/,''));
  if(!offlineShell) out.problems.push('новая страница не открылась с корня офлайн');
  const persisted = await p.evaluate(async urls=>Promise.all(urls.map(async url => (await fetch(url,{headers:{Range:'bytes=0-1023'}})).status)),sprites);
  if(persisted.some(status=>status!==206)) out.problems.push('потеряли старый кеш аудио после обновления');
  out.offlineRelease = offlineShell;
  await ctx.setOffline(false); offlineOrigin = false;
  rolledBack = true;
  await p.evaluate(async()=>{ const reg=await navigator.serviceWorker.getRegistration(); await reg.update(); });
  await pollPage(p,async n=>!!(await caches.match('/'+n,{cacheName:'hz5-rollback-prev'})),previous);
  await p.goto('http://localhost:8766/'); await p.waitForURL('**/'+previous);
  offlineOrigin = true; await ctx.setOffline(true); await p.goto('http://localhost:8766/');
  if (!(await p.evaluate(n=>VERSION25===n,previous.replace(/\.html$/,'')))) out.problems.push('откат не вернул старую версию офлайн');
  else out.offlineRollback = true;
  console.log(JSON.stringify(out, null, 1)); console.log('errs', errs); await b.close(); srv.close(); if (out.problems.length) process.exit(1);
})();
