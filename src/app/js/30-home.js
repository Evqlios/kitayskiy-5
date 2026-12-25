/* Главная: что сделать сегодня и содержание курса по семестрам. */
const MIN_PER = 12 / 60;                         // оценка: около 12 секунд на одно задание
const mins = n => Math.max(1, Math.round(n * MIN_PER));
const NTASK = { gram: 7, phon: 6, sent: 9, sgu: 12, test: 20, listen: 10, sign: 10, tone: 10 };   // сколько в разделе заданий, в среднем: только для оценки времени
const nodeTime = (L, n) => { const k = isIntro(n) ? Math.min(16, 2 * Math.ceil(LMETA[L].words / Math.max(1, LMETA[L].av.filter(isIntro).length))) : NTASK[n] || 8; return Math.max(1, Math.round(mins(k) * (1 - nodePart(L, n) / 100 * 0.9))); };
function todayPlan(){
  const sem = curSem(), due = dueAll(sem), rp = revPlan(sem), rn = rp.w + rp.r, nx = nextNode(), out = [], doneToday = lsJson('hz5day', {}), did = doneToday.d === today() ? doneToday.k || [] : [];
  if(due) out.push({ h: '#/task/0/rev', t: 'Повторить ' + [rp.w ? count(rp.w, 'слово', 'слова', 'слов') : '', rp.r ? count(rp.r, 'правило', 'правила', 'правил') : ''].filter(Boolean).join(' и '), s: due > rn ? 'всего к сроку ' + due + ', начнём с самых давних' : 'срок наступил', m: mins(rn) });
  else if(did.includes('rev')) out.push({ h: '#/task/0/rev', t: 'Повторение', s: 'на сегодня всё', done: true });
  if(nx){ const p = nodePart(nx.L, nx.n); out.push({ h: `#/task/${nx.L}/${nx.n}`, t: nodeName(nx.L, nx.n), s: `урок ${nx.L}, «${LMETA[nx.L].ru.replace(/[!?]$/, '')}»` + (p ? `, сделано ${p} %` : ''), m: nodeTime(nx.L, nx.n) }); }
  const L = nx ? nx.L : LMAX, er = errIds().length, ln = did.includes('dlg' + L);
  if(er >= 3) out.push({ h: '#/task/0/err', t: 'Разобрать ошибки', s: count(Math.min(er, 10), 'задание', 'задания', 'заданий') + ', где ты ошибался', m: mins(Math.min(er, 10)) });
  else if(LMETA[L].dlg) out.push(LMETA[L].dlg === 'dialog' ? { h: '#/roles/' + L, t: 'Диалог по ролям', s: 'урок ' + L + ', читаешь одну роль вслух', m: 3, done: ln } : { h: '#/lesson/' + L, t: 'Прочитать текст урока', s: 'урок ' + L + ', вслух за диктором', m: 3, done: ln });
  const to = nextStep().h, cur = out.find(x => x.h === to && !x.done) || out.find(x => !x.done); if(cur) cur.now = true;   // выделено то же дело, которое откроет кнопка внизу
  return out;
}
function markDay(k){ const o = lsJson('hz5day', {}), a = o.d === today() ? o.k || [] : []; if(!a.includes(k)) a.push(k); lsSet('hz5day', JSON.stringify({ d: today(), k: a })); }
const semSwitch = () => `<div class="sem" role="group" aria-label="Семестр" data-sem>${SEMS.map(s => `<button type="button" aria-pressed="${s.id === semState.cur}" data-id="${s.id}">${s.t}</button>`).join('')}</div>`;
function semBody(){
  const s = SEMS[semState.cur - 1], ls = lessonsOf(s.id);
  if(!ls.length) return `<div class="empty"><b>Уроки ${s.from}–${s.to} готовятся</b><p>Материалов этого семестра ещё нет: сайт составлен по учебнику, а следующая книга не добавлена. Прогресс первого семестра хранится отдельно и не изменится.</p></div>`;
  const nx = nextNode(s.id); let h = '';
  META.parts.filter(p => p[0] >= s.from && p[0] <= s.to).forEach(p => {
    h += `<h2>${esc(p[2])} <span class="zh" lang="zh-CN">${esc(p[3])}</span></h2>`;
    ls.filter(l => l.L >= p[0] && l.L <= p[1]).forEach(l => { const x = lessonState(l.L), cur = nx && nx.L === l.L; h += `<a href="#/lesson/${l.L}" class="${cur ? 'cur' : !x.started ? 'far' : ''}" ${cur ? 'aria-current="step"' : ''}><span class="k num">${l.L}</span><span class="n">${esc(l.ru)}</span><span class="p">${x.full ? 'пройден' : x.started ? x.done + ' из ' + x.total : l.words + ' сл.'}</span></a>`; });
  });
  return h + `<p class="sm mut" style="margin-top:12px">Пройдено ${count(lessonsFull(s.id), 'урок', 'урока', 'уроков')} из ${ls.length}.</p>`;
}
const EXTRA = [['#/practice', 'Практика', 'один вид заданий по любому уроку'], ['#/dict', 'Словарь', META.words.filter(w => w[2] !== 's').length + ' слов, поиск и фильтры'], ['#/cards', 'Карточки слов', 'показ и самооценка'], ['#/theory', 'Правила', 'грамматика и фонетика уроков'], ['#/topics', 'Топики', 'пять текстов наизусть'], ['#/roles', 'Диалоги по ролям', 'реплики с диктором'], ['#/situations', 'Ситуации общения', 'готовые фразы по случаю'], ['#/write', 'Письмо знаков', 'по чертам и по памяти'], ['#/speak', 'Произношение', 'запись голоса и сравнение тона'], ['#/exam', 'Экзамен А1', '30 вопросов с ответами']];
screen('', { title: () => 'Сегодня', view(){
  const fresh = !Object.keys(st.prog).length && !Object.keys(st.pt || {}).length, sk = streakNow(), a = Math.floor(actSec() / 60);
  const top = fresh ? `<div class="hd"><h1 tabindex="-1">Китайский с первого урока</h1><p>Конспект и задания по учебнику Сизовой, уроки 1–${LMAX}. Все слова и фразы озвучены, ошибки возвращаются на повторение.</p></div>
    <div class="btns"><a class="go" href="#/task/1/intro">Начать урок 1</a><a class="alt" href="#/task/0/place">Я уже учил: найти свой урок</a></div>
    <p style="margin-top:10px"><button class="lnk" type="button" data-in>Есть прогресс на другом устройстве? Войти через Google</button></p>`
  : (() => { const p = todayPlan(), left = p.filter(x => !x.done), t = left.reduce((n, x) => n + x.m, 0), W = ['', 'Одно дело', 'Два дела', 'Три дела'];
    return `<div class="hd"><h1 tabindex="-1">${left.length ? `${W[left.length]}, около ${count(t, 'минуты', 'минут', 'минут')}` : 'На сегодня всё'}</h1><p>${sk > 1 ? days(sk) + ' подряд. ' : sk === 1 && actSec() >= goalSec() ? 'Сегодняшний день засчитан. ' : ''}Сегодня ${count(a, 'минута', 'минуты', 'минут')} из ${goalMin()}.</p></div>
    <ol class="plan">${p.map(x => `<li><a href="${x.h}" class="${x.done ? 'done' : ''}"><i aria-hidden="true">${x.done ? '<svg viewBox="0 0 16 16" width="14" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m3 8.5 3.2 3L13 4.5"/></svg>' : ''}</i><span><b class="${x.now ? 'hl' : ''}">${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class="m num">${x.done ? 'готово' : x.m + ' мин'}</span></a></li>`).join('')}</ol>`; })();
  return `<div class="home"><div class="ha">${top}</div><div class="hb">${semSwitch()}<div class="toc" id="toc">${semBody()}</div></div><div class="hc">
    <h2>Приложения</h2><div class="list">${EXTRA.map(x => `<a class="row" href="${x[0]}"><span>${x[1]}<small>${x[2]}</small></span></a>`).join('')}</div>
    <div class="btns"><a class="lnk" href="#/report">Отчёт</a><a class="lnk" href="#/settings">Настройки и профиль</a></div></div></div>`;
}, mount(p, el){
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-sem] button'); if(b){ setSem(+b.dataset.id); $$('[data-sem] button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#toc').innerHTML = semBody(); contSync(); }
    if(e.target.closest('[data-in]')) signIn();
  });
} });

