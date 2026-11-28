/* ===== описание предмета ===== */
const isChar = it => !!it.rep;
const pyOf = it => it.tokens ? it.py : (isChar(it) ? it.py : it.disp);
function hzClass(it){ const n = it.hz.length; return n <= 1 ? '' : n <= 2 ? 'm' : n <= 4 ? 's' : 'xs'; }
function cardHTML(it, o){
  o = o || {};
  const showPy = o.py !== false;
  return '<div class="card">' +
    (o.tag ? '<div class="lbl">' + o.tag + '</div>' : '') +
    (it.hz.length === 1 ? '<div class="plate"><span class="hz" style="font-size:96px;line-height:1">' + esc(it.hz) + '</span></div>' : '<div class="hz ' + hzClass(it) + '">' + esc(it.hz) + '</div>') +
    '<div class="py">' + (showPy ? esc(pyOf(it)) : '&nbsp;') + '</div>' + (showPy && it.rr ? '<div class="rr">читается: ' + esc(it.rr) + '</div>' : '') +
    '<button class="play" data-play="1" aria-label="Звук">🔊</button>' +
    (o.ru !== false ? '<div class="ru">' + esc(it.ru) + '</div>' : '') +
    (it.note && o.ru !== false ? '<div class="note">' + esc(it.note) + '</div>' : '') + (showPy && o.tone !== false && toneHint(it) ? '<div class="tn">' + esc(toneHint(it)) + '</div>' : '') +
    (o.src !== false ? '<div class="chips">' + chips(it) + '</div>' : '') +
    '</div>';
}
function bindPlay(it, root){
  (root || view).querySelectorAll('[data-play]').forEach(b => b.onclick = () => playItem(it));
}

