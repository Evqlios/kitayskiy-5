/* =====================================================================
   117 — стартовый тест (по просьбе владельца: «стартовый тест для гостей»). 12 вопросов «что значит слово»: по 2 слова из уроков 1, 3, 5, 7, 10, 13.
   Идём по порядку: пока оба слова группы угаданы — группа пройдена; первая группа с ошибкой — место, откуда начать (урок после последней пройденной).
   Результат: рекомендуемый стартовый урок (st.sl). Звёзд за пропущенные уроки НЕ ставим: они остаются доступными на «Пути», а кнопка «Продолжить» стартует с рекомендованного.
   Ответы теста не пишутся в прогресс слов (gid = null). Пока включено только на next.html (NEXT). Библиотек нет.
   ===================================================================== */
{
  const GROUPS = [1, 3, 5, 7, 10, 13], KEY = 'hz5place117';
  function placeTasks(){
    const out = [];
    GROUPS.forEach(L => {
      const pool = poolUpTo(L), ws = shuffle(lessonWords(L).filter(w => isPlain(w))).slice(0, 2);
      ws.forEach(w => { const t = mcWord(L, w, 'ru', pool); if(t){ t.gid = null; t.retry = true; t.audio = { id: w.id, text: w.hz }; t.grp = L; out.push(t); } });
    });
    return out;
  }
  const buildSession_pl = buildSession;
  buildSession = function(L, node){ return (node === 'place' && FEAT30) ? placeTasks() : buildSession_pl.apply(this, arguments); };
  const afterAnswer_pl = afterAnswer;
  afterAnswer = function(t, ok){
    if(SS && SS.node === 'place' && t && t.grp){ SS.pl = SS.pl || {}; SS.pl[t.grp] = (SS.pl[t.grp] || 0) + (ok ? 1 : 0); }
    return afterAnswer_pl.apply(this, arguments);
  };
  // где начать: первая группа, в которой не оба слова угаданы; урок после предыдущей группы (все пройдены — 14)
  function placeStart(pl){
    for(let k = 0; k < GROUPS.length; k++) if((pl[GROUPS[k]] || 0) < 2) return k === 0 ? 1 : GROUPS[k - 1] + 1;
    return 14;
  }
  window.placeStart117 = placeStart;
  const endSession_pl = endSession;
  endSession = function(){
    if(!(SS && SS.node === 'place')) return endSession_pl.apply(this, arguments);
    const pl = SS.pl || {}, total = Object.values(pl).reduce((a, b) => a + b, 0), n = placeStart(pl);
    SS = null;
    view.innerHTML = '<div class="card place117"><div class="lbl">Стартовый тест</div><h2 style="margin:4px 0 8px">Угадано ' + total + ' из ' + (GROUPS.length * 2) + '</h2>' +
      (n <= 1 ? '<p>Лучше начать с самого начала: слова первых уроков ещё не знакомы.</p>' : '<p>Рекомендуем начать с урока <b>' + n + '</b>. Уроки до него останутся доступны на «Пути», а «Продолжить» поведёт с урока ' + n + '.</p>') +
      '<div class="row">' + (n > 1 ? '<button class="b pri" id="pl117go" type="button">Начать с урока ' + n + '</button><button class="b" id="pl117no" type="button">С урока 1</button>' : '<button class="b pri" id="pl117no" type="button">Начать с урока 1</button>') + '</div></div>';
    const done = lesson => { try{ localStorage.setItem(KEY, '1'); }catch(e){} if(lesson > 1) st.sl = lesson; else delete st.sl; save(); st.tab = 'path'; st.ls = 'hub'; route(); };
    const g = document.getElementById('pl117go'); if(g) g.onclick = () => done(n);
    document.getElementById('pl117no').onclick = () => done(1);
  };
  const viewPath_pl = viewPath;
  viewPath = function(){
    const r = viewPath_pl.apply(this, arguments);
    if(!FEAT30) return r;
    try{
      let off = false; try{ off = !!localStorage.getItem(KEY); }catch(e){}
      if(!off && !st.sl && doneSec107() === 0 && !view.querySelector('.place117c')){
        const hero = view.querySelector('.hero107');
        if(hero){
          hero.insertAdjacentHTML('afterend', '<section class="login116 place117c"><b>Уже учили китайский?</b><p>Пройди короткий тест (12 вопросов, около 3 минут): сайт предложит, с какого урока начать.</p><div class="login116r"><button class="b pri" type="button" id="pl117s">Пройти тест</button><button class="b" type="button" id="pl117x">Не нужно</button></div></section>');
          $('#pl117s').onclick = () => startSession(0, 'place', true);
          $('#pl117x').onclick = () => { try{ localStorage.setItem(KEY, '1'); }catch(e){} const s = view.querySelector('.place117c'); if(s) s.remove(); };
        }
      }
    }catch(e){ console.error('place117', e); }
    return r;
  };
}
