/* ---------- 6. первый заход (ночная работа 28–29.11: два коротких шага вместо «простыни») ----------
   Шаг 1: что это и зачем, кнопка «Начать». Шаг 2: голос диктора и «Поехали». Вход через Google — необязательная ссылка (прогресс сохранится при смене телефона).
   sync6.js сообщает сюда, когда Firebase определил, вошёл ли человек. Не вошёл и ещё не спрашивали (или прошло 3 дня) — показываем один раз. */
window.hzAuthReady = u => {
  if(u || document.getElementById('welcome')) return;
  const last = +(lsGet('hz5ask') || 0);
  if(last && Date.now() - last < 3 * 864e5) return;
  const w = document.createElement('div');
  w.id = 'welcome'; w.className = 'welcome'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'wt');
  const step1 = () => {
    w.innerHTML = '<div class="wh107"><div class="seal">汉</div><h1 id="wt">Китайский шаг за шагом</h1><p>Иероглифы, живая речь и привычка на каждый день. По учебнику Сизовой, 5 класс, уроки 1–15.</p></div>' +
      '<ul class="wl107"><li><span>' + icon('ear') + '</span><div><b>Слушай и повторяй</b><small>записи диктора, пять голосов на выбор</small></div></li>' +
      '<li><span>' + icon('pen') + '</span><div><b>Пиши иероглифы</b><small>по чертам и по памяти, как в университете</small></div></li>' +
      '<li><span>' + icon('flame') + '</span><div><b>Копи серию и очки</b><small>6 минут в день — и уровень растёт</small></div></li></ul>' +
      '<div class="wb107"><button class="b pri big107" id="wnext" type="button">Начать</button><button class="wlink107" id="wgo" type="button">У меня уже есть аккаунт — войти через Google</button></div>';
    $('#wnext').onclick = step2;
    $('#wgo').onclick = () => { close(); const b = document.getElementById('acct'); if(b) b.click(); };
    $('#wnext').focus();
  };
  const step2 = () => {
    w.innerHTML = '<div class="wh107"><h1 id="wt">Выбери голос диктора</h1><p>Нажми на голос — он произнесёт пример. Поменять можно потом в «Профиле».</p></div>' +
      voiceListHTML66('wvoice') +
      '<div class="wpy107"><b>Пиньинь (латинская запись звуков)</b><div class="seg" id="wpm" role="group"><button type="button" data-pm="on" class="' + (pmOff() ? '' : 'on') + '">Показывать</button><button type="button" data-pm="off" class="' + (pmOff() ? 'on' : '') + '">Только иероглифы</button></div><small>Поменять можно в любой момент кнопкой «拼» вверху.</small></div>' +
      '<div class="wb107"><button class="b pri big107" id="wlater" type="button">Поехали</button></div>';
    wireVoice65($('#wvoice'));
    $('#wpm').onclick = e => { const b = e.target.closest('button'); if(!b) return; st.pm = b.dataset.pm; save(); pmApply(); document.querySelectorAll('#wpm button').forEach(x => x.classList.toggle('on', x === b)); };
    $('#wlater').onclick = close;
  };
  const close = () => {
    lsSet('hz5ask', String(Date.now())); w.remove();
    try{
      const fresh = !Object.keys(st.pt || {}).length && !Object.keys(st.prog || {}).length;   // совсем новый ученик: сразу в первый раздел, как в приложениях-тренажёрах
      if(fresh && typeof startSession === 'function') startSession(1, 'intro'); else route();
    }catch(e){ try{ route(); }catch(e2){} }
  };
  document.body.appendChild(w);
  step1();
};
