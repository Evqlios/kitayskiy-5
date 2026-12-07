/* =====================================================================
   v30 — офлайн (site41, круг 6): регистрация service worker.
   Только на страницах вида /siteNN.html (по https или localhost). index.html и любые другие адреса воркер не получают,
   поэтому главная ссылка работает как раньше. Воркер лежит рядом: sw-<версия>.js (его выкладывает publish.sh вместе со страницей);
   нет файла (404) — регистрация тихо не удаётся, сайт работает как обычно.
   Откат: убрать вызов patch30.py из build.sh.
   ===================================================================== */
window.addEventListener('load', async () => {
  try{
    const okHost = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if(VERSION25 === 'Next') return;                 // тестовая страница без воркера: он бы вытеснил воркер боевой страницы (в одной области только один)
    if(!('serviceWorker' in navigator) || !okHost || !/\/(site\d+|beta)\.html$/.test(location.pathname)) return;
    const sc = new URL('./', location.href).pathname, me = /^site\d+$/.test(VERSION25) ? +VERSION25.replace(/\D/g, '') : 1000;   // Beta новее любого siteNN
    // site51: страница СТАРОЙ версии (закладка, окно иконки, откат) не должна откатывать воркер назад: если в области уже стоит воркер новее — не регистрируем
    const sw = navigator.serviceWorker, reg = sw.getRegistration ? await sw.getRegistration(sc) : null;
    const act = reg && (reg.active || reg.waiting || reg.installing), mm = act && /sw-site(\d+)\.js/.exec(act.scriptURL);
    if(!(mm && +mm[1] > me)) sw.register('sw-' + VERSION25.toLowerCase() + '.js', { scope: sc }).then(registration=>{
      if (VERSION25 === 'Beta') registration.active?.postMessage({type:'WARM_A1_AUDIO'});
    }).catch(() => {});   // область — вся папка сайта (иконка с экрана ведёт на ./)
    // старые узкие воркеры (scope = адрес одной страницы, версии до site51) больше не нужны: их кэши чистит новый воркер
    if(sw.getRegistrations) (await sw.getRegistrations()).forEach(r => { if(/\.html$/.test(new URL(r.scope).pathname)) r.unregister(); });
    // site51: вышла версия новее? (страница открыта по старому адресу — закладка, окно иконки). index.html перекидывает на актуальную; показываем плашку со ссылкой, сами не перекидываем
    fetch('index.html', { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => {
      const m = /url=(site(\d+)\.html)/.exec(t); if(!m || +m[2] <= me || $('#newver51')) return;
      const a = document.createElement('a'); a.id = 'newver51'; a.href = m[1]; a.textContent = 'Вышла новая версия (' + m[1].replace('.html', '') + ') — открыть';
      a.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99;padding:12px;border-radius:12px;background:#1c1c1c;color:#fff;text-align:center;font-size:15px;text-decoration:none';
      document.body.appendChild(a);
    }).catch(() => {});
  }catch(e){}
});

[WORDS, CHARS, SENTS].forEach(a => a.forEach(x => { x.core = true; }));   // уроки 9–10 теперь обязательные
(function init(){
  const opts = [['prog', 'Пройденное (до текущего урока)'], ['all', 'Все уроки 1–' + NL]];
  for(let L = 1; L <= NL; L++) opts.push(['l' + L, 'Урок ' + L + topicOf(L)]);
  $('#scopeSel').innerHTML = opts.map(([v, n]) => '<option value="' + v + '">' + n + '</option>').join('');
  $('#scopeSel').value = st.scope === 'core' ? 'prog' : st.scope;
  $('#rateSel').value = st.speed || 'm';
  $('#rateSel').onchange = e => { st.speed = e.target.value; save(); toast('Скорость: ' + e.target.selectedOptions[0].textContent.replace('🔊 ', '')); };
  $('#scopeSel').onchange = e => { st.scope = e.target.value; st.idx = 0; save(); route(); };
  $('#deckSeg').onclick = e => { const b = e.target.closest('button'); if(!b) return; st.deck = b.dataset.d; st.idx = 0; save(); route(); };
  $('#nav').onclick = navClick;
  $('#sub').onclick = subClick;
  $('#sx').onclick = closeSheet; $('#sheet').onclick = e => { if(e.target.id === 'sheet') closeSheet(); };
  $('#sback').onclick = () => { SH.pop(); sheetRender(); };
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && SH.length) closeSheet(); });
  /* ===== вход через Google и синхронизация прогресса (Firebase) =====
   Вставляется внутрь главного скрипта, поэтому видит st (состояние), save() и route().
   Как это работает:
   1) Весь прогресс (st) хранится в localStorage под ключом hz5v1 — это не меняется.
   2) Если человек вошёл через Google, копия st лежит в Firestore: документ users/{uid}.
   3) При входе локальные и облачные данные СЛИВАЮТСЯ (ничего не теряется), результат пишется в оба места.
   4) Каждое save() после этого отправляет копию в облако с задержкой 2 с.
   Без входа сайт работает как раньше — только на этом устройстве. */
