/* ===== вкладка «Учить» ===== */
function viewLearn(){
  const items = deckItems();
  const now = Date.now();
  /* ---------- подсчёт повторений ---------- */
  const dueC = items.filter(i => { const p = st.prog[i.id]; return p && p.d <= now; }).length;
  const newC = items.filter(i => !st.prog[i.id]).length;
  /* ---------- режим: обзор / повторение ---------- */
  const srs = st.learnMode !== 'browse';
  let it;
  if(srs){
    it = pickNext(items);
    st.idx = items.indexOf(it);
  } else {
    if(st.idx >= items.length || st.idx < 0) st.idx = 0;
    it = items[st.idx];
  }
  /* ---------- вёрстка ---------- */
  const stats = '<div class="lbl">' + (srs
    ? '<span style="color:var(--ok)">к повторению ' + dueC + '</span> · помню ' + items.filter(i => memState(i.id) === 'know').length
    : (st.idx + 1) + ' из ' + items.length) + '</div>';
  const modeRow = '<div class="seg" style="width:100%;margin-bottom:8px">' +
    '<button data-lm="srs" class="' + (srs ? 'on' : '') + '" style="flex:1;padding:8px 2px;font-size:13px">Повторение</button>' +
    '<button data-lm="browse" class="' + (!srs ? 'on' : '') + '" style="flex:1;padding:8px 2px;font-size:13px">Обзор</button></div>';
  let body;
  if(srs){
    /* --- фронт: только знак и звук --- */
    body = stats + modeRow + cardHTML(it, { py: false, ru: false, tone: false, src: false, tag: 'Вспомни значение и пиньинь' }) +
      '<div class="row" id="flipRow"><button class="b pri" id="flip">Показать ответ</button></div>' +
      '<div id="back" style="display:none"></div>';
  } else {
    body = stats + modeRow + cardHTML(it) +
      '<div class="row"><button class="b" id="pv">◀ Назад</button><button class="b pri" id="nx">Дальше ▶</button></div>' +
      '<div class="row"><button class="b" id="know">✓ Уже знаю — не спрашивать</button></div>' +
      '<div class="sw"><label><input type="checkbox" id="au" ' + (st.auto ? 'checked' : '') + '> звук сам при переходе</label></div>';
  }
  body += '<div class="grid" id="grid">' + items.map((x, k) => {
    const cls = (srs && x.id === it.id ? ' cur' : (!srs && k === st.idx ? ' cur' : '')) + (memState(x.id) === 'know' ? ' done' : '');
    return '<div class="tile' + cls + '" data-k="' + k + '"><div class="h">' + esc(x.hz) + '</div><div class="p">' + esc(pyOf(x)) + '</div></div>';
  }).join('') + '</div>';
  view.innerHTML = body;
  bindPlay(it);
  /* ---------- переключатель режима ---------- */
  view.querySelectorAll('[data-lm]').forEach(b => b.onclick = () => { st.learnMode = b.dataset.lm; save(); viewLearn(); });
  if(srs){
    /* --- переворот карточки --- */
    const flipFn = () => {
      const r = $('#flipRow'); if(r) r.style.display = 'none';
      const bk = $('#back'); if(!bk) return;
      // Обратная сторона: знак уже виден выше, поэтому не повторяем его. Коротко: пиньинь, значение, сразу кнопки оценки; подробности свёрнуты.
      const tn = (typeof toneHint === 'function' && toneHint(it)) ? '<div class="tn">' + esc(toneHint(it)) + '</div>' : '';
      const more = (typeof ctxHTML === 'function' ? ctxHTML(it, { fold: true }) : '');
      bk.innerHTML = '<div class="card ans113"><div class="py">' + esc(pyOf(it)) + '</div><div class="ru">' + esc(it.ru) + '</div>' + (it.note ? '<div class="note">' + esc(it.note) + '</div>' : '') + tn + '</div>' +
        '<div class="row fsrs-row">' +
          '<button class="b fsrs-btn" data-r="1" style="border-color:#e74c3c;color:#e74c3c">Ещё раз</button>' +
          '<button class="b fsrs-btn" data-r="3" style="border-color:var(--ok);color:var(--ok)">Помню</button>' +
          '<button class="b fsrs-btn" data-r="4" style="border-color:var(--acc);color:var(--acc)">Легко</button>' +
        '</div>' +
        '<button class="b pn120open" type="button" data-pron="' + it.id + '">🎤 Произнести и сравнить</button>' +
        (more ? '<details class="dt11 more113"><summary>Подробнее: состав, где встречается</summary>' + more + '</details>' : '');
      bk.style.display = '';
      bindPlay(it, bk);
      bk.querySelectorAll('[data-r]').forEach(btn => btn.onclick = () => {
        const rating = +btn.dataset.r;
        if(typeof grade === 'function') grade(it.id, rating > 1, rating);
        else { st.prog[it.id] = st.prog[it.id] || { b: 0, d: 0, n: 0, c: 0 }; st.prog[it.id].d = Date.now() + INTERVALS[rating > 1 ? Math.min(rating, INTERVALS.length - 1) : 0]; save(); }
        viewLearn();
        window.scrollTo(0, 0);
      });
      bk.querySelectorAll('[data-open]').forEach(el => el.onclick = () => openSheet(el.dataset.open));
      bk.querySelectorAll('[data-pl]').forEach(el => el.onclick = () => { const x = byId ? byId(el.dataset.pl) : null; if(x) playItem(x); });
    };
    $('#flip').onclick = flipFn;
    playItem(it);
  } else {
    const go = d => { st.idx = (st.idx + d + items.length) % items.length; save(); viewLearn(); if(st.auto) playItem(items[st.idx]); };
    $('#pv').onclick = () => go(-1); $('#nx').onclick = () => go(1);
    $('#know').onclick = () => { grade(it.id, true, 4); toast('Отмечено как знакомое, в тесте будет реже.'); };
    $('#au').onchange = e => { st.auto = e.target.checked; save(); };
  }
  $('#grid').onclick = e => { const t = e.target.closest('.tile'); if(!t) return; st.idx = +t.dataset.k; if(srs){ st.learnMode = 'browse'; } save(); viewLearn(); playItem(items[st.idx]); window.scrollTo(0, 0); };
}

