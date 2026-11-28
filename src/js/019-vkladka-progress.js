/* ===== вкладка «Прогресс» ===== */
function barHTML(s){
  const pc = x => (100 * x / s.n).toFixed(1) + '%';
  return '<div class="bar"><i style="width:' + pc(s.kn) + ';background:var(--good)"></i><i style="width:' + pc(s.lrn) + ';background:var(--warn)"></i></div>';
}
function viewStats0(){
  const rows = [];
  for(let L = 1; L <= NL; L++){
    const a = stat(CHARS.filter(c => c.L === L)), b = stat(WORD_DECK.filter(w => w.L === L));
    rows.push('<tr><td>Урок ' + L + (L > 8 ? '*' : '') + '</td><td>' + a.kn + '/' + a.n + '</td><td>' + b.kn + '/' + b.n + '</td></tr>');
  }
  const sc = stat(CHARS.filter(c => c.core)), sw = stat(WORD_DECK.filter(w => w.core)), ss = stat(SENTS.filter(s => s.core));
  view.innerHTML =
    '<div class="card" style="text-align:left"><b>Основной курс (уроки 1–8, топики 1–3)</b>' +
    '<div class="lbl" style="margin-top:8px">Знаки: выучено ' + sc.kn + ', в процессе ' + sc.lrn + ', новых ' + sc.nw + ' из ' + sc.n + '</div>' + barHTML(sc) +
    '<div class="lbl" style="margin-top:8px">Слова: выучено ' + sw.kn + ', в процессе ' + sw.lrn + ', новых ' + sw.nw + ' из ' + sw.n + '</div>' + barHTML(sw) +
    '<div class="lbl" style="margin-top:8px">Предложения: выучено ' + ss.kn + ', в процессе ' + ss.lrn + ', новых ' + ss.nw + ' из ' + ss.n + '</div>' + barHTML(ss) +
    '<p class="small">«Выучено» = верные ответы подряд до 3-й коробки повторения (3 успешных повтора).</p></div>' +
    '<div class="card" style="text-align:left;margin-top:10px"><table><tr><th></th><th>Знаки</th><th>Слова</th></tr>' + rows.join('') + '</table><p class="small">* необязательная часть (уроки 9–10, топики 4–5)</p></div>' +
    '<div class="card" style="text-align:left;margin-top:10px"><b>Звук без интернета</b><p class="small">Скачает три набора записей выбранного голоса (около ' + packMB66() + ' МБ), только по Wi-Fi. Потом звук работает без сети.</p><div class="row"><button class="b" id="dlpk">Скачать звук</button></div><div id="dlst" class="small"></div></div>' +
    '<div class="card" style="text-align:left;margin-top:10px"><b>Проверка звука</b><p class="small">Если звука нет — нажми и пришли мне строку результата.</p><div class="row"><button class="b" id="dg">Проверить звук</button></div><div id="dgr" class="small"></div></div>' +
    '<div class="card" style="text-align:left;margin-top:10px"><b>Сохранение прогресса</b><p class="small">Браузер может сбросить данные. Скопируй код и вставь обратно, если прогресс пропал.</p><textarea id="code" readonly></textarea>' +
    '<div class="row"><button class="b" id="exp">Показать код</button><button class="b" id="imp">Загрузить из поля</button></div><div id="msg" class="small"></div>' +
    '<div class="row"><button class="b" id="rst">Сбросить прогресс</button></div></div>';
  $('#exp').onclick = () => { const t = $('#code'); t.readOnly = false; t.value = btoa(unescape(encodeURIComponent(JSON.stringify({ v: 2, prog: st.prog, pt: st.pt || {}, pp: st.pp || {}, xp: st.xp || 0, sk: st.sk || null, wr: st.wr || {}, wl: st.wl || {}, tp: st.tp || {}, tl: st.tl || {} })))); t.select(); try{ navigator.clipboard.writeText(t.value).then(() => $('#msg').textContent = 'Скопировано.', () => $('#msg').textContent = 'Выдели и скопируй текст вручную.'); }catch(e){ $('#msg').textContent = 'Выдели и скопируй текст вручную.'; } };
  $('#imp').onclick = () => {
    const t = $('#code'); t.readOnly = false;
    try{
      const raw = t.value.trim(); if(raw.length > 600000 || !/^[A-Za-z0-9+/=]+$/.test(raw)) throw 0;
      const o = JSON.parse(decodeURIComponent(escape(atob(raw))));
      const c = cleanState(o && o.v === 2 ? o : { prog: o });   // старый код (только прогресс) тоже принимается
      if(!c.prog || !Object.keys(c.prog).length) throw 0;
      ['prog', 'pt', 'pp', 'xp', 'sk', 'wr', 'wl', 'tp', 'tl'].forEach(k => { if(c[k] !== undefined) st[k] = c[k]; });
      save(); $('#msg').textContent = 'Загружено.'; setTimeout(viewStats, 600);
    }catch(e){ $('#msg').textContent = 'Код не распознан: вставь его целиком в поле выше.'; }
  };
  $('#dg').onclick = () => { const o = $('#dgr'); o.textContent = 'проверяю…'; const sp = curSpeed(); loadBin(sp).then(b => { const id = 'w001'; return blobUrl(sp, id).then(u => { const a = new Audio(u); return new Promise(res => { a.onloadedmetadata = () => res('набор ' + sp + ': ' + Math.round(b.byteLength / 1024) + ' КБ, запись ' + id + ' ' + a.duration.toFixed(2) + ' с — ЗВУК ЕСТЬ'); a.onerror = () => res('набор загружен (' + Math.round(b.byteLength / 1024) + ' КБ), но браузер не открыл запись'); setTimeout(() => res('набор загружен, метаданные не пришли'), 4000); }); }); }).then(t => o.textContent = t + (zhVoice ? ' · голос браузера есть' : ' · голоса браузера нет'), e => o.textContent = 'НЕ загрузился: ' + e.message); };
  let armed = false;
  // site53: перед сбросом снимок в localStorage (hz5undo); кнопка «Отменить» возвращает прогресс (и пересылает его в облако как более новое состояние)
  $('#rst').onclick = () => {
    if(!armed){ armed = true; $('#rst').textContent = 'Нажми ещё раз — удалить всё'; return; }
    const uid0 = (typeof rUser === 'function' && rUser() || {}).uid || '';
    if(Object.keys(st.prog || {}).length || st.xp || (st.sk && st.sk.n)) try{ localStorage.setItem('hz5undo', JSON.stringify({ u: uid0, t: Date.now(), d: { prog: st.prog, pt: st.pt, pp: st.pp, xp: st.xp, sk: st.sk, wr: st.wr, wl: st.wl, tp: st.tp, tl: st.tl, err: st.err } })); }catch(e){}
    st.prog = {}; st.pt = {}; st.pp = {}; st.xp = 0; st.sk = null; st.wr = {}; st.wl = {}; st.tp = {}; st.tl = {}; delete st.err; delete st.errx; st.reset = Date.now(); try{ localStorage.removeItem('hz5rs'); }catch(e){} save(); viewStats();   // site44: st.reset — метка для слияния с облаком
    undoBar();
  };
  undoBar();
  function undoBar(){
    let u = null; try{ u = JSON.parse(localStorage.getItem('hz5undo') || 'null'); }catch(e){}
    const uidNow = (typeof rUser === 'function' && rUser() || {}).uid || '';
    if(!u || Date.now() - u.t > 600000 || (u.u || '') !== uidNow) return;   // отмена доступна 10 минут и только в том же аккаунте
    const m = $('#msg'); if(!m) return;
    m.innerHTML = 'Прогресс сброшен. <button class="b" id="undoRst">Отменить сброс</button>';
    // site53: отмена СЛИВАЕТ снимок с тем, что сделано после сброса (карточка слова — та, что повторялась позже; xp складываются; серия — большая)
    $('#undoRst').onclick = () => {
      const d = u.d || {};
      Object.keys(d.prog || {}).forEach(id => { const c = st.prog[id]; if(!c || (d.prog[id].lr || 0) > (c.lr || 0)) st.prog[id] = d.prog[id]; });
      ['pt', 'pp', 'wr', 'wl', 'tp', 'tl'].forEach(k => { st[k] = Object.assign({}, d[k] || {}, st[k] || {}); });
      st.xp = (st.xp || 0) + (d.xp || 0);
      { const e = cleanErr(d.err); if(Object.keys(e).length) st.err = trimErr(Object.assign(e, st.err || {})); }   // site56
      if(d.sk && (!st.sk || dayNum57(d.sk.d) > dayNum57(st.sk.d) || (dayNum57(d.sk.d) === dayNum57(st.sk.d) && (d.sk.n || 0) > (st.sk.n || 0)))) st.sk = d.sk;   // аудит 1.5: сравниваем даты, а не только длину серии
      st.reset = Date.now(); try{ localStorage.removeItem('hz5undo'); }catch(e){} save(); toast('Прогресс возвращён'); viewStats();
    };
  }
  // site53: скачать три набора звука целиком (обычный запрос без Range — воркер кладёт файл в кэш); состояние берём из кэша
  const dlst = () => { const e = $('#dlst'); if(!e) return null; return e; };
  if(window.caches){ Promise.all(dlKeys65().map(sp => caches.match(packUrl(sp)))).then(r => { const k = r.filter(Boolean).length, e = dlst(); if(e) e.textContent = k === r.length ? 'Скачано: все ' + r.length + ' наборов голоса, звук работает без сети.' : (k ? 'Скачано наборов: ' + k + ' из ' + r.length + '.' : 'Пока не скачано.'); }).catch(() => {}); }
  $('#dlpk').onclick = async () => {
    const e = dlst(), b = $('#dlpk'), ks = dlKeys65(); b.disabled = true; let ok = 0;
    for(const sp of ks){
      e.textContent = 'Скачиваю набор ' + (ok + 1) + ' из ' + ks.length + '…';
      try{ const r = await fetch(packUrl(sp)); if(!r.ok) throw 0; await r.arrayBuffer(); ok++; }catch(x){ break; }
    }
    b.disabled = false;
    // «Готово» только если все файлы реально лежат в кэше (воркер мог не взять страницу, места могло не хватить)
    if(ok === ks.length){ try{ const r = await Promise.all(ks.map(sp => caches.match(packUrl(sp)))); ok = r.filter(Boolean).length; }catch(x){ ok = 0; } }
    e.textContent = ok === ks.length ? 'Готово: все ' + ks.length + ' наборов голоса скачаны, звук работает без сети.' : 'Не получилось сохранить (сохранено ' + ok + ' из ' + ks.length + '). Проверь интернет и место на телефоне, нажми снова.';
  };
}

