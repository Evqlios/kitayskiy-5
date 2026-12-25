/* Письмо: порядок черт (библиотека HanziWriter: смотри, обводи, по памяти) и письмо по памяти списками с разбором черт (16-write-core). */
let strokes = null, hwP = null;
const needStrokes = () => hwP = hwP || Promise.all([getJson(FILES.strokes), window.HanziWriter ? 0 : loadScript(FILES.writer)]).then(r => { strokes = r[0]; }).catch(e => { hwP = null; throw e; });
const WLN = 30, wlState = id => { const o = (st.wl || {})[id]; return !o ? 'new' : (o.l || 0) > (o.f || 0) ? 'ok' : 'bad'; };
function wlMark(id, ok){ const w = st.wl = st.wl || {}, o = w[id] = w[id] || { n: 0, k: 0 }, now = Date.now(); o.n = Math.min(9999, (o.n || 0) + 1); if(ok){ o.k = Math.min(9999, (o.k || 0) + 1); o.l = Math.max(now, (o.f || 0) + 1); } else o.f = Math.max(now, (o.l || 0) + 1); save(); }
const wlAll = () => CHARS.filter(c => c.sc), wlRef = c => strokes[c.hz].medians.map(m => m.map(([x, y]) => [x, 900 - y]));
const chCells = a => `<p class="chs" lang="zh-CN">${a.map(c => { const s = wlState(c.id); return `<a class="zh ${s === 'new' ? '' : s}" href="#/write/${encodeURIComponent(c.hz)}">${esc(c.hz)}${s === 'new' ? '' : `<small>${s === 'ok' ? 'верно' : 'ошибка'}</small>`}</a>`; }).join('')}</p>`;
const GRID = [['mi', '米字格'], ['tian', '田字格'], ['cell', 'Клетка'], ['none', 'Чистый лист']], HINT = [['py', 'Пиньинь и перевод'], ['ru', 'Только перевод'], ['snd', 'Только звук']];
const wf = { L: null };
const wPool = () => { const K = wf.L || (nextNode() || nextNode(1) || { L: LMAX }).L; return wlAll().filter(c => c.L <= K); };
screen('write', { wide: true, course: true, view(){
  const all = wlAll(), ok = all.filter(c => wlState(c.id) === 'ok').length, K = wf.L || (nextNode() || nextNode(1) || { L: LMAX }).L, pool = wPool(), weak = pool.filter(c => wlState(c.id) !== 'ok').length, lists = []; for(let i = 0; i < all.length; i += WLN) lists.push(all.slice(i, i + WLN));
  return head('Письмо', 'Выбери знак: порядок черт, обводка, по памяти. Или пиши списком, а сайт сравнит твои черты с образцом.')
    + `<div class="pg rev"><aside class="sd blk"><h2>По памяти</h2><p class="nn">${ok}<small>/${all.length}</small></p><p class="ds">${plural(ok, 'знак написан', 'знака написано', 'знаков написано')} верно</p>${bar(pct(ok, all.length))}
      <div class="list"><a class="row" href="#/write/run/weak"><span>Слабые знаки<small>сначала те, где ошибался</small></span><span class="m" id="wk">${Math.min(WLN, weak)}</span></a><a class="row" href="#/write/run/test"><span>Контрольная<small>вперемешку, до 30 знаков</small></span><span class="m" id="wt">${Math.min(WLN, pool.length)}</span></a><a class="row" href="#/write/run/free"><span>Без подсказок<small>пишешь всё, что помнишь, сайт узнаёт знаки сам</small></span>${SVG.ar}</a></div>
      <details class="more"><summary><b>Настройки</b></summary>${sel('K', K, LESSONS.map(l => [l.L, 'Уроки 1–' + l.L]), 'Откуда брать знаки')}<label class="lb">Что показывать вместо знака</label>${sw('wlm', st.wlm || 'py', HINT, 'Подсказка')}<label class="lb">Сетка на листе</label>${sw('wlg', st.wlg || 'mi', GRID, 'Сетка')}</details></aside>
    <div class="mn">${lists.map((a, i) => `<div class="lh1"><h2>Список ${i + 1}</h2><a class="lnk" href="#/write/run/${i + 1}">Писать по памяти${SVG.ar}</a></div>${chCells(a)}`).join('')}</div></div>`;
}, mount(p, el){ wire(el, (k, v) => { if(k === 'K'){ wf.L = +v; const a = wPool(); $('#wk').textContent = Math.min(WLN, a.filter(c => wlState(c.id) !== 'ok').length); $('#wt').textContent = Math.min(WLN, a.length); } else { st[k] = v; save(); } }); } });
screen('write/l/:L', { wide: true, course: true, view(p){ if(!LMETA[p.L] || !/^\d+$/.test(p.L)){ go('#/write', true); return null; } const a = wlAll().filter(c => c.L === +p.L); return head('Знаки урока ' + p.L, 'Начни с первого: посмотри порядок черт, обведи, напиши сам.', '#/lesson/' + p.L, 'Урок ' + p.L) + chCells(a) + (a.length ? `<div class="btns"><a class="go" href="#/write/${encodeURIComponent(a[0].hz)}">Начать с ${a[0].hz}</a><a class="alt" href="#/write/run/L${p.L}">Все по памяти</a></div>` : empty('Знаков нет', '')); } });

