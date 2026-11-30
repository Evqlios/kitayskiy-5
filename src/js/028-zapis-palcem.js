/* ---------- запись пальцем ---------- */
/* Значение знака для подсказки в списках. У знаков из имён и иностранных слов в словаре стоит только «в транскрипции имён» — по этому нельзя понять,
   какой знак писать. Поэтому для них добавляем пиньинь и примеры из учебника: слова и имена, где встречается знак (сам знак в примере заменён чёрточкой «＿»,
   пока идёт письмо; на экране результата показывается целиком). */
const wlNameOnly = c => /транскрипц/i.test(c.ru || '');
function wlRuHTML(c, reveal){
  if(!wlNameOnly(c)) return esc(c.ru);
  const mask = t => reveal ? t : String(t).split(c.hz).join('＿');
  let h = esc(mask(c.ru));
  let ex = WORDS.filter(w => w.hz.length > 1 && w.hz.includes(c.hz)).slice(0, 2).map(w => '«' + esc(mask(w.hz)) + '» ' + esc(w.disp || w.py) + (w.ru ? ' — ' + esc(w.ru) : ''));
  if(!ex.length) ex = SENTS.filter(x => !x.dup && x.hz.includes(c.hz)).slice(0, 1).map(x => '«' + esc(mask(x.hz)) + '» ' + esc(x.ru || ''));
  return h + (ex.length ? '<div class="small" style="margin-top:2px;font-size:13px;color:var(--mut)">Где встречается: ' + ex.join('; ') + '</div>' : '');
}
function wlPromptHTML(c, big){
  const m = st.wlm || 'py', snd = '<button class="play sm" data-play="1" aria-label="Звук" style="margin:0;flex:none">🔊</button>';
  if(big) return '<div class="card" style="padding:10px 14px;display:flex;align-items:center;gap:12px;text-align:left">' + snd + '<span class="hz" style="font-size:44px;margin:0;flex:none">' + esc(c.hz) + '</span><div style="flex:1;min-width:0"><div class="py" style="font-size:20px;min-height:0;line-height:1.2">' + esc(c.py) + '</div><div class="ru" style="margin:0;font-size:15px">' + wlRuHTML(c, true) + '</div></div></div>';
  return '<div class="card" style="padding:10px 14px;display:flex;align-items:center;gap:12px;text-align:left">' + snd + '<div style="flex:1;min-width:0">' +
    (m === 'snd' ? '<div class="ru" style="margin:0;font-size:18px">Послушай и напиши знак</div>' :
      ((m === 'py' || wlNameOnly(c)) ? '<div class="py" style="font-size:24px;min-height:0;line-height:1.2">' + esc(c.py) + ' <span class="rr" style="font-size:13px">(' + esc(c.rr) + ')</span></div>' : '') + '<div class="ru" style="margin:0;font-size:' + (m === 'ru' ? 22 : 16) + 'px">' + wlRuHTML(c, false) + '</div>') + '</div></div>';
}
function wlHead(R){
  const n = R.ids.length;
  return '<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><button class="b" id="wlx" aria-label="Выйти из занятия" style="padding:6px 12px">✕</button><div style="flex:1;min-width:0"><div class="lbl" style="margin:0">' + esc(R.name) + ' · ' + (Math.min(R.i + 1, n)) + ' из ' + n + (R.retry ? ' · повтор (в счёт не идёт)' : '') + '</div>' +
    '<div class="bar" style="margin-top:4px"><i style="width:' + Math.round(R.i / n * 100) + '%;background:var(--acc)"></i></div></div></div>';
}
function wlShow(){
  wlKill();
  const R = WL.run, c = R && cById[R.ids[R.i]]; if(!c){ WL.run = null; return viewWList(); }
  const strokes = [];
  view.onclick = null;
  view.innerHTML = wlHead(R) + wlPromptHTML(c) +
    '<div class="pad write wlpad' + wlPaperCls() + '" id="wlpad"><svg class="wlsvg" id="wlsvg" viewBox="0 0 1024 1024" aria-label="Поле для письма"><g id="wlg"></g></svg></div>' + wlPaperRow() +
    '<div class="row"><button class="b" id="wlundo">↶ Черта</button><button class="b" id="wlclr">Стереть</button><button class="b" id="wlskip">Не помню</button></div>' +
    '<div class="row wlact"><button class="b pri" id="wlchk">Проверить ✓</button></div>' +
    '<p class="small" style="text-align:center">Пиши пальцем в клетке. Каждое касание — одна черта. Случайная черта — «↶ Черта». <span class="rep13" data-rep13="' + esc(String(c.id)) + '" style="display:inline"><button class="rp13" data-rp="open">⚑ Нашли ошибку? Сообщите</button></span></p>';
  bindPlay(c); $('#wlx').onclick = () => { WL.run = null; toast('Результаты сохранены'); viewWList(); };
  if(!R.retry && (st.wlm || 'py') === 'snd') playItem(c);
  wlBindPad(strokes); wlPaperBind();
  $('#wlskip').onclick = () => wlResult(c, null, []);
  $('#wlchk').onclick = () => { if(!strokes.length) return toast('Сначала напиши знак — или нажми «Не помню»'); wlResult(c, wmCompare(strokes, wlRef(c)), strokes.map(q => q.slice())); };
}