/* Урок одной страницей: правило, диалог, слова, задания. */
// пример правила: [китайский, пиньинь, перевод, номер записи, текст для диктора]; у примеров на звуки и тоны иероглифов нет, показываем пиньинь
// перечисление «再 / 中 / 见» берёт пиньинь из самого правила: часть этих знаков есть только в примерах
const exRuby = x => { const a = x[0].split(/\s*\/\s*/), b = String(x[1]).split(/\s*\/\s*/); return a.length > 1 && a.length === b.length ? `<div class="zh ${noPy() ? 'nopy' : ''}" lang="zh-CN">${a.map((t, i) => `<ruby data-c="${normHz(t).length}">${esc(t)}<rt>${py(b[i])}</rt></ruby>`).join('<span class="mut"> / </span>')}</div>` : rubyBox(x[0]); };
const exHtml = x => `<div class="ex" data-hl><div>${x[0] ? exRuby(x) : `<div class="py big-py">${py(x[1])}</div>`}${x[3] ? sayBtn({ id: x[3], text: x[4] }, { label: x[2] }) : ''}</div><small>${esc(x[2])}</small></div>`;
const ruleHtml = (a, id, tag) => `<${tag || 'h2'} ${id ? `id="${id}"` : ''}>${zhWrap(a.t)}</${tag || 'h2'}>` + ruleBody(a);
const ruleBody = a => `<p><b>${zhWrap(a.s)}</b></p>${(a.r || []).map(x => `<p>${zhWrap(x)}</p>`).join('')}${a.sc && a.sc.length ? schema(a.sc) : ''}${(a.ex || []).map(exHtml).join('')}${a.n ? `<p>${zhWrap(a.n)}</p>` : ''}<p class="src">${esc(a.src)}</p>`;
// схема правила: части предложения — рамками, варианты через «;» — строками
const schema = sc => String(sc).split(/;\s+/).map(v => `<div class="sch">${(/[А-ЯЁ]{4}/.test(v) ? v.split(/\s\+\s/) : v.split(/\s+·\s+/)).map(x => `<span>${zhWrap(x)}</span>`).join('')}</div>`).join('');
const whoName = (L, who) => { const r = (dialogOf(L).roles || []).find(x => x.who === who); return r ? r.name.replace(/\s*\(.*\)/, '') : String(who).split('、').map(x => String((wByHz[x] || {}).ru || x).replace(/\s*\(.*\)/, '')).join(', '); };   // реплику могут говорить несколько человек сразу
const lineItem = (x, L, i) => { const s = SENTS.find(q => normHz(q.hz) === normHz(x.hz)); return { id: s ? s.id : 'd' + L + '_' + i, text: x.hz, voice: x.g, tag: 'd' + L + '_' + i }; };
const lineHtml = (x, L, i) => `<div class="dl ${x.who ? '' : 'solo'}" data-hl data-i="${i}">${x.who ? `<b>${esc(whoName(L, x.who))}</b>` : ''}${rubyBox(x.hz)}${sayBtn(lineItem(x, L, i), { voice: x.g, tag: 'd' + L + '_' + i, label: x.ru })}<div class="ru">${esc(x.ru)}</div></div>`;
const nodeNote = (L, n) => { const s = nodeStars(L, n), p = nodePart(L, n); return s ? (s === 3 ? 'на отлично' : s === 2 ? 'хорошо' : 'пройдено') : p ? p + ' %' : ''; };
screen('lesson/:L', { course: true, view(p){
  const l = LMETA[p.L]; if(!l){ go('#/', true); return null; }
  const L = l.L, th = lessonTheory(L), dl = dialogOf(L), ws = lessonWords(L).concat(lessonNames(L)), cs = CHARS.filter(c => c.L === L), x = lessonState(L), prev = LMETA[L - 1], next = LMETA[L + 1]; setLastLesson(L);
  const parts = [th.length && ['s1', 'Правила'], dl && ['s2', dl.kind === 'text' ? 'Текст' : 'Диалог'], ['s3', 'Слова'], ['s4', 'Задания']].filter(Boolean);
  return back('#/', 'Содержание') + `<header><div class="lead"><h1 tabindex="-1">Урок ${L}.<br>${esc(l.ru)}</h1>${zh(l.zh)}</div><p style="margin-top:12px">${zhWrap(l.goal)}</p><p class="src">Учебник, ${esc(l.pg)}. ${x.started ? `Пройдено ${x.done} из ${x.total}.` : ''}</p></header>
  <nav class="idx" aria-label="Части урока">${parts.map((q, i) => `<a href="#${q[0]}" class="${i ? '' : 'now'}">${q[1]}</a>`).join('')}</nav><div class="doc">
  ${th.slice(0, 2).map((a, i) => ruleHtml(a, i ? '' : 's1')).join('')}${th.slice(2).map(a => `<details class="more"><summary><b>${zhWrap(a.t)}</b><small>${zhWrap(a.s)}</small></summary>${ruleBody(a)}</details>`).join('')}
  ${dl ? `<h2 id="s2">${dl.kind === 'text' ? 'Текст' : 'Диалог'} урока</h2><p>${zhWrap(dl.intro)}</p><div class="sw"><button type="button" data-all aria-pressed="false">Слушать подряд</button><button type="button" data-py aria-pressed="${!noPy()}">Пиньинь</button></div><div id="dl">${dl.lines.map((q, i) => lineHtml(q, L, i)).join('')}</div>${dl.kind === 'dialog' ? `<p><a class="lnk" href="#/roles/${L}">Прочитать по ролям</a></p>` : ''}<p class="src">Учебник, с. ${dl.pg}. Перевод составлен для сайта.</p>` : ''}
  <h2 id="s3">Слова</h2><p>Закрой столбец и проверь себя. Касание открывает одну ячейку.</p><div class="sw"><button type="button" aria-pressed="false" data-cov="py">Закрыть пиньинь</button><button type="button" aria-pressed="false" data-cov="ru">Закрыть перевод</button></div>
  <table class="wt"><tbody>${ws.map(w => `<tr><td class="w"><a class="zh" lang="zh-CN" href="#/word/${w.id}">${esc(w.hz)}</a><button type="button" class="cell py">${pyW(w)}</button></td><td><button type="button" class="cell ru">${esc(w.ru)}</button></td><td>${sayBtn(sayOf(w), { label: w.ru })}</td></tr>`).join('')}</tbody></table>
  ${cs.length ? `<h3>Знаки урока</h3><p class="chs" lang="zh-CN">${cs.map(c => `<a class="zh" href="#/word/${c.id}">${esc(c.hz)}</a>`).join('')}</p><p><a class="lnk" href="#/write/l/${L}">Писать эти знаки</a></p>` : ''}
  <h2 id="s4">Задания</h2><div class="list">${L > 1 && LMETA[L - 1] ? `<a class="row" href="#/task/${L}/warm"><span>Разминка<small>слова прошлого урока, в зачёт не идёт</small></span><span class="m">2 мин</span></a>` : ''}${nodesOf(L).map(([n]) => `<a class="row" href="#/task/${L}/${n}"><span>${nodeName(L, n)}</span><span class="m">${nodeNote(L, n) || nodeTime(L, n) + ' мин'}</span></a>`).join('')}</div>
  ${l.topic ? `<p style="margin-top:12px"><a class="lnk" href="#/topics/${l.topic}">Топик ${l.topic} к этому уроку</a></p>` : ''}
  <div class="btns">${prev ? `<a class="lnk" href="#/lesson/${prev.L}">← Урок ${prev.L}</a>` : ''}${next ? `<a class="lnk" style="margin-left:auto" href="#/lesson/${next.L}">Урок ${next.L} →</a>` : ''}</div></div>`;
}, title: p => 'Урок ' + p.L + '. ' + LMETA[p.L].ru, mount(p, el){
  const L = +p.L, dl = dialogOf(L), links = $$('.idx a', el); if(!links.length) return;
  $('.idx', el).addEventListener('click', e => { const a = e.target.closest('a'); if(a){ e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); } });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.cov){ const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); $$('.wt .cell.' + b.dataset.cov, el).forEach(x => x.classList.toggle('cov', on)); }
    else if(b.classList.contains('cov')) b.classList.remove('cov');
    else if('py' in b.dataset){ setPinyin(noPy()); b.setAttribute('aria-pressed', !noPy()); $$('.zh', el).forEach(x => { if($('ruby', x)) x.classList.toggle('nopy', noPy()); }); }
    else if('all' in b.dataset){ if(b.getAttribute('aria-pressed') === 'true') return stopSound(); b.setAttribute('aria-pressed', 'true'); playAll(dl.lines.map((x, i) => lineItem(x, L, i)), i => { $$('#dl .dl', el).forEach((x, k) => x.classList.toggle('now', k === i)); if(i < 0){ b.setAttribute('aria-pressed', 'false'); } else { const r = $$('#dl .dl', el)[i]; followText(r, lineItem(dl.lines[i], L, i).id); const q = r.getBoundingClientRect(); if(q.bottom > innerHeight - 90 || q.top < 60) r.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); if(i === dl.lines.length - 1) markDay('dlg' + L); } }); }
  });
  const spy = () => { if(!el.isConnected) return removeEventListener('scroll', spy); let on = links[0]; links.forEach(a => { const t = $(a.getAttribute('href')); if(t && t.getBoundingClientRect().top < 140) on = a; }); if(innerHeight + scrollY >= document.body.scrollHeight - 4) on = links[links.length - 1]; links.forEach(a => a.classList.toggle('now', a === on)); };
  addEventListener('scroll', spy, { passive: true });
} });
const setPinyin = on => { st.pm = on ? 'on' : 'off'; save(); };
