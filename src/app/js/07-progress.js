/* Разделы урока, зачёты, «что дальше», серия дней, недели, уровни и награды. Правила прежние (src/js/038, 055, 056, 067, 084, 088, 099, 107, 109). */
const NODES = [['intro', 'Слова'], ['intro2', 'Слова, часть 2'], ['intro3', 'Слова, часть 3'], ['intro4', 'Слова, часть 4'], ['listen', 'На слух'], ['sign', 'Знак и значение'],
  ['tone', 'Пиньинь и тоны'], ['phon', 'Фонетика'], ['gram', 'Правило урока'], ['sent', 'Собрать фразы'], ['sgu', 'Задания сборника'], ['test', 'Проверка урока']];
const STAGES = [['Слова', ['intro', 'intro2', 'intro3', 'intro4', 'listen', 'sign']], ['Звучание', ['tone', 'phon']], ['Правило и фразы', ['gram', 'sent']], ['Проверка', ['sgu', 'test']]];
const nodeKey = (L, n) => L + ':' + n;
const isIntro = n => /^intro[2-4]?$/.test(n), partNo = n => n === 'intro' ? 1 : isIntro(n) ? +n.slice(5) : 0;
const toneOff = () => st.nt || 0;                                    // «Тоны в заданиях»: 0 — как в учебнике, 1 — тон не проверяем, 2 — ещё и без фонетики
const nodeHid = n => (toneOff() >= 1 && n === 'tone') || (toneOff() >= 2 && n === 'phon');
const nodeAv = (L, n) => !!LMETA[L] && !nodeHid(n) && LMETA[L].av.includes(n);
const nodesOf = L => NODES.filter(([n]) => nodeAv(L, n));
const nodeName = (L, n) => n === 'intro' && nodeAv(L, 'intro2') ? 'Слова, часть 1' : (NODES.find(x => x[0] === n) || [n, n])[1];
const stars0 = (L, n) => (st.pt && st.pt[nodeKey(L, n)] && st.pt[nodeKey(L, n)].s) || 0;
// урок, пройденный до деления слов на части: если «Слова» и «На слух» зачтены, остальные части тоже считаются зачтёнными
const nodeStars = (L, n) => (/^intro[2-4]$/.test(n) && !stars0(L, n) && stars0(L, 'intro') && stars0(L, 'listen')) ? 3 : stars0(L, n);
const nodePart = (L, n) => nodeStars(L, n) ? 100 : (st.pp && st.pp[nodeKey(L, n)]) || 0;      // процент начатого раздела
const lessonState = L => { const ns = nodesOf(L), done = ns.filter(([n]) => nodeStars(L, n)).length; return { done, total: ns.length, full: ns.length > 0 && done === ns.length, started: ns.some(([n]) => nodePart(L, n) > 0) }; };
const lessonsFull = sem => LESSONS.filter(l => (!sem || semOf(l.L) === sem) && lessonState(l.L).full).length;
const doneNodes = () => LESSONS.reduce((a, l) => a + lessonState(l.L).done, 0);

/* Следующий раздел: внутри выбранного семестра, с урока, который предложил стартовый тест; если дальше всё пройдено — первый пропущенный. */
function nextNode(sem){
  const ls = lessonsOf(sem || curSem()), from = st.sl > 1 ? st.sl : 1;
  const find = a => { for(const l of a) for(const [n] of nodesOf(l.L)) if(!nodeStars(l.L, n)) return { L: l.L, n }; return null; };
  return find(ls.filter(l => l.L >= from)) || find(ls);
}

/* Повторение: слова и правила, у которых наступил срок. */
const deckIds = META.words.filter(w => w[2] !== 's');                // [номер, урок, вид]: s — слово-образец, n — имя
const idOf = w => 'w' + String(w[0]).padStart(3, '0');
const isDue = id => { const p = st.prog[id]; return !!p && p.d <= Date.now(); };
const inSem = (L, sem) => !sem || semOf(L) === sem;
const dueWordIds = sem => deckIds.filter(w => w[2] !== 'n' && inSem(w[1], sem) && isDue(idOf(w))).map(idOf).sort((a, b) => st.prog[a].d - st.prog[b].d);
const dueRuleIds = (sem, maxL) => Object.keys(st.prog).filter(id => /^(gr|pn)\d/.test(id) && META.rules[id] && inSem(META.rules[id], sem) && (!maxL || META.rules[id] < maxL) && st.prog[id].d > 0 && isDue(id)).sort((a, b) => st.prog[a].d - st.prog[b].d);
const dueAll = sem => dueWordIds(sem).length + dueRuleIds(sem).length;
const seenIds = sem => deckIds.filter(w => inSem(w[1], sem) && st.prog[idOf(w)]).map(idOf);
const knownCount = sem => deckIds.filter(w => inSem(w[1], sem) && memState(idOf(w)) === 'know').length;
const errIds = () => Object.keys(st.err || {}).filter(id => META.rules[id] || /^g\d{3}$/.test(id)).sort((a, b) => st.err[b] - st.err[a]);

/* Одно повторение предмета. r: 1 забыл, 2 трудно, 3 нормально, 4 легко. */
function grade(id, ok, rating){
  const now = Date.now(), r = rating || (ok ? 3 : 1), p = st.prog[id] || (st.prog[id] = { b: 0, d: 0, n: 0, c: 0 }), o = fsReview(cardOf(p), r, now);
  p.n++; if(r > 1) p.c++;
  p.s = o.c.s; p.df = o.c.df; p.st = o.c.st; p.sp = o.c.sp; p.lr = o.c.lr; p.d = o.due; p.b = lvl(o.c);
  save();
}
// ошибки в заданиях: неверный ответ записывает время, верный гасит запись (и помнит, что исправлено, для слияния с другим устройством)
function errMark(id, ok){
  const now = Date.now();
  if(!ok){ (st.err = st.err || {})[id] = now; if(st.errx) delete st.errx[id]; trimErr(st.err); }
  else if(st.err && st.err[id]){ delete st.err[id]; (st.errx = st.errx || {})[id] = now; trimErr(st.errx); }
}

