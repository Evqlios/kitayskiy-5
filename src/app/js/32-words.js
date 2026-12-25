/* Словарь: слева список, справа карточка. На телефоне карточка открывается отдельным экраном. Ниже: карточки для запоминания и ситуации. */
const MEM = { new: 'не начато', learn: 'учу', know: 'помню' };
const memOf = id => { const m = memState(id); return m === 'new' || m === 'know' ? m : 'learn'; };
const dictF = { kind: 'w', L: 'all', mem: 'all', q: '' };
const semItems = (kind, L) => (kind === 'c' ? CHARS : WORD_DECK).filter(x => L === 'all' ? true : L === 'sem' ? semOf(x.L) === semState.cur : x.L === +L);
const lesOpts = first => first.concat(LESSONS.map(l => [l.L, `Урок ${l.L}. ${l.ru}`]));

/* Избранное: { id слова или знака: время }, отрицательное время — отметка снята. Лежит в своём ключе hz5fav: старая страница
   незнакомые поля прогресса стирает, а чужой ключ не трогает. Копия идёт в облако вместе с прогрессом (extraFields.fav). */
let favs = {};
function favClean(o){ const out = {}; if(o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).slice(0, 2000).forEach(k => { if(/^[wc]\d{3}$/.test(k) && Number.isFinite(o[k])) out[k] = Math.round(o[k]); }); return out; }
function favSet(o){ favs = o; if(Object.keys(o).length) lsSet('hz5fav', JSON.stringify(o)); else lsDel('hz5fav'); if(Object.keys(o).length) extraFields.fav = o; else delete extraFields.fav; }
// две копии сливаем по времени: побеждает последнее действие
function favMerge(o){ const a = favClean(o), m = Object.assign({}, favs); Object.keys(a).forEach(k => { if(!m[k] || Math.abs(a[k]) > Math.abs(m[k])) m[k] = a[k]; }); favSet(m); }
favs = favClean(lsJson('hz5fav', {})); favMerge(extraFields.fav);
const isFav = id => favs[id] > 0;
function favToggle(id){ const m = Object.assign({}, favs); m[id] = isFav(id) ? -Date.now() : Date.now(); favSet(m); save(); return isFav(id); }

/* ---- список ---- */
const glyphs = w => [...w.hz].length;
const wordRow = (w, cur) => `<a class="wr" href="#/word/${w.id}" data-id="${w.id}" ${w.id === cur ? 'aria-current="true"' : ''}><span class="zh ${glyphs(w) > 3 ? 'k' : ''}" lang="zh-CN">${esc(w.hz)}</span><span class="py">${pyW(w)}</span><span class="r">${esc(w.ru)}${memOf(w.id) === 'new' ? '' : `<small>${MEM[memOf(w.id)]}</small>`}</span></a>`;
const dictItems = () => semItems(dictF.kind, dictF.L).filter(x => dictF.mem === 'all' || (dictF.mem === 'fav' ? isFav(x.id) : memOf(x.id) === dictF.mem));
const NONE = { know: 'Слово попадает сюда, когда удалось вспомнить его через три дня и позже.', fav: 'Открой слово и нажми на закладку: оно появится здесь.' };
/* Поиск идёт по всему курсу: слова и знаки, а ещё уроки, правила и разделы сайта. */
const PLACES = [['Повторение', 'повторить слова срок', '#/task/0/rev'], ['Практика по видам заданий', 'упражнения тренировка слух тоны', '#/practice'], ['Карточки слов', 'флеш учить', '#/cards'], ['Правила', 'грамматика теория', '#/theory'], ['Топики', 'рассказ пересказ наизусть вопросы', '#/topics'], ['Диалоги по ролям', 'роли разговор', '#/roles'],
  ['Ситуации общения', 'приветствие знакомство фразы', '#/situations'], ['Письмо знаков', 'прописи черты писать контрольная', '#/write'], ['Произношение', 'говорить голос запись интонация', '#/speak'], ['Экзамен А1', 'устный подготовка вопросы', '#/exam'], ['Прогресс', 'отчёт статистика серия награды рейтинг', '#/report'], ['Настройки и аккаунт', 'голос скорость звук тема профиль вход семестр', '#/settings']];
