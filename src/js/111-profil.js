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
      const dEnd = document.getElementById('d11b');
      if(dEnd && !document.getElementById('how111')){
        dEnd.insertAdjacentHTML('beforebegin', '<details class="dt11" id="how111"><summary>Как пользоваться сайтом</summary><ul class="how111">' +
          '<li><b>Путь.</b> Уроки учебника по порядку. Нажми большую кнопку «Продолжить» — сайт сам предложит следующий шаг.</li>' +
          '<li><b>Звёзды.</b> За раздел — от одной до трёх звёзд: три, если с первого раза верно не меньше 90% ответов, две — от 70%.</li>' +
          '<li><b>Практика.</b> Тренировки на любой вкус: карточки, письмо, тест, фразы, голос. Что и зачем — написано на плитках.</li>' +
          '<li><b>Словарь.</b> Все слова и знаки: ищи по иероглифу, пиньиню (без тонов) или по-русски.</li>' +
          '<li><b>Теория.</b> Правила учебника, самые трудные сверху.</li>' +
          '<li><b>«拼».</b> Показать или скрыть пиньинь: можно учиться только по иероглифам.</li>' +
          '<li><b>Очки и уровни.</b> За раздел 10 очков и по 2 за каждый верный с первого раза ответ; от очков растёт уровень.</li>' +
          '<li><b>Серия.</b> Занимайся 6 минут в день. Один пропущенный день прощается (не чаще раза в неделю).</li></ul></details>');
      }
    }catch(e){ console.error('profil111', e); }
    return r;
  };
}
