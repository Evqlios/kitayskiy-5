/* ---------- 1. «Как используется» ---------- */
// Берём предложения (не дубли), где встречается знак/слово: сначала учебник, потом топики; короткие раньше длинных.
function examplesFor(it){
  if(!it || it.tokens || !it.hz) return [];
  const seen = new Set();
  return SENTS.filter(s => !s.dup && s.hz.includes(it.hz))
    .sort((a, b) => (/[。？！?!]$/.test(a.hz) ? 0 : 1) - (/[。？！?!]$/.test(b.hz) ? 0 : 1) || (a.kind === 'book' ? 0 : 1) - (b.kind === 'book' ? 0 : 1) || a.hz.length - b.hz.length)
    .filter(s => !seen.has(s.hz) && seen.add(s.hz)).slice(0, 3);
}
// предложение с пиньинем над словами; слово, которое ищем, выделено цветом
function exSentHTML(s, key){
  if(!rubyOn()) return '<span class="sent hz s">' + esc(s.hz) + '</span><div class="py">' + esc(s.py) + '</div>';
  return '<span class="sent hz s">' + segHz(s.hz).map(([h, p]) => {
    const hit = h.includes(key) ? ' class="hit"' : '';
    return p ? '<ruby' + hit + '>' + esc(h) + '<rt>' + esc(p) + '</rt></ruby>' : '<span' + hit + '>' + esc(h) + '</span>';
  }).join('') + '</span>';
}
function examplesHTML(it){
  const L = examplesFor(it); if(!L.length) return '';
  return '<div class="exs"><b>Как используется</b>' + L.map(s =>
    '<div class="ex"><button class="play sm" data-ex="' + s.id + '" aria-label="Послушать предложение">' + icon('volume') + '</button><div>' +
    exSentHTML(s, it.hz) + '<div class="ru">' + esc(s.ru) + '</div><span class="src">' + esc(s.src || '') + '</span></div></div>').join('') + '</div>';
}
function chips(it){ return chips8(it) + (typeof analysisHTML === 'function' ? analysisHTML(it) : '') + examplesHTML(it); }
// звук по кнопке в примере (класс .play → считается «нажал сам», даже если автозвук выключен)
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ex]'); if(!b) return;
  e.stopPropagation(); const s = sById[b.dataset.ex]; if(s) playItem(s);
}, true);

