// ===== v14: подсветка «где читается» только там, где она не подсказывает ответ =====
// Раньше подсветка включалась везде, где звучала запись, — в том числе в заданиях «Послушай и выбери»: звучащий вариант загорался среди ответов.
// Теперь подсветка разрешена только в: шторке разбора, «Ситуации», топике на шаге 1 («Читать и слушать»). Озвучка нажатием остаётся везде.
function hlOk14(){
  if(document.querySelector('#sheet.on')) return 'sheet';
  if(st.tab === 'study' && st.ls === 'sit') return 'view';
  if(st.tab === 'study' && st.ls === 'topic' && TL10.mode === 'learn' && TL10.step === 1) return 'view';
  return '';
}
function carriers11(target){
  const z = hlOk14(); if(!z) return [];
  const inSheet = el => !!(el && el.closest && el.closest('#sheet'));
  return carriers14(target).filter(c => z === 'sheet' ? inSheet(c.el) : !inSheet(c.el));       // шторка открыта — только строки внутри неё, а не задание под ней
}
function hlStart11(id, text, sp){
  if(!hlOk14()){ try{ hlClear11(); }catch(e){} return; }
  return hlStart14.apply(this, arguments);
}

