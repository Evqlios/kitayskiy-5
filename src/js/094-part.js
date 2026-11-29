/* =====================================================================
   v20 — экран незачёта и честный зачёт (блок A.2 + A.3 + A.5 плана).
   Было: раздел засчитывался печатью при 25% верных, проваленный итоговый тест рисовал «готово», печать и «Дальше: урок 2».
   Стало:
   • раздел засчитывается от 50% верных с первого раза (у «Слов» — intro — и «Повторения» зачёта по точности нет);
   • итоговый тест: допустимо не больше max(1, round(20% вопросов)) ошибок с первого раза (8 вопросов → 2 ошибки; 16 → 3);
   • не зачтено → экран «пока не засчитан» БЕЗ печати и БЕЗ кнопки «Дальше»: счёт, список ошибок (вопрос + верный ответ),
     «Повторить ошибки (N)» (мини-раздел 'fix': в зачёт не идёт, но слова оцениваются как обычно), «Пройти заново», «К карте».
   Ошибки копятся в SS.miss20 (первый неверный ответ на задание) и лежат в снимке раздела (v18, поле m).
   ===================================================================== */
const SEC_PASS20 = 0.5;
// первый неверный ответ на задание — запоминаем задание целиком (для списка и для «Повторить ошибки»)
// Учёт ответа на задание. Прежние слои afterAnswer17 → 18 → 20 → afterAnswer сведены в одну функцию (порядок действий прежний):
// 1) неверный с первой попытки запоминается для «Повторить ошибки»; 2) «Собери фразу» с неверной попыткой до выхода — не «с первого раза»;
// 3) счётчики, оценка слова, ошибки gram/phon/СГУ, повтор неверного; 4) частичный зачёт, отметка «отвечено» и снимок для продолжения.
function afterAnswer(t, ok){
  if(SS && !t.counted && (!ok || t.try18) && SS.node !== 'fix') (SS.miss20 = SS.miss20 || []).push(t);
  if(t && t.try18) ok = false;
  if(!t.counted){
    t.counted = true; SS.answered++; if(ok) SS.first++;
    if(t.gid){
      const gd = SS.gr || (SS.gr = {});                          // слова, уже оценённые в этой сессии: второе верное задание на то же слово повторно не оценивается (иначе 10 мин → сразу 2 суток)
      if(ok && isWordId(t.gid)){ if(!gd[t.gid]){ gd[t.gid] = 1; grade(t.gid, true, 3); } }   // верный ответ по слову: оценка ставится сама («Нормально»); спрашивать «Трудно/Нормально/Легко» в курсе и в тесте не нужно (A.4)
      else { if(isWordId(t.gid)) gd[t.gid] = 1; grade(t.gid, ok); }
      if(isErrId(t.gid)) errMark56(t.gid, ok);   // site56: gram/phon/СГУ — неверный первый ответ в st.err, верный убирает
    }
  }
  if(!ok && !t.retry){ const c = Object.assign({}, t, { retry: true, counted: true }); SS.q.push(c); }
  commitPartial17();
  if(t) t.ans18 = true;
  rsSave18();
}
// чистая копия задания для повторной попытки: без отметок «отвечено», варианты в новом порядке
function cleanTask20(t){
  const c = Object.assign({}, t);
  ['counted', 'retry', 'defer', 'ans18', 'skip18', 'try18'].forEach(k => { delete c[k]; });
  if(c.k === 'mc' && Array.isArray(c.opts)) c.opts = shuffle(c.opts.slice());
  return c;
}
// «Повторить ошибки»: раздел 'fix' собирается не из данных, а из запомненных заданий
let FIX20 = null;
function buildSession27(L, node){ if(node === 'warm') return warmSession13(L); if(node === 'err') return errSession56(); if(node === 'fix' && FIX20) return FIX20; return buildSession20.apply(this, arguments); }
function startFix20(L, node, misses){
  FIX20 = misses.map(cleanTask20);
  try{ startSession(L, 'fix', true); }finally{ FIX20 = null; }
  if(SS && SS.node === 'fix') SS.orig20 = node;
}
const txt20 = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
function missRows20(misses){
  return misses.map(t => {
    const d = document.createElement('div'); d.innerHTML = t.q || '';
    const l = d.querySelector('.lbl'), q = txt20(l ? l.innerHTML : t.q);                       // «Выбери китайское слово», без самого задания
    const f = document.createElement('div');
    // у «Собери фразу» (k:'build') поля fb нет: верный ответ лежит в hz / py / exp
    f.innerHTML = typeof t.fb === 'string' ? t.fb : (t.hz ? '<div class="ans">' + esc(t.hz) + '</div>' + (t.py ? '<div class="apy">' + esc(t.py) + '</div>' : '') + (t.exp ? '<div class="exp">' + esc(t.exp) + '</div>' : '') : '');
    const core = [...f.querySelectorAll('.ans, .apy, .exp')].map(e => e.outerHTML).join('');   // только верный ответ (без разбора знака и примеров)
    const body = core || (txt20(f.innerHTML).length > 200 ? esc(txt20(f.innerHTML).slice(0, 200)) + '…' : f.innerHTML);
    return '<div class="fb no m20"><div class="t">' + esc(q.length > 70 ? q.slice(0, 70) + '…' : q) + '</div>' + body + (t.src ? '<span class="src">Источник: ' + esc(t.src) + '</span>' : '') + '</div>';
  }).join('');
}
function failView20(L, node, nt, errs, acc, misses){
  const isTest = node === 'test', nm = (NODES.find(n => n[0] === node) || [0, 0, node === 'warm' ? 'Разминка' : node])[2];
  const rule = isTest ? 'Для зачёта допустимо не больше ' + allowErr15(nt) + ' ' + plural20(allowErr15(nt)) + ' с первого раза; у тебя ' + errs + '.' : 'Для зачёта нужно не меньше 50% верных с первого раза.';
  view.innerHTML = '<div class="card"><div class="lbl">Урок ' + L + ' · ' + esc(nm) + ' — пока не засчитан</div>' +
    '<div class="ru">С первого раза верно: ' + (nt - errs) + ' из ' + nt + ' (' + Math.round(acc * 100) + '%)</div><div class="small">' + rule + '</div></div>' +
    (misses.length ? '<div class="box"><h3>Ошибки (' + misses.length + ')</h3>' + missRows20(misses) + (misses.length < errs ? '<div class="small">Часть ошибок была до перерыва и не сохранилась.</div>' : '') + '</div>' : '') +
    '<div class="row">' + (misses.length ? '<button class="b pri" id="f20fix">Повторить ошибки (' + misses.length + ') ▶</button>' : '') + '</div>' +
    '<div class="row"><button class="b' + (misses.length ? '' : ' pri') + '" id="f20re">' + (isTest ? 'Пройти тест заново' : 'Пройти упражнение заново') + '</button><button class="b" id="f20map">К карте</button></div>';
  if(misses.length) $('#f20fix').onclick = () => startFix20(L, node, misses);
  $('#f20re').onclick = () => startSession(L, node, true);
  $('#f20map').onclick = () => { SS = null; st.open = L; route(); };
}
const plural20 = n => n % 10 === 1 && n % 100 !== 11 ? 'ошибки' : 'ошибок';   // «не больше 1 ошибки», «не больше 2 ошибок»
function fixEnd20(S){
  const L = S.L, node = S.orig20 || 'test', isTest = node === 'test';
  st.xp = (st.xp || 0) + (S.first - S.shows) * 2; save(); updChip();
  view.innerHTML = '<div class="card"><div class="lbl">Разбор ошибок — готово</div><div class="ru">С первого раза верно: ' + S.first + ' из ' + S.total + '</div>' +
    '<div class="small">Это тренировка: зачёт ' + (isTest ? 'теста' : 'упражнения') + ' она не меняет. Слова, на которых ошибся, вернутся в повторение.</div></div>' +
    '<div class="row"><button class="b pri" id="f20re">' + (isTest ? 'Пройти тест заново' : 'Пройти упражнение заново') + ' ▶</button></div><div class="row"><button class="b" id="f20map">К карте</button></div>';
  $('#f20re').onclick = () => startSession(L, node, true);
  $('#f20map').onclick = () => { SS = null; st.open = L; route(); };
  SS = null;
}
function endSession(){
  const S = SS;
  if(!S) return endSession20.apply(this, arguments);
  if(S.node === 'fix') return fixEnd20(S);
  if(S.node === 'err') return errEnd56(S);
  if(S.node === 'rev' || /^intro[2-4]?$/.test(S.node)) return endSession20.apply(this, arguments);   // у них зачёта по точности нет
  const nt = S.total - S.shows, got = S.first - S.shows, errs = nt - got, acc = nt > 0 ? got / nt : 1;
  const isTest = S.node === 'test', pass = nt <= 0 || (isTest ? errs <= allowErr15(nt) : S.node === 'warm' || acc >= SEC_PASS20);
  const L = S.L, node = S.node, k = nodeKey(L, node), misses = (S.miss20 || []).slice();
  const prev = !pass && st.pt && st.pt[k] ? JSON.parse(JSON.stringify(st.pt[k])) : null;   // прежний зачёт не отнимаем
  const xp0 = st.xp || 0;
  const r = endSession20.apply(this, arguments);                                          // серия, снимок — как обычно
  if(pass) return r;
  st.xp = xp0 + (S.first - S.shows) * 2;                                                  // за незачёт — только по 2 ⭐ за верные с первого раза, без +10 «за завершение»
  if(prev) st.pt[k] = prev; else if(st.pt) delete st.pt[k];
  save();
  failView20(L, node, nt, errs, acc, misses);
  return r;
}