/* Один знак: три шага. Слово из нескольких знаков — по очереди. */
const W1 = { step: 1, i: 0 };
screen('write/:hz', { bare: true, wide: true, course: true, cls: 'task', title: p => 'Письмо ' + p.hz, view(p){
  const cs = [...p.hz].filter(c => cByHz[c] && cByHz[c].sc); if(!cs.length){ go('#/write', true); return null; } W1.i = 0; W1.step = 1; W1.cs = cs;
  return topBar('#/write', 'Письмо', { right: '<span id="wst" class="num"></span>' }) + `<div class="sheet wrt"><div class="wi" id="wh"></div><div class="wp"><div class="seg" role="group" aria-label="Шаг" id="ws">${['Смотри', 'Обводи', 'По памяти'].map((t, i) => `<button type="button" data-v="${i + 1}" aria-pressed="${!i}">${t}</button>`).join('')}</div><div class="pad" id="pad" role="img" aria-label="Поле для письма"></div><p id="wm" role="status"></p></div></div><div class="dn"><button type="button" class="go" id="wn">Дальше</button></div>${scene(0)}`;
}, mount(p, el){
  let w = null; const pad = $('#pad', el); if(!pad) return; const msg = t => { $('#wm').textContent = t; };
  const draw = async () => {
    const c = cByHz[W1.cs[W1.i]]; $('#wh').innerHTML = `<h1 class="zh hz" lang="zh-CN" ${W1.step === 3 ? 'style="visibility:hidden"' : ''}>${esc(c.hz)}</h1><div><p class="py fp">${py(c.py)}</p><p class="fr">${esc(c.ru)}</p></div>${sayBtn(sayOf(c), { cls: 'red' })}`; segs(W1.i * 3 + W1.step, W1.cs.length * 3); $('#wst').textContent = count(c.sc, 'черта', 'черты', 'черт');
    $$('#ws button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === W1.step)); $('#wn').textContent = W1.step < 3 ? ['', 'Теперь обвести', 'Теперь по памяти'][W1.step] : W1.i + 1 < W1.cs.length ? 'Следующий знак' : 'Готово';
    try{ await needStrokes(); }catch(e){ return msg('Черты не загрузились. Проверь связь и открой знак ещё раз.'); } if(!pad.isConnected) return;
    if(w){ try{ w.cancelQuiz(); w.pauseAnimation(); }catch(e){} } pad.innerHTML = ''; const W = pad.clientWidth, cs = getComputedStyle(document.documentElement), col = n => cs.getPropertyValue(n).trim();
    w = window.HanziWriter.create(pad, c.hz, { width: W, height: W, padding: Math.round(W * 0.07), showCharacter: false, showOutline: W1.step === 2, strokeColor: col('--ink'), outlineColor: col('--rule'), highlightColor: col('--acc'), drawingColor: col('--ink'), drawingWidth: Math.round(W / 22), strokeAnimationSpeed: calm.matches ? 4 : 1.1, delayBetweenStrokes: 250, charDataLoader: (ch, done) => done(strokes[ch]) });
    if(W1.step === 1){ const run = () => { msg('Черты идут по порядку. Коснись поля, чтобы повторить.'); w.hideCharacter({ duration: 0 }); w.animateCharacter(); }; pad.onclick = run; return run(); }
    pad.onclick = null; msg(W1.step === 2 ? 'Обведи по контуру, черта 1 из ' + c.sc : 'Контура нет: пиши сам, черта 1 из ' + c.sc); const step = W1.step;
    w.quiz({ showHintAfterMisses: step === 2 ? 2 : 3, highlightOnComplete: true, leniency: 1.15,
      onCorrectStroke: s => { if(s.strokesRemaining) msg('Верно. Черта ' + (c.sc - s.strokesRemaining + 1) + ' из ' + c.sc); }, onMistake: s => msg('Не та черта. Попробуй ещё раз, черта ' + (c.sc - s.strokesRemaining + 1) + ' из ' + c.sc),
      onComplete: s => { const clean = !s.totalMistakes; msg(clean ? 'Готово, без ошибок.' : 'Готово. Промахов: ' + s.totalMistakes + '.'); sfx(clean ? 'ok' : 'no'); if(step === 3){ if(clean){ (st.wr = st.wr || {})[c.id] = (st.wr[c.id] || 0) + 1; } grade(c.id, clean); } } });
  };
  el.addEventListener('click', e => { const b = e.target.closest('#ws button'); if(b){ W1.step = +b.dataset.v; draw(); } if(e.target.closest('#wn')){ if(W1.step < 3) W1.step++; else if(W1.i + 1 < W1.cs.length){ W1.i++; W1.step = 1; } else return history.length > 1 ? (forward = false, history.back()) : go('#/write'); draw(); } });
  draw(); W1.off = () => { try{ if(w){ w.cancelQuiz(); w.pauseAnimation(); } }catch(e){} };
}, leave(){ if(W1.off) W1.off(); W1.off = null; } });

/* Поле для свободного письма пальцем: собирает черты в координатах 0–1024. */
function inkPad(box, onChange){
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), S0 = { list: [] }, dpr = Math.min(3, devicePixelRatio || 1); box.innerHTML = ''; box.appendChild(cv); cv.width = cv.height = Math.round(box.clientWidth * dpr); let cur = null;
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(), k = cv.width / 1024;
  const seg = (a, b) => { g.strokeStyle = ink; g.lineWidth = 46 * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0] * k, a[1] * k); g.lineTo(b[0] * k, b[1] * k); g.stroke(); };
  const redraw = () => { g.clearRect(0, 0, cv.width, cv.height); S0.list.forEach(s => s.forEach((p, i) => seg(s[Math.max(0, i - 1)], p))); }, at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, (e.clientY - r.top) / r.height * 1024]; };
  cv.onpointerdown = e => { e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} cur = [at(e)]; S0.list.push(cur); seg(cur[0], cur[0]); };
  cv.onpointermove = e => { if(!cur) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat().forEach(x => { const p = at(x), l = cur[cur.length - 1]; if(Math.hypot(p[0] - l[0], p[1] - l[1]) > 4){ seg(l, p); cur.push(p); } }); };
  cv.onpointerup = cv.onpointercancel = () => { if(cur){ cur = null; onChange(S0.list.length); } };
  S0.undo = () => { S0.list.pop(); redraw(); onChange(S0.list.length); }; S0.clear = () => { S0.list = []; redraw(); onChange(0); }; return S0;
}
// образец и рисунок на одном поле: чего не хватает — красным, лишнее — пунктиром
const cmpSvg = (c, r) => { const P = a => 'M' + a.map(q => q.map(Math.round).join(' ')).join('L'), miss = new Set(r.missing); return `<svg viewBox="0 0 1024 1024" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${wlRef(c).map((s, i) => `<path d="${P(s)}" stroke="var(${miss.has(i) ? '--bad' : '--off-bg'})" stroke-width="${miss.has(i) ? 50 : 76}"/>`).join('')}${r.strokes.map((s, i) => `<path d="${P(s)}" stroke="var(${r.extra.includes(i) ? '--acc' : '--ink'})" stroke-width="22" ${r.extra.includes(i) ? 'stroke-dasharray="40 40"' : ''}/>`).join('')}</svg>`; };
const gridCls = () => { const g = st.wlg || 'mi'; return g === 'none' || g === 'cell' ? 'background:none' : g === 'mi' ? 'background:linear-gradient(var(--rule),var(--rule)) 50%/1px 100% no-repeat,linear-gradient(var(--rule),var(--rule)) 50%/100% 1px no-repeat,linear-gradient(to top right,transparent calc(50% - .5px),var(--rule) 0 calc(50% + .5px),transparent 0),linear-gradient(to bottom right,transparent calc(50% - .5px),var(--rule) 0 calc(50% + .5px),transparent 0)' : ''; };
function listFor(k){
  const all = wlAll(), pool = wPool(), m = /^L(\d+)$/.exec(k);
  if(m) return ['Урок ' + m[1], all.filter(c => c.L === +m[1])]; if(k === 'weak') return ['Слабые знаки', pool.filter(c => wlState(c.id) !== 'ok').sort((a, b) => (wlState(a.id) === 'bad' ? 0 : 1) - (wlState(b.id) === 'bad' ? 0 : 1)).slice(0, WLN)];
  if(k === 'test') return ['Контрольная', shuffle(pool).slice(0, WLN)]; if(k === 'free') return ['Без подсказок', []]; const i = +k - 1; return ['Список ' + k, st.wlr === false ? all.slice(i * WLN, i * WLN + WLN) : shuffle(all.slice(i * WLN, i * WLN + WLN))];
}
screen('write/run/:k', { bare: true, wide: true, course: true, cls: 'task', title: () => 'Письмо по памяти', view(p){
  if(!/^(L?\d{1,2}|weak|test|free)$/.test(p.k)){ go('#/write', true); return null; }   // адрес может прийти извне: в разметку попадают только известные списки
  const [name, a] = listFor(p.k); if(!a.length && p.k !== 'free'){ document.body.removeAttribute('data-bare'); return head(esc(name), '', '#/write', 'Письмо') + empty('Здесь пока пусто', 'Все знаки выбранных уроков написаны верно.'); }
  return topBar('#/write', esc(name)) + `<div id="wb" class="sheet wrt"></div><div class="dn" id="fd"></div>${scene(0)}`;
}, async mount(p, el){
  if(!$('#wb', el)) return; const free = p.k === 'free', q = listFor(p.k)[1], n = q.length, res = [], got = new Map(); let i = 0, tryN = 0;
  $('#wb').innerHTML = skeleton; try{ await needStrokes(); }catch(e){ $('#wb').innerHTML = '<div class="fail"><b>Черты не загрузились.</b><p>Проверь связь и открой список ещё раз.</p></div>'; return; } if(!el.isConnected) return;
  const tools = `<div class="sw c"><button type="button" id="wu">Убрать черту</button><button type="button" id="wc">Стереть всё</button></div>`;
  const end = () => { const good = res.filter(x => x[1]); $('#tn').textContent = ''; segs(1, 1); $('.dn', el).classList.remove('two2'); $('#wb').className = 'sheet'; $('#wb').innerHTML = `<div class="cond"><h1 class="ask s" tabindex="-1">${dotted(`Верно ${good.length} из ${res.length}`)}</h1><p class="fr">${res.length ? `${good.length} : ${res.length} × 100 = ${pct(good.length, res.length)}%. Засчитывается первая попытка каждого знака.` : 'Ничего не написано.'}</p></div>${res.length > good.length ? `<div class="mid"><h2>Повторить</h2>${chCells([...new Set(res.filter(x => !x[1] && x[0]).map(x => x[0]))])}</div>` : ''}`; $('#fd').innerHTML = '<a class="go" href="#/write">К письму</a>'; awards(); sfx('win'); };
  const free1 = () => { $('#tn').textContent = 'узнано ' + got.size; $('#wb').innerHTML = `<div class="wi"><h1 class="ask s">${dotted('Напиши любой знак')}</h1><p class="fr" id="wm" role="status">${tryN ? free1.msg : 'Любой, который помнишь'}</p></div><div class="wp"><div class="pad" id="pad" style="${gridCls()}"></div>${tools}</div>`; $('.dn', el).classList.add('two2'); const ink = bind(); $('#fd').innerHTML = '<button type="button" class="alt" id="we">Закончить</button><button type="button" class="go" id="wk1" disabled>Проверить</button>';
    $('#we').onclick = () => { got.forEach((ok, id) => res.push([cById[id], true])); for(let k = got.size; k < tryN; k++) res.push([null, false]); end(); };
    $('#wk1').onclick = () => { tryN++; let best = null; wlAll().filter(c => Math.abs(c.sc - ink.list.length) <= 3).forEach(c => { const r = wmCompare(ink.list, wlRef(c)); if(r.ok && (!best || r.score < best.s)) best = { c, s: r.score }; }); if(best){ const was = got.has(best.c.id); got.set(best.c.id, 1); if(!was) wlMark(best.c.id, true); free1.msg = `Это ${best.c.hz}, ${best.c.py}: ${best.c.ru}` + (was ? ' (уже было)' : ''); sfx('ok'); } else { free1.msg = 'Такого знака в курсе не нашлось.'; sfx('no'); } free1(); }; };
  const bind = () => { const ink = inkPad($('#pad'), k => { $('#wk1').disabled = !k; }); $('#wu').onclick = ink.undo; $('#wc').onclick = ink.clear; return ink; };
  const one = () => {
    if(i >= n) return end(); const c = q[i], m = st.wlm || 'py'; prog(i, n); $('.dn', el).classList.add('two2');
    $('#wb').innerHTML = `<div class="wi"><h1 class="ask s">${dotted('Напиши по памяти')}</h1>${m === 'snd' ? '' : `<p class="qq">${esc(c.ru)}</p>`}${m === 'py' ? `<p class="py fp">${py(c.py)}</p>` : ''}${sayBtn(sayOf(c), { cls: 'red' })}</div><div class="wp"><div class="pad" id="pad" style="${gridCls()}"></div><div id="wt0">${tools}</div></div>`;
    const ink = bind(); $('#fd').innerHTML = '<button type="button" class="alt" id="we">Не помню</button><button type="button" class="go" id="wk1" disabled>Проверить</button>'; if(m === 'snd' && autoOn()) play(sayOf(c));
    const show = (r, giveUp) => { let ok = !giveUp && r.ok, marked = false; const mark = v => { if(!marked){ marked = true; wlMark(c.id, v); res.push([c, v]); } };
      $('#pad').innerHTML = cmpSvg(c, r); $('#pad').onpointerdown = null; const why = giveUp ? 'Посмотри на образец и напиши этот знак ещё раз позже.' : ok ? (r.dir.length ? 'Все черты на месте, но часть написана в обратную сторону.' : r.seqOk ? 'Все черты на месте.' : 'Все черты на месте, порядок другой.') : [r.missing.length && 'не хватает черт: ' + r.missing.length + ' (красные)', r.extra.length && 'лишних: ' + r.extra.length + ' (пунктир)'].filter(Boolean).join(', ');
      $('#wt0').innerHTML = `<div class="note ${ok ? '' : 'f'}"><b>${ok ? 'Верно' : giveUp ? 'Не помню' : 'Не совпало'}</b><div class="q">${zh(c.hz)}<span class="py">${py(c.py)}</span>${sayBtn(sayOf(c))}</div><p>${esc(why)}</p>${ok || giveUp ? '' : '<button type="button" class="lnk" id="wok">Знак верный, засчитать</button>'}</div>`; sfx(ok ? 'ok' : 'no');
      if($('#wok')) $('#wok').onclick = () => { ok = true; $('#wok').outerHTML = '<p class="t3">Засчитано</p>'; }; $('.dn', el).classList.remove('two2'); $('#fd').innerHTML = '<button type="button" class="go" id="wx">Дальше</button>'; $('#wx').onclick = () => { mark(ok); i++; one(); }; if(autoOn()) play(sayOf(c)); };
    $('#we').onclick = () => show({ missing: [], extra: [], strokes: [], dir: [] }, true); $('#wk1').onclick = () => show(wmCompare(ink.list, wlRef(c)));
  };
  free ? free1() : one();
} });
