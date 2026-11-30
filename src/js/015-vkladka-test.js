/* ===== вкладка «Тест» ===== */
const VAGUE = /имён|имени|именах|только в|суффикс/;
let Q = null;
const GROUPS = ['一二三四五六七八九十两几', '汉英俄法西语文', '我你他她们', '爸妈', '羽毛球篮打', '这那哪', '马妈吗玛', '明朋', '妮尼', '今天日', '快乐高兴祝', '好早晚', '谁什么哪', '学校师教练同', '在里', '蛋糕吃', '听音乐'];
const nStr = it => { const d = HWDATA[it.hz]; return d ? d.strokes.length : 0; };
// насколько предмет b похож на a: звучание, общие знаки, группа по смыслу, число черт
function sim(a, b){
  let s = 0;
  const A = sylListOf(a).map(parseSyl), B = sylListOf(b).map(parseSyl);
  const sameBase = A.length === B.length && A.every((p, i) => p.b === B[i].b);
  if(sameBase) s += 6;
  if(A[0].b === B[0].b) s += 2;
  if(A[A.length - 1].b === B[B.length - 1].b) s += 1;
  if(A.length === B.length && A.every((p, i) => p.t === B[i].t)) s += 1;
  const ca = [...a.hz], cb = [...b.hz];
  if(ca.some(c => cb.includes(c))) s += 4;
  GROUPS.forEach(g => { if(ca.some(c => g.includes(c)) && cb.some(c => g.includes(c))) s += 4; });
  if(a.hz.length === 1 && b.hz.length === 1 && Math.abs(nStr(a) - nStr(b)) <= 1) s += 2;
  if(a.hz.length === b.hz.length) s += 1;
  if(a.L === b.L) s += 1;
  return s;
}
function modesFor(it){
  const m = ['py', 'ru'];
  if(!VAGUE.test(it.ru + (it.note || ''))) m.push('hz');
  if(!isChar(it) || it.own) m.push('listen');
  if(toneOptions(it)) m.push('tone');
  return m;
}
// Подбор неверных вариантов (похожие знаки). Прежние слои distract10 → distract сведены в одну функцию: ключ сравнения «омофоны не считаются разными» (noHom10, 070).
function distract(it, n, key){
  key = noHom10(it, key);
  const pool = deckAll().filter(x => x.id !== it.id);
  const scored = pool.map(x => ({ x, s: sim(it, x) + Math.random() * 2.5 })).sort((p, q) => q.s - p.s);
  const seen = new Set([key(it)]); const out = [];
  for(const { x } of scored){ const k = key(x); if(!seen.has(k)){ seen.add(k); out.push(x); if(out.length === n) break; } }
  return out;
}
// знак тона над слогом: b = основа, t = тон 1..4
function markSyl(b, t){
  const s = b.replace(/v/g, 'ü'); if(!t) return s;
  let k = -1; const V = 'aeiouü';
  if(s.includes('a')) k = s.indexOf('a'); else if(s.includes('e')) k = s.indexOf('e'); else if(s.includes('ou')) k = s.indexOf('ou');
  else for(let i = s.length - 1; i >= 0; i--) if(V.includes(s[i])){ k = i; break; }
  if(k < 0) return s;
  const base = s[k] === 'ü' ? 'v' : s[k];
  const rep = Object.keys(MARK).find(c => MARK[c][0] === base && MARK[c][1] === t);
  return s.slice(0, k) + rep + s.slice(k + 1);
}
// варианты «какой тон верный»: те же слоги, но с другими тонами
function toneOptions(it){
  let P; try{ P = sylListOf(it).map(parseSyl); }catch(e){ return null; }
  if(P.length > 3 || P.every(p => !p.t)) return null;
  const good = variants(sylListOf(it));
  const dig = ts => P.map((p, i) => p.b + (ts[i] || '')).join('');
  const show = ts => P.map((p, i) => markSyl(p.b, ts[i])).join(' ');
  const base = P.map(p => p.t); const cand = [];
  P.forEach((p, i) => { if(!p.t) return; [1, 2, 3, 4].forEach(x => { if(x !== p.t){ const ts = base.slice(); ts[i] = x; if(!good.includes(dig(ts))) cand.push(ts); } }); });
  if(cand.length < 2) return null;
  const pick = shuffle(cand).slice(0, 3);
  return shuffle([{ ok: true, show: show(base), dig: P.map((p, i) => p.b + (base[i] || '')).join(' ') }]
    .concat(pick.map(ts => ({ ok: false, show: show(ts), dig: P.map((p, i) => p.b + (ts[i] || '')).join(' ') }))));
}
function viewQuiz(){
  const items = deckItems();
  const it = pickNext(items); lastId = it.id;
  const isNew = !st.prog[it.id];
  let m = st.qmode === 'mix' ? null : st.qmode;
  const avail = modesFor(it);
  if(!m || !avail.includes(m)) m = avail[rnd(avail.length)];
  Q = { it, m, done: false, opts: null, tone: null };
  if(isNew) return viewIntro(it);
  renderQ();
}
function viewIntro(it){
  view.innerHTML = cardHTML(it, { tag: 'Новое — запомни, потом проверка' }) +
    '<div class="row"><button class="b pri" id="go">Запомнил — проверить</button></div>';
  bindPlay(it); playItem(it);
  $('#go').onclick = () => renderQ();
}
function qHeader(){
  return '<div class="seg" style="width:100%;margin-bottom:8px">' +
    [['mix','Всё'],['py','Пиньинь'],['tone','Тон'],['ru','Смысл'],['hz','Знак'],['listen','Слух']].map(([k, n]) => '<button style="flex:1;padding:8px 2px;font-size:13px" data-qm="' + k + '" class="' + (st.qmode === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>';
}
function pyLine(it){ return '<div class="py" style="font-size:22px;min-height:0">' + esc(pyOf(it)) + '</div>' + (it.rr ? '<div class="rr">читается: ' + esc(it.rr) + '</div>' : ''); }
function optHz(o, withPy){ return '<button class="opt hz" data-id="' + o.id + '"><span class="h">' + esc(o.hz) + '</span><span class="p" style="visibility:hidden">' + esc(pyOf(o)) + '</span></button>'; }
function renderQ(){
  const { it, m } = Q; const hint = st.qhint !== false;
  let body = '';
  if(m === 'py'){
    body = '<div class="card"><div class="lbl">Напиши пиньинь с цифрами тонов</div>' + (it.hz.length === 1 ? '<div class="plate"><span class="hz" style="font-size:96px;line-height:1">' + esc(it.hz) + '</span></div>' : '<div class="hz ' + hzClass(it) + '">' + esc(it.hz) + '</div>') +
      '<input type="text" id="inp" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="например: wo3 jiao4">' +
      '<div class="small" style="margin-top:6px">тон цифрой после слога (nǐ → ni3), ü = v, нейтральный тон без цифры</div></div>' +
      '<div class="row"><button class="b" id="snd">🔊 Звук</button><button class="b pri" id="chk">Проверить</button></div>';
  } else if(m === 'tone'){
    const O = Q.tone || (Q.tone = toneOptions(it));
    body = '<div class="card"><div class="lbl">Какой тон правильный?</div>' + (it.hz.length === 1 ? '<div class="plate"><span class="hz" style="font-size:96px;line-height:1">' + esc(it.hz) + '</span></div>' : '<div class="hz ' + hzClass(it) + '">' + esc(it.hz) + '</div>') +
      '<div class="ru" style="margin:2px 0 0">' + esc(it.ru) + '</div></div><div class="opts">' +
      O.map((o, k) => '<button class="opt" data-id="' + (o.ok ? it.id : 'x' + k) + '"><span style="font-size:22px;font-weight:700;color:var(--acc)">' + esc(o.show) + '</span><span class="d">' + esc(o.dig) + '</span></button>').join('') + '</div>';
  } else if(m === 'ru'){
    const opts = Q.opts || (Q.opts = shuffle([it].concat(distract(it, 3, x => x.ru))));
    body = '<div class="card"><div class="lbl">Что это значит?</div>' + (it.hz.length === 1 ? '<div class="plate"><span class="hz" style="font-size:96px;line-height:1">' + esc(it.hz) + '</span></div>' : '<div class="hz ' + hzClass(it) + '">' + esc(it.hz) + '</div>') + pyLine(it) +
      '<button class="play sm" data-play="1" aria-label="Звук">🔊</button></div><div class="opts">' +
      opts.map(o => '<button class="opt" data-id="' + o.id + '">' + esc(o.ru) + '</button>').join('') + '</div>';
  } else if(m === 'hz'){
    const opts = Q.opts || (Q.opts = shuffle([it].concat(distract(it, 3, x => x.hz))));
    body = '<div class="card"><div class="lbl">Выбери иероглиф(ы)</div><div class="ru" style="font-size:24px">' + (isChar(it) ? wlRuHTML(it, false) : esc(it.ru)) + '</div>' + ((hint || (isChar(it) && wlNameOnly(it))) ? pyLine(it) : '') + '</div><div class="opts" style="grid-template-columns:1fr 1fr">' +
      opts.map(o => optHz(o)).join('') + '</div>';
  } else {
    const opts = Q.opts || (Q.opts = shuffle([it].concat(distract(it, 3, x => x.hz))));
    body = '<div class="card"><div class="lbl">Послушай и выбери</div><button class="play" data-play="1">🔊</button></div><div class="opts" style="grid-template-columns:1fr 1fr">' +
      opts.map(o => optHz(o)).join('') + '</div>';
  }
  const hintSw = (m === 'hz') ? '<div class="sw"><label><input type="checkbox" id="qh" ' + (hint ? 'checked' : '') + '> показывать пиньинь-подсказку</label></div>' : '';
  view.innerHTML = qHeader() + body + hintSw + '<div id="after"></div>';
  document.querySelectorAll('[data-qm]').forEach(b => b.onclick = () => { st.qmode = b.dataset.qm; save(); viewQuiz(); });
  if(m === 'hz'){ $('#qh').onchange = e => { st.qhint = e.target.checked; save(); renderQ(); }; }
  if(m === 'listen'){ playItem(it); bindPlay(it); }
  if(m === 'ru'){ bindPlay(it); playItem(it); }
  if(m === 'py'){
    $('#snd').onclick = () => playItem(it);
    const f = () => { const r = checkPy(it, $('#inp').value); finish(r === 'ok', r); };
    $('#chk').onclick = f; $('#inp').onkeydown = e => { if(e.key === 'Enter') f(); };
    setTimeout(() => { const e = $('#inp'); if(e) e.focus(); }, 50);
  } else {
    view.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if(Q.done) return;
      view.querySelectorAll('.opt').forEach(x => { if(x.dataset.id === it.id) x.classList.add('right'); });
      if(b.dataset.id !== it.id) b.classList.add('wrong');
      // после ответа показываем пиньинь у каждого варианта
      if(m === 'hz' || m === 'listen') view.querySelectorAll('.opt.hz').forEach(x => { const o = Q.opts.find(q => q.id === x.dataset.id); const p = x.querySelector('.p'); if(o && p){ p.style.visibility = 'visible'; } });
      finish(b.dataset.id === it.id, null);
    });
  }
}
function finish(ok, kind){
  if(Q.done) return; Q.done = true;
  const it = Q.it;
  grade(it.id, ok);
  let msg = ok ? '<div class="res ok">Верно ✓</div>' : '<div class="res no">' + (kind === 'tone' ? 'Буквы верные, тоны нет ✗' : 'Неверно ✗') + '</div>';
  if(Q.m === 'py' && !ok) msg += '<div class="small">Правильно: <b>' + esc(expectedPy(it)) + '</b> (' + esc(pyOf(it)) + ')</div>';
  $('#after').innerHTML = msg + cardHTML(it, { tag: ok ? '' : 'Запомни' }) + ctxHTML(it, { fold: true }) + '<div class="row"><button class="b pri" id="nxt">Дальше ▶</button></div>';
  bindPlay(it, $('#after')); playItem(it);
  $('#nxt').onclick = () => viewQuiz();
  if(Q.m === 'py') $('#inp').disabled = true;
}

