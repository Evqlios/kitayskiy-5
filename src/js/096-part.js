/* =====================================================================
   v25 — версия сайта в настройках (site35).
   В карточке «Настройки» («Статистика») внизу строка «Версия сайта: site35». Нужна, чтобы понять,
   какую именно версию открыл ученик или Илья на телефоне (кэш браузера может держать старую).
   Номер меняем вручную при каждой новой версии (константа VERSION25 ниже; тест t_v25.js сверяет её с именем файла в HANDOFF).
   ===================================================================== */
const VERSION25 = 'Beta';      // имя версии на экране «Статистика»; файл страницы beta.html, воркер sw-beta.js (откат: site92.html)
const NEXT = VERSION25 === 'Next';   // тестовая страница next.html: новое включается здесь, в beta.html остаётся выключенным до слова владельца
const BUILD25 = '29.11.2026 · сборка 29';
function route29(){
  const r = route25.apply(this, arguments);
  try{
    if(st.tab === 'stats' && !document.getElementById('ver25')){
      // карточка настроек — та, где заголовок «Настройки» (класс h11, его создаёт v11)
      const h = [...view.querySelectorAll('.h11')].find(e => /Настройки/.test(e.textContent));
      const card = h && h.closest('.card');
      if(card) card.insertAdjacentHTML('beforeend', '<p class="small" id="ver25">Версия сайта: <b>' + VERSION25 + '</b> · ' + BUILD25 + '</p>');
    }
  }catch(e){}
  return r;
}

