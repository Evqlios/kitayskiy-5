/* ---------- разбор результата ---------- */
function wlResult(c, res, raw){
  wlKill();
  const R = WL.run, id = c.id, d = HWDATA[c.hz], n = d.strokes.length, ref = wlRef(c), skipped = !res;
  if(skipped) res = { ok: false, pairs: [], missing: ref.map((_, j) => j), extra: [], dir: [], loose: [], seq: [], seqOk: true, strokes: [] };
  const clean = res.ok && res.seqOk && !res.dir.length && !res.loose.length && !(res.split || []).length && !(res.merged || []).length;
  if(!R.retry && !R.first[id]){ R.first[id] = { ok: res.ok, clean, skipped, order: res.ok && !res.seqOk }; wlMark(id, res.ok); }
  const good = res.pairs.filter(p => !p.loose).length, num = j => '№ ' + (j + 1);
  const msgs = [];
  raw = raw || [];
  if(!skipped && res.missing.length) msgs.push(['bad', 'Не хватает черт: ' + res.missing.map(num).join(', ') + ' (из ' + n + '). Они показаны красным пунктирным контуром: цифра — номер черты по порядку, стрелка — куда её вести.']);
  if(res.extra.length) msgs.push(['warn', 'Лишних черт: ' + res.extra.length + ' (оранжевая пунктирная линия). В этом знаке такой черты нет.']);
  if(res.loose.length) msgs.push(['blue', 'На месте, но криво или сдвинуто: ' + res.loose.map(num).join(', ') + '. Засчитано, но к чётким чертам стоит присмотреться.']);
  if(res.dir.length) msgs.push(['blue', 'Черта идёт не в ту сторону: ' + res.dir.map(p => num(p.j)).join(', ') + '. Синий кружок — откуда её начинают, тёмная стрелка — куда вести.']);
  if((res.split || []).length) msgs.push(['blue', 'Черта ' + res.split.map(num).join(', ') + ' написана в два касания — засчитано. Лучше вести её одним движением.']);
  if((res.merged || []).length) msgs.push(['blue', 'Черты ' + res.merged.map(m => '№ ' + (m[0] + 1) + ' и № ' + (m[1] + 1)).join('; ') + ' написаны одним движением — засчитано. По правилам их пишут раздельно.']);
  if((res.ignored || []).length) msgs.push(['blue', 'Случайное касание экрана (' + res.ignored.length + ') проигнорировано.']);
  if(!res.seqOk){ const s = res.seq.map(j => j + 1), r = s.slice().sort((a, b) => a - b); msgs.push(['warn', 'Порядок черт нарушен: у тебя ' + s.join(' → ') + ', нужно ' + r.join(' → ') + '. На зачёт знака не влияет, но порядок помогает писать быстро и ровно.']); }
  const head = skipped ? 'Не помню — вот как пишется' : res.ok ? (clean ? '🎉 Верно: все ' + n + ' черт на месте' : '✓ Верно: все ' + n + ' черт на месте') : '✗ Не совпало: верных черт ' + good + ' из ' + n;
  view.onclick = null;
  view.innerHTML = wlHead(R) + wlPromptHTML(c, true) +
    '<div class="banner ' + (res.ok ? 'good' : 'bad') + '">' + head + '</div>' +
    '<div class="pad wlpad ' + (res.ok ? 'good' : 'bad') + wlPaperCls() + '" id="wlpad">' +
      (skipped ? '' : '<svg class="wlsvg cmp" data-v="cmp" viewBox="0 0 1024 1024" aria-label="Сравнение с эталоном">' + wlCmpSVG(c, res, false) + '</svg><svg class="wlsvg" data-v="mine" viewBox="0 0 1024 1024" style="display:none" aria-label="Как написано тобой">' + wlMineSVG(raw) + '</svg>') +
      '<svg class="wlsvg" data-v="ref" viewBox="0 0 1024 1024"' + (skipped ? '' : ' style="display:none"') + ' aria-label="Эталон">' + wlRefSVG(c) + '</svg><div id="wlhw" style="position:absolute;inset:0;display:none"></div></div>' +
    '<div class="small" id="wlhint" style="text-align:center;margin-top:8px;display:' + (skipped ? 'block' : 'none') + '">Нажми на знак — покажу, как его писать</div>' +
    (skipped ? '' : '<div class="seg wlview" role="group" aria-label="Что показать"><button data-v="cmp" class="on">Сравнение</button><button data-v="mine">Моё</button><button data-v="ref">Эталон</button></div>') + wlPaperRow() +
    (skipped ? '' : '<div class="wlkey" id="wlkey"><span><i class="wkk ok"></i>твоя черта верна</span><span><i class="wkk nt"></i>неточно</span><span><i class="wkk ex"></i>лишняя</span><span><i class="wkk ms"></i>пропущена (контур)</span></div>') +
    (res.ok && msgs.length ? '<div class="small" style="margin:10px 4px 0">Подсказки (на зачёт знака не влияют):</div>' : '') +
    msgs.map(([k, t]) => '<div class="wlmsg ' + k + '">' + esc(t) + '</div>').join('') +
    (!res.ok && !skipped && !(R.first[id] || {}).ov && !R.retry ? '<div class="row"><button class="b" id="wlown" style="flex:1">Это верно — засчитать</button></div><p class="small" style="text-align:center;margin:4px 0 0">Если сайт ошибся (например, знак другого начертания) — засчитай сам.</p>' : '') +
    '<div class="row wlact"><button class="b" id="wlagain">↻ Ещё раз</button><button class="b pri" id="wlnext">' + (R.i + 1 >= R.ids.length ? 'Итог ▶' : 'Дальше ▶') + '</button></div>';
  bindPlay(c); $('#wlx').onclick = () => { WL.run = null; toast('Результаты сохранены'); viewWList(); };
  wlPaperBind();
  const hw = $('#wlhw'), padEl = $('#wlpad'); let hwOn = false, hwW = null, view0 = skipped ? 'ref' : 'cmp';
  const stopAnim = () => { hwOn = false; const w = hwW; hwW = null; if(w){ try{ w.hideCharacter({ duration: 0 }); }catch(e){} } };   // обрывает текущий показ и цикл
  const setView = v => {                           // три вида: сравнение / как нарисовано / эталон (чистый знак)
    stopAnim(); view0 = v; hw.style.display = 'none'; padEl.style.cursor = v === 'ref' ? 'pointer' : '';
    document.querySelectorAll('#wlpad svg[data-v]').forEach(e => { e.style.display = e.dataset.v === v ? '' : 'none'; });
    document.querySelectorAll('.wlview button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); const k = $('#wlkey'); if(k) k.style.display = v === 'cmp' ? '' : 'none'; $('#wlhint').style.display = v === 'ref' ? 'block' : 'none'; $('#wlhint').textContent = 'Нажми на знак — покажу, как его писать';
  };
  document.querySelectorAll('.wlview button').forEach(b => { b.onclick = () => setView(b.dataset.v); });
  padEl.style.cursor = skipped ? 'pointer' : '';
  padEl.onclick = () => {                          // нажатие на эталон — анимация «как писать»; ещё раз — обратно к чистому знаку
    if(hwOn) return setView('ref');
    if(view0 !== 'ref' || !window.HanziWriter) return;
    hwOn = true; WL.stopAnim = stopAnim; document.querySelectorAll('#wlpad svg[data-v]').forEach(e => { e.style.display = 'none'; }); hw.style.display = ''; hw.innerHTML = ''; $('#wlhint').textContent = 'Нажми ещё раз — вернуться к знаку';
    const W = padEl.clientWidth || 300, ink = getComputedStyle(padEl).getPropertyValue('--ink').trim() || '#000';
    hwW = HanziWriter.create(hw, c.hz, { width: W, height: W, padding: Math.round(W * .07), showOutline: true, showCharacter: false, strokeColor: ink, outlineColor: '#b8ab92', highlightColor: '#c23a2e', strokeAnimationSpeed: 1.1, delayBetweenStrokes: 250, charDataLoader: (ch, ok) => ok(HWDATA[ch]) });
    const loop = () => { if(!hwOn || !hwW) return; if(!hw.isConnected) return stopAnim(); hwW.animateCharacter({ onComplete: () => setTimeout(() => { if(hwOn && hwW && hw.isConnected){ hwW.hideCharacter({ duration: 0 }); loop(); } else stopAnim(); }, 1200) }); };
    hwW.hideCharacter({ duration: 0 }); loop();
  };
  $('#wlagain').onclick = () => { R.retry = true; wlShow(); };
  const own = $('#wlown'); if(own) own.onclick = () => {
    const o = wlStore()[id]; if(o){ o.k = Math.min(9999, (o.k || 0) + 1); o.l = Math.max(Date.now(), (o.f || 0) + 1); } if(R.first[id]){ R.first[id].ok = true; R.first[id].ov = true; } save(); toast('Засчитано: знак ' + c.hz); own.disabled = true; own.textContent = 'Засчитано ✓';
  };
  $('#wlnext').onclick = () => { R.retry = false; R.i++; R.i >= R.ids.length ? wlSummary() : wlShow(); };
}

