/* =====================================================================
   121 — кнопка «Нашли ошибку? Сообщите» на всех экранах практики (по просьбе владельца 30.11: в списках иероглифов непонятно, какой знак писать, и пожаловаться было негде).
   Раньше она была в шторке разбора, в заданиях пути и в теории. Теперь её добавляет наблюдатель за областью экрана: после любой перерисовки практики
   (карточки, письмо, списки, тест, фразы, голос, топики, ситуации, диалоги, чтение по ролям), если кнопки ещё нет и сейчас не идёт упражнение пути
   (в нём она уже есть), внизу добавляется блок data-rep13 с номером текущего слова, знака или фразы. Если текущий предмет определить нельзя —
   жалоба на сам экран (номер scr_<раздел>). Дальше работает прежний код жалоб (модуль 086): выбор типа ошибки, комментарий, отправка в Firestore (reports).
   Библиотек нет: MutationObserver — встроенная возможность браузера.
   ===================================================================== */
{
  const SCR = ['learn', 'write', 'wlist', 'quiz', 'build', 'voice', 'topic', 'sit', 'dialog13', 'roles13'];
  function curId(){
    try{
      if(st.ls === 'voice' && typeof V !== 'undefined' && V && V.it && V.it.id) return V.it.id;
      if(st.ls === 'quiz' && Q && Q.it && Q.it.id) return Q.it.id;
      if(st.ls === 'build' && B && B.s && B.s.id) return B.s.id;
      if(st.ls === 'wlist' && WL.run){ const c = cById[WL.run.ids[WL.run.i]]; if(c) return c.id; }
      if(st.ls === 'write'){ const all = CHARS.filter(inScope), l = all.length ? all : CHARS, it = l[st.widx || 0]; if(it) return it.id; }
      const h = view.querySelector('.card .hz, .hz'); if(h){ const t = h.textContent.trim(), x = wByHz[t] || cByHz[t]; if(x && x.id) return x.id; }
    }catch(e){}
    return 'scr_' + st.ls;
  }
  function ensure(){
    try{
      if(st.ls === 'wlist' && WL.run) return;   // во время письма в списках блок снизу сдвигал поле (ломал координаты касаний): там ссылка встроена в подсказку под полем (028)
      if(SS || st.tab !== 'study' || !SCR.includes(st.ls) || view.querySelector('.rep13')) return;
      view.insertAdjacentHTML('beforeend', '<div class="rep13" data-rep13="' + esc(String(curId()).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40)) + '"><button class="rp13" data-rp="open">⚑ Нашли ошибку? Сообщите</button></div>');
    }catch(e){}
  }
  try{ new MutationObserver(ensure).observe(view, { childList: true }); }catch(e){}
  window.repEnsure121 = ensure;
}
