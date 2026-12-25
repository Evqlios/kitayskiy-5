/* Слияние прогресса двух устройств. Перенесено без изменений из src/js/101: правила обязаны совпадать со старой страницей. */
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

