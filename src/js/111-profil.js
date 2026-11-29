/* =====================================================================
   «Профиль» (бывшая «Статистика», ночная работа 28–29.11): карточка игрока вверху (уровень и очки), настройки пиньиня в одном месте.
   В настройки добавлены: «Показывать пиньинь» (тот же переключатель, что «拼» в шапке) и «Русское чтение (чжао-пянь)».
   ===================================================================== */
{
  const viewStats_pf = viewStats;
  viewStats = function(){
    const r = viewStats_pf.apply(this, arguments);
    try{
      const lv = level107(st.xp || 0), tiles = view.querySelector('.tiles11');
      if(tiles && !view.querySelector('.me107')){
        tiles.insertAdjacentHTML('beforebegin', '<section class="me107"><div class="mav107">' + lv.n + '</div><div class="mi107"><b>' + esc(st.nick || 'Ученик') + '</b><small>Уровень ' + lv.n + ' · ' + esc(lv.name) + ' <span class="hz">' + esc(lv.zh) + '</span></small><div class="lb107"><i style="width:' + Math.round(lv.pc * 100) + '%"></i></div><small>' + (lv.to ? (st.xp || 0) + ' из ' + lv.to + ' очков до уровня ' + (lv.n + 1) : (st.xp || 0) + ' очков · высший уровень') + '</small></div></section>');
        const old = tiles.nextElementSibling; if(old && /^Очки:/.test(old.textContent.trim())) old.remove();
      }
      const lab = document.getElementById('setRuby') && document.getElementById('setRuby').closest('label');
      if(lab && !document.getElementById('setPm')){
        lab.insertAdjacentHTML('beforebegin', '<label class="tg11"><input type="checkbox" id="setPm" ' + (!pmOff() ? 'checked' : '') + '><span>Показывать пиньинь (кнопка «拼» вверху делает то же)</span></label>');
        lab.insertAdjacentHTML('afterend', '<label class="tg11"><input type="checkbox" id="setRR" ' + (st.rr ? 'checked' : '') + '><span>Русское чтение рядом со словом (чжао-пянь)</span></label>');
        lab.insertAdjacentHTML('afterend', '<label class="tg11"><input type="checkbox" id="setSfx" ' + (st.sfx !== false ? 'checked' : '') + '><span>Звуки «верно» и «неверно»</span></label>');
        $('#setSfx').onchange = e => { st.sfx = e.target.checked; save(); if(st.sfx) sfx107('ok'); };
        $('#setPm').onchange = e => { st.pm = e.target.checked ? 'on' : 'off'; save(); pmApply(); };
        $('#setRR').onchange = e => { st.rr = e.target.checked; save(); document.body.classList.toggle('rron', !!st.rr); };
      }
      // Компоновка профиля (сборка 23): сверху игрок и цифры, дальше только нужное — награды одной строкой, настройки, рейтинг.
      // «По урокам», «Как пользоваться» убраны; динамика, подробная статистика, перенос/сброс и журнал ошибок — в одной свёрнутой секции внизу.
      if(!document.getElementById('more114')){
        const cards = [...view.querySelectorAll(':scope > .card')];
        const byLbl = re => cards.find(c => re.test(c.textContent.trim()));
        const tl = view.querySelector('.tiles11'), ach = view.querySelector('section.ach107');
        const old = [...view.querySelectorAll(':scope > details.dt11')].find(d => /^По урокам/.test(d.textContent.trim())); if(old) old.remove();
        const how = document.getElementById('how111'); if(how) how.remove();
        if(ach){ const h3 = ach.querySelector('h3'), d = document.createElement('details'); d.className = 'ach107 dt11'; d.innerHTML = '<summary>' + (h3 ? h3.innerHTML : 'Награды') + '</summary>'; if(h3) h3.remove(); while(ach.firstChild) d.appendChild(ach.firstChild); ach.replaceWith(d); }
        const set = byLbl(/^Настройки/), rate = document.getElementById('rating') && document.getElementById('rating').closest('.card');
        const achD = view.querySelector('details.ach107'), rateC = rate;
        if(tl && set) tl.after(set);                       // сначала настройки — самое нужное
        if(set && achD) set.after(achD);                   // потом награды (свёрнуты)
        if(achD && rateC) achD.after(rateC); else if(set && rateC) set.after(rateC);
        const more = document.createElement('details'); more.className = 'dt11'; more.id = 'more114'; more.innerHTML = '<summary>Подробная статистика и данные</summary>';
        view.appendChild(more);
        const dyn = document.getElementById('dyn57'); if(dyn) more.appendChild(dyn);
        cards.filter(c => c !== set && c !== rate && c !== dyn && c.parentNode === view && /^(\d+%|Слова)/.test(c.textContent.trim())).forEach(c => more.appendChild(c));
        const dEnd = document.getElementById('d11b'); if(dEnd) more.appendChild(dEnd);
        const sm = [...view.querySelectorAll(':scope > .small')].find(x => /^Очки:/.test(x.textContent.trim())); if(sm) sm.remove();
      }
    }catch(e){ console.error('profil111', e); }
    return r;
  };
}
