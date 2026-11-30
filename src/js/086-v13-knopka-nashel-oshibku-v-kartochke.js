// ===== v13: кнопка «Нашёл ошибку» в карточке разбора (шторка слова / знака / фразы) =====
// Отправка: через window.hzReport (есть только на сайте с входом Google). Нет входа / нет связи / правила не пускают —
// текст репорта копируется в буфер, чтобы переслать Илье в чат.
const REP13 = [['tr', 'Перевод'], ['py', 'Пиньинь'], ['au', 'Звук'], ['hz', 'Иероглиф'], ['ot', 'Другое']];
function repText13(it, type, note){
  const nm = (REP13.find(a => a[0] === type) || [0, type])[1];
  return 'Ошибка в «' + (it.hz || it.id) + '» (' + it.id + '): ' + nm + (note ? ' — ' + note : '');
}
// Шторка разбора. Прежние слои sheetRender13 → sheetRender сведены в одну функцию: сначала шторка рисуется (или закрывается, если стека нет),
// потом под карточкой добавляется «Нашли ошибку? Сообщите».
function sheetRender(){
  const sh = $('#sheet'), top = SH[SH.length - 1];
  if(!top){ sh.classList.remove('on'); document.body.style.overflow = ''; return; }
  $('#sbody').innerHTML = sheetBody(top);
  const it = byId(top); if(it && top[0] !== 's') $('#sbody').querySelectorAll('.card > [data-play]').forEach(b => b.onclick = () => playItem(it));
  $('#sback').disabled = SH.length < 2;
  sh.classList.add('on'); document.body.style.overflow = 'hidden'; $('#sin').scrollTop = 0;
  if(it && top[0] !== 's') playItem(it);
  if(!it || !$('#sbody')) return;
  $('#sbody').insertAdjacentHTML('beforeend', '<button class="b pn120open" type="button" data-pron="' + it.id + '">🎤 Произнести и сравнить</button>');
  $('#sbody').insertAdjacentHTML('beforeend', '<div class="rep13" data-rep13="' + it.id + '"><button class="rp13" data-rp="open">⚑ Нашли ошибку? Сообщите</button></div>');
}
document.addEventListener('click', async e => {
  const t = e.target, host = t.closest && t.closest('.rep13'); if(!host) return;
  const it = byId(host.dataset.rep13) || { id: host.dataset.rep13 }; if(!it.id) return;   // site55: у заданий (gr01, pn01, g001…) нет записи в справочниках слов — берём один id
  const a = t.closest('[data-rp]'); if(!a) return;
  if(a.dataset.rp === 'open'){
    host.innerHTML = '<div class="rf13"><div class="rl13">Что не так?</div><div class="rt13">' + REP13.map(([k, n]) => '<button data-rp="type" data-k="' + k + '">' + n + '</button>').join('') + '</div>' +
      '<textarea maxlength="200" rows="2" placeholder="Что именно, по желанию (до 200 знаков)"></textarea><div class="ra13"><button class="b pri" data-rp="send" disabled>Отправить</button><button class="b" data-rp="cancel">Отмена</button></div></div>';
  } else if(a.dataset.rp === 'type'){
    host.querySelectorAll('.rt13 button').forEach(b => b.classList.toggle('on', b === a));
    host.querySelector('[data-rp="send"]').disabled = false;
  } else if(a.dataset.rp === 'cancel'){
    host.innerHTML = '<button class="rp13" data-rp="open">⚑ Нашли ошибку? Сообщите</button>';
  } else if(a.dataset.rp === 'alt'){
    a.disabled = true;
    const rec = { i: it.id, t: 'alt', c: ('мой ответ: ' + (a.dataset.ans || '')).slice(0, 200), d: Date.now(), n: String(st.nick || '').slice(0, 40) };
    const sent = window.hzReport ? await window.hzReport(it.id + '_alt', rec) : false;
    if(sent){ host.innerHTML = '<div class="rd13">✓ Отправлено: проверим твой вариант. Спасибо!</div>'; return; }
    const txt = 'Задание ' + it.id + ': мой вариант тоже верен — ' + (a.dataset.ans || '');
    try{ await navigator.clipboard.writeText(txt); }catch(_){}
    host.innerHTML = '<div class="rd13">Не удалось отправить автоматически (нужен вход и связь). Текст скопирован — пришли его Илье:<div class="rx13">' + esc(txt) + '</div></div>';
  } else if(a.dataset.rp === 'send'){
    const on = host.querySelector('.rt13 .on'); if(!on) return;
    const type = on.dataset.k, note = host.querySelector('textarea').value.trim().slice(0, 200);
    a.disabled = true;
    const u = window.hzGetUser && window.hzGetUser();
    const rec = { i: it.id, t: type, c: note, d: Date.now(), n: String(st.nick || '').slice(0, 40)   /* site55: ник из рейтинга вместо настоящего имени Google */ };
    const sent = window.hzReport ? await window.hzReport(it.id + '_' + type, rec) : false;
    if(sent){ host.innerHTML = '<div class="rd13">✓ Отправлено Илье. Спасибо!</div>'; return; }
    const txt = repText13(it, type, note);
    try{ await navigator.clipboard.writeText(txt); }catch(_){}
    host.innerHTML = '<div class="rd13">Не удалось отправить автоматически' + (u ? '' : ' (нужно войти через Google)') + '. Текст скопирован — пришли его Илье:<div class="rx13">' + esc(txt) + '</div></div>';
  }
});

