/* =====================================================================
   114 — навигация (сборка 23, по замечаниям владельца):
   1) внизу три кнопки: «Справочник» · «Путь» (в центре, крупнее) · «Практика»; «Профиль» — кнопка с уровнем в шапке;
   2) «Словарь» и «Теория» слиты в «Справочник» с переключателем «Слова | Правила» сверху.
   Библиотеки не нужны: чистый JavaScript и CSS.
   ===================================================================== */
// Кнопка профиля в шапке: показывает уровень игрока
(function(){
  const top = document.querySelector('header .top'); if(!top || top.querySelector('.profbtn')) return;
  top.insertAdjacentHTML('beforeend', '<button class="profbtn" type="button" aria-label="Профиль" title="Профиль">' + icon('user') + '<b></b></button>');
  top.querySelector('.profbtn').onclick = () => { st.tab = 'stats'; save(); route(); };
})();
// уровень на кнопке обновляем вместе с остальными значками шапки
{
  const updChip_114 = updChip;
  updChip = function(){
    const r = updChip_114.apply(this, arguments);
    try{ const b = document.querySelector('.profbtn b'); if(b) b.textContent = level107(st.xp || 0).n; const p = document.querySelector('.profbtn'); if(p) p.classList.toggle('on', st.tab === 'stats'); }catch(e){}
    return r;
  };
}
// переключатель «Слова | Правила» над словарём и теорией
function dswHTML114(){ return '<div class="seg dsw114" role="tablist"><button type="button" data-dsw="dict" class="' + (st.ls === 'dict' ? 'on' : '') + '">Слова</button><button type="button" data-dsw="theory" class="' + (st.ls === 'theory' ? 'on' : '') + '">Правила</button></div>'; }
function dswWire114(){
  const sw = view.querySelector('.dsw114'); if(!sw) return;
  sw.onclick = e => { const b = e.target.closest('[data-dsw]'); if(!b || b.dataset.dsw === st.ls) return; st.tab = 'study'; st.ls = b.dataset.dsw; save(); route(); };
}
{
  const viewDict_114 = viewDict, viewTheory_114 = viewTheory13;
  viewDict = function(){ const r = viewDict_114.apply(this, arguments); view.insertAdjacentHTML('afterbegin', dswHTML114()); dswWire114(); return r; };
  viewTheory13 = function(){
    const r = viewTheory_114.apply(this, arguments);
    if(!TH13ST.open){ view.insertAdjacentHTML('afterbegin', dswHTML114()); dswWire114(); }   // внутри статьи переключатель не нужен: там «‹ Все статьи»
    return r;
  };
}

// Защита от «белого экрана»: если экран не рисуется (например, в сохранённом состоянии остался раздел, который сломался),
// один раз возвращаемся на «Путь», а не оставляем сайт с нерабочими кнопками.
{
  const route_114 = route;
  route = function(){
    try{ return route_114.apply(this, arguments); }
    catch(e){
      console.error('route114', e);
      if(st.tab === 'path' && st.ls === 'hub') return;       // «Путь» тоже упал — больше не пытаемся
      st.tab = 'path'; st.ls = 'hub'; try{ save(); }catch(e2){}
      try{ return route_114.apply(this, arguments); }catch(e3){ console.error('route114b', e3); }
    }
  };
}
// Первый показ экрана — после загрузки ВСЕХ модулей (раньше он шёл в середине и падал на сохранённом «Справочнике» или «Практике»)
try{ route(); }catch(e){ console.error('route114i', e); }

// Метка тестовой страницы next.html, чтобы её нельзя было перепутать с боевой
if(NEXT){ try{ document.body.classList.add('next'); const top = document.querySelector('header .top'); if(top) top.insertAdjacentHTML('afterbegin', '<span class="nxbadge" title="Тестовая страница next.html">ТЕСТ</span>'); }catch(e){} }
