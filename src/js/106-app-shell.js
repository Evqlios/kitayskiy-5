/* =====================================================================
   Каркас приложения (ночная работа 28–29.11): защита от случайного выхода и копирования, русское чтение по настройке.
   1) ✕ в разделе и кнопка «Назад» браузера/телефона спрашивают «Выйти из раздела?» (раньше выход был в одно касание);
   2) нельзя выделять и копировать интерфейс (кроме полей ввода и кода переноса), нет контекстного меню на длинное нажатие;
   3) обновление свайпом вниз и «резиновая» прокрутка отключены (CSS: overscroll-behavior);
   4) st.rr — «читается: чжао-пянь» на кириллице (скрыто по умолчанию, включается в настройках).
   ===================================================================== */
function confirmDlg(opt){
  return new Promise(res => {
    const old = document.getElementById('dlg106'); if(old) old.remove();
    const d = document.createElement('div'); d.id = 'dlg106'; d.className = 'dlg106'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="dlg106-b"><h3>' + esc(opt.title) + '</h3><p>' + esc(opt.text || '') + '</p><div class="dlg106-r"><button class="b pri" type="button" data-r="stay">' + esc(opt.stay || 'Остаться') + '</button><button class="b ghost" type="button" data-r="go">' + esc(opt.go || 'Выйти') + '</button></div></div>';
    const done = v => { d.remove(); res(v); };
    d.onclick = e => { const b = e.target.closest('button'); if(b) done(b.dataset.r === 'go'); else if(e.target === d) done(false); };
    document.body.appendChild(d); const f = d.querySelector('[data-r="stay"]'); if(f) f.focus();
  });
}
function exitSession106(){
  stopAll(); if(SS && SS.pend) grade(SS.pend, true, 3); SS = null; route();
}
async function askExit106(){
  if(!SS) return;
  const prog = SS.answered || 0;
  const go = await confirmDlg({ title: 'Выйти из раздела?', text: prog ? 'Твой прогресс в разделе сохранится: продолжишь с этого места.' : 'Ты ещё ничего не прошёл в этом разделе.', stay: 'Остаться', go: 'Выйти' });
  if(go) exitSession106();
}
{
  const renderTask_sh = renderTask;
  renderTask = function(){
    const r = renderTask_sh.apply(this, arguments);
    const x = document.getElementById('sx2'); if(x) x.onclick = askExit106;
    return r;
  };
}
// без копирования интерфейса: выделение и контекстное меню только в полях ввода
document.addEventListener('copy', e => { const t = e.target; if(!(t && t.closest && t.closest('input,textarea,[contenteditable],#code'))) e.preventDefault(); });
document.addEventListener('contextmenu', e => { const t = e.target; if(!(t && t.closest && t.closest('input,textarea,[contenteditable],#code'))) e.preventDefault(); });
document.addEventListener('dragstart', e => e.preventDefault());
document.body.classList.toggle('rron', !!st.rr);