function findHtml(q0, cur){
  const q = q0.trim().toLowerCase(), num = /^(?:урок\s*)?(\d{1,2})$/.exec(q), ls = LESSONS.filter(l => num ? l.L === +num[1] : (l.ru.toLowerCase().includes(q) || l.zh.includes(q))).slice(0, 3);
  const pl = q.length > 1 ? PLACES.filter(x => (x[0] + ' ' + x[1]).toLowerCase().split(' ').some(w => w.startsWith(q)) || x[0].toLowerCase().includes(q)).slice(0, 4) : [];
  const ws = num ? [] : findItems(q, 30), th = q.length > 2 && !num ? THEORY.filter(a => a.t.toLowerCase().includes(q)).slice(0, 3) : [], more = (h, t, s) => `<a class="row" href="${h}"><span>${t}</span><span class="m">${s}</span></a>`;
  if(!(ws.length + ls.length + pl.length + th.length)) return empty(`По запросу «${q0.trim()}» ничего нет`, `В курсе уроки 1–${LMAX}. Попробуй пиньинь без тонов, перевод или номер урока.`);
  return ws.map(w => wordRow(w, cur)).join('') + (ls.length + pl.length + th.length ? `<h3 class="gr">На сайте</h3><div class="list">${ls.map(l => more('#/lesson/' + l.L, esc(l.ru), 'урок ' + l.L)).join('') + th.map(a => more('#/theory/' + a.id, zhWrap(a.t), 'правило')).join('') + pl.map(x => more(x[2], esc(x[0]), 'раздел')).join('')}</div>` : '');
}
function dictList(cur){
  if(dictF.q.trim()) return findHtml(dictF.q, cur);
  const a = dictItems(); let L = 0;
  if(!a.length) return semItems(dictF.kind, dictF.L).length ? empty(dictF.mem === 'fav' ? 'В избранном пусто' : 'Таких слов здесь нет', NONE[dictF.mem] || 'Попробуй другой фильтр.') : empty('Слова этого семестра готовятся', 'Они появятся вместе с уроками 16–30.');
  return a.map(x => (x.L !== L ? `<h3 class="gr">Урок ${L = x.L}. ${esc(LMETA[L].ru)}</h3>` : '') + wordRow(x, cur)).join('');
}

