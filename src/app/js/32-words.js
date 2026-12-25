/* Словарь, страница слова, карточки, правила. */
const MEM = { new: 'не начато', learn: 'учу', know: 'помню' };
const memOf = id => { const m = memState(id); return m === 'new' || m === 'know' ? m : 'learn'; };
const dictF = { kind: 'w', L: 'sem', mem: 'all' };
const semItems = (kind, L) => (kind === 'c' ? CHARS : WORD_DECK).filter(x => L === 'all' ? true : L === 'sem' ? semOf(x.L) === semState.cur : x.L === +L);
const lesOpts = first => first.concat(LESSONS.map(l => [l.L, `Урок ${l.L}. ${l.ru}`]));
function dictList(){
  const a = semItems(dictF.kind, dictF.L).filter(x => dictF.mem === 'all' || memOf(x.id) === dictF.mem); let L = 0;
  if(!a.length) return semItems(dictF.kind, dictF.L).length ? empty('Таких слов здесь нет', dictF.mem === 'know' ? '«Помню» появляется, когда слово удалось вспомнить через три дня и позже.' : 'Попробуй другой фильтр.') : empty('Слова этого семестра готовятся', 'Они появятся вместе с уроками 16–30. Переключи фильтр на все уроки, чтобы увидеть то, что уже есть.');
  return `<p class="mut sm">${count(a.length, 'запись', 'записи', 'записей')}</p>` + a.map(x => (x.L !== L ? `<h3>Урок ${L = x.L}</h3>` : '') + `<a class="hit" href="#/word/${x.id}">${zh(x.hz)}<span>${esc(x.ru)}<br><small class="py">${pyW(x)}</small></span><small>${memOf(x.id) === 'new' ? '' : MEM[memOf(x.id)]}</small></a>`).join('');
}
screen('dict', { course: true, view(){
  return head('Словарь', `Слова и знаки уроков 1–${LMAX}. Искать удобнее строкой внизу: по-русски, иероглифами или пиньинем без тонов.`) + sw('kind', dictF.kind, [['w', 'Слова', String(WORD_DECK.length)], ['c', 'Знаки', String(CHARS.length)]], 'Что показать')
    + sel('L', dictF.L, lesOpts([['sem', SEMS[semState.cur - 1].full], ['all', 'Весь курс']]), 'Уроки') + `<label class="lb">Как помнишь</label>` + sw('mem', dictF.mem, [['all', 'Все'], ['new', 'Не начато'], ['learn', 'Учу'], ['know', 'Помню']], 'Как помнишь') + `<div id="dl0">${dictList()}</div>`;
}, mount(p, el){ wire(el, (k, v) => { dictF[k] = v; $('#dl0').innerHTML = dictList(); }); } });

