/* ---------- хард: N попыток, никаких подсказок; знаки узнаём по рисунку ---------- */
function wlHardStart(n, K){ WL.run = null; WL.hard = { n, K, i: 0, att: [], before: wlCount(wlAll().map(c => c.id)) }; wlHardShow(); }
function wlHardShow(){
  wlKill();
  const H = WL.hard, strokes = [], used = H.att.length;
  view.onclick = null;
  view.innerHTML = '<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><button class="b" id="wlx" aria-label="Выйти" style="padding:6px 12px">✕</button><div style="flex:1;min-width:0"><div class="lbl" style="margin:0">Хард · попытка ' + (used + 1) + ' из ' + H.n + ' · осталось ' + (H.n - used) + '</div><div class="bar" style="margin-top:4px"><i style="width:' + Math.round(used / H.n * 100) + '%;background:var(--acc)"></i></div></div></div>' +
    '<div class="card" style="padding:10px 14px"><div class="ru" style="margin:0;font-size:16px;text-align:center">Пиши любой знак, который помнишь. Подсказок нет.</div></div>' +
    '<div class="pad write wlpad' + wlPaperCls() + '" id="wlpad"><svg class="wlsvg" id="wlsvg" viewBox="0 0 1024 1024" aria-label="Поле для письма"><g id="wlg"></g></svg></div>' + wlPaperRow() +
    '<div class="row"><button class="b" id="wlundo">↶ Черта</button><button class="b" id="wlclr">Стереть</button></div>' +
    '<div class="row wlact"><button class="b" id="wlend">Больше не знаю — закончить</button><button class="b pri" id="wlnxh">Следующий знак ▶</button></div>';
  wlBindPad(strokes); wlPaperBind();
  $('#wlx').onclick = () => { WL.hard = null; viewWList(); };
  const push = () => { if(strokes.length) H.att.push(strokes.map(s => s.map(q => [Math.round(q[0]), Math.round(q[1])]))); };
  $('#wlnxh').onclick = () => { if(!strokes.length) return toast('Напиши знак или нажми «Больше не знаю»'); push(); H.att.length >= H.n ? wlHardFinish() : wlHardShow(); };
  $('#wlend').onclick = () => { push(); H.att.length ? wlHardFinish() : (WL.hard = null, viewWList()); };
}
async function wlHardFinish(){
  const H = WL.hard, cands = wlAll().map(c => ({ c, ref: wlRef(c) })), out = [];
  for(let k = 0; k < H.att.length; k++){
    view.innerHTML = '<div class="card"><div class="lbl">Проверяю рисунки</div><div class="wlbig"><b>' + (k + 1) + '</b> из ' + H.att.length + '</div></div>';
    await new Promise(r => setTimeout(r, 0));
    const u = H.att[k]; let ok = null, near = null;
    cands.forEach(o => {
      if(Math.abs(o.ref.length - u.length) > 2) return;
      const r = wmCompare(u, o.ref), bad = r.missing.length + r.extra.length;
      if(r.ok && (!ok || r.score < ok.r.score)) ok = { c: o.c, r };
      if(r.pairs.length >= Math.max(1, Math.ceil(o.ref.length / 2)) && (!near || bad < near.bad || (bad === near.bad && r.score < near.r.score))) near = { c: o.c, r, bad };   // «похоже» — только если совпала хотя бы половина черт знака
    });
    out.push({ u, ok, near: !ok && near && near.bad <= 2 ? near : null });
  }
  const seen = new Set();
  out.forEach(o => { if(o.ok){ o.dup = seen.has(o.ok.c.id); seen.add(o.ok.c.id); } });
  seen.forEach(id => wlMark(id, true));          // узнанный без подсказок знак — самый честный зачёт «пишу по памяти»
  H.out = out; H.seen = [...seen]; wlHardResult();
}
function wlHardResult(){
  const H = WL.hard, out = H.out, distinct = H.seen.length, dup = out.filter(o => o.dup).length, unk = out.filter(o => !o.ok).length;
  const pool = wlPool(H.K), inPool = H.seen.filter(id => cById[id].L <= H.K).length, all = wlAll(), now = wlCount(all.map(c => c.id));
  const ms = wlMilestones(), crossed = ms.filter(v => H.before < v && now >= v).pop();
  const left = pool.filter(c => !H.seen.includes(c.id));
  const thumb = (o, c, res) => '<svg class="wlthumb" viewBox="0 0 1024 1024">' + wlCmpSVG(c, res, false, true) + '</svg>';
  view.onclick = null;
  view.innerHTML = '<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><button class="b" id="wlx" aria-label="Выйти" style="padding:6px 12px">✕</button><div class="lbl" style="margin:0">Хард · итог</div></div>' +
    '<div class="card"><div class="lbl">Написано верно, разных знаков</div><div class="wlbig"><b>' + distinct + '</b> из ' + H.n + ' попыток</div>' +
      '<div class="small" style="margin-top:6px">Использовано попыток: ' + out.length + ' (осталось ' + (H.n - out.length) + '). Из них: узнано ' + (out.length - unk) + ', повторов ' + dup + ', не узнано ' + unk + '.</div>' +
      '<div class="small">Из уроков 1–' + H.K + ': ' + inPool + ' из ' + pool.length + ' знаков (' + inPool + ' ÷ ' + pool.length + ' × 100 = ' + Math.round(inPool / Math.max(1, pool.length) * 100) + '%).</div>' +
      '<div class="small" style="margin-top:6px">Пишу по памяти верно: ' + H.before + ' → ' + now + ' из ' + all.length + '</div>' +
      (crossed ? '<div class="res ok">🎉 Рубеж ' + crossed + ' взят: ' + now + ' знаков пишешь по памяти</div>' : '') + '</div>' +
    (distinct ? '<div class="card" style="text-align:left;margin-top:12px"><div class="lbl">Узнал верно (' + distinct + ')</div><div class="wlhz big">' + H.seen.map(id => '<span class="s-ok" title="' + esc(cById[id].ru) + '">' + esc(cById[id].hz) + '<small>' + esc(cById[id].py) + '</small></span>').join('') + '</div></div>' : '') +
    (unk ? '<div class="card" style="text-align:left;margin-top:12px"><div class="lbl">Не узнал (' + unk + ')</div>' + out.filter(o => !o.ok).map(o => {
      const n = o.near, c = n && n.c, ref = c && wlRef(c), res = n && n.r;
      const why = !n ? 'Не похоже ни на один знак курса.' : 'Похоже на ' + c.hz + ' (' + c.py + ', ' + c.ru + ')' + (res.missing.length ? ': не хватает черт ' + res.missing.map(j => '№ ' + (j + 1)).join(', ') : '') + (res.extra.length ? (res.missing.length ? '; ' : ': ') + 'лишних черт ' + res.extra.length : '') + '.';
      return '<div class="wlun">' + (n ? thumb(o, c, res) : '<svg class="wlthumb" viewBox="0 0 1024 1024">' + o.u.map(p => '<path class="wlu" d="' + wlD(p) + '"/>').join('') + '</svg>') + '<div class="small" style="flex:1">' + esc(why) + '</div></div>'; }).join('') + '</div>' : '') +
    (left.length ? '<div class="card" style="text-align:left;margin-top:12px"><div class="lbl">Не вспомнил из уроков 1–' + H.K + ' (' + left.length + ')</div><div class="wlhz big">' + left.map(c => '<span class="s-new">' + esc(c.hz) + '<small>' + esc(c.py) + '</small></span>').join('') + '</div></div>' : '<div class="res ok">Вспомнил все знаки выбранных уроков</div>') +
    (left.length ? '<div class="row"><button class="b pri" id="wlfix" style="flex:1">▶ Учить невспомненные (' + Math.min(WLN, left.length) + ')</button></div>' : '') +
    '<div class="row"><button class="b" id="wlagainh" style="flex:1">↻ Хард ещё раз</button></div><div class="row"><button class="b" id="wlmenu" style="flex:1">К спискам</button></div>';
  $('#wlx').onclick = $('#wlmenu').onclick = () => { WL.hard = null; viewWList(); };
  $('#wlagainh').onclick = () => wlHardStart(H.n, H.K);
  const fx = $('#wlfix'); if(fx) fx.onclick = () => { const L = left.slice(0, WLN); WL.hard = null; wlStart('Невспомненные', L, { keep: true }); };
}
/*WL-UI-END*/

