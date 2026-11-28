/* ---------- 6. вход при первом заходе ---------- */
// sync6.js сообщает сюда, когда Firebase определил, вошёл ли человек. Не вошёл и ещё не спрашивали (или прошло 3 дня) — показываем один экран.
window.hzAuthReady = u => {
  if(u || document.getElementById('welcome')) return;
  const last = +(lsGet('hz5ask') || 0);
  if(last && Date.now() - last < 3 * 864e5) return;
  const w = document.createElement('div');
  w.id = 'welcome'; w.className = 'welcome'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'wt');
  w.innerHTML = '<div class="seal">汉</div><div><h1 id="wt">Китайский по учебнику</h1><p style="margin-top:8px">Войди через Google, и прогресс сохранится при смене телефона или браузера. Можно и без входа: тогда прогресс хранится только в этом браузере. Почту никому не показываем: в облако уходят цифры прогресса и ник из рейтинга.</p></div>' +
    '<div><div style="font-weight:600;margin-bottom:8px">Голос диктора</div>' + voiceListHTML66('wvoice') + '</div>' +
    '<div style="display:flex;flex-direction:column;gap:8px"><button class="b pri" id="wgo">Войти через Google</button><button class="b" id="wlater">Позже</button></div>';
  document.body.appendChild(w);
  const close = () => { lsSet('hz5ask', String(Date.now())); w.remove(); };
  wireVoice65($('#wvoice'));
  $('#wlater').onclick = close;
  $('#wgo').onclick = () => { close(); const b = document.getElementById('acct'); if(b) b.click(); };
  $('#wgo').focus();
};

