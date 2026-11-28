/* ---------- итог занятия ---------- */
function wlSummary(){
  wlKill();
  const R = WL.run, n = R.ids.length, f = R.ids.map(id => R.first[id] || { ok: false }), okN = f.filter(x => x.ok).length, pct = Math.round(okN / n * 100);
  const wrong = R.ids.filter((id, i) => !f[i].ok), ordN = f.filter(x => x.order).length, ms = wlMilestones(), now = wlCount(wlAll().map(c => c.id));
  const crossed = ms.filter(v => R.before < v && now >= v).pop();
  view.onclick = null;
  view.innerHTML = wlHead(Object.assign({}, R, { i: n })) +
    '<div class="card"><div class="lbl">Итог: ' + esc(R.name) + '</div><div class="wlbig"><b>' + okN + '</b> из ' + n + '</div>' +
      '<div class="small">С первой попытки: ' + okN + ' ÷ ' + n + ' × 100 = ' + pct + '%' + (f.some(x => x.ov) ? ' (с учётом засчитанных вручную)' : '') + '</div>' +
      '<div class="small" style="margin-top:6px">Пишу по памяти верно: ' + R.before + ' → ' + now + ' из ' + wlAll().length + '</div>' +
      (crossed ? '<div class="res ok">🎉 Рубеж ' + crossed + ' взят: ' + now + ' знаков пишешь по памяти</div>' : '') +
      (ordN ? '<div class="small" style="margin-top:6px">Порядок черт нарушен у ' + ordN + ' ' + plural7(ordN, 'знака', 'знаков', 'знаков') + ' (форма верная).</div>' : '') + '</div>' +
    (wrong.length ? '<div class="card" style="text-align:left;margin-top:12px"><div class="lbl">Ошибки (' + wrong.length + ')</div><div class="wlhz big">' + wrong.map(id => '<span class="s-bad" title="' + esc(cById[id].py + ' — ' + cById[id].ru) + '">' + esc(cById[id].hz) + '<small>' + esc(cById[id].py) + '</small></span>').join('') + '</div></div>' : '<div class="res ok">Ни одной ошибки</div>') +
    (wrong.length ? '<div class="row"><button class="b pri" id="wlrep" style="flex:1">↻ Повторить ошибки (' + wrong.length + ')</button></div>' : '') +
    '<div class="row"><button class="b" id="wlmenu" style="flex:1">К спискам</button></div>';
  $('#wlx').onclick = $('#wlmenu').onclick = () => { WL.run = null; viewWList(); };
  const rep = $('#wlrep'); if(rep) rep.onclick = () => wlStart('Ошибки', wrong.map(id => cById[id]), { keep: true });
}

