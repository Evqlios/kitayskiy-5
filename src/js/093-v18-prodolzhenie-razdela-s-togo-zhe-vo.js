/* ===== v18: продолжение раздела с того же вопроса =====
   После каждого ответа и каждого «Дальше» состояние раздела (оставшиеся задания + счётчики) пишется «снимком» в
   localStorage['hz5rs'] — ОТДЕЛЬНО от st: в облако не уходит, cleanState и слияние не трогает (только это устройство).
   При входе в раздел со снимком раздел продолжается с того же места; сверху плашка «Начать заново».
   Снимок удаляется: раздел пройден до конца (endSession), «Начать заново», сброс прогресса, старше 7 дней,
   битый (в данных больше нет слова/фразы из снимка — например, после обновления сайта).
   Повторение ('rev') не продолжается: его список каждый раз собирается заново из просроченных слов. */

const RS18_KEY = 'hz5rs', RS18_TTL = 7 * 864e5, RS18_MAX = 10;
// разделы урока + итоговый тест (тест продолжается тоже: счётчик «верно с первого раза» сохраняется вместе со снимком)
const RS18_OK = n => /^(intro|intro[2-4]|listen|sign|tone|gram|phon|sent|sgu|test)$/.test(n);
let RES18 = null,     // снимок, который сейчас подставляется вместо новой сборки заданий (между startSession и первым renderTask)
  BAN18 = false;      // показать плашку «Продолжаем…» на первом задании после продолжения