(function(){
  // v6: SDK Firebase лежит в странице как текст (<script type="text/plain" id="fbsrc">) и запускается
  // ПОСЛЕ первого рендера — страница показывается быстрее, а 209 КБ кода разбираются, когда браузер свободен.
  let FBX = null, app = null, auth = null, db = null;
  window.hzGetUser = () => (typeof user === 'undefined' ? null : user);   // v9: рейтингу нужен текущий пользователь (токен для запросов)
  function boot(){
    if(FBX) return true;
    const src = document.getElementById('fbsrc');
    if(!window.FB && src){ const s = document.createElement('script'); s.textContent = src.textContent; document.head.appendChild(s); }
    if(!window.FB) return false;
    FBX = window.FB;
    app = FBX.initializeApp({
      apiKey: 'AIzaSyCdzaep0UYPiGLEZAkkOIKiCcj_81IEVOA',
      authDomain: 'kitayskiy-5.firebaseapp.com',
      projectId: 'kitayskiy-5',
      appId: '1:960274486088:web:2432aec236d3455cf8997d'
    });
    auth = FBX.getAuth(app); db = FBX.getFirestore(app);
    FBX.onAuthStateChanged(auth, u => { user = u; synced = false; clearTimeout(pushT); if(u){ pullMerge(); if(window.hzGuestMerge13) window.hzGuestMerge13(); } else label('Войти через Google', 'Войти'); if(window.hzAuthReady) window.hzAuthReady(u); });
    if(FBX.getRedirectResult) FBX.getRedirectResult(auth).catch(() => {});   // если вход шёл через переадресацию (запасной путь)
    return true;
  }
  let user = null, pushT = null, busy = false, lastPush = 0, unsent = false;
  const PUSH_GAP = window.__PUSH_GAP != null ? window.__PUSH_GAP : 30000;   // тесты ставят 0     // v30: между отправками в облако ≥ 30 с (экономим бесплатную квоту записей)
  // v19: synced — слияние с облаком прошло; пока его нет, в облако НЕ пишем (иначе локальное состояние затрёт облачное).
  // dirty — во время отправки появились новые изменения: отправим ещё раз, а не выбросим.
  let synced = false, dirty = false, pullUid = null, pullTok = 0, fails = 0, retryT = null, retryN = 0;
  let owner = (() => { try{ return localStorage.getItem('hz5uid'); }catch(e){ return null; } })();   // чей прогресс лежит в st ЭТОЙ вкладки (uid); читаем один раз при загрузке (другая вкладка может сменить hz5uid позже)

  // --- кнопка в шапке ---
  // Кладём в верхнюю строку шапки (header .top), перед выбором скорости: она видна на всех вкладках.
  // (Раньше кнопка жила в #ctlbar, а он скрыт на «Пути» и в сессиях — кнопку было не видно.)
  const top = document.querySelector('header .top'), rate = document.getElementById('rateSel');
  const btn = document.createElement('button');
  btn.id = 'acct'; btn.className = 'b';
  btn.style.cssText = 'flex:0 0 auto;padding:7px 12px;font-size:13px;white-space:nowrap;border-radius:999px';
  top.insertBefore(btn, rate);
  // На узком экране показываем короткую подпись (.s), на широком — полную (.l)
  const css = document.createElement('style');
  css.textContent = '#acct .s{display:none}@media(max-width:520px){#acct .l{display:none}#acct .s{display:inline}}';
  document.head.appendChild(css);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const label = (full, short) => { btn.innerHTML = '☁ <span class="l">' + esc(full) + '</span><span class="s">' + esc(short || full) + '</span>'; btn.title = full; };
  label('Войти через Google', 'Войти');
  const later = () => setTimeout(boot, 400);
  if(document.readyState === 'complete') later(); else addEventListener('load', later);

  // --- слияние данных: ничего не теряем ---
  // Настройки интерфейса (вкладка, позиция) остаются локальными — их не синхронизируем.
  const LOCAL_ONLY = new Set(['tab','idx','deck','scope','listenMode','qmode','auto','tiles','extra','sw','sp','ls','theme','speed','open','_ts','wlm','wlk','wls','wlr','wlh','wlg','wlt']);
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  // карточка слова: берём ту, что повторялась позже (lr), при равенстве — где больше повторений (n)
  function pickCard(a, b){
    if(!a) return b; if(!b) return a;
    const la = a.lr || 0, lb = b.lr || 0;
    if(la !== lb) return la > lb ? a : b;
    return (b.n || 0) > (a.n || 0) ? b : a;
  }
  function mergeProg(a, b){
    const out = Object.assign({}, a);
    Object.keys(b).forEach(id => { out[id] = pickCard(a[id], b[id]); });
    return out;
  }
  // универсальное слияние вложенных объектов: числа — максимум, объекты — рекурсивно
  function mergeDeep(a, b, bNewer){
    if(typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
    if(isObj(a) && isObj(b)){
      const out = Object.assign({}, a);
      Object.keys(b).forEach(k => { out[k] = (k in a) ? mergeDeep(a[k], b[k], bNewer) : b[k]; });
      return out;
    }
    return bNewer ? b : a;
  }
  // v19: серия {d: 'Г-М-Д', n}. Дата одна — больше n. Даты разные: берём более позднюю; если дни подряд, серия
  // продолжается (n раннего + 1), но не меньше n позднего. Так «30 дней в облаке + занялся до входа» даёт 31, а не 1.
  const dayNum = d => { const p = String(d).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; };
  // site57: мягкая серия. Поле f — пропущенный день, закрытый заморозкой (не чаще раза в 7 дней). Дни через один (разрыв 2) тоже
  // продолжают серию, если у раннего устройства заморозка свободна; тогда f = пропущенный день. Поле f не пишем, если его нет.
  const dayStr = n => { const d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); };
  const laterF = (x, y) => !x ? y : !y ? x : (dayNum(x) >= dayNum(y) ? x : y);
  const mkSk = (d, n, f) => f ? { d, n, f } : { d, n };
  function mergeSk(a, b){
    if(!a) return b; if(!b) return a;
    const da = dayNum(a.d), db = dayNum(b.d);
    if(!(da >= 0) || !(db >= 0)) return (a.n || 0) >= (b.n || 0) ? a : b;
    if(da === db) return mkSk(a.d, Math.max(a.n || 0, b.n || 0), laterF(a.f, b.f));
    const early = da < db ? a : b, late = da < db ? b : a, gap = Math.abs(da - db);
    if(gap === 1) return mkSk(late.d, Math.max(late.n || 0, (early.n || 0) + 1), laterF(early.f, late.f));
    if(gap === 2 && (!early.f || dayNum(early.d) + 1 - dayNum(early.f) >= 7)) return mkSk(late.d, Math.max(late.n || 0, (early.n || 0) + 1), laterF(late.f, dayStr(dayNum(early.d) + 1)));
    return mkSk(late.d, late.n || 0, late.f);
  }
  // site57: история недель wh = { 'ГГГГ-ММ-ДД': { s, m } } (12 последних). По неделям — максимум s и m; неделя, проигравшая в слиянии wk
  // (другая неделя у другой стороны), не пропадает, а уходит в wh.
  function mergeWh(L, R, wk){
    const W = {};
    const add = (w, s, m) => { if(!(s > 0)) return; const p = W[w]; W[w] = { s: Math.max(s, p ? p.s : 0), m: Math.max(m || 0, p ? p.m : 0) }; };
    [L, R].forEach(S => {
      Object.keys(S.wh || {}).forEach(w => { const v = S.wh[w]; if(v) add(w, v.s, v.m); });
      if(S.wk && S.wk.w && (!wk || S.wk.w !== wk.w)) add(S.wk.w, S.wk.s, S.wk.m);
    });
    const ks = Object.keys(W).sort(); ks.slice(0, Math.max(0, ks.length - 12)).forEach(k => delete W[k]);
    return W;
  }
  // site44: метка сброса st.reset (мс). Кнопка «Сбросить прогресс» ставит её; при слиянии сторона с более ранней меткой
  // (или без метки) теряет всё, что старше метки: иначе с другого устройства прогресс «воскресал».
  // Сохраняем только то, у чего есть собственное время и оно позже сброса: карточки слов (lr) и топики (d).
  // Зачёты разделов, доли, xp, серия, письмо, лучшие результаты топиков времени не имеют — у старой стороны они отбрасываются целиком.
  function afterReset(S, T){
    const o = Object.assign({}, S), P = S.prog || {}, TL = S.tl || {};
    o.prog = {}; Object.keys(P).forEach(id => { if(P[id] && (P[id].lr || 0) > T) o.prog[id] = P[id]; });
    o.tl = {}; Object.keys(TL).forEach(t => { if(TL[t] && (TL[t].d || 0) > T) o.tl[t] = TL[t]; });
    o.pt = {}; o.pp = {}; o.tp = {}; o.wr = {};
    o.wl = {}; Object.keys(S.wl || {}).forEach(id => { const v = S.wl[id]; if(v && Math.max(v.l || 0, v.f || 0) > T) o.wl[id] = v; });   // «Списки»: только записи со временем позже сброса
    delete o.xp; delete o.sk;
    // site56: ошибки заданий (err) и пометки «исправлено» (errx) — только записи со временем позже сброса
    ['err', 'errx'].forEach(f => { const M = S[f] || {}, r = {}; Object.keys(M).forEach(id => { if((M[id] || 0) > T) r[id] = M[id]; }); if(Object.keys(r).length) o[f] = r; else delete o[f]; });
    return o;
  }
  // site56: err = { id задания: время последней ошибки }, errx = { id: время исправления верным ответом }. По ключам — большее время;
  // ошибка гасится, если исправление не раньше неё (иначе исправленное на одном устройстве воскресало бы с другого). Не больше 60 записей в каждом.
  const ERR_MAX = 60;
  function mergeErr(L, R){
    const e = {}, x = {};
    [L, R].forEach(S => {
      Object.keys(S.err || {}).forEach(k => { e[k] = Math.max(e[k] || 0, S.err[k] || 0); });
      Object.keys(S.errx || {}).forEach(k => { x[k] = Math.max(x[k] || 0, S.errx[k] || 0); });
    });
    Object.keys(e).forEach(k => { if((x[k] || 0) >= e[k]) delete e[k]; });
    [e, x].forEach(m => { const ks = Object.keys(m); if(ks.length > ERR_MAX) ks.sort((a, b) => m[b] - m[a]).slice(ERR_MAX).forEach(k => delete m[k]); });
    return { err: e, errx: x };
  }
  function mergeState(L, R){
    const bNewer = (R._ts || 0) > (L._ts || 0);
    const rl = L.reset || 0, rr = R.reset || 0, T = Math.max(rl, rr);
    if(rl !== rr){ if(rl < T) L = afterReset(L, T); else R = afterReset(R, T); }
    const out = Object.assign({}, L);
    Object.keys(R).forEach(k => {
      if(LOCAL_ONLY.has(k) || k === 'err' || k === 'errx' || k === 'wh') return;   // err/errx и wh — ниже, отдельными блоками
      if(k === 'prog') out.prog = mergeProg(L.prog || {}, R.prog || {});
      else if(k === 'sk') out.sk = mergeSk(L.sk, R.sk);   // v19: серия дней — по датам, а не «от более свежей стороны»
      else if(k === 'act'){ const a = L.act, b = R.act; out.act = !a ? b : !b ? a : a.d === b.d ? { d: a.d, s: Math.max(a.s, b.s) } : (bNewer ? b : a); }   // минуты за день: тот же день — больше, разные дни — от свежей стороны
      else if(k === 'tl'){ const a = L.tl || {}, b = R.tl || {}, o = {}; Object.keys(Object.assign({}, a, b)).forEach(t => { const x = a[t], y = b[t]; o[t] = !x ? y : !y ? x : ((y.d || 0) > (x.d || 0) || ((y.d || 0) === (x.d || 0) && (y.s || 0) > (x.s || 0))) ? y : x; }); out.tl = o; }   // выученные топики: берём запись с более поздней датой (или дальше по шагам)
      else if(k === 'wk'){ const a = L.wk, b = R.wk; out.wk = !a ? b : !b ? a : a.w === b.w ? (a.m || b.m ? { w: a.w, s: Math.max(a.s, b.s), m: Math.max(a.m || 0, b.m || 0) } : { w: a.w, s: Math.max(a.s, b.s) }) : (a.w > b.w ? a : b); }   // минуты за неделю: та же неделя — больше, разные — более поздняя (m — слов помню, site57)
      else if(!(k in L)) out[k] = R[k];
      else out[k] = mergeDeep(L[k], R[k], bNewer);
    });
    if(L.err || R.err || L.errx || R.errx){ const m = mergeErr(L, R); ['err', 'errx'].forEach(f => { if(Object.keys(m[f]).length) out[f] = m[f]; else delete out[f]; }); }   // site56
    if(L.wh || R.wh || (L.wk && R.wk)){ const W = mergeWh(L, R, out.wk); if(Object.keys(W).length) out.wh = W; else delete out.wh; }   // site57
    if(T) out.reset = T;
    return out;
  }

  // --- работа с облаком ---
  const ref = () => FBX.doc(db, 'users', user.uid);
  async function push(){
    if(!user || !synced) return;                       // слияние не прошло — облако не трогаем
    if(busy){ dirty = true; return; }                  // идёт отправка: после неё отправим свежее состояние
    busy = true; dirty = false; unsent = false; lastPush = Date.now();
    try{
      await FBX.setDoc(ref(), { ts: Date.now(), data: JSON.stringify(st) });
      fails = 0; if(user) label(short() + ' ✓', '✓');
    }catch(e){ fails++; dirty = true; unsent = true; label('нет связи', '!'); }
    busy = false;
    if(dirty){ clearTimeout(pushT); pushT = setTimeout(push, Math.min(60000, 2000 * Math.pow(2, fails))); }
  }
  const short = () => ((user.displayName || user.email || '').split(' ')[0] || 'аккаунт').slice(0, 12);
  // v19: смена аккаунта на этом устройстве — прогресс прежнего человека не вливаем в облако нового.
  // Перед стиранием полная копия кладётся в hz5bak (одна, последняя) — на случай, если не успело уйти в облако.
  function wipeLocal(prevUid){
    try{ localStorage.setItem('hz5bak', JSON.stringify({ uid: prevUid, t: Date.now(), st })); }catch(e){}
    Object.keys(st).forEach(k => { if(!LOCAL_ONLY.has(k)) delete st[k]; });
    st.prog = {}; st._ts = 0;
    try{ localStorage.removeItem('hz5rs'); }catch(e){}
  }
  const setOwner = uid => { owner = uid; try{ localStorage.setItem('hz5uid', uid); }catch(e){} };
  const sig = () => JSON.stringify(st, (k, v) => k === '_ts' ? undefined : v);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function retryLater(){ clearTimeout(retryT); retryT = setTimeout(() => { if(user && !synced) pullMerge(); }, Math.min(60000, 3000 * Math.pow(2, retryN++))); }
  async function pullMerge(){
    if(!user || pullUid === user.uid) return;          // для этого аккаунта слияние уже идёт
    const u = user, tok = ++pullTok; pullUid = u.uid;
    const stale = () => tok !== pullTok || !user || user.uid !== u.uid;   // пока ждали, вошёл/вышел кто-то другой
    label('синхронизация…', '…');
    try{
      let changed = false;
      if(owner && owner !== u.uid){                    // здесь был прогресс другого человека
        if(SS) route();                                // сначала закрываем его раздел (доля, оценка слова, снимок — всё уходит в стираемый st)
        wipeLocal(owner); setOwner(u.uid); changed = true; route();
      }
      const before = sig(), reset0 = st.reset || 0;
      const snap = await Promise.race([FBX.getDoc(ref()), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 15000))]);
      if(stale()) return;
      if(snap.exists()){
        // данные из облака проходят тот же фильтр, что и локальные (cleanState из основного кода)
        const remote = cleanState(JSON.parse(snap.data().data || '{}'));
        const merged = mergeState(st, remote);
        Object.keys(st).forEach(k => { if(!(k in merged)) delete st[k]; });
        Object.assign(st, merged);
        st._ts = Math.max(st._ts || 0, remote._ts || 0);   // _ts не откатываем назад: иначе в облаке свежее затрётся старым
        if((st.reset || 0) > reset0){ try{ localStorage.removeItem('hz5rs'); }catch(e){} }   // site44: пришёл чужой сброс — снимки незавершённых разделов устарели
        origSave(); if(sig() !== before) changed = true;
      }
      setOwner(u.uid); synced = true; retryN = 0;
      if(changed && !SS) route();                      // перерисовываем только если данные изменились; идущий раздел не прерываем
      await push();
    }catch(e){ if(!stale()){ label('ошибка', '!'); retryLater(); } }
    finally{ if(tok === pullTok) pullUid = null; }
    if(user && user.uid !== u.uid) pullMerge();        // пока ждали, сменился аккаунт — сливаем для нового
  }
  // перед выходом даём отправить всё, что не ушло (до 5 с): иначе при входе другого аккаунта это осталось бы только в копии hz5bak
  async function flush(){
    clearTimeout(pushT); const t0 = Date.now();
    for(let i = 0; i < 3 && user && synced && Date.now() - t0 < 5000; i++){
      await push();
      while(busy && Date.now() - t0 < 5000) await sleep(100);
      if(!dirty) break;
    }
  }
  addEventListener('online', () => { if(user && !synced) pullMerge(); else if(user && dirty) push(); });
  document.addEventListener('visibilitychange', () => { if(!document.hidden && user && !synced) pullMerge(); });
  // site43: вернулись на вкладку после ≥60 с и нет несохранённого — заново подтягиваем облако (прогресс с другого устройства), иначе следующий push его затрёт
  let lastPull = Date.now();
  document.addEventListener('visibilitychange', () => { if(!document.hidden && user && synced && !unsent && !SS && Date.now() - lastPull > 60000){ lastPull = Date.now(); synced = false; pullUid = null; pullMerge(); } });

  // --- перехват save(): после локального сохранения откладываем отправку в облако ---
  const origSave = save;
  // eslint-disable-next-line no-func-assign -- намеренная обёртка внутри замыкания синхронизации (нужны user/unsent/pushT), в цепочки не сворачивается
  save = function(){
    st._ts = Date.now();
    origSave();
    if(user){ unsent = true; clearTimeout(pushT); pushT = setTimeout(push, Math.max(2000, PUSH_GAP - (Date.now() - lastPush))); }
  };
  // уходим со страницы: отправляем несохранённое сразу, но не чаще раза в 10 с (иначе на другом устройстве потеряются последние минуты)
  document.addEventListener('visibilitychange', () => { if(document.hidden && user && unsent){ clearTimeout(pushT); push(); } });   // site43: при уходе со страницы шлём сразу, зазор не ждём (на телефоне таймер скрытой вкладки может не сработать)

  // --- вход / выход ---
  btn.onclick = async () => {
    if(!boot()){ toast('Вход недоступен: не загрузился модуль Google'); return; }
    if(!user){
      try{ await FBX.signInWithPopup(auth, new FBX.GoogleAuthProvider()); }
      catch(e){
        const c = e && e.code;
        // окно входа заблокировано (бывает на iPhone) — запасной путь: переход на страницу Google и обратно
        if(c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment'){ try{ await FBX.signInWithRedirect(auth, new FBX.GoogleAuthProvider()); }catch(e2){ toast('Не удалось войти: ' + (e2.code || 'ошибка')); } }
        else if(c !== 'auth/popup-closed-by-user' && c !== 'auth/cancelled-popup-request') toast('Не удалось войти: ' + (c || 'ошибка'));
      }
    }else if(confirm('Выйти из аккаунта? Прогресс останется в облаке. Если здесь войдёт другой аккаунт, прогресс на этом устройстве очистится.')){
      await flush(); synced = false;
      await FBX.signOut(auth);
    }
  };
  // v13: сообщение об ошибке в данных. Документ reports/{uid}_{id}_{тип}: один репорт на человека, предмет и тип (повтор перезаписывает, а не плодит).
  // Нужны правила Firestore для reports (см. HANDOFF). Возвращает true/false.
  window.hzReport = async (key, obj) => {
    if(!user || !boot()) return false;
    try{ await FBX.setDoc(FBX.doc(db, 'reports', user.uid + '_' + key), obj); return true; }
    catch(e){ return false; }
  };
  // сообщения об ошибках браузера (errors/{uid}_{ключ}); шлёт модуль 118 только если пользователь разрешил в настройках. Возвращает true/false.
  window.hzError = async (key, obj) => {
    if(!user || !boot()) return false;
    try{ await FBX.setDoc(FBX.doc(db, 'errors', user.uid + '_' + key), obj); return true; }
    catch(e){ return false; }
  };
})();

  /* ===== site63: статистика заданий (анонимно) =====
     Для каждого задания по грамматике, фонетике и СГУ (id gr01, pn01, g001…) считаем: сколько раз на него ответили (a) и сколько раз верно с первой попытки (c).
     Зачем: в СГУ нет ключей ответов, ответы выведены по правилам. Если на задание почти никто не отвечает верно, скорее всего неверен сам ответ в базе.
     Что уходит на сервер: id задания и два числа. Ника, uid и времени в документе нет (правила: taskstats/{id}, поля a и c).
     Как: ответы копятся в localStorage (hz5ts) и раз в минуту, при уходе со страницы и при накоплении 20 ответов уходят одним запросом :commit
     с прибавлением (increment): так два телефона не затирают друг друга. За одну запись на задание не больше 50 (потолок правил); остальное уйдёт со следующей.
     Отправка идёт, только если есть вход (Google или гость из рейтинга): отдельный вход ради статистики не создаётся. Нет входа или связи — очередь ждёт.
     Просмотр для автора: открыть сайт с адресом …/site63.html#taskstats. */
  const TS13_KEY = 'hz5ts', TS13_MAX = 50;
  let TS13 = (() => { try{ const o = JSON.parse(localStorage.getItem(TS13_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } })();
  const ts13Save = () => { try{ localStorage.setItem(TS13_KEY, JSON.stringify(TS13)); }catch(e){} };
  const ts13Count = () => Object.keys(TS13).reduce((n, k) => n + TS13[k][0], 0);
  let TS13BUSY = false;
  const TS13BAD = {};   // id → сколько раз запись по нему отклонена за этот сеанс (3 и больше — пока пропускаем, чтобы один плохой ключ не держал остальные)
const ts13Ok = e => Array.isArray(e) && Number.isInteger(e[0]) && Number.isInteger(e[1]) && e[0] > 0 && e[1] >= 0 && e[1] <= e[0];
async function ts13Commit(ids, tok){
  const send = {}, writes = ids.map(id => {
    const A = TS13[id][0], a = Math.min(A, TS13_MAX), c = Math.min(a, Math.round(TS13[id][1] * a / A)); send[id] = [a, c];   // если очередь длиннее 50, верные делятся в той же пропорции
    return { update: { name: FS_ROOT + '/taskstats/' + id, fields: {} }, updateMask: { fieldPaths: [] },
      updateTransforms: [{ fieldPath: 'a', increment: { integerValue: String(a) } }, { fieldPath: 'c', increment: { integerValue: String(c) } }] };
  });
  const r = await fetch(FS_HOST + FS_ROOT + ':commit', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ writes }) });
  if(!r.ok){ const e = new Error('http' + r.status); e.status = r.status; throw e; }
  ids.forEach(id => { TS13[id][0] -= send[id][0]; TS13[id][1] -= send[id][1]; if(TS13[id][0] <= 0) delete TS13[id]; });   // вычитаем отправленное: ответы, пришедшие за время запроса, остаются
  ts13Save();
}
async function ts13Flush(){
  if(TS13BUSY) return false;
  Object.keys(TS13).forEach(k => { if(!isErrId(k) || !ts13Ok(TS13[k])) delete TS13[k]; });   // испорченное в localStorage не отправляем
  const ids = Object.keys(TS13).filter(k => (TS13BAD[k] || 0) < 3).slice(0, 20);   // не больше 20 заданий за запрос
  if(!ids.length) return true;
  const u = rUser(); if(!u) return false;
  TS13BUSY = true;
  try{
    const tok = await u.getIdToken();
    try{ await ts13Commit(ids, tok); ids.forEach(k => { delete TS13BAD[k]; }); return true; }
    catch(e){
      if(ids.length < 2 || !(e.status === 400 || e.status === 403)) throw e;
      // commit атомарный: один плохой ключ отклоняет все 20. Повторяем по одному, чтобы остальные ушли
      let ok = 0;
      for(const id of ids){ try{ await ts13Commit([id], tok); ok++; delete TS13BAD[id]; }catch(e2){ TS13BAD[id] = (TS13BAD[id] || 0) + 1; if(e2.status === 400) delete TS13[id]; } }
      ts13Save(); return ok > 0;
    }
  }catch(e){ ids.forEach(k => { TS13BAD[k] = (TS13BAD[k] || 0) + 1; }); return false; }
  finally{ TS13BUSY = false; }
}
// первый ответ на задание (t.counted ещё не стоит); неверная первая попытка в «Собери фразу» (try18) считается неверной, как в зачёте
  const afterAnswer13ts = afterAnswer;
  afterAnswer = function(t, ok){
    try{
      if(t && !t.counted && SS && SS.node !== 'fix' && isErrId(t.gid)){
        const e = TS13[t.gid] || (TS13[t.gid] = [0, 0]);
        e[0]++; if(ok && !t.try18) e[1]++;
        ts13Save();
        if(ts13Count() >= 20) ts13Flush();
      }
    }catch(e){}
    return afterAnswer13ts.apply(this, arguments);
  };
  setInterval(() => { if(!document.hidden) ts13Flush(); }, 60000);
  document.addEventListener('visibilitychange', () => { if(document.hidden) ts13Flush(); });
  setTimeout(ts13Flush, 5000);
  // просмотр для автора: site63.html#taskstats — все задания, на которые ответили не меньше 5 раз, от самых «трудных»
  async function ts13View(){
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;background:var(--bg);color:var(--ink);padding:16px;font:14px/1.5 system-ui';
    box.innerHTML = '<p>Загружаю статистику заданий…</p>'; document.body.appendChild(box);
    try{
      let u = rUser(); if(!u){ await guestCreate(); u = rUser(); }
      const tok = await u.getIdToken(), rows = []; let tk = '';
      do{
        const r = await fetch(FS_HOST + FS_ROOT + '/taskstats?pageSize=300' + (tk ? '&pageToken=' + encodeURIComponent(tk) : ''), { headers: { Authorization: 'Bearer ' + tok } });
        if(!r.ok) throw new Error('http' + r.status);
        const j = await r.json(); tk = j.nextPageToken || '';
        (j.documents || []).forEach(d => { const f = d.fields || {}, a = +(f.a && f.a.integerValue) || 0, c = +(f.c && f.c.integerValue) || 0; rows.push({ id: d.name.split('/').pop(), a, c }); });
      }while(tk);
      const use = rows.filter(x => x.a >= 5).sort((x, y) => x.c / x.a - y.c / y.a);
      box.innerHTML = '<p><button id="ts13x" class="b">Закрыть</button> Заданий в базе: ' + rows.length + '; показаны с ≥ 5 ответами: ' + use.length + '. Доля верных = верных ÷ ответов. Меньше 30% — проверить ответ в базе.</p>' +
        '<table style="border-collapse:collapse"><tr><th align=left>Задание</th><th>Ответов</th><th>Верных</th><th>Доля</th></tr>' +
        use.map(x => '<tr><td style="padding:2px 12px 2px 0">' + esc(x.id) + '</td><td align=center>' + x.a + '</td><td align=center>' + x.c + '</td><td align=center' + (x.c / x.a < .3 ? ' style="color:var(--bad)"' : '') + '>' + Math.round(100 * x.c / x.a) + '%</td></tr>').join('') + '</table>';
    }catch(e){ box.innerHTML = '<p><button id="ts13x" class="b">Закрыть</button> Не удалось прочитать: ' + esc(String(e && e.message || e)) + '</p>'; }
    const x = box.querySelector('#ts13x'); if(x) x.onclick = () => { box.remove(); history.replaceState(null, '', location.pathname + location.search); };
  }
  if(location.hash === '#taskstats') setTimeout(ts13View, 800);
  window.ts13View = ts13View; window.ts13Flush = ts13Flush; window.TS13 = () => TS13;
  
  try{ route(); }catch(e){ console.error('route101', e); }   // первый показ: часть модулей (словарь, меню практики) ниже по порядку ещё не загружена — не даём ошибке оборвать загрузку остальных
})();

