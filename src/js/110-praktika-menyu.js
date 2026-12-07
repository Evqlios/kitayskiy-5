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
// Плитки «Практики» по смыслу: слова и знаки / фразы и речь / рассказы
const HUBG114 = [['Слова и знаки', ['learn', 'write', 'wlist', 'quiz']], ['Фразы и речь', ['build', 'voice', 'sit']], ['Рассказы', ['topic']]];
function viewHub107(){
  const due = dueCount(), dg = dueGram17().length, ne = errCount56();
  view.innerHTML = '<h1 class="ptitle">Практика</h1><p class="small hubsub107">Тренируй то, что хочется. Порядок по урокам — на вкладке «Путь».</p>' +
    '<a class="a1-entry" href="#oral-a1">Подготовка к экзамену А1</a>' +
    ((due || dg || ne) ? '<div class="dues107">' + ((due || dg) ? '<button type="button" class="due107" data-go="rev">' + icon('repeat') + '<span><b>Повторение сегодня</b><small>' + [due ? due + ' ' + plural7(due, 'слово', 'слова', 'слов') : '', dg ? dg + ' ' + plural7(dg, 'вопрос', 'вопроса', 'вопросов') + ' по грамматике' : ''].filter(Boolean).join(' · ') + '</small></span></button>' : '') +
      (ne ? '<button type="button" class="due107" data-go="err">' + icon('target') + '<span><b>Мои ошибки</b><small>' + ne + ' ' + plural7(ne, 'задание', 'задания', 'заданий') + '</small></span></button>' : '') + '</div>' : '') +
    HUBG114.map(([title, keys]) => '<h2 class="hubg114">' + title + '</h2><div class="hub107">' + keys.map(k => HUB107.find(x => x[0] === k)).map(([k, ic, n, d]) => '<button type="button" class="ht107' + (k === 'learn' ? ' rec114' : '') + '" data-hub="' + k + '"><span class="hi107">' + icon(ic) + '</span><b>' + n + '</b>' + (k === 'learn' ? '<em class="rb114">Начни отсюда</em>' : '') + '<small>' + d + '</small></button>').join('') + '</div>').join('');
  view.onclick = e => {
    const g = e.target.closest('[data-go]'); if(g){ const v = g.dataset.go; startSession(0, v); return; }
    const h = e.target.closest('[data-hub]'); if(h){ st.ls = h.dataset.hub; save(); route(); }
  };
}
