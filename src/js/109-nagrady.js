/* =====================================================================
   Награды (ночная работа 28–29.11): 16 значков за реальные достижения — «интрига» и обратная связь.
   Считаются из прогресса (звёзды разделов, уроки, серия, слова, очки, топики); st.ach = { id: время получения }.
   Новая награда → всплывающее сообщение один раз. При первом запуске уже заслуженные значки записываются молча (без лавины сообщений).
   Показ: «Статистика» → «Награды».
   ===================================================================== */
function doneSec107(){ return Object.values(st.pt || {}).filter(o => o && o.s > 0).length; }   // function, а не const: нужна «Пути» (модуль 107) уже при первом показе
const ACH107 = [
  ['first', 'star', 'Первый шаг', 'Пройди первое упражнение', () => doneSec107() >= 1],
  ['perfect', 'star', 'Три звезды', 'Пройди упражнение на три звезды', () => Object.values(st.pt || {}).some(o => o && o.s >= 3)],
  ['sec10', 'grid', 'Десять упражнений', 'Пройди 10 упражнений', () => doneSec107() >= 10],
  ['sec50', 'grid', 'Пятьдесят упражнений', 'Пройди 50 упражнений', () => doneSec107() >= 50],
  ['les1', 'book', 'Урок целиком', 'Пройди все упражнения одного урока', () => lessonsFull10() >= 1],
  ['les5', 'book', 'Пять уроков', 'Пройди пять уроков целиком', () => lessonsFull10() >= 5],
  ['les15', 'trophy', 'Весь курс', 'Пройди все 15 уроков', () => lessonsFull10() >= NL],
  ['str3', 'flame', 'Три дня подряд', 'Серия 3 дня', () => streakNow() >= 3],
  ['str7', 'flame', 'Неделя', 'Серия 7 дней', () => streakNow() >= 7],
  ['str30', 'flame', 'Месяц', 'Серия 30 дней', () => streakNow() >= 30],
  ['w25', 'cards', '25 слов', 'Запомни 25 слов', () => knownCount() >= 25],
  ['w100', 'cards', '100 слов', 'Запомни 100 слов', () => knownCount() >= 100],
  ['w200', 'cards', '200 слов', 'Запомни 200 слов', () => knownCount() >= 200],
  ['xp100', 'target', '100 очков', 'Набери 100 очков', () => (st.xp || 0) >= 100],
  ['xp500', 'target', '500 очков', 'Набери 500 очков', () => (st.xp || 0) >= 500],
  ['top1', 'mic', 'Рассказчик', 'Расскажи наизусть первый топик', () => topicsDone10() >= 1],
];
function checkAch107(){
  try{
    const first = !st.ach; st.ach = st.ach || {}; let fresh = [];
    ACH107.forEach(([id, ic, t, d, f]) => { if(!st.ach[id] && f()){ st.ach[id] = Date.now(); fresh.push(t); } });
    if(fresh.length){ save(); if(!first && !SS) toast('Награда: ' + fresh.join(', ')); }
    lvlCheck107();
  }catch(e){ console.error('ach107', e); }
}
let LV107 = null;
function lvlCheck107(){
  const n = level107(st.xp || 0).n;
  if(LV107 !== null && n > LV107 && !SS) toast('Новый уровень: ' + n + ' · ' + level107(st.xp || 0).name);
  LV107 = n;
}
function achHTML107(){
  const got = ACH107.filter(a => st.ach && st.ach[a[0]]).length;
  return '<section class="ach107 card"><h3>Награды <small>' + got + ' из ' + ACH107.length + '</small></h3><div class="ag107">' +
    ACH107.map(([id, ic, t, d]) => { const ok = !!(st.ach && st.ach[id]); return '<div class="ai107' + (ok ? ' on' : '') + '" title="' + esc(d) + '"><span>' + icon(ok ? ic : 'lock') + '</span><b>' + esc(t) + '</b><small>' + esc(d) + '</small></div>'; }).join('') + '</div></section>';
}
{
  const viewStats_ach = viewStats;
  viewStats = function(){
    const r = viewStats_ach.apply(this, arguments);
    try{ checkAch107(); const t = view.querySelector('.tiles11'); if(t && !view.querySelector('.ach107')) t.insertAdjacentHTML('afterend', achHTML107()); }catch(e){}
    return r;
  };
}
setInterval(() => { if(!document.hidden && !SS) checkAch107(); }, 4000);
setTimeout(checkAch107, 1500);
// приветствие вернувшегося: серия идёт, а норма на сегодня ещё не выполнена — один раз в день напоминаем
setTimeout(() => {
  try{
    if(SS || document.getElementById('welcome')) return;
    const d = today(), seen = (() => { try{ return localStorage.getItem('hz5hello'); }catch(e){ return d; } })();
    if(seen === d) return;
    const k = streakNow(), t = todayParts();
    if(k > 0 && !t.done){ try{ localStorage.setItem('hz5hello', d); }catch(e){} toast('Серия: ' + days7(k) + '. Сегодня ещё ' + Math.max(1, 6 - Math.floor(actSec() / 60)) + ' мин — и она продолжится.'); }
  }catch(e){}
}, 2500);
