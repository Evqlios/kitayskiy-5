/* Курс: программа двух семестров и урок из четырёх шагов. Каждый шаг — свой экран: Слова, Правила, Диалог, Задания. */
// чтение названий уроков; совпадение со словарём курса проверяет dev/tests/t_app_nav.js
const TITLE_PY = { 1: 'Nǐ hǎo', 2: 'Wǒ shì Wáng Jiāmíng', 3: 'Xièxie', 4: 'Tāmen shì xuésheng ma', 5: 'Tāmen shì wǒ de péngyou', 6: 'Tā shì shéi', 7: 'Shéi shì nǐ de hǎo péngyou', 8: 'Nǐ yǒu jǐ zhāng Zhōngwén guāngpán', 9: 'Zhù nǐ shēngrì kuàilè', 10: 'Jīntiān wǒ hěn gāoxìng', 11: 'Nǐ duōdà', 12: 'Nǐ cóng nǎlǐ lái', 13: 'Wǒ zhù zài Bǎishùjiē', 14: 'Nǐ jiā yǒu jǐ kǒu rén', 15: 'Wǒ bàba shì yīshēng' };
/* Шаги урока. Разделы с зачётом (NODES) разложены по шагам в том же порядке, в каком их предлагает «Продолжить»,
   поэтому «пройдено» и «следующий шаг» считаются по настоящему прогрессу. */
const STEPS = [['words', 'Слова', n => isIntro(n) || n === 'listen' || n === 'sign'], ['rules', 'Правила', n => /^(tone|phon|gram)$/.test(n)], ['dialog', 'Диалог', n => n === 'sent'], ['tasks', 'Задания', n => n === 'sgu' || n === 'test']];
const stepName = (L, k) => k === 'dialog' && LMETA[L].dlg === 'text' ? 'Текст' : STEPS.find(s => s[0] === k)[1];
function stepsOf(L){
  let nx = false;
  return STEPS.map(([k, , f], i) => { const ns = nodesOf(L).filter(([n]) => f(n)).map(([n]) => n), done = ns.filter(n => nodeStars(L, n)).length, full = done === ns.length, next = !full && !nx; if(next) nx = true; return { k, i: i + 1, t: stepName(L, k), ns, done, full, next, node: ns.find(n => !nodeStars(L, n)) }; });
}
const nodeNote = (L, n) => { const s = nodeStars(L, n), p = nodePart(L, n); return s ? (s === 3 ? 'на отлично' : s === 2 ? 'хорошо' : 'пройдено') : p ? p + ' %' : ''; };
const lesOf = x => /^\d{1,2}$/.test(x) && LMETA[x] || null;   // урок из адреса: только число; «constructor» и подобное не проходит
const nextIn = L => { const s = stepsOf(L).find(x => x.next); return s ? s.node : null; };

