/* =====================================================================
   Новый экран «Путь» (ночная работа 28–29.11): приложение, а не вики.
   Вверху — «герой»: серия, цель на сегодня (кольцо), очки и уровень, большая кнопка «Продолжить» с названием следующего шага.
   Ниже — уроки учебника, сгруппированные в три раздела книги; открыт один урок (st.open), у остальных — кольцо прогресса.
   В открытом уроке: цель, этапы (Слова → Звучание → Правило и фразы → Проверка) кружками-разделами со звёздами, ссылки на правила и занятия урока.
   Данные и обработчики прежние: data-go="урок:раздел", data-act13, data-th13, st.open; прогресс и звёзды не менялись.
   ===================================================================== */
const LEVELS107 = [[0, 'Новичок', '新手'], [60, 'Ученик', '学生'], [160, 'Знаток слов', '识字'], [320, 'Говорящий', '会说'], [560, 'Читатель', '会读'], [900, 'Знаток', '能手'], [1400, 'Мастер', '高手'], [2100, 'Наставник', '老师'], [3000, 'Мудрец', '智者'], [4200, 'Легенда', '传奇']];
function level107(xp){
  let i = 0; while(i + 1 < LEVELS107.length && xp >= LEVELS107[i + 1][0]) i++;
  const cur = LEVELS107[i], nx = LEVELS107[i + 1] || null;
  return { n: i + 1, name: cur[1], zh: cur[2], from: cur[0], to: nx ? nx[0] : null, pc: nx ? (xp - cur[0]) / (nx[0] - cur[0]) : 1, left: nx ? nx[0] - xp : 0 };
}
const BOOKSEC107 = [[1, 5, 'Давайте познакомимся', '我们认识一下儿', 'a'], [6, 10, 'Мои друзья', '我的朋友', 'b'], [11, 15, 'Я и моя семья', '我和我的家', 'c']];
const NODEIC107 = { intro: 'cards', intro2: 'cards', listen: 'ear', sign: 'search', tone: 'wave', phon: 'letters', gram: 'note', sent: 'grid', sgu: 'book', test: 'trophy' };
function ring107(pc, label, cls){
  const C = 2 * Math.PI * 26;
  return '<svg class="ring107 ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true"><circle class="t" cx="32" cy="32" r="26"/><circle class="v" cx="32" cy="32" r="26" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - Math.max(0, Math.min(1, pc)))).toFixed(1) + '"/></svg>' + (label != null ? '<b class="rl107">' + label + '</b>' : '');
}
function nodeBtn107(L, n, nx){
  const meta = NODES.find(x => x[0] === n) || [n, '', n, ''], s = nodeStars(L, n), part = Math.round(100 * nodeFrac17(L, n)), cur = nx && nx.L === L && nx.n === n;
  const st3 = [1, 2, 3].map(i => '<i class="' + (i <= s ? 'on' : '') + '">' + icon('star') + '</i>').join('');
  return '<button class="nb107' + (s ? ' done' : '') + (cur ? ' cur' : '') + '" type="button" data-go="' + L + ':' + n + '" aria-label="' + esc(meta[2]) + (s ? ', звёзд: ' + s : cur ? ', следующий шаг' : '') + '">' +
    '<span class="nc107">' + (s ? icon('check') : icon(NODEIC107[n] || 'dot')) + (cur ? '<em>СТАРТ</em>' : '') + '</span>' +
    '<span class="nl107">' + esc(meta[2]) + '</span><span class="ns107">' + (s ? st3 : (part > 0 && part < 100 ? part + '%' : '')) + '</span></button>';
}
function unit107(L, cur, nx){
  const info = LESSON13[L] || { ru: 'Урок ' + L, zh: '', goal: '', pg: '' };
  const sg = NODES.filter(([n]) => nodeAv7(L, n)), dn = sg.reduce((a, [n]) => a + nodeFrac17(L, n), 0), full = sg.length && sg.every(([n]) => nodeStars(L, n)), open = cur === L, isNext = nx && nx.L === L;
  let h = '<article class="unit107' + (full ? ' full' : '') + (open ? ' open' : '') + (isNext ? ' next' : '') + '" data-L="' + L + '"><button class="uh107" type="button" data-les="' + L + '" aria-expanded="' + open + '">' +
    '<span class="ub107">' + ring107(sg.length ? dn / sg.length : 0, full ? icon('check') : L, full ? 'full' : '') + '</span>' +
    '<span class="ut107"><small>Урок ' + L + (info.pg ? ' · ' + esc(info.pg) : '') + '</small><b>' + esc(info.ru) + '</b>' + (info.zh ? '<span class="hz uz107">' + esc(info.zh) + '</span>' : '') + '</span>' +
    '<span class="uc107">' + icon('chevron-right') + '</span></button>';
  if(open){
    h += '<div class="uby107">' + (info.goal ? '<p class="goal107"><b>Цель:</b> ' + esc(info.goal) + '</p>' : '');
    const th = typeof THEORY13 !== 'undefined' ? THEORY13.filter(a => a.L === L) : [];
    STAGES13.forEach(([nm, ds, keys], i) => {
      const ns = keys.filter(k => nodeAv7(L, k));
      const acts = [];
      if(i === 0 && L >= 2 && lessonWords(L - 1).length) acts.push(['warm', 'flame', 'Разминка']);
      if(i === 0) acts.push(['write', 'pen', 'Пиши знаки']);
      if(i === 2){ if(typeof dlgOf13 === 'function' && dlgOf13(L)) acts.push(['roles', 'user', 'Читать по ролям']); if(lessonSents(L).length) acts.push(['dlg', 'doc', 'Фразы урока']); acts.push(['voice', 'mic', 'Скажи вслух']); }
      const ths = th.filter(a => (THSTAGE13[a.id] ?? 2) === i);
      if(!ns.length && !acts.length && !ths.length && i !== 0) return;
      h += '<section class="st107"><h4><span class="sn107">' + (i + 1) + '</span>' + esc(nm) + '</h4><p class="sd107">' + esc(ds) + '</p>' +
        '<div class="nrow107">' + ns.map(k => nodeBtn107(L, k, nx)).join('') + '</div>' +
        ((acts.length || ths.length || i === 0) ? '<div class="chips107">' + (i === 0 ? '<button class="chip107" type="button" data-dictl="' + L + '">' + icon('book') + 'Слова урока</button>' : '') + acts.map(([k, ic, t]) => '<button class="chip107" type="button" data-act13="' + k + ':' + L + '">' + icon(ic) + esc(t) + '</button>').join('') + ths.map(a => '<button class="chip107 th" type="button" data-th13="' + a.id + '">' + icon('bulb') + 'Правило: ' + esc(a.t) + '</button>').join('') + '</div>' : '') + '</section>';
    });
    h += '</div>';
  }
  return h + '</article>';
}
const PANDA107 = '<svg class="panda107" viewBox="0 0 64 64" aria-hidden="true"><circle cx="14" cy="14" r="9" fill="#26231f"/><circle cx="50" cy="14" r="9" fill="#26231f"/><circle cx="32" cy="36" r="24" fill="#fff" stroke="#26231f" stroke-width="2"/><ellipse cx="22" cy="33" rx="6.5" ry="8.5" fill="#26231f" transform="rotate(20 22 33)"/><ellipse cx="42" cy="33" rx="6.5" ry="8.5" fill="#26231f" transform="rotate(-20 42 33)"/><circle cx="23" cy="32" r="2.4" fill="#fff"/><circle cx="41" cy="32" r="2.4" fill="#fff"/><ellipse cx="32" cy="43" rx="4" ry="3" fill="#26231f"/><path d="M27 48q5 4 10 0" stroke="#26231f" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
// реплика панды: зависит от состояния (нет прогресса / серия под угрозой / норма выполнена / обычный день)
function pandaMsg107(){
  const k = streakNow(), t = todayParts(), done = doneSec107(), h = new Date().getHours();
  if(!done && !(st.xp > 0)) return 'Привет! Меня зовут Сяо Мао. Начнём с первого урока?';
  if(t.done) return 'Норма на сегодня выполнена! Можно ещё немного, а можно отдыхать.';
  if(k >= 2) return 'Серия ' + k + ' ' + plural7(k, 'день', 'дня', 'дней') + '! Не дай ей прерваться: ещё ' + Math.max(1, 6 - Math.floor(actSec() / 60)) + ' мин сегодня.';
  if(h < 6) return 'Ночью тоже учишься? Уважаю! Только не забудь поспать.';
  if(h < 12) return 'Доброе утро! 早上好！ Разомнёмся?';
  if(h < 18) return 'Добрый день! Давай повторим слова и пойдём дальше.';
  return 'Добрый вечер! 晚上好！ Несколько минут перед сном?';
}
function viewPathMap(){
  const cur = st.open || firstOpen(), nx = nextNode(), t = todayParts(), lv = level107(st.xp || 0), k = streakNow(), due = dueCount(), dg = dueGram17().length, ne = errCount56();
  let tot = 0, got = 0; for(let L = 1; L <= NL; L++) NODES.forEach(([n]) => { if(!nodeAv7(L, n)) return; tot++; got += nodeFrac17(L, n); });
  const next = nx ? { go: nx.L + ':' + nx.n, t: 'Продолжить', s: 'Урок ' + nx.L + ' · ' + nx.nm } : { go: 'rev', t: 'Повторить', s: 'Курс пройден: закрепляем слова' };
  let h = '<section class="hero107"><div class="greet107">' + PANDA107 + '<div class="bub107">' + esc(pandaMsg107()) + '</div></div><div class="hrow107">' +
    '<div class="hst107 fire' + (k ? ' on' : '') + '">' + icon('flame') + '<b>' + k + '</b><small>' + plural7(k, 'день', 'дня', 'дней') + ' подряд</small></div>' +
    '<div class="hgoal107"><div class="hg107">' + ring107(t.pc, t.label) + '</div><small>цель на сегодня</small></div>' +
    '<div class="hst107 xp">' + icon('star') + '<b>' + (st.xp || 0) + '</b><small>очков</small></div></div>' +
    '<div class="lvl107"><div class="lt107"><b>Уровень ' + lv.n + ' · ' + esc(lv.name) + '</b><span class="hz">' + esc(lv.zh) + '</span></div><div class="lb107"><i style="width:' + Math.round(lv.pc * 100) + '%"></i></div><small>' + (lv.to ? 'До следующего уровня: ' + lv.left + ' очков' : 'Высший уровень') + '</small></div>' +
    '<button class="cta107" type="button" data-go="' + next.go + '"><span>' + next.t + '</span><small>' + esc(next.s) + '</small><i>' + icon('arrow-right') + '</i></button>' +
    ((due || dg || ne) ? '<div class="dues107">' + ((due || dg) ? '<button type="button" class="due107" data-go="rev">' + icon('repeat') + '<span><b>Повторение сегодня</b><small>' + [due ? due + ' ' + plural7(due, 'слово', 'слова', 'слов') : '', dg ? dg + ' ' + plural7(dg, 'вопрос', 'вопроса', 'вопросов') + ' по грамматике' : ''].filter(Boolean).join(' · ') + '</small></span></button>' : '') +
      (ne ? '<button type="button" class="due107" data-go="err">' + icon('target') + '<span><b>Мои ошибки</b><small>' + ne + ' ' + plural7(ne, 'задание', 'задания', 'заданий') + '</small></span></button>' : '') + '</div>' : '') +
    '</section>';
  // «Великая стена»: 15 башен — по одной на урок; башня загорается, когда урок пройден целиком
  { let full = 0; const tw = [];
    for(let L = 1; L <= NL; L++){ const sg = NODES.filter(([n]) => nodeAv7(L, n)), ok = sg.length && sg.every(([n]) => nodeStars(L, n)); if(ok) full++; tw.push('<button type="button" class="tw107' + (ok ? ' full' : '') + (nx && nx.L === L ? ' cur' : '') + '" data-les="' + L + '" aria-label="Урок ' + L + (ok ? ', пройден' : '') + '"><span></span><b>' + L + '</b></button>'); }
    h += '<section class="wall107"><div class="wt107"><b>Великая стена</b><small>' + full + ' из ' + NL + ' башен · разделов ' + fmt17(got) + ' из ' + tot + '</small></div><div class="wr107">' + tw.join('') + '</div></section>'; }
  BOOKSEC107.forEach(([a, b, ru, zh, c]) => {
    h += '<h2 class="bs107 c-' + c + '"><small>Раздел ' + ((a - 1) / 5 + 1) + ' · уроки ' + a + '–' + b + '</small><b>' + esc(ru) + '</b><span class="hz">' + esc(zh) + '</span></h2>';
    for(let L = a; L <= b && L <= NL; L++) h += unit107(L, cur, nx);
  });
  view.innerHTML = h;
  view.onclick = e => {
    const g = e.target.closest('[data-go]'); if(g){ const v = g.dataset.go; if(v === 'rev' || v === 'err') startSession(0, v); else { const [L, n] = v.split(':'); startSession(+L, n); } return; }
    const l = e.target.closest('[data-les]'); if(l){ const L = +l.dataset.les; st.open = (L === cur) ? -1 : L; save(); viewPathMap(); const u = view.querySelector('.unit107[data-L="' + L + '"]'); if(u && st.open === L) u.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  };
}
// «Слова урока» → словарь, отфильтрованный по уроку
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-dictl]'); if(!b) return;
  DS105.L = String(b.dataset.dictl); DS105.q = ''; DS105.kind = 'word'; st.tab = 'study'; st.ls = 'dict'; save(); route();
});
viewPath = viewPathMap;
function paintHero107(){
  const el = view.querySelector('.hero107'); if(!el) return;
  const t = todayParts(), C = 2 * Math.PI * 26, v = el.querySelector('.hg107 .v'), lb = el.querySelector('.hg107 .rl107');
  if(v) v.style.strokeDashoffset = (C * (1 - t.pc)).toFixed(1); if(lb) lb.textContent = t.label;
}
setInterval(() => { try{ paintHero107(); }catch(e){} }, 5000);
try{ route(); }catch(e){ console.error('route107', e); }
