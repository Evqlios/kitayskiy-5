/* ---------- шторка «изучить здесь» ---------- */
let SH = [];
function sentSheet(s){
  const toks = s.tokens.map(t => { const w = wByHz[t]; return '<button class="tk" data-open="' + w.id + '"><span class="h">' + esc(t) + '</span><span class="p">' + esc(w.disp) + '</span></button>'; }).join('');
  return '<div class="card"><div class="lbl">Предложение · нажми на слово — увидишь значение</div><div style="margin:6px 0">' + toks + '</div>' +
    '<div class="py" style="font-size:20px;min-height:0">' + esc(s.py) + '</div><div class="rr">читается: ' + esc(s.rr) + '</div>' +
    '<button class="play" data-pl="' + s.id + '" aria-label="Звук">🔊</button>' +
    '<div class="spd"><button class="b" data-pls="s|' + s.id + '">🐢 медленно</button><button class="b" data-pls="m|' + s.id + '">средне</button><button class="b" data-pls="n|' + s.id + '">обычно</button></div>' +
    '<div class="ru">' + esc(s.ru) + '</div><div class="chips">' + chips(s) + '</div></div>' +
    '<div class="row"><button class="b pri" data-build="' + s.id + '">🧩 Собрать это предложение</button></div>';
}
function sheetBody(id){
  if(id[0] === 's') return sentSheet(sById[id]);
  const it = byId(id); if(!it) return '';
  return cardHTML(it, { tag: isChar(it) ? 'Знак' : 'Слово' }) + ctxHTML(it);
}
function sheetRender13(){
  const sh = $('#sheet'), top = SH[SH.length - 1];
  if(!top){ sh.classList.remove('on'); document.body.style.overflow = ''; return; }
  $('#sbody').innerHTML = sheetBody(top);
  const it = byId(top); if(it && top[0] !== 's') $('#sbody').querySelectorAll('.card > [data-play]').forEach(b => b.onclick = () => playItem(it));
  $('#sback').disabled = SH.length < 2;
  sh.classList.add('on'); document.body.style.overflow = 'hidden'; $('#sin').scrollTop = 0;
  if(it && top[0] !== 's') playItem(it);
}
function openSheet(id){ if(!byId(id)) return; if(SH[SH.length - 1] !== id) SH.push(id); if(SH.length > 12) SH.shift(); sheetRender(); }
function closeSheet(){ SH = []; stopAll(); sheetRender(); }
function playById(id, sp){
  const it = byId(id); if(!it) return;
  if(sp && it.tokens){ playAudio(it.id, it.hz, sp); return; }
  playItem(it);
}
document.addEventListener('click', e => {
  const t = e.target;
  const pls = t.closest && t.closest('[data-pls]'); if(pls){ const [sp, id] = pls.dataset.pls.split('|'); playById(id, sp); return; }
  const pl = t.closest && t.closest('[data-pl]'); if(pl){ e.stopPropagation(); playById(pl.dataset.pl); return; }
  const bd = t.closest && t.closest('[data-build]'); if(bd){ const s = sById[bd.dataset.build]; closeSheet(); st.tab = 'study'; st.ls = 'build'; B = null; save(); route(); buildOne(s); return; }
  const op = t.closest && t.closest('[data-open]'); if(op){ openSheet(op.dataset.open); }
});
// собрать конкретное предложение (из шторки)
function buildOne(s){
  lastId = s.id;
  B = { s, bank: shuffle(s.tokens.map((t, k) => ({ id: k, hz: t }))), ans: [], tries: 0, done: false, shown: false };
  renderB();
}

