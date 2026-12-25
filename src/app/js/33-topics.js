/* Топики (тексты наизусть) и диалоги по ролям. Прогресс топика — st.tl: s — пройденные шаги, d — когда выучен, p — лучший результат рассказа, %. */
const TNAME = { 1: 'Я и мои друзья', 2: 'Друг и его семья', 3: 'Друзья и вещи', 4: 'Одноклассники и учитель', 5: 'День рождения' };
const TPAGE = { 1: 42, 2: 50, 3: 59, 4: 66, 5: 74 };
const tlGet = t => (st.tl && st.tl[t]) || { s: 0, d: 0, p: 0 };
const tlSet = (t, o) => { (st.tl = st.tl || {})[t] = Object.assign({}, tlGet(t), o); save(); };
const topicSents = (t, cum) => { let a = []; for(let k = cum ? 1 : t; k <= t; k++) a = a.concat(D.tlist[k]); return a.map(id => sById[id]); };
const TSTEP = [['read', 'Читать', 'послушай и прочитай вслух'], ['cloze', 'Вставить', 'пропущенные слова на свои места'], ['recall', 'Вспомнить', 'перевод → китайская фраза'], ['tell', 'Рассказать', 'весь текст наизусть, по подсказкам'], ['dict', 'Диктант', 'пишешь услышанное знаками или пиньинем'], ['qa', 'Вопросы', 'преподаватель спрашивает, ты отвечаешь']];
const tBest = (t, k) => { const o = (st.tp || {})[k + '|' + t + '|0']; return o ? `${o.best} из ${o.total}` : ''; };
const setBest = (t, k, score, total) => { const K = k + '|' + t + '|0', o = (st.tp = st.tp || {})[K]; if(!o || score > o.best || o.total !== total) st.tp[K] = { best: score, total }; save(); };
// строка нумерованного списка: крупный номер, название, пояснение, состояние. now — с чего продолжить (красная)
const numRow = (h, n, t, s, m, now) => `<li ${now ? 'class="nx"' : ''}><a href="${h}"><span class="n">${n}</span><span><b>${t}</b><small>${s}</small></span>${m === true ? tick : now ? circ : `<span class="m">${m || SVG.ar}</span>`}</a></li>`;
screen('topics', { wide: true, course: true, view(){
  const a = [1, 2, 3, 4, 5], old = t => tlGet(t).d && Date.now() - tlGet(t).d > 7 * 864e5, now = a.find(t => !tlGet(t).d) || a.find(old), n = topicsDone();
  return head('Топики', 'Пять текстов, которые нужно уметь рассказать наизусть.')
    + `<div class="pg"><ol class="steps mn">${a.map(t => { const o = tlGet(t); return numRow('#/topics/' + t, t, TNAME[t], `${count(D.tlist[t].length, 'фраза', 'фразы', 'фраз')}, сборник, с. ${TPAGE[t]}`, old(t) ? 'пора повторить' : o.d ? true : o.s ? 'шаг ' + Math.min(4, o.s + 1) + ' из 4' : '', t === now); }).join('')}</ol>
    <aside class="sd blk"><p class="nn">${n}<small>/5</small></p><p class="ds">${plural(n, 'топик выучен', 'топика выучено', 'топиков выучено')}</p><p class="sm">Выучен, если без ошибок рассказано 90% строк. Пример: в топике 9 фраз, 9 × 0,9 = 8,1, значит нужны все 9. Через неделю стоит повторить.</p></aside></div>`;
} });
screen('topics/:t', { wide: true, course: true, view(p){
  const t = +p.t; if(!TNAME[t]){ go('#/topics', true); return null; } const a = topicSents(t), o = tlGet(t), ks = TSTEP.filter(([k]) => k !== 'read' && (k !== 'qa' || D.qa.some(q => q.t === t))), now = ks.find((x, i) => i < 3 && o.s <= i + 1);
  return head(TNAME[t], `Топик ${t}, сборник, с. ${TPAGE[t]}. ${o.d ? 'Выучен ' + new Date(o.d).toLocaleDateString('ru-RU') + `, результат ${o.p}%.` : 'Послушай текст целиком, прочитай вслух, потом пройди шаги.'}`, '#/topics', 'Топики')
    + `<div class="pg"><section class="mn"><h2>Текст</h2><div class="sw"><button type="button" id="sall" aria-pressed="false">Слушать подряд</button><button type="button" id="spy" aria-pressed="${!noPy()}">Пиньинь</button><button type="button" id="sru" aria-pressed="true">Перевод</button></div><div id="sl">${a.map(s => phrase(s)).join('')}</div></section>
    <aside class="sd"><h2>Шаги</h2><ol class="steps">${ks.map((x, i) => numRow(`#/topics/${t}/${x[0]}`, i + 1, x[1], x[2], i < 3 && o.s > i + 1 ? true : tBest(t, x[0]), x === now)).join('')}</ol></aside></div>`;
}, mount(p, el){
  const t = +p.t, a = topicSents(t); if(!$('#sall', el)) return;
  $('#sall', el).onclick = e => { seqPlay(e.currentTarget, a.map(sayOf), $$('#sl .dl', el)); if(tlGet(t).s < 1) tlSet(t, { s: 1 }); };
  $('#spy', el).onclick = e => { setPinyin(noPy()); e.currentTarget.setAttribute('aria-pressed', !noPy()); $$('#sl .zh', el).forEach(x => x.classList.toggle('nopy', noPy())); };
  $('#sru', el).onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $$('#sl .ru', el).forEach(x => { x.hidden = !on; }); };
} });
/* Шаги с проверкой. Очередь строк: ошибки уходят в конец, верно с первого раза считается один раз. */
let R = null;
const frame = (backTo, name, py) => topBar(backTo, name, { py }) + `<div class="sheet near pyx" id="sheet"></div><div class="dn" id="fd"></div>${scene(0)}`;
const askT = t => `<h1 class="ask ${askCls(t)}">${dotted(t)}</h1>`;
const doneView = (h, p, btns) => { $('#tn').textContent = ''; segs(1, 1); $('#sheet').innerHTML = `<div class="cond"><h1 class="ask s" tabindex="-1">${dotted(h)}</h1><p class="fr">${p}</p></div>`; $('#fd').innerHTML = btns; sfx('win'); };
screen('topics/:t/:k', { bare: true, wide: true, course: true, cls: 'task', title: p => (TSTEP.find(x => x[0] === p.k) || [])[1] || 'Топик', view(p){
  if(!TNAME[+p.t] || !TSTEP.some(x => x[0] === p.k) || p.k === 'read'){ go('#/topics', true); return null; } return frame('#/topics/' + p.t, 'Топик ' + p.t, p.k !== 'dict');
}, mount(p, el){
  const t = +p.t, k = p.k, back0 = `<a class="go" href="#/topics/${t}">К топику</a>`; if(!$('#sheet', el)) return;
  const finishT = (ok, n) => { setBest(t, k, ok, n); const s = { cloze: 2, recall: 3, tell: 4 }[k], pc = pct(ok, n); if(s && tlGet(t).s < s) tlSet(t, { s }); st.xp = (st.xp || 0) + 10; if(k === 'tell'){ if(pc >= 90) tlSet(t, { d: Date.now(), p: pc, s: 4 }); else if(pc > tlGet(t).p) tlSet(t, { p: pc }); } save(); awards(); doneView(k === 'tell' ? (pc >= 90 ? 'Топик выучен' : 'Почти наизусть') : 'Шаг пройден', `Верно с первого раза ${ok} из ${n}, это ${ok} : ${n} × 100 = ${pc}%.` + (k === 'tell' && pc < 90 ? ' Чтобы засчитать, нужно 90%.' : ''), back0); };
  if(k === 'cloze') return clozeStep(t, finishT); if(k === 'recall') return recallStep(topicSents(t), finishT); if(k === 'dict') return dictStep(topicSents(t), finishT); if(k === 'qa') return qaStep(D.qa.filter(q => q.t === t), finishT); tellStep(t, finishT);
} });
function clozeStep(t, end){
  const a = topicSents(t); let i = 0, good = 0, bad = false, fill, bank, cur;
  const draw = () => {
    if(i >= a.length) return end(good, a.length); prog(i, a.length); const s = a[i], n = s.tokens.length; bad = false; cur = 0;
    const hide = s.tokens.map((x, j) => n === 1 ? j === 0 : n === 2 ? j === 1 : j % 2 === 1), miss = s.tokens.filter((x, j) => hide[j]); fill = miss.map(() => null);
    bank = shuffle(miss.concat(clozeBank11(s, miss, a.flatMap(x => x.tokens))));   // ловушки похожи на нужные слова, но не подходят по смыслу
    let h = -1; $('#sheet').innerHTML = `<div class="cond">${askT('Вставь пропущенные слова')}<p class="fr">${esc(s.ru)}</p></div><div><p class="big-zh zh gap" lang="zh-CN">${s.tokens.map((x, j) => hide[j] ? `<button type="button" class="tl" data-h="${++h}" aria-label="Пропуск ${h + 1}">&nbsp;</button>` : esc(x)).join(' ')}</p><div class="pool">${bank.map((x, j) => `<button type="button" class="tl zh" lang="zh-CN" data-b="${j}">${esc(x)}<small class="hp">${esc(pyTok(x))}</small></button>`).join('')}</div><div id="r"></div></div>`; $('#fd').innerHTML = '<button type="button" class="go" id="tk" disabled>Проверить</button>'; pySync(main);
    const sync = () => { $$('[data-h]').forEach((b, j) => { b.textContent = fill[j] == null ? '\u00a0' : bank[fill[j]]; }); $$('[data-b]').forEach((b, j) => { const u = fill.includes(j); b.classList.toggle('used', u); b.disabled = u; }); $('#tk').disabled = fill.includes(null); };
    $('#sheet').onclick = e => { const b = e.target.closest('[data-b]'), q = e.target.closest('[data-h]'); if(b && !b.disabled){ const f = fill.indexOf(null); if(f >= 0) fill[f] = +b.dataset.b; sync(); } else if(q && !q.disabled){ fill[+q.dataset.h] = null; q.classList.remove('x'); sync(); } };
    $('#tk').onclick = () => { const okAll = fill.every((f, j) => bank[f] === miss[j]); if(!okAll){ bad = true; $$('[data-h]').forEach((b, j) => b.classList.toggle('x', bank[fill[j]] !== miss[j])); fill = fill.map((f, j) => bank[f] === miss[j] ? f : null); $('#r').innerHTML = '<div class="note f"><b>Не всё на месте</b><p>Верные слова остались, остальные вставь ещё раз.</p></div>'; sfx('no'); return setTimeout(sync, 500); }
      if(!bad) good++; sfx('ok'); $$('[data-h]').forEach(b => { b.classList.add('v'); b.disabled = true; }); $('#r').innerHTML = `<div class="note" data-hl><b>Верно</b><p class="py">${py(s.py)}</p></div>`; if(autoOn()) play(sayOf(s)); $('#fd').innerHTML = '<button type="button" class="go" id="tn2">Дальше</button>'; $('#tn2').onclick = () => { i++; draw(); }; $('#tn2').focus({ preventScroll: true }); };
  };
  draw();
}
function selfCheck(s, q, on, o){                  // вопрос → «Показать» → «Вспомнил / Не вспомнил»
  $('#sheet').innerHTML = `<div class="cond">${q}</div><div id="r" class="mid">${o && o.hint ? '<button type="button" class="lnk" id="hint">Подсказать начало</button>' : ''}</div>`; $('#fd').innerHTML = '<button type="button" class="go" id="tk">Показать ответ</button>'; let hinted = false;
  const h = $('#hint'); if(h) h.onclick = () => { hinted = true; $('#r').innerHTML = `<p class="big-zh zh" lang="zh-CN">${esc(s.tokens.slice(0, Math.max(1, Math.floor(s.tokens.length / 2))).join(''))}…</p>`; };
  $('#tk').onclick = () => { $('#r').innerHTML = `<div data-hl class="cond">${bigZh(s.hz)}<p class="py fp hp">${py(s.py)}</p>${player1(sayOf(s))}</div>`; pySync(main); plrInit(main); if(autoOn()) play(sayOf(s)); $('#fd').innerHTML = '<div class="rate r2"><button type="button" data-ok="0">Не вспомнил</button><button type="button" data-ok="1">Вспомнил</button></div>'; $('#fd').onclick = e => { const b = e.target.closest('[data-ok]'); if(!b) return; $('#fd').onclick = null; stopSound(); on(b.dataset.ok === '1', hinted); }; };
}
function recallStep(a, end){ const q = a.map(s => ({ s, first: true })), n = a.length; let good = 0, done = 0; const draw = () => { if(!q.length) return end(good, n); prog(done, n); const x = q[0]; selfCheck(x.s, `${askT('Скажи по-китайски' + (x.first ? '' : ', ещё раз'))}<p class="qq">${esc(x.s.ru)}</p>`, (ok, hint) => { q.shift(); if(ok){ done++; if(x.first && !hint) good++; } else q.push({ s: x.s, first: false }); draw(); }, { hint: true }); }; draw(); }
function tellStep(t, end){
  const cum = t > 1 && R === 'cum' + t, a = topicSents(t, cum); let i = 0, good = 0;
  const draw = () => { if(i >= a.length) return end(good, a.length); prog(i, a.length); selfCheck(a[i], `${askT('Расскажи по памяти')}<p class="qq">${esc(a[i].ru)}</p>${!i && t > 1 ? `<p><button type="button" class="lnk" id="cum">${cum ? 'Только этот топик' : `Рассказать подряд топики 1–${t}`}</button></p>` : ''}`, ok => { if(ok) good++; i++; draw(); }); const c = $('#cum'); if(c) c.onclick = () => { R = cum ? null : 'cum' + t; tellStep(t, end); }; };
  draw();
}
function dictStep(a, end){
  let i = 0, good = 0; const draw = () => {
    if(i >= a.length) return end(good, a.length); prog(i, a.length); const s = a[i];
    $('#sheet').innerHTML = `<div class="cond">${askT('Запиши, что слышишь')}<p class="fr">Знаками или пиньинем</p>${player1(sayOf(s))}</div><div><label class="sr" for="tw">Ответ</label><input class="tw" id="tw" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="знаки или ma1"><div id="r"></div></div>`; $('#fd').innerHTML = '<button type="button" class="go" id="tk" disabled>Проверить</button>';
    if(autoOn()) play(sayOf(s)); plrInit(main); const w = $('#tw'); w.focus({ preventScroll: true }); w.oninput = () => { $('#tk').disabled = !w.value.trim(); }; w.onkeydown = e => { if(e.key === 'Enter' && w.value.trim()) $('#tk').click(); };
    $('#tk').onclick = () => { const v = w.value, isHz = HZ_RE.test(v), o = isHz ? checkHzIn(s, v) : checkSyl(s, v); w.readOnly = true; w.classList.add(o.good ? 'fix' : 'err'); if(o.good) good++; sfx(o.good ? 'ok' : 'no'); const E = o.E;
      $('#r').innerHTML = `<div class="note ${o.good ? '' : 'f'}"><b>${o.good ? 'Верно' : 'Есть ошибки'}</b><p>${E.map((x, j) => `<span class="${isHz ? 'zh' : 'py'} ${o.marks[j] === 'ok' ? 't3' : 't1'}" ${o.marks[j] === 'ok' ? '' : 'style="text-decoration:underline"'}>${esc(isHz ? x : (sylListOf(s)[j] || x.show || x))}</span>`).join(isHz ? '' : ' ')}</p><div class="q">${zh(s.hz)}</div><p>${esc(s.ru)}</p></div>`;
      $('#fd').innerHTML = '<button type="button" class="go" id="tn2">Дальше</button>'; $('#tn2').onclick = () => { i++; draw(); }; $('#tn2').focus({ preventScroll: true }); };
  }; draw();
}
function qaStep(a, end){
  let i = 0, good = 0; const draw = () => {
    if(i >= a.length) return end(good, a.length); prog(i, a.length); const q = a[i];
    $('#sheet').innerHTML = `<div class="cond" data-hl>${askT('Вопрос преподавателя')}${bigZh(q.hz)}<p class="py fp hp">${py(q.py)}</p><p class="fr">${esc(q.ru)}</p>${player1({ id: q.id, text: q.hz })}</div><div id="r"></div>`; pySync(main); plrInit(main); $('#fd').innerHTML = '<button type="button" class="go" id="tk">Показать ответ</button>'; if(autoOn()) play({ id: q.id, text: q.hz });
    $('#tk').onclick = () => { $('#r').innerHTML = q.ans.map((x, j) => `<div class="ex" data-hl><div>${rubyBox(x.hz)}${j ? '' : sayBtn({ id: q.aid, text: x.hz })}</div></div>`).join('') + (q.note ? `<p class="mut sm">${zhWrap(q.note)}</p>` : ''); if(autoOn()) play({ id: q.aid, text: q.ans[0].hz }); $('#fd').innerHTML = '<div class="rate r2"><button type="button" data-ok="0">Ответил иначе</button><button type="button" data-ok="1">Ответил так же</button></div>'; $$('#fd button').forEach(b => { b.onclick = () => { if(b.dataset.ok === '1') good++; i++; stopSound(); draw(); }; }); };
  }; draw();
}

