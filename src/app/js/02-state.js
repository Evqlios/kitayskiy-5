/* Прогресс ученика. Ключ hz5v1 и формат те же, что у старой страницы: обе читают одни и те же данные.
   Всё, что приходит из памяти браузера, облака или из файла, проходит cleanState: только ожидаемые ключи и границы. */
let quotaAt = 0;                                  // когда последний раз предупреждали о переполненной памяти
const mem = {};                                   // запасная память, если localStorage недоступен (приватный режим)
function lsGet(k){ try{ const v = localStorage.getItem(k); return v === null ? (mem[k] === undefined ? null : mem[k]) : v; }catch(e){ return mem[k] === undefined ? null : mem[k]; } }
const lsDel = k => { delete mem[k]; try{ localStorage.removeItem(k); }catch(e){} };
const lsJson = (k, d) => { try{ const v = JSON.parse(lsGet(k)); return v == null ? d : v; }catch(e){ return d; } };
const WCAP = 300;                                 // потолок «слов помню» в рейтинге (так записано в правилах Firestore)
const OLDTAB = { learn: ['words', 'learn'], quiz: ['practice', 'quiz'], build: ['practice', 'build'], voice: ['practice', 'voice'], write: ['words', 'write'] };
function trimWh57(h){ const ks = Object.keys(h).sort(); ks.slice(0, Math.max(0, ks.length - 12)).forEach(k => delete h[k]); }
// всё, что приходит из localStorage или из кода импорта, проходит проверку: только ожидаемые ключи и типы
const clampN = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
// ключи: w — слова, c — знаки, s — фразы, g — СГУ, gr — грамматика, pn — фонетика. До 24.12.2026 gr и pn здесь отбрасывались:
// после каждой перезагрузки срок повторения правил пропадал, хотя «Разминка» и «Повторение» на него рассчитывают.
function cleanProg(o){
  const out = {}; if(!o || typeof o !== 'object') return out; let n = 0;
  for(const k of Object.keys(o)){
    if(!/^(?:[wcsg]\d{3}|gr\d{2,3}|pn\d{2,3})$/.test(k)) continue; const p = o[k]; if(!p || typeof p !== 'object') continue;
    out[k] = { b: clampN(p.b, 6), d: clampN(p.d, 4e12), n: clampN(p.n, 1e6), c: clampN(p.c, 1e6) };
    // поля FSRS: s — стабильность и df — сложность (дробные числа), st — состояние, sp — шаг, lr — время последнего повторения
    if(Number.isFinite(p.s)){
      out[k].s = Math.max(0, Math.min(36500, p.s)); out[k].df = Number.isFinite(p.df) ? Math.max(0, Math.min(10, p.df)) : 5;
      out[k].st = clampN(p.st, 3); out[k].sp = Number.isFinite(p.sp) ? clampN(p.sp, 9) : null; out[k].lr = clampN(p.lr, 4e12);
    }
    if(++n > 3000) break;
  }
  return out;
}
function cleanMap(o, keyRe, f){
  const out = {}; if(!o || typeof o !== 'object') return out; let n = 0;
  for(const k of Object.keys(o)){ if(!keyRe.test(k)) continue; const v = f(o[k]); if(v !== null){ out[k] = v; if(++n > 3000) break; } }
  return out;
}
// site56: st.err = { id задания gram/phon/СГУ: время последней ошибки, мс } (не больше 60), st.errx = { id: время, когда ошибку исправили верным ответом }.
// errx нужен слиянию с облаком: запись, исправленная на одном устройстве, не «воскресает» с другого (побеждает большее время). Оба поля не больше 60 записей.
const ERR_RE = /^(gr\d{2,3}|pn\d{2}|g\d{3})$/, ERR_MAX = 60;
const isErrId = id => typeof id === 'string' && ERR_RE.test(id);
function trimErr(m){ const ks = Object.keys(m); if(ks.length > ERR_MAX) ks.sort((a, b) => m[b] - m[a]).slice(ERR_MAX).forEach(k => delete m[k]); return m; }   // при переполнении уходят самые старые
function cleanErr(o){
  const out = {}; if(!o || typeof o !== 'object' || Array.isArray(o)) return out; const lim = Date.now() + 5 * 60e3;   // время из будущего (больше 5 минут вперёд) отбрасываем
  for(const k of Object.keys(o)){ const v = o[k]; if(ERR_RE.test(k) && Number.isFinite(v) && v > 0 && v <= lim) out[k] = Math.floor(v); }
  return trimErr(out);
}
function cleanState(o){
  const s = {}; if(!o || typeof o !== 'object') return s;
  const pickIn = (v, set) => set.includes(v) ? v : undefined, bool = v => typeof v === 'boolean' ? v : undefined;
  let tab = o.tab, sw = o.sw, sp = o.sp;
  if(OLDTAB[tab]){ if(tab === 'learn' || tab === 'write') sw = OLDTAB[tab][1]; else sp = OLDTAB[tab][1]; tab = OLDTAB[tab][0]; }
  const put = (k, v) => { if(v !== undefined) s[k] = v; };
  put('tab', pickIn(tab, ['path', 'study', 'words', 'practice', 'topic', 'stats'])); put('theme', pickIn(o.theme, ['auto', 'light', 'dark'])); put('ls', pickIn(o.ls, ['hub', 'dict', 'learn', 'write', 'wlist', 'quiz', 'build', 'voice', 'topic', 'sit', 'theory', 'dialog13', 'roles13'])); put('sw', pickIn(sw, ['learn', 'write'])); put('sp', pickIn(sp, ['quiz', 'build', 'voice']));
  put('pm', pickIn(o.pm, ['on', 'off']));   // единый переключатель пиньиня
  put('deck', pickIn(o.deck, ['char', 'word'])); put('speed', pickIn(o.speed, ['s', 'm', 'n'])); put('voice', pickIn(o.voice, ['m', 'f'])); put('vf', pickIn(o.vf, ['f1', 'f4'])); put('vm', pickIn(o.vm, ['m6', 'm3', 'm5'])); put('qmode', pickIn(o.qmode, ['mix', 'py', 'tone', 'ru', 'hz', 'listen']));
  if(typeof o.scope === 'string' && /^(core|prog|all|opt|l[1-9]\d?)$/.test(o.scope)) s.scope = o.scope;
  ['tiles', 'extra', 'listenMode', 'auto', 'qhint', 'tcum', 'ruby', 'rr', 'sfx'].forEach(k => put(k, bool(o[k])));
  ['idx', 'widx'].forEach(k => { if(Number.isFinite(o[k])) s[k] = clampN(o[k], 999); });
  if(Number.isFinite(o.ttopic)) s.ttopic = Math.max(1, Math.min(5, Math.floor(o.ttopic)));
  if(o.act && typeof o.act.d === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(o.act.d)) s.act = { d: o.act.d, s: clampN(o.act.s, 86400) };
  if(typeof o.nick === 'string') s.nick = o.nick.replace(/[<>&"'`]/g, '').trim().slice(0, 20);
  if(typeof o.rate === 'boolean') s.rate = o.rate;
  if(o.wk && typeof o.wk.w === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.wk.w)) { s.wk = { w: o.wk.w, s: clampN(o.wk.s, 604800) }; if(Number.isFinite(o.wk.m) && o.wk.m > 0) s.wk.m = clampN(o.wk.m, WCAP); }   // m (site57) — слов помню на неделе
  if(o.ach) s.ach = cleanMap(o.ach, /^[a-z0-9]{2,12}$/, v => Number.isFinite(v) ? clampN(v, 4e12) : null);   // награды: id → время получения
  if(o.tl) s.tl = cleanMap(o.tl, /^[1-5]$/, v => v && typeof v === 'object' ? { s: clampN(v.s, 4), d: clampN(v.d, 4e12), p: clampN(v.p, 100) } : null);
  if(Number.isFinite(o.xp)) s.xp = clampN(o.xp, 1e7);
  if(Number.isFinite(o.open)) s.open = Math.max(-1, Math.min(99, Math.floor(o.open)));
  if(o.sk && typeof o.sk.d === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(o.sk.d)) { s.sk = { d: o.sk.d, n: clampN(o.sk.n, 9999) }; if(typeof o.sk.f === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(o.sk.f)) s.sk.f = o.sk.f; }   // f (site57) — день, закрытый заморозкой
  if(o.wh){ const h = cleanMap(o.wh, /^\d{4}-\d{2}-\d{2}$/, v => v && typeof v === 'object' && v.s > 0 ? { s: clampN(v.s, 604800), m: clampN(v.m, WCAP) } : null); trimWh57(h); if(Object.keys(h).length) s.wh = h; }   // site57: прошлые недели
  if(Number.isFinite(o.reset) && o.reset > 0) s.reset = clampN(o.reset, 4e12);   // site44: метка сброса прогресса (мс)
  if(Number.isFinite(o._ts)) s._ts = o._ts;   // время последнего изменения — нужно для слияния с облаком
  if(o.prog) s.prog = cleanProg(o.prog);
  ['err', 'errx'].forEach(k => { if(o[k]){ const e = cleanErr(o[k]); if(Object.keys(e).length) s[k] = e; } });   // site56
  // «Списки» (письмо по памяти): wl = { id знака: { l — время последней верной попытки, f — неверной (мс), n — попыток, k — верных } }; wlm/wlk/wls/wlr — настройки экрана
  if(o.wl) s.wl = cleanMap(o.wl, /^c\d{3}$/, v => v && typeof v === 'object' && (v.l > 0 || v.f > 0) ? { l: clampN(v.l, 4e12), f: clampN(v.f, 4e12), n: clampN(v.n, 9999), k: clampN(v.k, 9999) } : null);
  if(Number.isFinite(o.sl) && o.sl >= 2) s.sl = Math.min(99, Math.floor(o.sl));   // «стартовый урок» после стартового теста: «Продолжить» ведёт с него (2–15)
  if([3, 5, 10, 15].includes(o.gm)) s.gm = o.gm;   // цель на день, минут (по умолчанию 6)
  if(o.er === true) s.er = true;   // «Отправлять автору отчёты об ошибках» (по желанию, выключено по умолчанию)
  if(Number.isFinite(o.nt)) s.nt = Math.max(0, Math.min(2, Math.floor(o.nt)));   // «Тоны в заданиях» (0–2)
  put('wlm', pickIn(o.wlm, ['py', 'ru', 'snd'])); put('wlg', pickIn(o.wlg, ['mi', 'tian', 'cell', 'none'])); put('wlt', pickIn(o.wlt, ['auto', 'paper'])); put('wlr', bool(o.wlr)); if(Number.isFinite(o.wlk)) s.wlk = Math.max(1, Math.min(NL, Math.floor(o.wlk))); if(Number.isFinite(o.wls)) s.wls = clampN(o.wls, 999); if(Number.isFinite(o.wlh)) s.wlh = clampN(o.wlh, 999);
  if(o.wr) s.wr = cleanMap(o.wr, /^[cw]\d{3}$/, v => Number.isFinite(v) ? clampN(v, 9999) : null);
  if(o.pt) s.pt = cleanMap(o.pt, /^\d{1,2}:(intro|intro[2-4]|listen|sign|tone|gram|phon|sent|sgu|test)$/, v => v && typeof v === 'object' ? { s: clampN(v.s, 3), n: clampN(v.n, 9999) } : null);
  if(o.pp) s.pp = cleanMap(o.pp, /^\d{1,2}:(intro|intro[2-4]|listen|sign|tone|gram|phon|sent|sgu)$/, v => { const c = Number.isFinite(v) ? clampN(v, 99) : 0; return c > 0 ? c : null; });   // v17: доли начатых разделов (0 и мусор не храним)
  if(o.tp) s.tp = cleanMap(o.tp, /^[a-z]{2,8}\|[0-9]\|[01]$/, v => v && typeof v === 'object' ? { best: clampN(v.best, 999), total: clampN(v.total, 999) } : null);
  return s;
}
const KNOWN = new Set(['deck', 'scope', 'tab', 'sw', 'sp', 'ls', 'idx', 'widx', 'prog', 'tiles', 'extra', 'listenMode', 'qmode', 'auto', 'qhint', 'tcum', 'ruby', 'rr', 'sfx', 'theme', 'pm', 'speed', 'voice', 'vf', 'vm', 'ttopic', 'act', 'nick', 'rate',
  'wk', 'ach', 'tl', 'xp', 'open', 'sk', 'wh', 'reset', '_ts', 'err', 'errx', 'wl', 'sl', 'gm', 'er', 'nt', 'wlm', 'wlg', 'wlt', 'wlr', 'wlk', 'wls', 'wlh', 'wr', 'pt', 'pp', 'tp']);
let st = { deck: 'char', scope: 'core', tab: 'path', sw: 'learn', sp: 'quiz', idx: 0, prog: {}, tiles: true, extra: false, listenMode: false, qmode: 'mix', auto: true };
let extraFields = {};                             // поля, которых эта версия не знает: не показываем, но и не теряем при записи
const notes = [];                                 // сообщения, которые нужно показать после запуска
(function loadState(){
  const raw = lsGet('hz5v1'); if(!raw) return;
  let o = null, bad = '';
  if(raw.length >= 2e6) bad = 'слишком большой'; else { try{ o = JSON.parse(raw); }catch(e){ bad = 'не читается'; } }
  if(bad){                                        // повреждённую запись сначала копируем (hz5bad, затем hz5bad2) и только потом начинаем с чистого листа
    let slot = '';
    try{ const k = localStorage.getItem('hz5bad') === null ? 'hz5bad' : 'hz5bad2'; localStorage.setItem(k, raw); if(localStorage.getItem(k) === raw) slot = k; }catch(e){}
    errLog('state', 'hz5v1 ' + bad + ', длина ' + raw.length + (slot ? ', копия ' + slot : ', копию сохранить не удалось'), 'load');
    notes.push(slot ? 'Сохранённый прогресс повреждён. Копия лежит в браузере, начинаем с чистого листа.' : 'Сохранённый прогресс повреждён, копию сохранить не удалось.');
    return;
  }
  if(!o || typeof o !== 'object' || Array.isArray(o)) return;
  if(lsGet('hz5pre2027') === null && raw.length > 200) lsSet('hz5pre2027', raw);   // копия прогресса до первого запуска новой страницы: для отката
  Object.keys(o).forEach(k => { if(!KNOWN.has(k)) extraFields[k] = o[k]; });
  Object.assign(st, cleanState(o));
})();
let saveT = null, onSave = null;                  // onSave ставит облако: отправить копию
let seenRaw = lsGet('hz5v1');                      // что лежало в памяти браузера, когда мы читали или писали в последний раз
function flushSave(){
  clearTimeout(saveT); saveT = null;
  const raw = lsGet('hz5v1'); if(raw && raw !== seenRaw) adopt(raw);   // за это время записала другая вкладка: сначала вливаем её прогресс
  let was = {}; try{ was = cleanState(JSON.parse(seenRaw)); }catch(e){}
  Object.keys(st).forEach(k => { if(plainSet(k, st[k]) && st[k] !== was[k]) mySet[k] = { was: was[k], t: Date.now() }; });
  seenRaw = JSON.stringify(Object.assign({}, extraFields, st)); lsSet('hz5v1', seenRaw);
}
/* Память браузера доходит до соседней вкладки не мгновенно: та может записать прогресс, ещё не увидев новую настройку.
   Поэтому 3 секунды помним, что было до нашей смены: если пришло именно старое значение, это опоздавшая запись, а не чужой выбор. */
const mySet = {}, plainSet = (k, v) => k !== 'xp' && k !== 'reset' && k !== '_ts' && !isObj(v);
/* Прогресс, записанный другой вкладкой этого же браузера. Слова, разделы и очки сливаем по тем же правилам, что и с облаком (12-merge.js);
   настройку берём у той вкладки, которая её изменила с последней общей записи (seenRaw); если изменили обе — у более поздней. Возвращает true, если здесь было что-то, чего нет в той записи. */
function adopt(raw){
  let o, src, base = {}; try{ src = JSON.parse(raw); o = cleanState(src); }catch(e){ return false; } try{ base = cleanState(JSON.parse(seenRaw)); }catch(e){} seenRaw = raw;
  let again = false;                              // пришла опоздавшая запись: нашу настройку нужно записать ещё раз
  const who = lsGet('hz5uid'), alien = !!(owner && who && who !== owner), newer = (o._ts || 0) > (st._ts || 0);   // alien: в другой вкладке вошёл другой человек
  const mine = JSON.stringify(st), ahead = (st._ts || 0) > (o._ts || 0), m = alien ? o : mergeState(st, o); if(alien) owner = who;
  new Set(Object.keys(st).concat(Object.keys(o))).forEach(k => { if(!plainSet(k, st[k]) || isObj(o[k])) return;
    const p = mySet[k], late = !alien && p && o[k] === p.was && o[k] !== st[k] && Date.now() - p.t < 3000; if(late) again = true;
    const from = alien || (!late && o[k] !== base[k] && (st[k] === base[k] || newer)) ? o : st; if(k in from) m[k] = from[k]; else delete m[k]; });
  Object.keys(st).forEach(k => { if(!(k in m)) delete st[k]; }); Object.assign(st, m); st.prog = st.prog || {}; st._ts = Math.max(st._ts || 0, o._ts || 0);
  Object.keys(src).forEach(k => { if(!KNOWN.has(k) && (alien || !(k in extraFields))) extraFields[k] = src[k]; });
  if(JSON.stringify(st) !== mine && adopted) adopted();
  const sig = x => JSON.stringify(Object.keys(x).filter(k => k !== '_ts' && (ahead || k === 'xp' || isObj(x[k]))).sort().map(k => [k, isObj(x[k]) ? Object.keys(x[k]).sort().map(i => [i, x[k][i]]) : x[k]]));
  return again || sig(cleanState(JSON.parse(JSON.stringify(st)))) !== sig(o);
}
let adopted = null;                               // экран ставит сюда перерисовку
function saveLocal(){ if(!saveT) saveT = setTimeout(flushSave, 300); }
function save(){ st._ts = Date.now(); saveLocal(); if(onSave) onSave(); }
addEventListener('pagehide', () => { if(saveT) flushSave(); });
document.addEventListener('visibilitychange', () => { if(document.hidden && saveT) flushSave(); });
// запись другой вкладки вливаем сразу; если у нас есть что добавить, пишем общий результат. Страница, возвращённая из кеша «Назад», событий не получала — сверяемся при показе
addEventListener('storage', e => { if(e.key === 'hz5v1' && e.newValue && e.newValue !== seenRaw && adopt(e.newValue)) saveLocal(); });
addEventListener('pageshow', e => { if(!e.persisted) return; const raw = lsGet('hz5v1'); if(raw && raw !== seenRaw && adopt(raw)) saveLocal(); });

/* Журнал ошибок: последние 20 записей, только на устройстве (hz5err). */
function errLog(kind, msg, where){
  try{
    const a = lsJson('hz5err', []), m = String(msg === undefined ? 'без текста' : msg).slice(0, 300), last = a[a.length - 1];
    if(last && last.k === kind && last.m === m) last.n = (last.n || 1) + 1; else a.push({ t: new Date().toISOString().slice(0, 19), k: kind, m, w: String(where || '').slice(0, 120) });
    while(a.length > 20){ const i = a.findIndex(x => x.k !== 'state' && x.k !== 'storage'); a.splice(i < 0 ? 0 : i, 1); }
    lsSet('hz5err', JSON.stringify(a));
  }catch(e){}
  if(kind === 'error' || kind === 'promise') sendError(msg, where);
}
addEventListener('error', e => { if(e.message) errLog('error', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno); });
addEventListener('unhandledrejection', e => errLog('promise', e.reason && e.reason.message || e.reason, ''));

/* Запись. Прогресс важнее снимков незаконченных занятий: если места не хватило, удаляем снимки и пишем ещё раз. */
function lsSet(k, v){
  mem[k] = v;
  try{ localStorage.setItem(k, v); return true; }catch(e){}
  if(k !== 'hz5v1') return false;
  try{ ['hz5rs2', 'hz5rs', 'hz5bak'].forEach(x => localStorage.removeItem(x)); localStorage.setItem(k, v); return true; }catch(e){}
  if(Date.now() - quotaAt > 60000){
    quotaAt = Date.now(); let dead = false;
    try{ localStorage.setItem('hz5t', '1'); localStorage.removeItem('hz5t'); }catch(e){ dead = !/quota/i.test(String(e && (e.name + e.message))); }
    if(typeof toast === 'function') toast(dead ? 'В этом режиме браузер ничего не сохраняет: прогресс живёт, пока открыта вкладка.' : 'Память браузера заполнена: прогресс может не сохраниться. Освободи место или войди через Google.');
  }
  return false;
}

/* Семестр: выбор и место, где остановился, хранятся отдельно (hz5sem), чтобы старая страница их не стёрла.
   Прогресс уроков семестру не принадлежит: он привязан к номеру урока, поэтому семестры не могут испортить друг другу данные. */
const semState = (() => { const o = lsJson('hz5sem', null) || {}; return { v: 1, cur: o.cur === 2 ? 2 : 1, last: o.last && typeof o.last === 'object' ? o.last : {} }; })();
const semSave = () => lsSet('hz5sem', JSON.stringify(semState));
function setSem(id){ semState.cur = id === 2 ? 2 : 1; semSave(); }
function setLastLesson(L){ if(!LMETA[L]) return; semState.last[semOf(L)] = L; st.open = Math.min(L, NL); semSave(); saveLocal(); }
const curSem = () => lessonsOf(semState.cur).length ? semState.cur : 1;   // семестр для занятий: пока во втором уроков нет, занимаемся по первому
