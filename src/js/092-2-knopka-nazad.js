/* ---------- 2. кнопка «Назад» ---------- */
// При старте раздела добавляем в историю браузера одну запись. «Назад» снимает её и закрывает раздел (как ✕).
// Когда раздел закрыт другим способом (✕, вкладка, «К карте»), запись убираем сами, чтобы потом «Назад» не «съедало» нажатие.
let HIST17 = false, POPIGN17 = 0, PUSHLATER17 = false;
// history.back() выполняется не мгновенно. Если раздел закрыли и тут же открыли другой, новую запись нельзя ставить, пока
// старая ещё снимается: «Назад» сначала снимет ту, что поставили позже, и записи разъедутся. Поэтому новую ставим ПОСЛЕ снятия.
function push17(){ PUSHLATER17 = false; try{ history.pushState({ hz17: 1 }, ''); HIST17 = true; }catch(e){ HIST17 = false; } }
function startSession18(){
  const r = startSession17.apply(this, arguments);
  if(SS && !HIST17){
    if(POPIGN17 && Date.now() - POPIGN17 < 4000){ HIST17 = true; PUSHLATER17 = true; setTimeout(() => { if(PUSHLATER17) push17(); }, 4100); }   // ждём снятия старой записи
    else push17();
  }
  return r;
}
addEventListener('popstate', () => {
  if(POPIGN17 && Date.now() - POPIGN17 < 4000){                            // это наше собственное history.back() — не реагируем
    POPIGN17 = 0;
    if(PUSHLATER17 && SS) push17(); else if(PUSHLATER17){ PUSHLATER17 = false; HIST17 = false; }   // раздел за это время успел закрыться — запись не нужна
    return;
  }
  POPIGN17 = 0;
  if(!HIST17) return;                                                     // обычное «Назад» на карте — пусть работает как есть
  if(SH.length){ if(SH.length > 1){ SH.pop(); sheetRender(); } else closeSheet(); push17(); return; }   // открыта шторка разбора: «Назад» закрывает её (раздел остаётся), запись истории возвращаем
  HIST17 = false; PUSHLATER17 = false;                                    // запись уже снята самим «Назад»
  // ночная работа 28–29.11: идёт раздел — «Назад» не выбрасывает, а спрашивает «Выйти из раздела?» (запись истории ставим обратно)
  if(SS && typeof askExit106 === 'function'){ push17(); askExit106(); return; }
  if(SS){ stopAll(); if(SS.pend) grade(SS.pend, true, 3); }               // как кнопка ✕ (stopAll заодно сохранит долю)
  route();                                                                // на экране итогов (SS уже нет) «Назад» = «К карте»
});
function route18(){
  const r = route17.apply(this, arguments);
  if(HIST17 && PUSHLATER17){ HIST17 = false; PUSHLATER17 = false; }       // запись ещё не ставили — снимать нечего
  else if(HIST17){ HIST17 = false; POPIGN17 = Date.now(); try{ history.back(); }catch(e){ POPIGN17 = 0; } }   // раздел закрыт не через «Назад»
  return r;
}
// После перезагрузки (или восстановления вкладки) текущая запись истории может оставаться «разделовой» — делаем её обычной,
// иначе позже она путает popstate. Лишнюю запись, которую уже нельзя убрать, браузер просто пройдёт одним нажатием «Назад».
try{ if(history.state && history.state.hz17) history.replaceState(null, ''); }catch(e){}