/* ---- карточка слова ---- */
const when = ms => { const d = ms - Date.now(); return d <= 0 ? 'пора повторить' : d < 36e5 ? 'через ' + count(Math.max(1, Math.round(d / 6e4)), 'минуту', 'минуты', 'минут') : d < 864e5 ? 'через ' + count(Math.round(d / 36e5), 'час', 'часа', 'часов') : 'через ' + days(Math.round(d / 864e5)); };
const exmHtml = s => `<div class="exm"><div class="zh" lang="zh-CN">${esc(s.hz)}</div>${sayBtn(sayOf(s), { label: s.ru })}${s.py && !noPy() ? `<p class="py">${esc(s.py)}</p>` : ''}<p>${esc(s.ru)}</p></div>`;
function wordHtml(w, h){
  const an = analysis(w), ex = examplesFor(w), q = st.prog[w.id], n = glyphs(w), one = n === 1, inW = WORD_DECK.filter(x => x.hz !== w.hz && (one ? x.hz.includes(w.hz) : false)).slice(0, 10), cs = one ? [] : [...w.hz].map(c => cByHz[c]).filter(Boolean), c = one ? cByHz[w.hz] : null, l = LIT[w.hz], on = isFav(w.id);
  const mini = (x, ru) => `<a class="hit" href="#/word/${x.id}" data-id="${x.id}">${zh(x.hz)}<span>${esc(ru)}<br><small class="py">${pyW(x)}</small></span><small>ур. ${x.L}</small></a>`;
  return `<article class="wc" data-w="${w.id}"><div class="top1"><button type="button" class="fav" aria-pressed="${on}" aria-label="В избранное">${SVG.fav}</button>${hasArt('tea') ? `<div class="pic1" aria-hidden="true">${art('seal', 'sealb')}${art('tea', 'cup')}</div>` : ''}
    <${h} class="zh hz n${Math.min(5, n)}" lang="zh-CN" ${h === 'h1' ? 'tabindex="-1"' : ''}>${esc(w.hz)}</${h}><div class="pr"><span class="py">${pyW(w)}</span>${sayBtn(sayOf(w), { cls: 'red' })}${sayBtn(sayOf(w), { slow: true })}</div><p class="ru1 ${w.ru.length > 16 ? 'l' : ''}">${esc(w.ru)}</p>
    <p class="meta">Урок ${w.L}${w.p ? ', учебник, с. ' + w.p : ''}. ${q && q.n ? `Отвечал ${count(q.n, 'раз', 'раза', 'раз')}, верно ${q.c}; ${isDue(w.id) ? '' : 'повторить '}${when(q.d)}.` : 'Ещё не повторял.'}</p></div>
    ${ex.length ? '<hr>' + ex.map(exmHtml).join('') : ''}<hr>
    ${an.length ? `<h3 style="margin-top:0">Из чего состоит</h3><dl class="kv">${an.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}${c && c.sc ? `<p class="mut sm">Черт: ${c.sc}</p>` : ''}
    ${l ? `<p>${zhWrap(l.m)}</p>${(l.ex || []).map(x => `<div class="ex"><div>${zh(x[0])}</div><small><span class="py">${py(x[1])}</span> ${esc(x[2])}</small></div>`).join('')}${l.inb ? `<p class="mut sm">${zhWrap(l.inb)}</p>` : ''}` : ''}
    ${w.note ? `<p>${zhWrap(w.note)}</p>` : ''}
    ${inW.length ? `<h3>Слова с этим знаком</h3><div class="list">${inW.map(x => mini(x, x.ru)).join('')}</div>` : ''}
    ${cs.length ? `<h3>Знаки слова</h3><div class="list">${cs.map(x => mini(x, LIT[x.hz] ? LIT[x.hz].m : x.ru)).join('')}</div>` : ''}
    <div class="btns">${[...w.hz].some(x => cByHz[x]) ? `<a class="alt" href="#/write/${encodeURIComponent(w.hz)}">Писать по чертам</a>` : ''}<a class="alt" href="#/speak/${w.id}">Сказать вслух</a></div><p style="margin-top:8px"><button type="button" class="lnk" data-rep>Сообщить об ошибке</button></p></article>`;
}

/* ---- экран: одна разметка для #/dict, #/dict/chars, #/word/…, #/theory и #/theory/… ---- */
const dictTabs = k => `<nav class="tabs" aria-label="Что показать">${[['w', '#/dict', 'Слова'], ['c', '#/dict/chars', 'Знаки'], ['t', '#/theory', 'Правила']].map(([v, h, t]) => `<a href="${h}" ${v === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
function dictView(k, w){
  const one = !!w && !wide.matches; dictF.kind = k;
  if(one) return `<div class="dct one"><div class="cd">${back(k === 'c' ? '#/dict/chars' : '#/dict', 'Словарь')}${wordHtml(w, 'h1')}</div></div>`;
  const cur = w || (wide.matches ? dictItems()[0] : null);
  return `<div class="dct"><div class="hd1"><div class="ph"><h1 tabindex="-1">${dotted('Словарь')}</h1></div><div class="tools"><label class="find">${SVG.find}<span class="sr">Поиск по словам, урокам и разделам</span><input class="fld" id="find" type="search" placeholder="Найти слово" value="${esc(dictF.q)}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label>
    <select class="fld ink" id="f-L" data-sel="L" aria-label="Уроки">${lesOpts([['all', 'Все уроки'], ['sem', SEMS[semState.cur - 1].t]]).map(([v, t]) => `<option value="${v}" ${String(v) === String(dictF.L) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div></div>
    <div class="sp"><div class="li">${dictTabs(k)}<div class="flt" role="group" aria-label="Как помнишь" data-sw="mem">${[['all', 'Все'], ['new', 'Новые'], ['learn', 'Учу'], ['know', 'Помню'], ['fav', 'Избранное']].map(([v, t]) => `<button type="button" aria-pressed="${v === dictF.mem}" data-v="${v}">${v === 'fav' ? `${SVG.fav}<span class="x">${t}</span>` : t}</button>`).join('')}</div><div class="wl" id="dl0">${dictList(cur && cur.id)}</div></div>
    <section class="cd" id="wcd" aria-label="Карточка слова" ${cur ? '' : 'hidden'}>${cur && wide.matches ? wordHtml(cur, 'h2') : ''}</section></div></div>`;
}
function dictMount(p, el){
  const cd = $('#wcd', el), list = $('#dl0', el), curId = () => { const a = $('.wc', el); return a ? a.dataset.w : null; };
  const show = id => {                             // широкий экран: меняем только карточку, список и прокрутка на месте
    const w = byId(id); if(!w) return; cd.hidden = false; cd.innerHTML = wordHtml(w, 'h2'); cd.scrollTop = 0; setHash('#/word/' + id);
    $$('.wr', list).forEach(a => { if(a.dataset.id === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); live(w.hz + ', ' + w.ru); preload([sayOf(w)]);
  };
  const redraw = () => { if(!list) return; list.innerHTML = dictList(curId()); const f = $('.wr', list); if(wide.matches && f && !$('.wr[aria-current]', list)){ const h = place.hash; show(f.dataset.id); if(!/^#\/word/.test(h)) setHash(h); } else if(wide.matches && !f) cd.hidden = true; else if(wide.matches) cd.hidden = false; };
  el.addEventListener('click', e => {
    const a = e.target.closest('a[data-id]'), f = e.target.closest('.fav'), r = e.target.closest('[data-rep]'), id = curId();
    if(a && wide.matches && cd && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.button){ e.preventDefault(); e.stopPropagation(); show(a.dataset.id); }
    if(f){ const on = favToggle(id); f.setAttribute('aria-pressed', on); toast(on ? 'Слово в избранном' : 'Убрано из избранного'); if(dictF.mem === 'fav') redraw(); }
    if(r){ const w = byId(id); reportDlg({ gid: w.id, hz: w.hz + ' ' + pyOf(w) + ' ' + w.ru, k: 'w' }); }
  });
  if(!list) return;
  const sel = $('[aria-current]', list); if(sel && wide.matches) list.scrollTop = sel.offsetTop - list.clientHeight / 3;
  wire(el, (k, v) => { dictF[k] = v; dictF.q = $('#find', el).value = ''; redraw(); });
  $$('.flt button', el).forEach(b => b.addEventListener('click', () => { $$('.flt button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); dictF.mem = b.dataset.v; dictF.q = $('#find', el).value = ''; redraw(); }));
  const f = $('#find', el); f.addEventListener('input', () => { dictF.q = f.value; redraw(); });
  f.addEventListener('keydown', e => { if(e.key === 'Enter'){ const a = $('a', list); if(a){ f.blur(); a.click(); } } if(e.key === 'Escape'){ dictF.q = f.value = ''; redraw(); } });
}
screen('dict', { course: true, wide: true, split: true, title: () => 'Словарь', view: () => dictView('w'), mount: dictMount });
screen('dict/:k', { course: true, wide: true, split: true, title: () => 'Знаки', view(p){ if(p.k !== 'chars'){ go('#/dict', true); return null; } return dictView('c'); }, mount: dictMount });
screen('word/:id', { course: true, wide: true, split: true, title: p => (byId(p.id) || {}).hz || 'Слово', view(p){
  const w = byId(p.id); if(!w || w.tokens) return `<div class="dct">${head('Такого слова нет', '', '#/dict', 'Словарь')}${empty('Адрес устарел', 'Найди слово в словаре.')}</div>`;
  return dictView(/^c/.test(w.id) ? 'c' : 'w', w);
}, mount: dictMount });

/* Правила: тот же экран, слева список, справа правило */
const ruleRow = (x, cur) => `<a class="tr" href="#/theory/${x.id}" ${x.id === cur ? 'aria-current="true"' : ''}><b>${zhWrap(x.t)}</b><small>${zhWrap(x.s)}</small></a>`;
function theoryView(a){
  const all = THEORY.slice().sort((x, y) => x.L - y.L), one = !!a && !wide.matches, cur = a || (wide.matches ? all[0] : null); let L = 0;
  const card = (x, h) => { const i = all.indexOf(x), n = all[i + 1], g = GRAM.concat(PHON).filter(e => e.L === x.L).length; return `<article class="doc">${ruleHtml(x, '', h).replace('<h2 ', '<h2 style="margin-top:0" ')}<div class="btns"><a class="alt" href="#/lesson/${x.L}">Урок ${x.L}</a>${g && !nodeHid('gram') && nodeAv(x.L, 'gram') ? `<a class="alt" href="#/task/${x.L}/gram">Задания по правилам урока</a>` : ''}</div>${n ? `<p style="margin-top:12px"><a class="lnk" href="#/theory/${n.id}"><span>${zhWrap(n.t)}</span>${SVG.ar}</a></p>` : ''}</article>`; };
  if(one) return `<div class="dct one"><div class="cd">${back('#/theory', 'Правила')}${card(a, 'h1')}</div></div>`;
  return `<div class="dct"><div class="hd1 nos"><div class="ph"><h1 tabindex="-1">${dotted('Словарь')}</h1></div></div><div class="sp"><div class="li">${dictTabs('t')}<div class="wl">${all.map(x => (x.L !== L ? `<h3 class="gr">Урок ${L = x.L}. ${esc(LMETA[L].ru)}</h3>` : '') + ruleRow(x, cur && cur.id)).join('')}</div></div>${cur ? `<section class="cd" aria-label="Правило">${card(cur, 'h2')}</section>` : ''}</div></div>`;
}
screen('theory', { course: true, wide: true, split: true, title: () => 'Правила', view: () => theoryView() });
screen('theory/:id', { course: true, wide: true, split: true, title: p => (THEORY.find(x => x.id === p.id) || {}).t || 'Правила', view(p){ const a = THEORY.find(x => x.id === p.id); if(!a){ go('#/theory', true); return null; } return theoryView(a); } });

/* Карточки: вспомни, открой, оцени. Порядок: просроченные, затем новые. Оценка задаёт срок следующего показа. */
const deck = { kind: 'w', L: 'started', side: 'hz', q: [], open: false, n: 0, left: null };
const RATE = [[1, 'Забыл'], [2, 'Трудно'], [3, 'Помню'], [4, 'Легко']];
const deckItems = () => { const a = deck.L === 'started' ? (() => { const Ls = doneLs(); return semItems(deck.kind, 'all').filter(x => Ls.includes(x.L)); })() : semItems(deck.kind, deck.L); return deck.kind === 'w' ? a.filter(isPlain) : a; };
function deckFill(){ const a = deckItems(), due = a.filter(x => isDue(x.id)).sort((x, y) => st.prog[x.id].d - st.prog[y.id].d), nw = a.filter(x => !st.prog[x.id]); deck.q = due.concat(nw.slice(0, 10)).slice(0, 30).map(x => x.id); deck.n = 0; deck.open = false; }
screen('cards', { wide: true, course: true, view(){
  const a = deckItems(), due = a.filter(x => isDue(x.id)).length, nw = a.filter(x => !st.prog[x.id]).length;
  return head('Карточки', 'Вспомни слово, открой ответ и честно оцени. От оценки зависит, когда карточка вернётся.') + `<div class="pg"><div class="mn"><h2>Что учить</h2>${sw('kind', deck.kind, [['w', 'Слова'], ['c', 'Знаки']], 'Что учить')}<h2>Сторона карточки</h2>${sw('side', deck.side, [['hz', 'Знаки → перевод'], ['ru', 'Перевод → знаки'], ['ear', 'На слух']], 'Сторона карточки')}<h2>Уроки</h2>${sel('L', deck.L, lesOpts([['started', 'Начатые уроки'], ['sem', SEMS[curSem() - 1].full]]), 'Откуда брать')}</div>
    <aside class="sd blk stk"><div class="nums"><p class="nn" id="dkd">${due}</p><p class="nn" id="dkw">${nw}</p><span>к сроку</span><span>новых</span></div><p class="ds" id="dkn">${deckNote(due, nw)}</p><a class="go wide" href="#/cards/run" id="dkgo" ${due + nw ? '' : 'hidden'}>Начать${SVG.ar}</a></aside></div>`;
}, mount(p, el){ wire(el, (k, v) => { deck[k] = v; const a = deckItems(), due = a.filter(x => isDue(x.id)).length, nw = a.filter(x => !st.prog[x.id]).length; $('#dkd').textContent = due; $('#dkw').textContent = nw; $('#dkn').textContent = deckNote(due, nw); $('#dkgo').hidden = !(due + nw); }); deck.q = []; } });
const deckNote = (due, nw) => due + nw ? 'За раз покажем до 30: сначала те, у которых подошёл срок, и не больше 10 новых.' : 'Сейчас повторять нечего: у всех карточек срок ещё не подошёл.';
screen('cards/run', { bare: true, wide: true, course: true, cls: 'task', title: () => 'Карточки', view(){
  if(!deck.q.length) deckFill(); if(!deck.q.length){ go('#/cards', true); return null; }
  return topBar('#/cards', 'Карточки') + '<div id="fl" class="sheet"></div><div class="dn" id="fd"></div>' + scene(0);
}, mount(p, el){
  const draw = () => {
    const it = byId(deck.q[0]);
    if(!it){ $('#tn').textContent = ''; $('#fl').innerHTML = `<div class="cond"><h1 class="ask s">${dotted(count(deck.n, 'карточка', 'карточки', 'карточек') + ' на сегодня')}</h1><p class="fr">Следующие покажем, когда подойдёт срок.</p></div>`; segs(1, 1); $('#fd').innerHTML = `<a class="go" href="#/practice">К практике${SVG.ar}</a>`; return; }
    $('#tn').textContent = 'осталось ' + deck.q.length; segs(deck.n, deck.n + deck.q.length); const s = deck.side, o = deck.open;
    $('#fl').innerHTML = `<div class="flash" data-hl>${o || s === 'hz' ? bigZh(it.hz, 'h1') : s === 'ru' ? `<h1 class="ask s">${esc(it.ru)}</h1>` : `<h1 class="ask s">${dotted('Что ты слышишь?')}</h1>`}${o ? `<p class="py fp">${pyW(it)}</p><p class="fr">${esc(it.ru)}</p>` : ''}${o || s === 'ear' ? player1(sayOf(it)) : ''}${o ? analysis(it).slice(0, 3).map(([a, b]) => `<p class="sm mut">${a}: ${b}</p>`).join('') : ''}</div>`; plrInit(el);
    const pv = r => { const p0 = st.prog[it.id] || { b: 0, d: 0, n: 0, c: 0 }; return fmtIv(fsReview(cardOf(Object.assign({}, p0)), r, Date.now()).due - Date.now()); };
    $('#fd').innerHTML = o ? `<div class="rate">${RATE.map(([r, t]) => `<button type="button" data-r="${r}">${t}<small>${pv(r)}</small></button>`).join('')}</div>` : '<button type="button" class="go" id="fo">Показать ответ</button>';
    if(autoOn() && (o ? s !== 'ear' : s === 'ear')) play(sayOf(it)); else if(!o) stopSound(); saySync(); preload(deck.q.slice(1, 4).map(id => sayOf(byId(id))));
  };
  const rate = r => { const id = deck.q.shift(); if(st.prog[id] && !st.prog[id].n && !st.prog[id].lr) delete st.prog[id]; grade(id, r > 1, r); if(r === 1) deck.q.splice(Math.min(3, deck.q.length), 0, id); else deck.n++; deck.open = false; st.xp = (st.xp || 0) + 1; save(); draw(); };
  el.addEventListener('click', e => { if(e.target.closest('#fo')){ deck.open = true; draw(); } const b = e.target.closest('[data-r]'); if(b) rate(+b.dataset.r); });
  const key = e => { if(!el.isConnected) return document.removeEventListener('keydown', key); if(!deck.q.length || e.target.closest('a,[data-say]')) return; if(!deck.open && (e.key === ' ' || e.key === 'Enter')){ e.preventDefault(); deck.open = true; draw(); } else if(deck.open && /^[1-4]$/.test(e.key)) rate(+e.key); };
  document.addEventListener('keydown', key); draw();       // обработчик снимает себя сам, когда экрана уже нет
}, leave(){ deck.q = []; } });

/* Ситуации: фразы учебника по случаю; отдельно — по персонажам. */
screen('situations', { wide: true, course: true, view(){
  return head('Ситуации', 'Готовые фразы из учебника и сборника, собранные по случаю.') + `<div class="pg"><ol class="steps mn">${D.sit.map((s, i) => numRow('#/situations/' + s.k, i + 1, esc(s.t), esc(s.d), count(s.ids.length, 'фраза', 'фразы', 'фраз'))).join('')}</ol><aside class="sd"><h2>Кто есть кто</h2><p class="mut sm">Все фразы курса о персонаже.</p><div class="list">${D.who.map(c => `<a class="row" href="#/situations/${encodeURIComponent(c.hz)}"><span>${esc(c.n)} ${zh(c.hz)}</span><span class="m">${whoSents(c).length}</span></a>`).join('')}</div></aside></div>`;
} });
const whoSents = c => SENTS.filter(s => !s.dup && c.m.some(m => s.hz.includes(m)));
screen('situations/:k', { wide: true, course: true, view(p){
  const s = D.sit.find(x => x.k === p.k), c = D.who.find(x => x.hz === p.k); if(!s && !c){ go('#/situations', true); return null; }
  const a = s ? s.ids.map(id => sById[id]).filter(Boolean) : whoSents(c);
  return head(esc(s ? s.t : c.n), esc(s ? s.d : 'Фразы курса, где есть этот персонаж.'), '#/situations', 'Ситуации') + `<div class="pg"><div class="mn" id="sl">${a.map(x => phrase(x)).join('')}</div><aside class="sd blk"><p class="nn">${a.length}</p><p class="ds">${plural(a.length, 'фраза', 'фразы', 'фраз')}: послушай, повтори, потом собери из слов</p><button class="go wide" type="button" id="sgo">Собрать фразы${SVG.ar}</button><button type="button" class="alt wide" id="sall" aria-pressed="false">Слушать подряд</button></aside></div>`;
}, mount(p, el){
  const s = D.sit.find(x => x.k === p.k), c = D.who.find(x => x.hz === p.k), a = s ? s.ids.map(id => sById[id]).filter(Boolean) : whoSents(c || { m: [] }), b = $('#sall', el); if(!b) return;
  b.onclick = () => seqPlay(b, a.map(sayOf), $$('#sl .dl', el)); $('#sgo', el).onclick = () => startExtra('drill', 0, a.slice(0, 12).map(x => sentTask(x, poolUpTo(LMAX))));
} });
// «Слушать подряд»: одна кнопка, повторное нажатие останавливает
function seqPlay(b, list, rows, done){ if(b.getAttribute('aria-pressed') === 'true') return stopSound(); b.setAttribute('aria-pressed', 'true'); playAll(list, i => { rows.forEach((r, k) => r.classList.toggle('now', k === i)); if(i < 0) b.setAttribute('aria-pressed', 'false'); else if(rows[i]){ if(done && i === rows.length - 1) done(); followText(rows[i], list[i].id); const q = rows[i].getBoundingClientRect(); if(q.bottom > innerHeight - 90 || q.top < 60) rows[i].scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); } }); }