/* ---- программа ---- */
const crs = { L: 0 };                            // выбранный урок; пока человек не выбирал, стоит текущий
const crsPick = () => { const nx = nextNode(), ls = lessonsOf(semState.cur); return ls.some(l => l.L === crs.L) ? crs.L : nx && semOf(nx.L) === semState.cur ? nx.L : ls.length ? ls[ls.length - 1].L : 0; };
const semSwitch = () => `<div class="seg" role="group" aria-label="Семестр" data-sem>${SEMS.map(s => `<button type="button" aria-pressed="${s.id === semState.cur}" data-id="${s.id}">${s.t}</button>`).join('')}</div>`;
function semBody(cur){
  const s = SEMS[semState.cur - 1], ls = lessonsOf(s.id);
  if(!ls.length) return `<div class="empty" style="padding-inline:12px"><b>Уроки ${s.from}–${s.to} готовятся</b><p>Сайт составлен по учебнику, а следующая книга ещё не добавлена. Прогресс первого семестра на месте.</p></div>`;
  return META.parts.filter(p => p[0] >= s.from && p[0] <= s.to).map(p => `<li class="part">${esc(p[2])} ${zh(p[3])}</li>` + ls.filter(l => l.L >= p[0] && l.L <= p[1]).map(l => {
    const x = lessonState(l.L), on = l.L === cur;
    return `<li class="${on ? 'cur' : ''}"><button type="button" class="lb0" data-l="${l.L}" aria-pressed="${on}"><span class="n">${p2n(l.L)}</span><span class="t">${esc(l.ru)}${x.started && !x.full ? `<small>${x.done} из ${x.total}</small>` : ''}</span><span class="s">${on ? circ : x.full ? tick : ''}</span>${x.full ? '<span class="sr">пройден</span>' : ''}</button></li>`;
  }).join('')).join('');
}
function lessonCard(L){
  const l = LMETA[L], x = lessonState(L), n = nextIn(L), sc = 'les' + L, long = l.ru.length > 24;
  return `<div class="in"><div class="sc">${hasArt(sc) ? art(sc, '', true) : `<div class="big zh" lang="zh-CN" aria-hidden="true" style="font-size:clamp(34px,${[...l.zh].length > 6 ? '3.6' : '6'}vw,${[...l.zh].length > 6 ? 58 : 96}px)">${esc(l.zh)}</div>`}</div><div class="tx"><p class="eye">Урок ${p2n(L)}</p><h2 class="${long ? 'xl' : ''}">${esc(l.ru)}</h2><p class="zp">${zh(l.zh)}<span class="py">${esc(TITLE_PY[L])}</span></p>
    ${lessonBar(L)}${bar(pct(x.done, x.total))}<div class="btns"><a class="go" href="${n ? `#/task/${L}/${n}` : `#/lesson/${L}/tasks`}">${n ? (x.started ? 'Продолжить' : 'Начать') : 'Повторить'}${SVG.ar}</a><a class="alt" href="#/lesson/${L}">Открыть урок</a></div></div></div>`;
}
screen('course', { wide: true, split: true, title: () => 'Программа', view(){
  const L = crsPick();
  return `<div class="crs"><div class="ph"><p class="eye">2 курс&nbsp; /&nbsp; A1</p><h1 tabindex="-1">${dotted('Программа')}</h1></div><div class="cs">${semSwitch()}</div><ol class="lsn" id="toc">${semBody(L)}</ol></div>`;
}, mount(p, el){
  // карточка одна: на широком экране стоит справа, на телефоне раскрывается в списке под выбранным уроком
  const card = document.createElement('article'); card.className = 'lcard'; card.setAttribute('aria-label', 'Выбранный урок');
  const put = (L, scroll) => {
    $('#toc').innerHTML = semBody(L); if(!L){ card.remove(); return; }
    card.innerHTML = lessonCard(L); if(wide.matches) $('.cs', el).append(card); else { const li = $('#toc .cur', el); li.append(card); if(scroll && li.getBoundingClientRect().top < 0) li.scrollIntoView({ block: 'start' }); }
  };
  put(crsPick());
  el.addEventListener('click', e => {
    const s = e.target.closest('[data-sem] button'), b = e.target.closest('[data-l]');
    if(s){ setSem(+s.dataset.id); $$('[data-sem] button', el).forEach(x => x.setAttribute('aria-pressed', x === s)); crs.L = 0; put(crsPick()); }
    if(b){ const L = +b.dataset.l; if(b.getAttribute('aria-pressed') === 'true') return go('#/lesson/' + L); crs.L = L; put(L, true); const f = $(`[data-l="${L}"]`, el); f.focus({ preventScroll: true }); live('Урок ' + L + '. ' + LMETA[L].ru); }
  });
} });