// ---------- хранилище ----------
function rsAll18(){ try{ const o = JSON.parse(localStorage.getItem(RS18_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function rsPut18(o){
  try{
    const ks = Object.keys(o);
    if(!ks.length){ localStorage.removeItem(RS18_KEY); return; }
    if(ks.length > RS18_MAX) ks.sort((a, b) => (o[b].t || 0) - (o[a].t || 0)).slice(RS18_MAX).forEach(k => delete o[k]);   // оставляем 10 самых свежих
    localStorage.setItem(RS18_KEY, JSON.stringify(o));
  }catch(e){ try{ localStorage.removeItem(RS18_KEY); }catch(e2){} }   // переполнение памяти: снимки не важнее прогресса — сносим
}
function rsDel18(k){ const o = rsAll18(); if(k in o){ delete o[k]; rsPut18(o); } }

// ---------- задания ⇄ текст ----------
// В заданиях на объекты словаря ссылаются поля it / auto / audio (слово, знак, фраза). Пишем вместо них {$i: id},
// при чтении возвращаем тот же объект из словаря. Если его больше нет — снимок битый.
const isItem18 = v => v && typeof v === 'object' && typeof v.id === 'string' && byId(v.id) === v;
let IDS18 = null;   // все id заданий из данных (слова, знаки, фразы, СГУ, грамматика, фонетика) — для проверки gid
function ids18(){
  if(IDS18) return IDS18;
  IDS18 = new Set();
  [WORDS, CHARS, SENTS].forEach(a => a.forEach(x => IDS18.add(x.id)));
  Object.keys(D).forEach(k => { if(Array.isArray(D[k])) D[k].forEach(x => { if(x && typeof x.id === 'string') IDS18.add(x.id); }); });
  return IDS18;
}
const pack18 = q => JSON.stringify(q, (k, v) => isItem18(v) ? { $i: v.id } : v);
// «Версия данных»: в снимке лежат готовые тексты заданий и ключи ответов. Если данные поменялись (исправили ошибку
// в переводе или ключе и выложили новую версию), старый снимок показал бы старое — поэтому снимок от других данных выбрасываем.
let VER18 = null;
function ver18(){
  if(VER18) return VER18;
  const s = JSON.stringify(D); let h = 2166136261;                     // FNV-1a, 32 бита: быстро и достаточно, чтобы заметить правку
  for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (VER18 = (h >>> 0).toString(36) + '.' + s.length);
}
function unpack18(s){
  let bad = false;
  const q = JSON.parse(s, (k, v) => {
    if(v && typeof v === 'object' && typeof v.$i === 'string'){ const it = byId(v.$i); if(!it) bad = true; return it; }
    return v;
  });
  if(bad || !Array.isArray(q) || !q.length) return null;
  const ids = ids18();
  for(const t of q){
    if(!t || typeof t !== 'object' || !/^(mc|show|build|type)$/.test(t.k)) return null;          // неизвестный вид задания
    if(t.gid && !ids.has(t.gid)) return null;                                                 // задание по исчезнувшему id
    if(t.k === 'show' && !t.it) return null;
  }
  return q;
}

// ---------- запись снимка ----------
// Задание, на которое уже ответили, но «Дальше» ещё не нажали, остаётся в снимке с пометкой skip18: при продолжении его
// пропускаем (оно уже засчитано). Если это было последнее задание — при продолжении раздел сразу завершается (звёзды).
// Если ответ был неверный, его повтор уже лежит в конце очереди — он остаётся.
// pend — слово, на которое ответили верно, но оценку «Трудно/Нормально/Легко» не выбрали: при продолжении ставим «Нормально».
function rsSave18(){
  const S = SS;
  if(!S || !RS18_OK(S.node) || !(S.L >= 1)) return;
  const k = nodeKey(S.L, S.node), q = S.q.slice();
  if(!q.length || !S.answered){ rsDel18(k); return; }                 // ничего не начато (или раздел уже завершается) — продолжать нечего
  if(q[0].ans18) q[0] = Object.assign({}, q[0], { skip18: true });
  const o = rsAll18();
  o[k] = { t: Date.now(), v: ver18(), total: S.total, answered: S.answered, first: S.first, shows: S.shows, pend: S.pend || null, q: pack18(q), m: (S.miss20 && S.miss20.length) ? pack18(S.miss20) : null };   // m — первые неверные ответы (v20, список на экране незачёта)
  rsPut18(o);
}
function rsLoad18(L, node){
  if(!RS18_OK(node) || !(L >= 1)) return null;
  const k = nodeKey(L, node), o = rsAll18(), r = o[k];
  if(!r) return null;
  const n = x => Number.isInteger(x) && x >= 0;
  let q = null;
  const age = Date.now() - (r.t || 0);
  try{
    if(age >= -60e3 && age <= RS18_TTL && r.v === ver18() && n(r.total) && r.total >= 1 && n(r.answered) && r.answered >= 1 && r.answered <= r.total &&
       n(r.first) && n(r.shows) && r.first <= r.answered && r.shows <= r.first && typeof r.q === 'string' && (r.pend == null || ids18().has(r.pend))) q = unpack18(r.q);
    // ещё не отвеченных заданий в очереди должно быть ровно total − answered (повторы ошибок и пропускаемое уже «counted»)
    if(q && q.filter(t => !t.counted).length !== r.total - r.answered) q = null;
  }catch(e){ q = null; }
  if(!q){ rsDel18(k); return null; }
  let m = []; try{ if(typeof r.m === 'string'){ m = unpack18(r.m) || []; } }catch(e){ m = []; }   // битый список ошибок снимок не бракует
  return { t: r.t, total: r.total, answered: r.answered, first: r.first, shows: r.shows, pend: r.pend || null, q, m };
}

// ---------- подключение ----------
// buildSession: если сейчас продолжаем — отдаём задания из снимка вместо новой случайной сборки.
function buildSession20(){ if(RES18) return RES18.q; return buildSession18.apply(this, arguments); }
// startSession: снимок ищем только для разделов урока; «Начать заново» передаёт fresh = true.
function startSession(L, node, fresh){
  pend18();
  RES18 = fresh ? null : rsLoad18(L, node);
  if(fresh) rsDel18(nodeKey(L, node));
  BAN18 = !!RES18;
  try{ return startSession18.apply(this, arguments); }
  finally{ RES18 = null; BAN18 = false; }   // первое задание уже нарисовано (или раздел не открылся) — снимок и плашку не держим
}
// renderTask: при первом показе после продолжения возвращаем счётчики (они нужны полоске, доле v17 и итогу раздела)
function renderTask21(){
  if(RES18 && SS){
    const R = RES18; RES18 = null;
    SS.total = R.total; SS.answered = R.answered; SS.first = R.first; SS.shows = R.shows; SS.miss20 = R.m || [];
    while(SS.q.length && SS.q[0].skip18) SS.q.shift();                 // отвеченное до выхода не показываем; очередь пуста → endSession
    // оценка, которую не успели выбрать: «Нормально», как при ✕. Если слово после снимка уже оценили (здесь или на другом устройстве), не трогаем
    if(R.pend && !((st.prog[R.pend] || {}).lr > R.t)) grade(R.pend, true, 3);
  }
  rsSave18();
  const r = renderTask18.apply(this, arguments);
  { const hd = view.querySelector('.sess .sh'); if(hd && !hd.querySelector('.top13')) hd.insertAdjacentHTML('beforeend', '<button class="top13" aria-label="Нашли ошибку? Сообщите" title="Нашли ошибку? Сообщите">⚑</button>'); }
  if(BAN18 && SS){
    BAN18 = false;
    const h = view.querySelector('.sess .sh');
    if(h){
      h.insertAdjacentHTML('afterend', '<div class="rs18" role="status"><span>Продолжаем с места, где ты вышел</span><button class="b" id="rs18new">Начать заново</button></div>');
      const L = SS.L, node = SS.node;
      $('#rs18new').onclick = () => { stopAll(); if(SS && SS.pend) grade(SS.pend, true, 3); startSession(L, node, true); };
    }
  }
  return r;
}
// afterAnswer: помечаем, что на это задание ответили (до «Дальше»), и сразу пишем снимок
function afterAnswer20(t, ok){
  if(t && t.try18) ok = false;                                          // в «Собери фразу» уже была неверная попытка до выхода — не «с первого раза»
  const r = afterAnswer18.call(this, t, ok); if(t) t.ans18 = true; rsSave18(); return r;
}
// «Собери фразу»: первая неверная попытка («Не совпало… одна попытка осталась») не трогает счётчики, а число попыток
// живёт в локальной переменной экрана. Отмечаем её в задании, чтобы выход и вход не давали начать попытки заново.
document.addEventListener('click', e => {
  if(!e.target.closest || !e.target.closest('#bchk') || !SS || !SS.q[0] || SS.q[0].k !== 'build' || SS.q[0].ans18) return;
  if(document.querySelector('#bres .res.no')){ SS.q[0].try18 = true; rsSave18(); }
});
// Оценка слова, которую ждали (SS.pend), поставлена любым путём (кнопка, ✕, «Назад») — больше не ждём.
function grade(id){ const r = grade18.apply(this, arguments); if(SS && SS.pend === id){ SS.pend = null; rsSave18(); } return r; }
// Уход из раздела без ✕ (вкладка, «Занятие», синхронизация, другой раздел): невыбранная оценка = «Нормально», как у ✕.
// Раньше она в этих случаях терялась, а задание задавалось заново; теперь задание при продолжении не повторяется.
const pend18 = () => { if(SS && SS.pend) grade(SS.pend, true, 3); };
function route22(){ pend18(); if(SS && SH.length) closeSheet(); return route18.apply(this, arguments); }   // шторка разбора не должна переживать закрытый раздел
// endSession: раздел пройден до конца — снимок больше не нужен
function endSession20(){ if(SS) rsDel18(nodeKey(SS.L, SS.node)); return endSession18.apply(this, arguments); }

// Основной прогресс (hz5v1) важнее снимков: если места в памяти браузера не хватило, удаляем снимки и пишем ещё раз.
function lsSet24(k, v){
  if(k === 'hz5v1'){ try{ localStorage.setItem(k, v); mem[k] = v; return; }catch(e){ try{ localStorage.removeItem(RS18_KEY); }catch(e2){} } }
  return lsSet18.apply(this, arguments);
}

