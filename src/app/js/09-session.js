/* Ход занятия: очередь заданий, ответы, зачёт раздела, снимок для продолжения. Экран занятия вызывает answer(), showDone(), nextTask(). */
const RS_KEY = 'hz5rs2', RS_TTL = 7 * 864e5, RS_MAX = 10;           // снимки незаконченных разделов, только на устройстве
const isCourseNode = n => NODES.some(x => x[0] === n);
let S = null;                                    // текущее занятие
const rsAll = () => { const o = lsJson(RS_KEY, {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
function rsPut(o){ const ks = Object.keys(o).sort((a, b) => o[b].t - o[a].t); ks.slice(RS_MAX).forEach(k => delete o[k]); if(ks.length) lsSet(RS_KEY, JSON.stringify(o)); else lsDel(RS_KEY); }
const rsDel = k => { const o = rsAll(); if(o[k]){ delete o[k]; rsPut(o); } };
function snapshot(){
  if(!S || !isCourseNode(S.node)) return;
  const k = nodeKey(S.L, S.node), q = S.q.filter((t, i) => !(i === 0 && t.done));
  if(!q.length || !S.answered) return rsDel(k);
  const o = rsAll(); o[k] = { t: Date.now(), v: FILES.ver, total: S.total, answered: S.answered, first: S.first, shows: S.shows, skip: S.skip, graded: S.graded, miss: S.miss, past: S.past, q }; rsPut(o);
}
function restore(L, node){
  if(!isCourseNode(node)) return null;
  const k = nodeKey(L, node), r = rsAll()[k]; if(!r) return null;
  const ok = r.v === FILES.ver && Date.now() - r.t < RS_TTL && Array.isArray(r.q) && r.q.length && r.first <= r.answered && r.q.filter(t => !t.counted).length === r.total - r.answered;
  if(!ok){ rsDel(k); return null; }
  return r;
}
// открыть раздел; fresh — начать заново. Возвращает false, если заданий нет
function openSession(L, node, fresh){
  const r = fresh ? null : restore(L, node); if(fresh && isCourseNode(node)) rsDel(nodeKey(L, node));
  const q = r ? r.q : buildTasks(L, node); if(!q.length) return false;
  if(node === 'rev') lsSet('hz5rv', String(Date.now()));
  S = { L, node, q, total: r ? r.total : q.length, answered: r ? r.answered : 0, first: r ? r.first : 0, shows: r ? r.shows : 0, graded: r ? r.graded : {}, miss: r ? r.miss : [], past: r ? r.past : [], pl: {}, skip: r && r.skip || 0, resumed: !!r, t0: Date.now(), end: null };
  if(isCourseNode(node)) setLastLesson(L);
  return true;
}
// доля начатого раздела: только растёт, до зачёта не больше 99 %
function partial(){
  if(!S || !isCourseNode(S.node) || nodeStars(S.L, S.node)) return;
  const n = S.total - S.shows, p = n > 0 ? Math.min(99, Math.floor(100 * (S.first - S.shows) / n)) : 0, k = nodeKey(S.L, S.node);
  if(p > ((st.pp && st.pp[k]) || 0)){ (st.pp = st.pp || {})[k] = p; }
}
function showDone(){
  const t = S.q[0]; t.done = true;
  if(!t.counted){
    t.counted = true; S.answered++; S.first++; S.shows++;
    if(t.what === 'word' && !st.prog[t.gid]) st.prog[t.gid] = { b: 0, d: Date.now() + 3 * 60e3, n: 0, c: 0 };   // слово показано: первый повтор через 3 минуты
    if(t.what === 'rule') seenRules.add(t.rule);
    if(t.what === 'new') t.list.forEach(x => seenNew.add(x.hz));
  }
  save(); nextTask();
}
// ok — верно ли. retried — фразу собрали со второй попытки (в зачёт идёт как ошибка)
function answer(ok, line, retried){
  const t = S.q[0]; if(t.done) return; t.done = true;
  const clean = ok && !retried;
  if(!t.counted){
    t.counted = true; S.answered++; if(clean) S.first++; else S.miss.push(t);
    dayAnswer(clean);
    if(t.grp) S.pl[t.grp] = (S.pl[t.grp] || 0) + (clean ? 1 : 0);
    if(t.gid){
      if(!isWordId(t.gid) || !clean || !S.graded[t.gid]) grade(t.gid, clean);   // слово оцениваем один раз за занятие, ошибку — всегда
      S.graded[t.gid] = 1;
      if(isErrId(t.gid)) errMark(t.gid, clean);
      if(isErrId(t.gid) && S.node !== 'fix') statCount(t.gid, clean);
    }
  }
  if(!clean && !t.once) S.q.push(Object.assign({}, t, { done: false, counted: true, again: true, opts: t.opts ? shuffle(t.opts) : undefined }));
  S.past.push([line, clean]); S.past = S.past.slice(-2);
  partial(); save(); snapshot();
  if(!S.q.some(x => !x.done)) finish();            // последний ответ дан: раздел засчитан сразу, даже если с разбора уйдут «Назад» или закроют вкладку
}
function nextTask(){ S.q.shift(); while(S.q.length && S.q[0].done) S.q.shift(); if(S.q.length){ snapshot(); return true; } if(!S.end) finish(); return false; }
const allowErr = n => Math.max(1, Math.round(n * 0.2));             // проверка урока: до 20 % ошибок, но не меньше одной
function finish(){
  const n = S.total - S.shows, first = S.first - S.shows, acc = n > 0 ? first / n : 1, errs = n - first, stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1, k = nodeKey(S.L, S.node), course = isCourseNode(S.node);
  const need = S.node === 'test' ? n - allowErr(n) : (course && !isIntro(S.node)) ? Math.ceil(n / 2) : 0, pass = (n > 0 ? first >= need : !course || isIntro(S.node)) && !(course && S.skip > n);   // больше половины пропущено («не могу слушать») — раздел не засчитываем
  let xp = 0;
  if(S.node !== 'place'){ xp = /^(err|fix|drill)$/.test(S.node) ? 2 * first : (pass ? 10 : 0) + 2 * first; st.xp = (st.xp || 0) + xp; }
  if(course){
    rsDel(k);
    if(pass){ const o = (st.pt = st.pt || {})[k] || { s: 0, n: 0 }; st.pt[k] = { s: Math.max(o.s, stars), n: o.n + 1 }; if(st.pp) delete st.pp[k]; }
  }
  save(); flushSave();
  S.end = { n, first, acc, errs, need, pass, stars, xp, miss: S.miss, skip: S.skip, sec: Math.round((Date.now() - S.t0) / 1000), got: S.node === 'place' ? [] : awards(), start: S.node === 'place' ? placeStart(S.pl) : 0 };
  if(S.node === 'rev') markDay('rev');
}

/* Короткие сигналы ответа (Web Audio, без файлов). Выключаются в настройках. */
let AC = null;
function sfx(kind){
  if(st.sfx === false) return;
  try{
    const C = window.AudioContext || window.webkitAudioContext; if(!C) return; AC = AC || new C(); if(AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime, vol = 0.16 * soundPrefs.vol / 100, tone = (f, at, d) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d); o.connect(g); g.connect(AC.destination); o.start(t0 + at); o.stop(t0 + at + d + 0.02); };
    if(kind === 'ok'){ tone(660, 0, 0.12); tone(880, 0.08, 0.16); } else if(kind === 'no') tone(220, 0, 0.2); else [523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.24));
  }catch(e){}
}
