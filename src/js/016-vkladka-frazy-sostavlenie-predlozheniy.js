/* ===== вкладка «Фразы» (составление предложений) ===== */
let B = null;
function viewBuild(){
  const s = pickNext(sentItems()); lastId = s.id;
  let tiles = s.tokens.map((t, k) => ({ id: k, hz: t }));
  if(st.extra){
    const have = new Set(s.tokens);
    const ex = shuffle(WORD_DECK.filter(w => w.kind !== 'name' && inScopeWord(w) && !have.has(w.hz))).slice(0, 2);
    ex.forEach((w, k) => tiles.push({ id: 100 + k, hz: w.hz }));
  }
  B = { s, bank: shuffle(tiles), ans: [], tries: 0, done: false, shown: false };
  renderB();
}
function inScopeWord(w){ return inScope(w); }
function tileHTML(t, cls){
  const w = wByHz[t.hz];
  return '<button class="tok ' + (cls || '') + '" data-t="' + t.id + '"><span class="h">' + esc(t.hz) + '</span>' + (st.tiles ? '<span class="p">' + esc(w.disp) + '</span>' : '') + '</button>';
}
function renderB(){
  const { s, bank, ans } = B;
  const target = s.tokens;
  const head = st.listenMode
    ? '<div class="card"><div class="lbl">Послушай и собери предложение</div><button class="play" data-play="1">🔊</button>' + (B.done ? '<div class="ru">' + esc(s.ru) + '</div>' : '') + '</div>'
    : '<div class="card"><div class="lbl">Собери по-китайски</div><div class="ru" style="font-size:22px">' + esc(s.ru) + '</div></div>';
  view.innerHTML =
    '<div class="sw"><label><input type="checkbox" id="tp" ' + (st.tiles ? 'checked' : '') + '> пиньинь на плитках</label> <label><input type="checkbox" id="lm" ' + (st.listenMode ? 'checked' : '') + '> на слух</label> <label><input type="checkbox" id="ex" ' + (st.extra ? 'checked' : '') + '> лишние слова</label></div>' +
    head +
    '<div class="zone" id="zone">' + (ans.length ? ans.map((t, k) => tileHTML(t, B.tries && !B.done ? (t.hz === target[k] ? 'good' : 'bad') : '')).join('') : '<span class="small">нажимай слова по порядку</span>') + '</div>' +
    (bank.length ? '<div class="zone" id="bank" style="border-style:solid">' + bank.map(t => tileHTML(t)).join('') + '</div>' : '') +
    '<div id="res"></div>' +
    (B.done ? '' : '<div class="row"><button class="b" id="clr">Сбросить</button><button class="b pri" id="chk">Проверить</button></div><div class="row"><button class="b" id="shw">Показать ответ</button></div>');
  bindPlay(s);
  if(st.listenMode && !B.played){ B.played = true; playItem(s); }
  $('#tp').onchange = e => { st.tiles = e.target.checked; save(); renderB(); };
  $('#lm').onchange = e => { st.listenMode = e.target.checked; save(); B.played = false; renderB(); };
  $('#ex').onchange = e => { st.extra = e.target.checked; save(); viewBuild(); };
  if(B.done) return finishB(true);
  if($('#bank')) $('#bank').onclick = e => { const b = e.target.closest('.tok'); if(!b) return; const k = B.bank.findIndex(t => t.id == b.dataset.t); B.ans.push(B.bank.splice(k, 1)[0]); B.tries = 0; renderB(); };
  $('#zone').onclick = e => { const b = e.target.closest('.tok'); if(!b) return; const k = B.ans.findIndex(t => t.id == b.dataset.t); B.bank.push(B.ans.splice(k, 1)[0]); B.tries = 0; renderB(); };
  $('#clr').onclick = () => { B.bank = B.bank.concat(B.ans); B.ans = []; B.tries = 0; renderB(); };
  $('#chk').onclick = () => {
    const ok = B.ans.length === target.length && B.ans.every((t, k) => t.hz === target[k]);
    B.tries++; B.wrong = (B.wrong || 0) + (ok ? 0 : 1);
    if(ok){ B.done = true; grade(s.id, B.wrong === 0); renderB(); }
    else { renderB(); $('#res').innerHTML = '<div class="res no">Не совпало — зелёные на своих местах, красные нет</div>'; }
  };
  $('#shw').onclick = () => { B.done = true; B.shown = true; B.ans = target.map((t, k) => ({ id: k, hz: t })); B.bank = []; grade(s.id, false); renderB(); };
}
function finishB(ok){
  const s = B.s;
  $('#res').innerHTML = '<div class="res ' + (B.shown ? 'no' : 'ok') + '">' + (B.shown ? 'Вот ответ' : 'Верно ✓') + '</div>' +
    '<div class="card"><div class="sent hz">' + esc(s.hz) + '</div><div class="py" style="font-size:20px">' + esc(s.py) + '</div><button class="play" data-play="1">🔊</button><div class="ru">' + esc(s.ru) + '</div><div class="chips">' + chips(s) + '</div></div>' + whyFor(s.hz) +
    '<div class="row"><button class="b pri" id="nxs">Дальше ▶</button></div>';
  bindPlay(s, $('#res')); playItem(s);
  $('#nxs').onclick = () => viewBuild();
}

