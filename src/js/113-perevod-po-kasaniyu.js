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
