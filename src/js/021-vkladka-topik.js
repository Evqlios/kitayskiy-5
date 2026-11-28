/* ===== вкладка «Топик» ===== */
const sById = {}; SENTS.forEach(s => sById[s.id] = s);
const TP = D.tlist, QAS = D.qa, SGU = { 1: 42, 2: 50, 3: 59, 4: 66, 5: 74 };
const TS = { stage: 'read' };
function tpGet(){ return (st.tp = st.tp || {}); }
function tkey(stage){ return stage + '|' + (st.ttopic || 1) + '|' + (st.tcum ? 1 : 0); }
function topicSents(){
  const t = st.ttopic || 1, from = st.tcum ? 1 : t; let ids = [];
  for(let k = from; k <= t; k++) ids = ids.concat(TP[k]);
  return ids.map(i => sById[i]);
}
function saveBest(stage, score, total){
  const k = tkey(stage), o = tpGet()[k];
  if(!o || score > o.best || o.total !== total) tpGet()[k] = { best: o && o.total === total ? Math.max(o.best, score) : score, total };
  save();
}
function allBtn(L){ return '<div class="row"><button class="b pri" id="pall">▶ Весь текст подряд</button></div>'; }
function stNopy(box){
  const L = topicSents();
  box.innerHTML = allBtn() + '<p class="small">Читай вслух, потом нажми на строку: покажу пиньинь, перевод и озвучу.</p>' + L.map((s, k) => '<div class="card srow" data-k="' + k + '" style="margin-top:8px"><div class="sent hz m">' + esc(s.hz) + '</div><div class="more" style="display:none"><div class="py" style="font-size:18px">' + esc(s.py) + '</div><div class="rr">' + esc(s.rr) + '</div><div class="ru">' + esc(s.ru) + '</div></div></div>').join('');
  $('#pall').onclick = () => playChain(L);
  box.querySelectorAll('.srow').forEach(r => r.onclick = () => { const m = r.querySelector('.more'); const open = m.style.display === 'none'; m.style.display = open ? '' : 'none'; if(open) playItem(L[+r.dataset.k]); });
}
function stRecall(box){
  const L = topicSents(); let i = 0, ok = 0;
  const show = () => {
    if(i >= L.length){
      box.innerHTML = '<div class="res ' + (ok === L.length ? 'ok' : 'mid') + '">Рассказано верно: ' + ok + ' из ' + L.length + '</div><div class="row"><button class="b pri" id="again">Ещё раз</button></div>';
      saveBest('recall', ok, L.length); $('#again').onclick = () => stRecall(box); return;
    }
    const s = L[i];
    box.innerHTML = '<div class="lbl">' + (i + 1) + ' из ' + L.length + '</div><div class="card"><div class="lbl">Скажи по-китайски и напиши пиньинь цифрами</div><div class="ru" style="font-size:22px">' + esc(s.ru) + '</div><input type="text" id="ri" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="wo3 jiao4 ma3li4" style="margin-top:10px"></div><div id="rres"></div><div class="row"><button class="b" id="rh">Подсказка</button><button class="b pri" id="rc">Проверить</button></div>';
    const fin = (good, kind) => {
      grade(s.id, good); if(good) ok++;
      $('#rres').innerHTML = '<div class="res ' + (good ? 'ok' : 'no') + '">' + (good ? 'Верно ✓' : (kind === 'tone' ? 'Буквы верные, тоны нет ✗' : 'Неверно ✗')) + '</div><div class="card">' + sentHP(s) + '<div class="rr">' + esc(s.rr) + '</div><button class="play" id="rp">🔊</button></div>' + whyFor(s.hz);
      $('#rp').onclick = () => playItem(s); playItem(s);
      $('.row:last-of-type').innerHTML = '<button class="b pri" id="rn">Дальше ▶</button>'; $('#rn').onclick = () => { i++; show(); };
    };
    $('#rc').onclick = () => { const r = checkPy(s, $('#ri').value); fin(r === 'ok', r); };
    $('#ri').onkeydown = e => { if(e.key === 'Enter') $('#rc').click(); };
    $('#rh').onclick = () => { $('#rres').innerHTML = '<div class="card" style="margin-top:8px">' + sentHP(s) + '</div>'; };
  };
  show();
}
function stQA(box){
  const t = st.ttopic || 1, from = st.tcum ? 1 : t; const L = QAS.filter(q => q.t >= from && q.t <= t);
  if(!L.length){ box.innerHTML = '<p class="small">Для этого топика вопросы СГУ не внесены (страница вопросов не просмотрена).</p>'; return; }
  let i = 0, ok = 0;
  const show = () => {
    if(i >= L.length){ box.innerHTML = '<div class="res ' + (ok === L.length ? 'ok' : 'mid') + '">Отвечено верно: ' + ok + ' из ' + L.length + '</div><div class="row"><button class="b pri" id="again">Ещё раз</button></div>'; saveBest('qa', ok, L.length); $('#again').onclick = () => stQA(box); return; }
    const q = L[i];
    box.innerHTML = '<div class="lbl">Топик ' + q.t + ', СГУ с.' + SGU[q.t] + ', вопрос ' + q.n + ' · ' + (i + 1) + ' из ' + L.length + '</div><div class="card"><div class="sent hz m">' + esc(q.hz) + '</div><div class="ru">' + esc(q.ru) + '</div><button class="play" id="qp">🔊</button><input type="text" id="qi" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="ответ пиньинем: wo3 you3 liang3 ge4 ..." style="margin-top:6px"></div><div id="qres"></div><div class="row"><button class="b" id="qs">Показать ответ</button><button class="b pri" id="qc">Проверить</button></div>';
    $('#qp').onclick = () => playAudio(q.id, q.hz); playAudio(q.id, q.hz);
    const reveal = (good, kind, skipped) => {
      if(!skipped){ if(good) ok++; }
      $('#qres').innerHTML = (skipped ? '' : '<div class="res ' + (good ? 'ok' : 'no') + '">' + (good ? 'Верно ✓' : (kind === 'tone' ? 'Буквы верные, тоны нет ✗' : 'Не совпало с эталонами ✗')) + '</div>') +
        '<div class="card" style="margin-top:6px;text-align:left"><div class="lbl">Подходящие ответы (по тексту):</div>' + q.ans.map(a => '<div style="margin-bottom:8px"><span class="hz" style="font-size:26px">' + esc(a.hz) + '</span><div class="py" style="font-size:16px">' + esc(a.py) + '</div><div class="rr">' + esc(a.rr) + '</div></div>').join('') + (q.note ? '<div class="note">' + esc(q.note) + '</div>' : '') + '<button class="play" id="ap">🔊</button></div>';
      $('#ap').onclick = () => playAudio(q.aid, q.ans[0].hz);
      $('.row:last-of-type').innerHTML = '<button class="b pri" id="qn">Дальше ▶</button>'; $('#qn').onclick = () => { i++; show(); };
    };
    $('#qc').onclick = () => {
      const v = $('#qi').value;
      if(/[一-鿿]/.test(v)){ const u = [...v].filter(c => !'，。、！？；：,.!? '.includes(c)).join(''); const g = q.ans.some(a => a.tokens.join('') === u); reveal(g, g ? null : 'bad'); return; }
      let best = 'bad'; q.ans.forEach(a => { const r = checkPy(a, v); if(r === 'ok') best = 'ok'; else if(r === 'tone' && best !== 'ok') best = 'tone'; });
      reveal(best === 'ok', best);
    };
    $('#qi').onkeydown = e => { if(e.key === 'Enter') $('#qc').click(); };
    $('#qs').onclick = () => reveal(false, null, true);
  };
  show();
}

