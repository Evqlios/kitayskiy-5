/* ---------- 4. серия дней = 6 минут активной работы ---------- */
// Считаем секунды, пока вкладка видна и пользователь что-то нажимал/листал за последние 20 с. Нажал «Дальше» → идёт время; ушёл варить кофе → стоп.
const GOAL7 = 360;
// Цель на день: по умолчанию 6 минут; на next.html можно выбрать 3, 5, 10 или 15 (st.gm, настройка в «Профиле»)
const goalSec = () => (typeof FEAT30 !== 'undefined' && FEAT30 && st.gm >= 1) ? st.gm * 60 : GOAL7;
const actSec = () => (st.act && st.act.d === today()) ? st.act.s : 0;
let lastInput7 = Date.now();
['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(ev => addEventListener(ev, () => { lastInput7 = Date.now(); }, { passive: true, capture: true }));
function todayParts(){
  const s = actSec(), m = Math.floor(s / 60), done = s >= goalSec(), g = goalSec() / 60, k = streakNow(), fz = !done && k > 0 && skGap57(st.sk) === 2;   // fz: вчера пропуск, спасёт заморозка
  return {
    pc: Math.min(1, s / goalSec()), done, label: Math.min(m, g) + '/' + g,
    h: done ? 'Норма на сегодня выполнена' : 'Сегодня ' + m + ' из ' + g + ' ' + plural7(g, 'минута', 'минуты', 'минут'),
    p: done ? 'Серия: ' + days7(k) + '. Можно продолжить: каждая минута закрепляет слова.' : (fz ? 'Вчера был пропуск: заморозка сохранит серию ' + days7(k) + ', если сегодня наберётся ' + g + ' мин.' : k ? 'Серия ' + days7(k) + ' продолжится, когда наберётся ' + g + ' ' + plural7(g, 'минута', 'минуты', 'минут') + ' занятий.' : 'Серия начнётся, когда наберётся ' + g + ' ' + plural7(g, 'минута', 'минуты', 'минут') + ' занятий.')
  };
}
function paintToday(){
  const el = view.querySelector('.today'); if(!el) return;
  const t = todayParts();
  el.classList.toggle('done', t.done);
  el.querySelector('.ring7 .v').style.strokeDashoffset = 176 * (1 - t.pc);
  el.querySelector('.ring7 b').textContent = t.label;
  el.querySelector('h2').textContent = t.h; el.querySelector('.tp').textContent = t.p;
}
setInterval(() => {
  if(document.hidden || Date.now() - lastInput7 > 20000) return;
  const was = actSec(), now = was + 1;
  st.act = { d: today(), s: now }; if(typeof wkTick === 'function') wkTick();
  // на next.html цель можно уменьшить в середине дня: засчитываем, когда набрано не меньше цели и серия за сегодня ещё не отмечена (bumpStreak сам идемпотентен)
  if(typeof FEAT30 !== 'undefined' && FEAT30 ? (now >= goalSec() && !(st.sk && st.sk.d === today())) : now === goalSec()){
    const fz = streakNow() > 0 && skGap57(st.sk) === 2;   // site57: серию спасёт заморозка
    bumpStreak(); wkKnown57(); save(); updChip();
    const c = document.querySelector('.hdr-chip'); if(c){ c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
    toast('Серия: ' + days7(streakNow()) + (fz ? '. Заморозка закрыла вчерашний пропуск' : '. Норма на сегодня выполнена'));
  }else if(now % 30 === 0){ wkKnown57(); save(); }
  if(now % 5 === 0 || now === goalSec()) paintToday();
}, 1000);
document.addEventListener('visibilitychange', () => { if(document.hidden) save(); });
function bumpStreak(){
  const t = today(), sk = st.sk || { d: '', n: 0 };
  if(sk.d === t) return sk;
  const g = sk.d ? dayNum57(t) - dayNum57(sk.d) : 0, mk = (n, f) => f ? { d: t, n, f } : { d: t, n };
  if(g === 1) st.sk = mk(sk.n + 1, sk.f);                                                    // вчера занимался — серия растёт
  else if(g === 2 && freezeReady57(sk)) st.sk = mk(sk.n + 1, dayStr57(dayNum57(sk.d) + 1));   // один пропуск закрыт заморозкой
  else st.sk = mk(1);                                                                         // иначе серия начинается заново
  return st.sk;
}
function chipHTML(){ return '<span class="hdr-chip" title="Серия дней">' + icon('flame') + streakNow() + '</span>'; }

