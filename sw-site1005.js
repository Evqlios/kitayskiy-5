/* Service worker страницы site1005.html: сайт открывается без сети. Область — вся папка сайта, потому что иконка на телефоне ведёт на «./».
   Кеши: hz5-site1005 — страница и её файлы; hz5-static — скачанные голоса и иконки (общий со старыми версиями, не чистится);
   hz5-clips — отдельные записи, которые уже звучали (пишет сама страница, см. src/app/js/10-audio.js). */
const PAGE_CACHE = 'hz5-site1005', STATIC = 'hz5-static', SCOPE = self.registration.scope;
const PAGE = new URL('site1005.html', SCOPE).href, ROOTS = [SCOPE, SCOPE + 'index.html'], CORE = ["app/app.00e1f914ce.js","app/course.47f1b35a28.json","app/inter.bc89a8b61f.woff2","app/notosc.6ac567d251.woff2","app/art-dragon-m.bf274514f4.webp","app/art-seal-m.02368cba89.webp","app/strokes.1bca319fb1.json","app/hanzi-writer.17b11a1e02.js","app/au-fm.d14d8fd877.json","app/au-ym.670bd7b4c1.json"];
const PACK = /\/pack2_[fxyjbe][nms]\.mp3$/, EXAM = /\/assets\/a1\/[\w-]+\.mp3$/, ICON = /\/(?:icon-\d+\.png|manifest\.webmanifest)$/, HASHED = /\/app\/[\w-]+\.[0-9a-f]{10}\.\w+$/;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(PAGE_CACHE); await c.add(new Request(PAGE, { cache: 'reload' }));
  await Promise.all(CORE.map(async p => { const u = new URL(p, SCOPE).href; if(!await caches.match(u)) await c.add(u); else await c.put(u, await caches.match(u)); }));
  await self.skipWaiting(); hurry(200);
})()));
// Второй способ на случай, когда сам новый воркер уже остановлен браузером и напоминать некому: просьбу присылает открытая страница (js/99-start.js, swNudge)
self.addEventListener('message', e => { if(e.data === 'activate') e.waitUntil(self.skipWaiting()); });
// Одного skipWaiting() мало. Chromium останавливает старый воркер, но запрос открытой страницы (картинка, шрифт) может тут же запустить его снова;
// этот второй запуск о смене не знает, и новый воркер застревает в waiting до следующего открытия страницы. Поэтому напоминаем каждые 0,1 с, не дольше 20 с.
const hurry = n => setTimeout(() => { const g = self.registration; if(n && (g.installing || g.waiting)){ self.skipWaiting(); hurry(n - 1); } }, 100);
// кеши прошлых версий новой страницы больше не нужны; кеши старых страниц (site1004 и раньше) оставляем: к ним возможен откат
self.addEventListener('activate', e => e.waitUntil((async () => { for(const k of await caches.keys()){ const m = /^hz5-site(\d+)$/.exec(k); if(m && +m[1] >= 1005 && k !== PAGE_CACHE) await caches.delete(k); } await self.clients.claim(); })()));
const slice = async (res, range) => {
  const b = await res.blob(), m = /^bytes=(\d*)-(\d*)$/.exec(range); if(!m) return null; const n = b.size, a = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1], z = m[1] === '' || m[2] === '' ? n - 1 : Math.min(+m[2], n - 1);
  if(a >= n || a > z) return null;                  // в кеше более короткий старый пакет: пусть ответит сеть
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
};
const cacheFirst = async (r, name) => { const hit = await caches.match(r.url); if(hit) return hit; const res = await fetch(r); if(res.ok && res.status === 200) try{ await (await caches.open(name)).put(r.url, res.clone()); }catch(e){} return res; };
self.addEventListener('fetch', e => {
  const r = e.request; if(r.method !== 'GET') return; const u = new URL(r.url), own = u.origin === location.origin, here = u.href.split('#')[0].split('?')[0];
  if(!own && !PACK.test(u.pathname)) return;        // Google и Firebase — напрямую
  if(r.mode === 'navigate' && (here === PAGE || ROOTS.includes(here))){
    // сеть первой, но не дольше 4 с; без сети — сохранённая страница этой версии
    const copy = () => caches.open(PAGE_CACHE).then(c => c.match(PAGE));
    const net = fetch(r.url, { cache: 'no-cache' }).then(res => { if(here === PAGE && res.ok){ const x = res.clone(); caches.open(PAGE_CACHE).then(c => c.put(PAGE, x)); } return res; }), slow = new Promise(z => setTimeout(z, 4000, null));
    return e.respondWith(Promise.race([net, slow]).then(res => res && res.status < 500 ? res : copy().then(m => m || net)).catch(() => copy().then(m => m || Response.error())));
  }
  // сохранённая ссылка на прежнюю версию (site1004.html): с сетью страница сама ведёт на новую, без сети открываем копию этой
  if(own && r.mode === 'navigate' && /\/(site\d+|beta)\.html$/.test(u.pathname)) return e.respondWith(fetch(r).catch(() => Response.redirect(PAGE)));
  if(own && HASHED.test(u.pathname) && !r.headers.has('range')) return e.respondWith(cacheFirst(r, PAGE_CACHE));
  if(own && ICON.test(u.pathname)) return e.respondWith(cacheFirst(r, STATIC));
  if(PACK.test(u.pathname) || (own && (EXAM.test(u.pathname) || HASHED.test(u.pathname)))){
    const range = r.headers.get('range');
    return e.respondWith((async () => { const hit = await caches.match(u.href).catch(() => null); if(!hit) return fetch(r); return (range ? await slice(hit, range) : hit) || fetch(r); })());
  }
});
