/* =====================================================================
   «Практика» — меню занятий (ночная работа 28–29.11): вместо ряда из семи непонятных вкладок — плитки с названием и одной строкой «что это».
   Внутри занятия вверху остаётся «‹ Меню» и быстрый переход. Прогресс по урокам по-прежнему идёт на вкладке «Путь».
   ===================================================================== */
const HUB107 = [
  ['learn', 'cards', 'Карточки', 'Слово со звуком и значением. Сайт сам решает, когда повторить.'],
  ['write', 'pen', 'Письмо', 'Пиши знак по чертам: подсказка показывает порядок.'],
  ['wlist', 'pen', 'Списки', 'Пиши знаки по памяти, как в университете: списки по 30.'],
  ['quiz', 'search', 'Тест', 'Вопросы с вариантами по знакам и словам.'],
  ['build', 'grid', 'Фразы', 'Собери предложение из плиток.'],
  ['voice', 'mic', 'Голос', 'Прочитай вслух и сравни интонацию с диктором.'],
  ['topic', 'book', 'Топики', 'Выучи рассказ наизусть по шагам.'],
  ['sit', 'doc', 'Ситуации', 'Фразы из учебника, собранные по случаю.']
];
function viewHub107(){
  const due = dueCount(), dg = dueGram17().length, ne = errCount56();
  view.innerHTML = '<h1 class="ptitle">Практика</h1><p class="small hubsub107">Тренируй то, что хочется. Порядок по урокам — на вкладке «Путь».</p>' +
    ((due || dg || ne) ? '<div class="dues107">' + ((due || dg) ? '<button type="button" class="due107" data-go="rev">' + icon('repeat') + '<span><b>Повторение сегодня</b><small>' + [due ? due + ' ' + plural7(due, 'слово', 'слова', 'слов') : '', dg ? dg + ' ' + plural7(dg, 'вопрос', 'вопроса', 'вопросов') + ' по грамматике' : ''].filter(Boolean).join(' · ') + '</small></span></button>' : '') +
      (ne ? '<button type="button" class="due107" data-go="err">' + icon('target') + '<span><b>Мои ошибки</b><small>' + ne + ' ' + plural7(ne, 'задание', 'задания', 'заданий') + '</small></span></button>' : '') + '</div>' : '') +
    '<div class="hub107">' + HUB107.map(([k, ic, n, d]) => '<button type="button" class="ht107" data-hub="' + k + '"><span class="hi107">' + icon(ic) + '</span><b>' + n + '</b><small>' + d + '</small></button>').join('') + '</div>';
  view.onclick = e => {
    const g = e.target.closest('[data-go]'); if(g){ const v = g.dataset.go; startSession(0, v); return; }
    const h = e.target.closest('[data-hub]'); if(h){ st.ls = h.dataset.hub; save(); route(); }
  };
}
