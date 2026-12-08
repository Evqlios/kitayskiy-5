/* Service worker страницы beta.html (офлайн; прежние версии siteNN заменяет и чистит их кэши). Создан сборкой из v30/sw.template.js; публикуется рядом со страницей как sw-beta.js.
   site51: область = ВСЯ папка сайта (раньше — только адрес страницы), чтобы запуск с иконки на экране телефона (manifest start_url "./",
   то есть index.html, который лишь перекидывает на страницу) открывался без сети: на запрос "./" и "index.html" без сети отдаётся кэш страницы этой версии.
   Страница siteNN.html: сеть первой (обновления не залипают), без сети — копия из кэша. Другие siteNN.html (старые версии) воркер не трогает.
   Звуковые пакеты pack2_*.mp3 и иконки: из кэша, если уже скачаны. Каждая новая версия регистрирует свой sw-siteNN.js в той же области и заменяет прежний. */
const CACHE = 'hz5-beta';
const SCOPE = self.registration.scope;                // адрес папки сайта, с «/» на конце
const PAGE = new URL('beta.html', SCOPE).href;       // страница этой версии
const ROOTS = [SCOPE, SCOPE + 'index.html'];          // то, на что ведёт иконка (start_url "./")
const PACKRE = /\/pack2_(?:[nms]|[fxyjbe][nms])\.mp3$/;   // имя звукового пакета (может лежать и на другом хосте)
const STATIC = /\/(pack2_(?:[nms]|[fxyjbe][nms])\.mp3|icon-\d+\.png|manifest\.webmanifest)$/;
const STATIC_CACHE = 'hz5-static';
const EXAM_AUDIO = new Set(['assets/a1/mandarin-v8-female.mp3','assets/a1/mandarin-v8-male.mp3'].map(p=>new URL(p,SCOPE).href));
const examTransfers = new Map();
async function cachedExamAudio(url) {
  let cache;
  try {
    cache = await caches.open(STATIC_CACHE);
    const hit = await cache.match(url);
    if (hit) return hit;
  } catch { /* A full or disabled cache must not block playback. */ }
  if (!examTransfers.has(url)) {
    const transfer = (async () => {
      const controller = new AbortController();
      const deadline = setTimeout(()=>controller.abort(),15000);
      let response;
      try {
        response = await fetch(url,{signal:controller.signal});
        if (cache && response.status===200 && /^audio\//i.test(response.headers.get('Content-Type')||'')) {
          try { await cache.put(url,response.clone()); } catch { /* Playback still works. */ }
        }
      } finally { clearTimeout(deadline); }
      return response;
    })().finally(()=>examTransfers.delete(url));
    examTransfers.set(url,transfer);
  }
  return (await examTransfers.get(url)).clone();
}
const warmExamAudio = () => Promise.allSettled([...EXAM_AUDIO].map(cachedExamAudio));
self.addEventListener('message', e => {
  if (e.data?.type==='WARM_A1_AUDIO') e.waitUntil(warmExamAudio());
});
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(PAGE, { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // site46: чистим кэши СТАРЫХ версий (hz5-siteNN с меньшим NN) — раньше они копились на телефоне вечно (страница ~1 МБ на каждую версию).
  // Свой кэш, кэши более новых версий и любые чужие имена (не hz5-siteNN) не трогаем.
  const mine = Infinity;                                  // Beta новее любого siteNN: чистим ВСЕ кэши hz5-siteNN
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.map(k => { const m = /^hz5-site(\d+)$/.exec(k); return (m && +m[1] < mine) ? caches.delete(k) : null; }))).then(() => self.clients.claim()).then(warmExamAudio));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if(r.method !== 'GET') return;
  const u = new URL(r.url);
  if(u.origin !== location.origin && !PACKRE.test(u.pathname)) return;   // Firebase, Google и т.п. — напрямую; звуковые пакеты с отдельного адреса (репозиторий аудио) — как свои
  const here = u.href.split('#')[0].split('?')[0];
  if(r.mode === 'navigate' && (here === PAGE || ROOTS.includes(here))){
    // сеть первой, но не дольше 5 с и только если ответ исправный; иначе копия страницы ЭТОЙ версии из кэша
    // (для "./" и index.html онлайн отдаётся настоящий index.html — он перекинет на актуальную версию; в кэш он не кладётся)
    const fromCache = () => caches.open(CACHE).then(c => c.match(PAGE));
    const net = fetch(r.url, { cache: 'no-cache' }).then(res => { if(here === PAGE && res && res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(PAGE, cp)); } return res; });
    const slow = new Promise(res => setTimeout(() => res(null), 5000));
    e.respondWith(Promise.race([net, slow]).then(res => (res && res.status < 500) ? res : fromCache().then(m => m || net)).catch(() => fromCache().then(m => m || Response.error())));
    return;
  }
  if(STATIC.test(u.pathname) || (u.origin===location.origin && /\/assets\/a1\/(?:mandarin-v[12]\.mp3|mandarin-v3-(?:female|male)\.mp3|mandarin-v4-male\.mp3|mandarin-v5-(?:female|male)\.mp3|mandarin-v6-male\.mp3|mandarin-v[78]-(?:female|male)\.mp3|asr\/(?:worker-v1\.js|sherpa-onnx-(?:asr|wasm-nodejs)\.js|tokens\.txt))$/.test(u.pathname))){
    // звук приходит запросами Range (кусками): если целый файл уже в кэше, отдаём нужный кусок (206); иначе — из сети
    // site53: звук и иконки лежат в отдельном кэше hz5-static (имя не hz5-siteNN), его не чистит activate — новая версия не стирает скачанный звук
    if (EXAM_AUDIO.has(here) && !r.headers.has('range')) {
      e.respondWith(cachedExamAudio(here).catch(()=>Response.error()));
      return;
    }
    e.respondWith(caches.open(STATIC_CACHE).then(async c => {
      const key = new Request(u.href);
      let m = await c.match(key);
      if(!r.headers.has('range')){
        if(m) return m;
        const res = await fetch(r); if(res && res.ok) e.waitUntil(c.put(key, res.clone()).catch(() => {})); return res;
      }
      if(!m) return fetch(r);
      // site46: раньше m.arrayBuffer() читал весь пакет (6–8 МБ) в память на КАЖДЫЙ Range-запрос; Blob режется лениво — читается только нужный кусок
      const buf = await m.blob(), mt = /^bytes=(\d*)-(\d*)$/.exec(r.headers.get('range') || '');
      if(!mt) return fetch(r);
      const size = buf.size, a = mt[1] === '' ? Math.max(0, size - +mt[2]) : +mt[1], b = mt[1] === '' || mt[2] === '' ? size - 1 : Math.min(+mt[2], size - 1);
      if(a >= size) return fetch(r);                    // site70: в кэше старый, более короткий набор (новые клипы дописаны в конец) — этот кусок берём у сети
      if(a > b) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
      return new Response(buf.slice(a, b + 1), { status: 206, headers: { 'Content-Type': m.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + a + '-' + b + '/' + size, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
    }));
  }
});