/* ---- урок: обзор шагов ---- */
const lessonTop = L => `<div class="lh">${back('#/course', 'Программа')}</div>`;
screen('lesson/:L', { wide: true, title: p => 'Урок ' + p.L + '. ' + LMETA[p.L].ru, view(p){
  const l = lesOf(p.L); if(!l){ go('#/course', true); return null; }
  const L = l.L, x = lessonState(L), n = nextIn(L), prev = LMETA[L - 1], next = LMETA[L + 1]; setLastLesson(L); crs.L = L;
  const about = { words: count(l.words, 'новое слово', 'новых слова', 'новых слов'), rules: 'грамматика и звуки', dialog: l.dlg === 'text' ? 'читать и слушать' : 'читать, слушать, по ролям', tasks: 'задания сборника и проверка' };
  return lessonTop(L) + `<div class="lsn1"><div class="l"><p class="eye">Урок ${p2n(L)}&nbsp; /&nbsp; A1</p><h1 class="ttl ${lenCls(l.ru)}" tabindex="-1">${dotted(l.ru)}</h1><p class="zp">${zh(l.zh)}<span class="py">${esc(TITLE_PY[L])}</span></p>
    <p class="goal" style="margin-top:16px">${zhWrap(l.goal)}</p><div style="max-width:500px;margin-top:22px">${lessonBar(L)}<div style="height:8px"></div>${bar(pct(x.done, x.total))}</div>
    <div class="btns"><a class="go" href="${n ? `#/task/${L}/${n}` : next ? '#/lesson/' + next.L : '#/task/0/rev'}">${n ? (x.started ? 'Продолжить' : 'Начать') : next ? 'Урок ' + next.L : 'Повторить'}${SVG.ar}</a></div><p class="src" style="margin-top:18px">Учебник, ${esc(l.pg)}</p></div>
    <div><ol class="steps">${stepsOf(L).map(s => `<li class="${s.next ? 'nx' : ''}"><a href="#/lesson/${L}/${s.k}" ${s.next ? 'aria-current="step"' : ''}><span class="n" aria-hidden="true">${s.i}</span><span><b>${s.t}</b><small>${s.next ? 'Следующий шаг: ' + s.done + '\u00a0из\u00a0' + s.ns.length : s.full ? 'пройдено' : about[s.k] + (s.done ? `, ${s.done} из ${s.ns.length}` : '')}</small></span>${s.next ? circ : s.full ? tick : ''}</a></li>`).join('')}</ol>
    <div class="btns" style="justify-content:space-between">${prev ? `<a class="lnk" href="#/lesson/${prev.L}">${SVG.back}Урок ${prev.L}</a>` : '<span></span>'}${next ? `<a class="lnk" href="#/lesson/${next.L}">Урок ${next.L}${SVG.ar}</a>` : ''}</div></div></div>`;
} });

/* ---- части урока ---- */
// пример правила: [китайский, пиньинь, перевод, номер записи, текст для диктора]; у примеров на звуки и тоны иероглифов нет, показываем пиньинь
// перечисление «再 / 中 / 见» берёт пиньинь из самого правила: часть этих знаков есть только в примерах
const exRuby = x => { const a = x[0].split(/\s*\/\s*/), b = String(x[1]).split(/\s*\/\s*/); return a.length > 1 && a.length === b.length ? `<div class="zh ${noPy() ? 'nopy' : ''}" lang="zh-CN">${a.map((t, i) => `<ruby data-c="${normHz(t).length}">${esc(t)}<rt>${py(b[i])}</rt></ruby>`).join('<span class="mut"> / </span>')}</div>` : rubyBox(x[0]); };
const exHtml = x => `<div class="ex" data-hl><div>${x[0] ? exRuby(x) : `<div class="py big-py">${py(x[1])}</div>`}${x[3] ? sayBtn({ id: x[3], text: x[4] }, { label: x[2] }) : ''}</div><small>${esc(x[2])}</small></div>`;
const ruleHtml = (a, id, tag) => `<${tag || 'h2'} ${id ? `id="${id}"` : ''}>${zhWrap(a.t)}</${tag || 'h2'}>` + ruleBody(a);
const ruleBody = a => `<p><b>${zhWrap(a.s)}</b></p>${(a.r || []).map(x => `<p>${zhWrap(x)}</p>`).join('')}${a.sc && a.sc.length ? schema(a.sc) : ''}${(a.ex || []).map(exHtml).join('')}${a.n ? `<p>${zhWrap(a.n)}</p>` : ''}<p class="src" style="margin-top:12px">${esc(a.src)}</p>`;
// схема правила: части предложения — рамками, варианты через «;» — строками
const schema = sc => String(sc).split(/;\s+/).map(v => `<div class="sch">${(/[А-ЯЁ]{4}/.test(v) ? v.split(/\s\+\s/) : v.split(/\s+·\s+/)).map(x => `<span>${zhWrap(x)}</span>`).join('')}</div>`).join('');
const whoName = (L, who) => { const r = (dialogOf(L).roles || []).find(x => x.who === who); return r ? r.name.replace(/\s*\(.*\)/, '') : String(who).split('、').map(x => String((wByHz[x] || {}).ru || x).replace(/\s*\(.*\)/, '')).join(', '); };   // реплику могут говорить несколько человек сразу
const lineItem = (x, L, i) => { const s = SENTS.find(q => normHz(q.hz) === normHz(x.hz)); return { id: s ? s.id : 'd' + L + '_' + i, text: x.hz, voice: x.g, tag: 'd' + L + '_' + i }; };
const lineHtml = (x, L, i) => `<div class="dl ${x.who ? '' : 'solo'}" data-hl data-i="${i}">${x.who ? `<b>${esc(whoName(L, x.who))}</b>` : ''}${rubyBox(x.hz)}${sayBtn(lineItem(x, L, i), { voice: x.g, tag: 'd' + L + '_' + i, label: x.ru })}<div class="ru">${esc(x.ru)}</div></div>`;
const nodeRow = (L, n) => `<a class="row" href="#/task/${L}/${n}"><span>${nodeName(L, n)}</span>${nodeStars(L, n) ? `<span class="m">${nodeNote(L, n)}</span>` : `<span class="m">${nodeNote(L, n) || nodeTime(L, n) + ' мин'}</span>`}</a>`;
const STEP = {
  words: { h: 'Слова', html(L, l){
    const ws = lessonWords(L).concat(lessonNames(L)), cs = CHARS.filter(c => c.L === L);
    return `<p class="sub">Закрой столбец и проверь себя. Касание открывает одну ячейку.</p><div class="sw" style="margin-top:14px"><button type="button" aria-pressed="false" data-cov="py">Закрыть пиньинь</button><button type="button" aria-pressed="false" data-cov="ru">Закрыть перевод</button></div>
      <table class="wt"><tbody>${ws.map(w => `<tr><td class="w"><a class="zh" lang="zh-CN" href="#/word/${w.id}">${esc(w.hz)}</a><button type="button" class="cell py">${pyW(w)}</button></td><td><button type="button" class="cell ru">${esc(w.ru)}</button></td><td>${sayBtn(sayOf(w), { label: w.ru })}</td></tr>`).join('')}</tbody></table>
      ${cs.length ? `<h2>Знаки урока</h2><p class="chs" lang="zh-CN">${cs.map(c => `<a class="zh" href="#/word/${c.id}">${esc(c.hz)}</a>`).join('')}</p><p><a class="lnk" href="#/write/l/${L}">Писать эти знаки${SVG.ar}</a></p>` : ''}`;
  } },
  rules: { h: 'Правила', html(L){
    const th = lessonTheory(L);
    return th.length ? `<div class="doc">${th.slice(0, 2).map((a, i) => ruleHtml(a)).join('')}${th.slice(2).map(a => `<details class="more"><summary><b>${zhWrap(a.t)}</b><small>${zhWrap(a.s)}</small></summary>${ruleBody(a)}</details>`).join('')}</div>` : `<p class="sub">Новых правил в этом уроке нет. Упражнения закрепляют то, что уже было.</p><p><a class="lnk" href="#/theory">Все правила курса${SVG.ar}</a></p>`;
  } },
  dialog: { h: 'Диалог', html(L){
    const dl = dialogOf(L); if(!dl) return `<p class="sub">Диалога в этом уроке нет.</p>`;
    return `<p class="sub">${zhWrap(dl.intro)}</p><div class="sw" style="margin:14px 0"><button type="button" data-all aria-pressed="false">Слушать подряд</button><button type="button" data-py aria-pressed="${!noPy()}">Пиньинь</button></div><div id="dl">${dl.lines.map((q, i) => lineHtml(q, L, i)).join('')}</div>${dl.kind === 'dialog' ? `<p style="margin-top:10px"><a class="lnk" href="#/roles/${L}">Прочитать по ролям${SVG.ar}</a></p>` : ''}<p class="src">Учебник, с. ${dl.pg}. Перевод составлен для сайта.</p>`;
  } },
  tasks: { h: 'Задания', html(L, l){
    const x = lessonState(L);
    return `<p class="sub">Пройдено ${x.done} из ${x.total}. Их можно делать в любом порядке.</p>${L > 1 && LMETA[L - 1] ? `<div class="list" style="margin-top:18px"><a class="row" href="#/task/${L}/warm"><span>Разминка<small>слова прошлого урока, в зачёт не идёт</small></span><span class="m">2 мин</span></a></div>` : ''}
      ${STAGES.map(([t, ns]) => { const a = nodesOf(L).filter(([n]) => ns.includes(n)); return a.length ? `<h3>${t}</h3><div class="list">${a.map(([n]) => nodeRow(L, n)).join('')}</div>` : ''; }).join('')}${l.topic ? `<p style="margin-top:14px"><a class="lnk" href="#/topics/${l.topic}">Топик ${l.topic} к этому уроку${SVG.ar}</a></p>` : ''}`;
  } }
};
screen('lesson/:L/:step', { wide: true, course: true, title: p => stepName(p.L, p.step) + ', урок ' + p.L, view(p){
  const l = lesOf(p.L), def = Object.prototype.hasOwnProperty.call(STEP, p.step) ? STEP[p.step] : null; if(!l || !def){ go(l ? '#/lesson/' + l.L : '#/course', true); return null; }   // шаг берём только из списка
  const L = l.L, all = stepsOf(L), s = all.find(x => x.k === p.step), nx = all[s.i], any = p.step === 'tasks' ? nextIn(L) : s.node; setLastLesson(L); crs.L = L;
  const cta = any ? `<a class="go" href="#/task/${L}/${any}">Дальше: ${esc(nodeName(L, any).toLowerCase())}${SVG.ar}</a>` : nx ? `<a class="go" href="#/lesson/${L}/${nx.k}">Дальше: ${nx.t.toLowerCase()}${SVG.ar}</a>` : LMETA[L + 1] ? `<a class="go" href="#/lesson/${L + 1}">Урок ${L + 1}${SVG.ar}</a>` : `<a class="go" href="#/task/0/rev">Повторить${SVG.ar}</a>`;
  return `<div class="lh">${back('#/lesson/' + L, `Урок ${L}. ${l.ru}`)}</div><nav class="tabs idx" aria-label="Шаги урока">${all.map(x => `<a href="#/lesson/${L}/${x.k}" ${x === s ? 'aria-current="page"' : ''}>${x.full ? SVG.ok + '<span class="sr">пройдено: </span>' : ''}${x.t}</a>`).join('')}</nav>
    <div class="stp"><div class="mn"><h1 tabindex="-1">${dotted(s.t)}</h1>${def.html(L, l)}</div><aside class="side">${p.step === 'tasks' ? `<div class="wo"><h2>Следующее</h2>${lessonBar(L)}<div style="height:8px"></div>${bar(pct(lessonState(L).done, lessonState(L).total))}</div>` : `<div class="ls"><h2>Упражнения шага</h2><div class="list">${s.ns.map(n => nodeRow(L, n)).join('')}</div></div>`}<div class="cta">${cta}</div></aside></div>`;
}, mount(p, el){
  const L = +p.L, dl = dialogOf(L);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.cov){ const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); $$('.wt .cell.' + b.dataset.cov, el).forEach(x => x.classList.toggle('cov', on)); }
    else if(b.classList.contains('cov')) b.classList.remove('cov');
    else if('py' in b.dataset){ setPinyin(noPy()); b.setAttribute('aria-pressed', !noPy()); $$('.zh', el).forEach(x => { if($('ruby', x)) x.classList.toggle('nopy', noPy()); }); }
    else if('all' in b.dataset){ seqPlay(b, dl.lines.map((x, i) => lineItem(x, L, i)), $$('#dl .dl', el), () => markDay('dlg' + L)); }
  });
} });
const setPinyin = on => { st.pm = on ? 'on' : 'off'; save(); };
