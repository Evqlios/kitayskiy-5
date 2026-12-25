/* ===== сохранение (может быть недоступно — тогда работает только в памяти) ===== */
const mem = {};
function lsGet(k){ try{ const v = localStorage.getItem(k); return v === null ? mem[k] : v; }catch(e){ return mem[k]; } }
const OLDTAB = { learn: ['words', 'learn'], quiz: ['practice', 'quiz'], build: ['practice', 'build'], voice: ['practice', 'voice'], write: ['words', 'write'] };
let st = { deck:'char', scope:'core', tab:'path', sw:'learn', sp:'quiz', idx:0, prog:{}, tiles:true, extra:false, listenMode:false, qmode:'mix', auto:true };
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
  if(typeof o.scope === 'string' && /^(core|prog|all|opt|l([1-9]|1[0-5]))$/.test(o.scope)) s.scope = o.scope;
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
  if(Number.isFinite(o.open)) s.open = Math.max(-1, Math.min(NL, Math.floor(o.open)));
  if(o.sk && typeof o.sk.d === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(o.sk.d)) { s.sk = { d: o.sk.d, n: clampN(o.sk.n, 9999) }; if(typeof o.sk.f === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(o.sk.f)) s.sk.f = o.sk.f; }   // f (site57) — день, закрытый заморозкой
  if(o.wh){ const h = cleanMap(o.wh, /^\d{4}-\d{2}-\d{2}$/, v => v && typeof v === 'object' && v.s > 0 ? { s: clampN(v.s, 604800), m: clampN(v.m, WCAP) } : null); trimWh57(h); if(Object.keys(h).length) s.wh = h; }   // site57: прошлые недели
  if(Number.isFinite(o.reset) && o.reset > 0) s.reset = clampN(o.reset, 4e12);   // site44: метка сброса прогресса (мс)
  if(Number.isFinite(o._ts)) s._ts = o._ts;   // время последнего изменения — нужно для слияния с облаком
  if(o.prog) s.prog = cleanProg(o.prog);
  ['err', 'errx'].forEach(k => { if(o[k]){ const e = cleanErr(o[k]); if(Object.keys(e).length) s[k] = e; } });   // site56
  // «Списки» (письмо по памяти): wl = { id знака: { l — время последней верной попытки, f — неверной (мс), n — попыток, k — верных } }; wlm/wlk/wls/wlr — настройки экрана
  if(o.wl) s.wl = cleanMap(o.wl, /^c\d{3}$/, v => v && typeof v === 'object' && (v.l > 0 || v.f > 0) ? { l: clampN(v.l, 4e12), f: clampN(v.f, 4e12), n: clampN(v.n, 9999), k: clampN(v.k, 9999) } : null);
  if(Number.isFinite(o.sl) && o.sl >= 2) s.sl = Math.min(15, Math.floor(o.sl));   // «стартовый урок» после стартового теста: «Продолжить» ведёт с него (2–15)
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
try{ const raw = lsGet('hz5v1') || 'null'; if(raw.length < 2e6){ const s0 = cleanState(JSON.parse(raw)); st = Object.assign(st, s0); } }catch(e){}
let saveT = null;
function flushSave(){ clearTimeout(saveT); saveT = null; lsSet('hz5v1', JSON.stringify(st)); }
function save(){ if(!saveT) saveT = setTimeout(flushSave, 300); }
addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => { if(document.hidden) flushSave(); });

