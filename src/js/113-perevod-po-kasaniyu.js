/* =====================================================================
   Перевод по касанию (ночная работа 28–29.11): в задании нажми на слово с пиньинем над иероглифами — внизу появится «好 hǎo — хороший».
   Как в приложениях-тренажёрах: не нужно выходить из раздела и открывать словарь. Работает там, где над словами стоит ruby (пиньинь над знаками).
   ===================================================================== */
document.addEventListener('click', e => {
  const r = e.target.closest && e.target.closest('#stask ruby, .sess ruby');
  if(!r || !SS) return;
  const base = [...r.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim();
  if(!base) return;
  const w = wByHz[base], c = cByHz[base], g = (typeof GLOSS21 !== 'undefined') ? GLOSS21.find(x => x[0] === base) : null;
  const it = w ? { py: w.disp || w.py, ru: w.ru } : c ? { py: c.py, ru: c.ru } : g ? { py: g[1], ru: g[3] } : null;
  if(!it) return;
  e.stopPropagation();
  toast(base + '  ' + it.py + ' — ' + it.ru);
}, true);

/* «Карточки»: карта всех знаков (3500 px) сворачивается в «Все знаки», оценка «Ещё раз / Помню / Легко» закреплена внизу (стиль — app.css) */
{
  const viewLearn_ux = viewLearn;
  viewLearn = function(){
    const r = viewLearn_ux.apply(this, arguments);
    try{
      const g = document.getElementById('grid');
      if(g && !g.closest('.gridd107')){
        const d = document.createElement('details'); d.className = 'dt11 gridd107'; d.innerHTML = '<summary>Все ' + (st.deck === 'word' ? 'слова' : 'знаки') + ' — открыть список</summary>';
        g.parentNode.insertBefore(d, g); d.appendChild(g);
      }
    }catch(e){ console.error('grid113', e); }
    return r;
  };
}
// после «Показать ответ» прокручиваем к ответу (раньше он появлялся ниже экрана)
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#flipRow button'); if(!b) return;
  setTimeout(() => { const back = document.getElementById('back'); if(back && back.firstElementChild) back.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 80);
});
