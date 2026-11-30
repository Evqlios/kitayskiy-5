/* =====================================================================
   116 — подсказка гостю (по просьбе владельца): «Войди через Google, чтобы прогресс сохранялся и не приходилось проходить первый
   уровень каждый раз». Показывается на «Пути» под приветствием, только тем, кто не вошёл в аккаунт и уже прошёл хотя бы одно упражнение;
   «Позже» прячет её на 3 дня (в localStorage, не в состоянии: подсказка — личное дело этого устройства). Пока включено только на next.html (NEXT).
   Библиотек нет: обычный JavaScript; вход запускает уже имеющаяся кнопка #acct.
   ===================================================================== */
{
  const KEY = 'hz5hint116';
  const isGuest = () => !(window.hzGetUser && window.hzGetUser());
  const hidden = () => { try{ return Date.now() - (+localStorage.getItem(KEY) || 0) < 3 * 864e5; }catch(e){ return false; } };
  const viewPath_116 = viewPath;
  viewPath = function(){
    const r = viewPath_116.apply(this, arguments);
    if(!FEAT30) return r;
    try{
      if(isGuest() && doneSec107() >= 1 && !hidden() && !view.querySelector('.login116')){
        const hero = view.querySelector('.hero107');
        if(hero){
          hero.insertAdjacentHTML('afterend', '<section class="login116"><b>Сохрани прогресс</b><p>Войди через Google, чтобы прогресс сохранялся и не приходилось проходить первый уровень каждый раз.</p><div class="login116r"><button class="b pri" type="button" id="lg116">Войти через Google</button><button class="b" type="button" id="lx116">Позже</button></div></section>');
          $('#lg116').onclick = () => { const a = document.getElementById('acct'); if(a) a.click(); };
          $('#lx116').onclick = () => { try{ localStorage.setItem(KEY, String(Date.now())); }catch(e){} const s = view.querySelector('.login116'); if(s) s.remove(); };
        }
      }
    }catch(e){ console.error('login116', e); }
    return r;
  };
}
