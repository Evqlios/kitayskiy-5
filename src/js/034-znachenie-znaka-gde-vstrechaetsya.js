/* ---------- Значение знака + где встречается ---------- */
function meaningHTML(c){
  const L = LIT[c.hz];
  let h = '<div class="box mean"><h3>Значение знака отдельно</h3><div class="mm">' + esc(L ? L.m : c.ru) + '</div>';
  if(L){
    h += '<div class="mi">' + esc(L.inb) + '</div>';
    if(L.ex.length) h += '<div class="mx">Вне учебника, для понимания (CC-CEDICT): ' + L.ex.map(e => '<b>' + esc(e[0]) + '</b> ' + esc(e[1]) + ' — ' + esc(e[2])).join(' · ') + '</div>';
  } else if(c.note){
    h += '<div class="mi">' + esc(c.note) + '</div>';
  }
  return h + '</div>';
}
function wordRow(w, sub){
  return '<div class="crow" data-open="' + w.id + '"><button class="pl" data-pl="' + w.id + '" aria-label="Звук">🔊</button><div class="cm"><div class="chz">' + (sub ? hl(w.hz, sub) : esc(w.hz)) + '</div><div class="cpy">' + esc(w.disp) + '</div><div class="cru">' + esc(w.ru) + '</div><div class="csr">Урок ' + w.L + (w.p ? ' · учебник с.' + w.p : '') + (w.kind === 'name' ? ' · имя' : '') + '</div></div><span class="go">›</span></div>';
}
function sentRow(s, sub){
  return '<div class="crow" data-open="' + s.id + '"><button class="pl" data-pl="' + s.id + '" aria-label="Звук">🔊</button><div class="cm"><div class="chz sent">' + hl(s.hz, sub) + '</div><div class="cpy">' + esc(s.py) + '</div><div class="cru">' + esc(s.ru) + '</div><div class="csr">' + esc(s.src) + '</div></div><span class="go">›</span></div>';
}
function listBox(title, rows, more){
  if(!rows.length) return '';
  return '<div class="box"><h3>' + title + '</h3>' + rows.join('') + (more > 0 ? '<div class="small" style="padding-top:6px">и ещё ' + more + ' — см. вкладку «Топики»</div>' : '') + '</div>';
}
function ctxHTML(it, o){
  o = o || {};
  if(it.tokens) return '';
  let h = '';
  if(isChar(it)){
    h += meaningHTML(it);
    const ws = WORDS.filter(w => w.hz !== it.hz && w.hz.includes(it.hz));
    h += listBox('Слова со знаком ' + esc(it.hz), ws.slice(0, 10).map(w => wordRow(w, it.hz)), ws.length - 10);
    const ss = SENTS.filter(s => !s.dup && s.hz.includes(it.hz));
    h += listBox('Предложения учебника со знаком ' + esc(it.hz), ss.slice(0, 6).map(s => sentRow(s, it.hz)), ss.length - 6);
  } else {
    if(it.hz.length > 1){
      h += '<div class="box"><h3>Из чего состоит</h3>' + [...it.hz].map(ch => { const c = cByHz[ch]; return c ? '<div class="crow" data-open="' + c.id + '"><div class="cm"><div class="chz">' + esc(ch) + ' <span class="cpy" style="display:inline">' + esc(c.py) + '</span></div><div class="cru">' + esc(LIT[ch] ? LIT[ch].m : c.ru) + '</div></div><span class="go">›</span></div>' : ''; }).join('') + '</div>';
    }
    const ss = SENTS.filter(s => !s.dup && (s.tokens.includes(it.hz) || (it.hz.length > 1 && s.hz.includes(it.hz))));
    h += listBox('Где встречается (предложения учебника)', ss.slice(0, 6).map(s => sentRow(s, it.hz)), ss.length - 6);
    if(!ss.length) h += '<div class="box"><h3>Где встречается</h3><div class="small">В готовых предложениях учебника это слово не стоит отдельно — смотри слова и знаки выше.</div></div>';
  }
  if(!h) return '';
  return o.fold ? '<details class="ctxd"><summary>▾ Где встречается и значение знака</summary><div class="ctx">' + h + '</div></details>' : '<div class="ctx">' + h + '</div>';
}