const when = ms => { const d = ms - Date.now(); return d <= 0 ? 'пора повторить' : d < 36e5 ? 'через ' + count(Math.max(1, Math.round(d / 6e4)), 'минуту', 'минуты', 'минут') : d < 864e5 ? 'через ' + count(Math.round(d / 36e5), 'час', 'часа', 'часов') : 'через ' + days(Math.round(d / 864e5)); };
screen('word/:id', { course: true, title: p => (byId(p.id) || {}).hz || 'Слово', view(p){
  const w = byId(p.id); if(!w || w.tokens){ return head('Такого слова нет', '', '#/dict', 'Словарь') + empty('Адрес устарел', 'Найди слово строкой внизу.'); }
  const an = analysis(w), ex = examplesFor(w), q = st.prog[w.id], one = [...w.hz].length === 1, inW = WORD_DECK.filter(x => x.hz !== w.hz && (one ? x.hz.includes(w.hz) : false)).slice(0, 10), cs = one ? [] : [...w.hz].map(c => cByHz[c]).filter(Boolean), c = one ? cByHz[w.hz] : null, l = LIT[w.hz];
  return back('#/dict', 'Словарь') + `<div class="wcard"><div class="q"><h1 class="zh hz" lang="zh-CN" tabindex="-1">${esc(w.hz)}</h1>${sayBtn(sayOf(w), { cls: 'big' })}${sayBtn(sayOf(w), { slow: true })}</div><p class="py">${pyW(w)}</p><p class="ru">${esc(w.ru)}</p>
    <p class="mut sm" style="margin-top:8px">Урок ${w.L}${w.p ? ', учебник, с. ' + w.p : ''}. ${q && q.n ? `Отвечал ${count(q.n, 'раз', 'раза', 'раз')}, верно ${q.c}; повторить ${when(q.d)}.` : 'Ещё не повторял.'}</p>
    ${an.length ? `<h2>Из чего состоит</h2><dl class="kv">${an.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}${c && c.sc ? `<p class="mut sm">Черт: ${c.sc}</p>` : ''}
    ${l ? `<p>${zhWrap(l.m)}</p>${(l.ex || []).map(x => `<div class="ex"><div>${zh(x[0])}</div><small><span class="py">${py(x[1])}</span> ${esc(x[2])}</small></div>`).join('')}${l.inb ? `<p class="mut sm">${zhWrap(l.inb)}</p>` : ''}` : ''}
    ${w.note ? `<p>${zhWrap(w.note)}</p>` : ''}
    ${ex.length ? `<h2>В речи</h2>${ex.map(s => phrase(s)).join('')}` : ''}
    ${inW.length ? `<h2>Слова с этим знаком</h2><div class="list">${inW.map(x => `<a class="hit" href="#/word/${x.id}">${zh(x.hz)}<span>${esc(x.ru)}<br><small class="py">${pyW(x)}</small></span><small>ур. ${x.L}</small></a>`).join('')}</div>` : ''}
    ${cs.length ? `<h2>Знаки слова</h2><div class="list">${cs.map(x => `<a class="hit" href="#/word/${x.id}">${zh(x.hz)}<span>${esc(LIT[x.hz] ? LIT[x.hz].m : x.ru)}<br><small class="py">${py(x.py)}</small></span><span></span></a>`).join('')}</div>` : ''}
    <div class="btns">${[...w.hz].some(x => cByHz[x]) ? `<a class="alt" href="#/write/${encodeURIComponent(w.hz)}">Писать по чертам</a>` : ''}<a class="alt" href="#/speak/${w.id}">Сказать вслух</a></div><p style="margin-top:8px"><button type="button" class="lnk" id="wrep">Сообщить об ошибке</button></p></div>`;
}, mount(p, el){ const b = $('#wrep', el); if(b) b.onclick = () => { const w = byId(p.id); reportDlg({ gid: w.id, hz: w.hz + ' ' + pyOf(w) + ' ' + w.ru, k: 'w' }); }; } });

/* Карточки: вспомни, открой, оцени. Порядок: просроченные, затем новые. Оценка задаёт срок следующего показа. */
const deck = { kind: 'w', L: 'started', side: 'hz', q: [], open: false, n: 0, left: null };
const RATE = [[1, 'Забыл'], [2, 'Трудно'], [3, 'Помню'], [4, 'Легко']];
const deckItems = () => { const a = deck.L === 'started' ? (() => { const Ls = doneLs(); return semItems(deck.kind, 'all').filter(x => Ls.includes(x.L)); })() : semItems(deck.kind, deck.L); return deck.kind === 'w' ? a.filter(isPlain) : a; };
function deckFill(){ const a = deckItems(), due = a.filter(x => isDue(x.id)).sort((x, y) => st.prog[x.id].d - st.prog[y.id].d), nw = a.filter(x => !st.prog[x.id]); deck.q = due.concat(nw.slice(0, 10)).slice(0, 30).map(x => x.id); deck.n = 0; deck.open = false; }
screen('cards', { course: true, view(){
  const a = deckItems(), due = a.filter(x => isDue(x.id)).length, nw = a.filter(x => !st.prog[x.id]).length;
  return head('Карточки слов', 'Вспомни слово, открой ответ и честно оцени. От оценки зависит, когда карточка вернётся.') + sw('kind', deck.kind, [['w', 'Слова'], ['c', 'Знаки']], 'Что учить') + sw('side', deck.side, [['hz', 'Знаки → перевод'], ['ru', 'Перевод → знаки'], ['ear', 'На слух']], 'Сторона карточки')
    + sel('L', deck.L, lesOpts([['started', 'Начатые уроки'], ['sem', SEMS[curSem() - 1].full]]), 'Уроки')
    + `<p style="margin-top:20px" id="dkn">${deckNote(due, nw)}</p><div class="btns"><a class="go wide" href="#/cards/run" id="dkgo" ${due + nw ? '' : 'hidden'}>Начать</a></div>`;
}, mount(p, el){ wire(el, (k, v) => { deck[k] = v; const a = deckItems(), due = a.filter(x => isDue(x.id)).length, nw = a.filter(x => !st.prog[x.id]).length; $('#dkn').textContent = deckNote(due, nw); $('#dkgo').hidden = !(due + nw); }); deck.q = []; } });
const deckNote = (due, nw) => due + nw ? `К сроку ${due}, новых ${nw}. За раз покажем до 30: все просроченные и не больше 10 новых.` : 'Сейчас повторять нечего: у всех карточек срок ещё не подошёл.';
screen('cards/run', { bare: true, course: true, cls: 'task', title: () => 'Карточки', view(){
  if(!deck.q.length) deckFill(); if(!deck.q.length){ go('#/cards', true); return null; }
  return '<div class="tb"><a class="back" href="#/cards">← Карточки</a><span id="tn" class="num"></span></div><div id="fl" style="display:flex;flex:1"></div><div class="dn" id="fd"></div>';
}, mount(p, el){
  const draw = () => {
    const it = byId(deck.q[0]);
    if(!it){ $('#tn').textContent = ''; $('#fl').innerHTML = `<div class="flash"><h1>${count(deck.n, 'карточка', 'карточки', 'карточек')} на сегодня</h1><p class="mut">Следующие покажем, когда подойдёт срок.</p></div>`; $('#fd').innerHTML = '<a class="go" href="#/">К содержанию</a>'; return; }
    $('#tn').textContent = 'осталось ' + deck.q.length; const s = deck.side, o = deck.open;
    $('#fl').innerHTML = `<div class="flash ${s === 'ru' && !o ? 'ruq' : ''}"><div>${o || s === 'hz' ? `<h1 class="zh hz" lang="zh-CN">${esc(it.hz)}</h1>` : s === 'ru' ? `<h1 class="hz">${esc(it.ru)}</h1>` : sayBtn(sayOf(it), { cls: 'big' })}</div>${o ? `<p class="py" style="font-size:24px">${pyW(it)}</p><p style="font-size:20px">${esc(it.ru)}</p><p>${sayBtn(sayOf(it))}${sayBtn(sayOf(it), { slow: true })}</p>${analysis(it).slice(0, 3).map(([a, b]) => `<p class="sm mut">${a}: ${b}</p>`).join('')}` : ''}</div>`;
    const pv = r => { const p0 = st.prog[it.id] || { b: 0, d: 0, n: 0, c: 0 }; return fmtIv(fsReview(cardOf(Object.assign({}, p0)), r, Date.now()).due - Date.now()); };
    $('#fd').innerHTML = o ? `<div class="rate">${RATE.map(([r, t]) => `<button type="button" data-r="${r}">${t}<small>${pv(r)}</small></button>`).join('')}</div>` : '<button type="button" class="go" id="fo">Показать ответ</button>';
    if(autoOn() && (o ? s !== 'ear' : s === 'ear')) play(sayOf(it)); else if(!o) stopSound(); saySync(); preload(deck.q.slice(1, 4).map(id => sayOf(byId(id))));
  };
  const rate = r => { const id = deck.q.shift(); if(st.prog[id] && !st.prog[id].n && !st.prog[id].lr) delete st.prog[id]; grade(id, r > 1, r); if(r === 1) deck.q.splice(Math.min(3, deck.q.length), 0, id); else deck.n++; deck.open = false; st.xp = (st.xp || 0) + 1; save(); draw(); };
  el.addEventListener('click', e => { if(e.target.closest('#fo')){ deck.open = true; draw(); } const b = e.target.closest('[data-r]'); if(b) rate(+b.dataset.r); });
  const key = e => { if(!el.isConnected) return document.removeEventListener('keydown', key); if(!deck.q.length || e.target.closest('a,[data-say]')) return; if(!deck.open && (e.key === ' ' || e.key === 'Enter')){ e.preventDefault(); deck.open = true; draw(); } else if(deck.open && /^[1-4]$/.test(e.key)) rate(+e.key); };
  document.addEventListener('keydown', key); draw();       // обработчик снимает себя сам, когда экрана уже нет
}, leave(){ deck.q = []; } });

/* Правила */
screen('theory', { course: true, view(){
  let L = 0; const a = THEORY.slice().sort((x, y) => x.L - y.L);
  return head('Правила', 'Грамматика, фонетика и письмо. В уроке правило стоит перед заданиями, здесь они собраны все.') + '<div class="list">' + a.map(x => (x.L !== L ? `<h3>Урок ${L = x.L}</h3>` : '') + `<a class="row" href="#/theory/${x.id}"><span>${zhWrap(x.t)}<small>${zhWrap(x.s)}</small></span></a>`).join('') + '</div>';
} });
screen('theory/:id', { course: true, view(p){
  const a = THEORY.find(x => x.id === p.id); if(!a){ go('#/theory', true); return null; } const i = THEORY.indexOf(a), n = THEORY[i + 1], g = GRAM.concat(PHON).filter(e => e.L === a.L).length;
  return back('#/theory', 'Правила') + `<div class="doc">${ruleHtml(a, '', 'h1')}</div><div class="btns"><a class="alt" href="#/lesson/${a.L}">Урок ${a.L}</a>${g && !nodeHid('gram') && nodeAv(a.L, 'gram') ? `<a class="alt" href="#/task/${a.L}/gram">Задания по правилам урока</a>` : ''}</div>${n ? `<p style="margin-top:12px"><a class="lnk" href="#/theory/${n.id}"><span>${zhWrap(n.t)} →</span></a></p>` : ''}`;
} });

/* Ситуации: фразы учебника по случаю; отдельно — по персонажам. */
screen('situations', { course: true, view(){
  return head('Ситуации общения', 'Готовые фразы из учебника и сборника, собранные по случаю.') + `<div class="list">${D.sit.map(s => `<a class="row" href="#/situations/${s.k}"><span>${esc(s.t)}<small>${esc(s.d)}</small></span><span class="m">${s.ids.length}</span></a>`).join('')}</div><h2>Кто есть кто</h2><p>Все фразы курса о персонаже.</p><div class="list">${D.who.map(c => `<a class="row" href="#/situations/${encodeURIComponent(c.hz)}"><span>${esc(c.n)} ${zh(c.hz)}</span><span class="m">${whoSents(c).length}</span></a>`).join('')}</div>`;
} });
const whoSents = c => SENTS.filter(s => !s.dup && c.m.some(m => s.hz.includes(m)));
screen('situations/:k', { course: true, view(p){
  const s = D.sit.find(x => x.k === p.k), c = D.who.find(x => x.hz === p.k); if(!s && !c){ go('#/situations', true); return null; }
  const a = s ? s.ids.map(id => sById[id]).filter(Boolean) : whoSents(c);
  return head(esc(s ? s.t : c.n), esc(s ? s.d : 'Фразы курса, где есть этот персонаж.'), '#/situations', 'Ситуации') + `<div class="sw"><button type="button" id="sall" aria-pressed="false">Слушать подряд</button></div><div id="sl">${a.map(x => phrase(x)).join('')}</div><div class="btns"><button class="go" type="button" id="sgo">Собрать эти фразы</button></div>`;
}, mount(p, el){
  const s = D.sit.find(x => x.k === p.k), c = D.who.find(x => x.hz === p.k), a = s ? s.ids.map(id => sById[id]).filter(Boolean) : whoSents(c || { m: [] }), b = $('#sall', el); if(!b) return;
  b.onclick = () => seqPlay(b, a.map(sayOf), $$('#sl .dl', el)); $('#sgo', el).onclick = () => startExtra('drill', 0, a.slice(0, 12).map(x => sentTask(x, poolUpTo(LMAX))));
} });
// «Слушать подряд»: одна кнопка, повторное нажатие останавливает
function seqPlay(b, list, rows){ if(b.getAttribute('aria-pressed') === 'true') return stopSound(); b.setAttribute('aria-pressed', 'true'); playAll(list, i => { rows.forEach((r, k) => r.classList.toggle('now', k === i)); if(i < 0) b.setAttribute('aria-pressed', 'false'); else if(rows[i]){ followText(rows[i], list[i].id); const q = rows[i].getBoundingClientRect(); if(q.bottom > innerHeight - 90 || q.top < 60) rows[i].scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); } }); }
