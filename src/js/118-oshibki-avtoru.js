/* =====================================================================
   118 — отчёты об ошибках автору (п. 4 плана; пока только на next.html, флаг NEXT). Раньше ошибки видны только в журнале на самом устройстве
   (журнал внизу «Профиля»). Теперь, если человек включил «Отправлять автору отчёты об ошибках» (st.er, по умолчанию выключено),
   сообщения из журнала уходят в Firestore: коллекция errors, документ {uid}_{короткий хеш текста}. Один документ на человека и текст ошибки:
   повтор увеличивает счётчик n, а не плодит записи. Уходит: текст ошибки (до 300 знаков), где (файл:строка), сборка, страница, число повторов, время.
   Ника, почты и прогресса нет. Нужны правила Firestore для errors (в firestore.rules; публикует автор). Нет входа или правил — отправка тихо пропускается.
   Не больше 10 разных ошибок за сеанс, отправка не чаще раза в 5 секунд. Библиотек нет: обычный JavaScript и готовый window.hzError.
   ===================================================================== */
{
  const Q = {}, CNT = {}; let timer = 0, distinct = 0;   // CNT — сколько раз ошибка повторилась за сеанс (шлём накопленное число, а не только последнюю пачку)
  const hash = s => { let h = 5381; for(let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
  function flush(){
    timer = 0;
    if(!window.hzError) return;
    Object.keys(Q).forEach(k => {
      const e = Q[k]; delete Q[k]; CNT[k] = (CNT[k] || 0) + e.n;
      window.hzError(k, { m: e.m.slice(0, 300), w: e.w.slice(0, 120), b: String(BUILD25).slice(0, 40), p: NEXT ? 'next' : 'beta', n: Math.min(1000, CNT[k]), d: Date.now() }).catch(() => {});
    });
  }
  const errLog_er = errLog24;
  errLog24 = function(kind, msg, where){
    const r = errLog_er.apply(this, arguments);
    try{
      if(!FEAT30 || !st.er) return r;
      const m = String(msg === undefined ? 'без текста' : msg), w = String(where || ''), k = hash(kind + '|' + m + '|' + w);
      if(Q[k]) Q[k].n++;
      else if(distinct < 10){ distinct++; Q[k] = { m, w, n: 1 }; }
      if(!timer && Object.keys(Q).length) timer = setTimeout(flush, 5000);
    }catch(e){}
    return r;
  };
  // переключатель в настройках «Профиля»
  const viewStats_er = viewStats;
  viewStats = function(){
    const r = viewStats_er.apply(this, arguments);
    try{
      if(FEAT30 && !document.getElementById('setEr')){
        const anchor = document.getElementById('setSfx') && document.getElementById('setSfx').closest('label');
        if(anchor){
          anchor.insertAdjacentHTML('afterend', '<label class="tg11"><input type="checkbox" id="setEr" ' + (st.er ? 'checked' : '') + '><span>Отправлять автору отчёты об ошибках (без имени и прогресса; нужен вход)</span></label>');
          document.getElementById('setEr').onchange = e => { st.er = e.target.checked; if(!st.er) delete st.er; save(); };
        }
      }
    }catch(e){ console.error('er118', e); }
    return r;
  };
}
