/* ===== «Списки»: письмо знаков по памяти (30, 60, 90 …) и разбор ошибок ===== */
const WLN = 30;                                    // размер одного списка и шаг рубежей (30, 60, 90 …)
const WL = { run: null };                          // текущее занятие: { name, ids, i, first, retry, before, mode }
const wlStore = () => (st.wl = st.wl || {});       // st.wl = { id знака: { l: время последней верной попытки, f: время последней неверной, n: попыток, k: верных } }
// «пишу по памяти» = последняя проверка знака была верной (l позже f). Времена, а не флаг: так слияние с облаком (берёт максимум) не путает порядок событий
function wlState(id){ const o = wlStore()[id]; return !o ? 'new' : (o.l || 0) > (o.f || 0) ? 'ok' : 'bad'; }
const wlCount = ids => ids.filter(id => wlState(id) === 'ok').length;
const wlAll = () => CHARS.filter(c => HWDATA[c.hz]);
function wlMark(id, ok){                           // записать результат ПЕРВОЙ попытки знака в занятии
  const o = wlStore()[id] = wlStore()[id] || { n: 0, k: 0 }, now = Date.now();
  o.n = Math.min(9999, (o.n || 0) + 1);
  if(ok){ o.k = Math.min(9999, (o.k || 0) + 1); o.l = Math.max(now, (o.f || 0) + 1); } else o.f = Math.max(now, (o.l || 0) + 1);
  save();
}
function wlShuffle(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const wlRef = c => HWDATA[c.hz].medians.map(m => m.map(([x, y]) => [x, 900 - y]));   // средние линии черт эталона в экранных координатах
function wlPoolK(){ const nn = typeof nextNode === 'function' ? nextNode() : null; return Math.max(1, Math.min(NL, st.wlk || (nn ? nn.L : NL))); }
const wlPool = K => wlAll().filter(c => c.L <= K);
function wlMilestones(){ const t = wlAll().length, m = []; for(let v = WLN; v <= t; v += WLN) m.push(v); if(m[m.length - 1] !== t) m.push(t); return m; }
// Анимация «как писать» (HanziWriter) идёт циклом. Раньше цикл не останавливался при переходе к следующему знаку или экрану:
// каждый показ оставлял «зомби»-цикл, который до бесконечности рисовал знак в уже удалённой разметке и грузил телефон.
function wlKill(){ const f = WL.stopAnim; WL.stopAnim = null; if(f) f(); }
function wlStart(name, chars, o){
  o = o || {}; const list = o.keep ? chars : (st.wlr === false ? chars : wlShuffle(chars));
  WL.run = { name, ids: list.map(c => c.id), i: 0, first: {}, retry: false, before: wlCount(wlAll().map(c => c.id)) };
  wlShow();
}