/* Серия дней: день засчитан, когда набрана норма минут. Один пропуск раз в 7 дней серию не рвёт. */
function today(){ const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
const dayNo = d => { const p = String(d).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; };
const dayOf = n => { const d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); };
const skGap = sk => sk ? dayNo(today()) - dayNo(sk.d) : null;
const freezeReady = sk => !sk || !sk.f || dayNo(sk.d) + 1 - dayNo(sk.f) >= 7;
function streakNow(){ const sk = st.sk; if(!sk) return 0; const g = skGap(sk); return (g >= 0 && (g <= 1 || (g === 2 && freezeReady(sk)))) ? sk.n : 0; }
function bumpStreak(){
  const t = today(), sk = st.sk || { d: '', n: 0 }; if(sk.d === t) return;
  const g = sk.d ? dayNo(t) - dayNo(sk.d) : 0, mk = (n, f) => f ? { d: t, n, f } : { d: t, n };
  st.sk = g === 1 ? mk(sk.n + 1, sk.f) : (g === 2 && freezeReady(sk)) ? mk(sk.n + 1, dayOf(dayNo(sk.d) + 1)) : mk(1);
}
const goalMin = () => st.gm || 6, goalSec = () => goalMin() * 60;
const actSec = () => (st.act && st.act.d === today()) ? st.act.s : 0;
function weekKey(){ const d = new Date(), wd = (d.getDay() + 6) % 7, m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - wd); return m.getFullYear() + '-' + p2(m.getMonth() + 1) + '-' + p2(m.getDate()); }
const wkSec = () => (st.wk && st.wk.w === weekKey()) ? st.wk.s : 0;
function weekTick(){
  const w = weekKey();
  if(!st.wk || st.wk.w !== w){
    const o = st.wk; if(o && o.s){ const h = st.wh || (st.wh = {}), p = h[o.w]; h[o.w] = { s: Math.max(o.s, p ? p.s : 0), m: Math.max(o.m || 0, p ? p.m : 0) }; trimWh57(h); }
    st.wk = { w, s: 0 };
  }
  st.wk.s++;
}
const weekKnown = () => { if(st.wk && st.wk.w === weekKey()) st.wk.m = Math.min(knownCount(), WCAP); };
// секунда идёт, если вкладка видна и человек что-то делал за последние 20 с
let lastInput = Date.now();
['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(ev => addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  if(document.hidden || Date.now() - lastInput > 20000) return;
  st.act = { d: today(), s: actSec() + 1 }; weekTick(); daySecond();
  if(actSec() >= goalSec() && !(st.sk && st.sk.d === today())){
    const saved = streakNow() > 0 && skGap(st.sk) === 2; bumpStreak(); weekKnown(); save(); awards();
    toast('Норма на сегодня есть. ' + (streakNow() > 1 ? days(streakNow()) + ' подряд' : 'Серия началась') + (saved ? ': вчерашний пропуск закрыт' : ''));
  } else if(actSec() % 30 === 0){ weekKnown(); save(); }
}, 1000);

const LEVELS = [[0, 'Новичок'], [60, 'Ученик'], [160, 'Знаток слов'], [320, 'Говорящий'], [560, 'Читатель'], [900, 'Знаток'], [1400, 'Мастер'], [2100, 'Наставник'], [3000, 'Мудрец'], [4200, 'Легенда']];
function level(xp){ let i = 0; while(i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++; const nx = LEVELS[i + 1]; return { n: i + 1, name: LEVELS[i][1], from: LEVELS[i][0], to: nx ? nx[0] : null }; }

const topicsDone = () => [1, 2, 3, 4, 5].filter(t => st.tl && st.tl[t] && st.tl[t].d).length;
const ACHS = [['first', 'Первый раздел', () => doneNodes() >= 1], ['perfect', 'Раздел без ошибок', () => Object.values(st.pt || {}).some(x => x.s === 3)], ['sec10', '10 разделов', () => doneNodes() >= 10], ['sec50', '50 разделов', () => doneNodes() >= 50],
  ['les1', 'Урок целиком', () => lessonsFull() >= 1], ['les5', '5 уроков', () => lessonsFull() >= 5], ['les15', '15 уроков', () => lessonsFull() >= 15], ['str3', '3 дня подряд', () => streakNow() >= 3], ['str7', '7 дней подряд', () => streakNow() >= 7], ['str30', '30 дней подряд', () => streakNow() >= 30],
  ['w25', '25 слов в памяти', () => knownCount() >= 25], ['w100', '100 слов в памяти', () => knownCount() >= 100], ['w200', '200 слов в памяти', () => knownCount() >= 200], ['xp100', '100 очков', () => (st.xp || 0) >= 100], ['xp500', '500 очков', () => (st.xp || 0) >= 500], ['top1', 'Топик наизусть', () => topicsDone() >= 1]];
// новые награды; при самом первом запуске всё уже заслуженное записываем молча
function awards(){
  const first = !st.ach, a = st.ach || (st.ach = {}), got = ACHS.filter(([k, , f]) => { let ok = false; try{ ok = !a[k] && f(); }catch(e){} return ok; });
  got.forEach(([k]) => { a[k] = Date.now(); });
  if(got.length) save();
  return first ? [] : got.map(x => x[1]);
}