/* Диалог по ролям: чужие реплики читает диктор, свои — ты. Своя строка закрыта, пока не скажешь. */
screen('roles', { wide: true, course: true, view(){
  return head('Роли', 'Выбери диалог и роль. Диктор читает остальных, твою реплику нужно сказать вслух и открыть для проверки.') + `<div class="rls">${DIALOGS.filter(d => d.kind === 'dialog' && semOf(d.L) === curSem()).map(d => `<a href="#/roles/${d.L}"><span class="im" aria-hidden="true">${art('les' + d.L)}</span><span class="tx"><small>Урок ${p2n(d.L)}, ${count(d.lines.length, 'реплика', 'реплики', 'реплик')}</small><b>${esc(LMETA[d.L].ru)}</b><small>${d.roles.map(r => esc(whoName(d.L, r.who))).filter((x, i, a) => a.indexOf(x) === i).join(', ')}</small></span>${circ}</a>`).join('')}</div>`;
} });
screen('roles/:L', { bare: true, wide: true, course: true, cls: 'task', title: p => 'Диалог, урок ' + p.L, view(p){
  const d = dialogOf(+p.L); if(!d || d.kind !== 'dialog'){ go('#/roles', true); return null; }
  return topBar('#/roles', 'Диалоги', { py: true }) + `<div class="sheet flow pyx" id="sheet"></div><div class="dn" id="fd"></div>${scene(+p.L)}`;
}, mount(p, el){
  const L = +p.L, d = dialogOf(L), who = [...new Set(d.lines.map(x => x.who))]; let me = null, i = -1, tok = 0;
  const rows = () => ($('.dn', el).classList.remove('two2'), $('#sheet').innerHTML = `<h1 class="sr">Диалог, урок ${L}</h1><div class="dls">${d.lines.map((x, k) => lineHtml(x, L, k)).join('')}</div>`, pySync(el));
  const pick = () => { tok++; stopSound(); me = null; segs(0, 0); $('#tn').textContent = ''; $('#sheet').innerHTML = `<div class="cond"><h1 class="ask s" tabindex="-1">${dotted('Кого читаешь ты?')}</h1><p class="fr">${zhWrap(d.intro)}</p></div><ol class="ch who">${who.map((w, k) => `<li><button type="button" data-w="${k}"><em>${k + 1}</em><span>${esc(whoName(L, w))} ${zh(w)}<small>${count(d.lines.filter(x => x.who === w).length, 'реплика', 'реплики', 'реплик')}</small></span></button></li>`).join('')}</ol>`; $('#fd').innerHTML = ''; };
  const step = async () => {
    const my = ++tok; i++; const all = $$('.dl', $('#sheet'));
    if(i >= d.lines.length){ stopSound(); markDay('dlg' + L); st.xp = (st.xp || 0) + 5; save(); all.forEach(r => r.classList.remove('now')); $('#tn').textContent = 'диалог сыгран'; segs(d.lines.length, d.lines.length); $('.dn', el).classList.add('two2'); $('#fd').innerHTML = `<a class="alt" href="#/lesson/${L}">К уроку ${L}</a><button type="button" class="go" data-re>Поменяться ролями</button>`; return sfx('win'); }
    all.forEach((r, k) => { r.classList.toggle('now', k === i); r.hidden = k > i; }); const r = all[i], x = d.lines[i], mine = x.who === me; prog(i, d.lines.length);
    if(mine) r.classList.add('mine'); r.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    if(mine) $('#fd').innerHTML = '<button type="button" class="go" data-open>Я сказал, показать</button>';
    else { $('#fd').innerHTML = '<button type="button" class="go" data-next>Дальше</button>'; const it = lineItem(x, L, i); play(it, { voice: x.g, tag: it.tag, rep: 1 }).then(ok => { if(ok && my === tok && d.lines[i + 1] && d.lines[i + 1].who === me) setTimeout(() => { if(my === tok && el.isConnected) step(); }, 400); }); followText(r, it.id); }
  };
  el.addEventListener('click', e => {
    const w = e.target.closest('[data-w]'); if(w){ me = who[+w.dataset.w]; i = -1; rows(); return step(); }
    if(e.target.closest('[data-open]')){ const r = $$('.dl', $('#sheet'))[i]; r.classList.remove('mine'); const it = lineItem(d.lines[i], L, i); play(it, { voice: d.lines[i].g, tag: it.tag, rep: 1 }); followText(r, it.id); $('#fd').innerHTML = '<button type="button" class="go" data-next>Дальше</button>'; }
    else if(e.target.closest('[data-next]')) step(); else if(e.target.closest('[data-re]')) pick();
  });
  pick();
} });
