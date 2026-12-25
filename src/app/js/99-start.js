/* Запуск: первый экран, затем в свободное время — содержание курса, облако, офлайн-копия. */
// Гравюра главной уже скачалась: даём браузеру показать её и только потом занимаем процессор первым экраном. О показе сообщает
// сам браузер (largest-contentful-paint); где он этого не умеет, хватает двух кадров. Больше 0,25 с не ждём никогда.
if(prePic && $('.dragon', prePic).complete && !document.hidden){
  const pic = $('.dragon', prePic); let po = null; const first = () => { if(!first.on){ first.on = true; if(po) po.disconnect(); if(!place.def) render(); } };
  if(window.PerformanceObserver && (PerformanceObserver.supportedEntryTypes || []).includes('largest-contentful-paint')){ po = new PerformanceObserver(l => { if(l.getEntries().some(x => x.element === pic)) first(); }); po.observe({ type: 'largest-contentful-paint', buffered: true }); }
  else requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(first)));
  setTimeout(first, 250);
}
else render();
notes.splice(0).forEach((t, i) => setTimeout(() => toast(t), 600 + i * 4500));
if(st.ach) later(awards); else awards();
addEventListener('load', () => setTimeout(() => later(() => needCourse().catch(() => {})), 300));
addEventListener('offline', () => toast('Нет интернета. Занятия работают, прогресс сохраняется на устройстве.'));
// Service worker — только у боевой страницы siteNNNN: в папке может быть один воркер, тестовая next.html вытеснила бы его
// Новый worker установлен, но не включился: напоминаем ему, пока не включится (без этого он ждал дольше 15 с; см. sw.js)
const swNudge = reg => { if(!reg) return; let n = 0; const t = setInterval(() => { if(reg.waiting) reg.waiting.postMessage('activate'); if(++n > 60 || (reg.active && !reg.waiting && !reg.installing)) clearInterval(t); }, 250); };
(async () => {
  const me = +(/^site(\d+)$/.exec(FILES.page) || [])[1]; if(!me || !navigator.serviceWorker || !(location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) return;
  try{
    const scope = new URL('./', location.href).pathname, reg = await navigator.serviceWorker.getRegistration(scope), act = reg && (reg.active || reg.waiting || reg.installing), was = act && /sw-site(\d+)\.js/.exec(act.scriptURL);
    if(!(was && +was[1] > me)) swNudge(await navigator.serviceWorker.register('sw-' + FILES.page + '.js', { scope }));   // старая страница из закладок не откатывает более новый воркер
    const t = await (await fetch('index.html', { cache: 'no-store' })).text(), m = /url=(site(\d+)\.html)/.exec(t);
    if(m && +m[2] > me && !S && await ask('Вышла новая версия сайта', '<p>Прогресс перейдёт сам.</p>', [['y', 'Открыть новую', 'go'], ['n', 'Позже']]) === 'y') location.href = m[1] + location.hash;
  }catch(e){}
})();
// автотесты задают window.__KT до загрузки и получают доступ к внутренним функциям; на сайте этой переменной нет
if(typeof window.__KT === 'function') window.__KT({ st, get S(){ return S; }, get D(){ return D; }, needCourse, save, flushSave, cleanState, mergeState, fsReview, grade, memState, buildTasks, reviewTasks, placeStart, checkPy, checkSyl, checkHzIn, wmCompare, dtwScore, lcsMark, lessonState, nodesOf, LESSONS, get WORD_DECK(){ return WORD_DECK; }, sound, play, player, FILES, needIndex, clipId, sayOf, byId, dueAll, knownCount, streakNow, semState, setSem, mp3Gain, extra: () => extraFields, TITLE_PY, LMETA, segHz, normHz, isFav, favMerge, dayMerge, get dayLog(){ return dayLog; }, weakIds, accuracy, partWords });
