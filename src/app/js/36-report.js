/* Прогресс: обзор за период, уроки, награды, рейтинг. Все числа считаются из прогресса и дневника занятий (14-days), без догадок.
   Чего нет в данных, того нет и на экране: вместо числа стоит объяснение. */
const hm = s => { const m = Math.round(s / 60); return m < 60 ? m + ' мин' : Math.floor(m / 60) + ' ч ' + (m % 60 ? m % 60 + ' мин' : ''); };
const isoDay = x => dayKey(x), addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), monday = () => new Date(weekKey() + 'T12:00:00');
// секунды недели, которая началась в понедельник k: архив недель st.wh, для текущей st.wk
const weekSec = k => k === weekKey() ? wkSec() : ((st.wh || {})[k] || (st.wk && st.wk.w === k ? st.wk : { s: 0 })).s;
const PER = [['w', 'За неделю'], ['m', 'За пять недель'], ['a', 'За всё время']], repF = { per: 'w', sem: 0, board: 'w' };
const MON = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
/* Столбики графика: [подпись, секунды или null (день ещё не наступил), полное имя]. */
function bars(per){
  const m0 = monday();
  if(per === 'w') return WD.map((n, i) => { const k = isoDay(addDays(m0, i)); return [n, k > isoDay() ? null : k === isoDay() ? Math.max(actSec(), (dayLog[k] || [0])[0]) : (dayLog[k] || [0])[0], n]; });
  if(per === 'm') return Array.from({ length: 5 }, (_, i) => { const d = addDays(m0, 7 * (i - 4)); return [d.getDate() + '.' + p2(d.getMonth() + 1), weekSec(isoDay(d)), 'неделя с ' + d.getDate() + '.' + p2(d.getMonth() + 1)]; });
  const by = {}, ks = Object.keys(st.wh || {}).filter(k => k !== weekKey()).concat(weekKey()).sort(); ks.forEach(k => { const m = k.slice(0, 7); by[m] = (by[m] || 0) + weekSec(k); });
  return Object.keys(by).slice(-12).map(m => [MON[+m.slice(5) - 1], by[m], MON[+m.slice(5) - 1] + ' ' + m.slice(0, 4)]);
}
/* Точность: верные первые ответы. За неделю и пять недель берём из дневника, за всё время — из истории слов и правил (st.prog). */
function accuracy(per){
  let n = 0, c = 0;
  if(per === 'a') Object.values(st.prog).forEach(p => { n += p.n || 0; c += Math.min(p.n || 0, p.c || 0); });
  else { const from = isoDay(addDays(monday(), per === 'w' ? 0 : -28)); Object.keys(dayLog).forEach(k => { if(k >= from){ n += dayLog[k][1]; c += dayLog[k][2]; } }); }
  return { n, c };
}
// сколько слов стало «в памяти» за период: сравниваем с числом, записанным в конце прошлой недели
function wordsGain(per){ if(per === 'a') return null; const from = isoDay(addDays(monday(), per === 'w' ? 0 : -28)), k = Object.keys(st.wh || {}).filter(x => x < from && st.wh[x].m != null).sort().pop(); return k ? knownCount() - st.wh[k].m : null; }
/* Слова, на которых чаще ошибаешься: были неверные ответы и слово ещё не закрепилось. Сначала те, где ошибок больше. */
const weakIds = () => Object.keys(st.prog).filter(id => /^w\d{3}$/.test(id) && (st.prog[id].n || 0) > (st.prog[id].c || 0) && memState(id) !== 'know').sort((a, b) => { const p = st.prog[a], q = st.prog[b]; return (q.n - q.c) - (p.n - p.c) || p.c / p.n - q.c / q.n; });
const repTabs = t => `<nav class="tabs" aria-label="Прогресс">${[['', 'Обзор'], ['lessons', 'Уроки'], ['awards', 'Награды'], ['rating', 'Рейтинг']].map(([k, n]) => `<a href="#/report${k ? '/' + k : ''}" ${k === t ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
function chart(per){
  const a = bars(per), top = Math.max(...a.map(x => x[1] || 0)), sum = a.reduce((n, x) => n + (x[1] || 0), 0);
  if(!top) return `<div class="nod"><p><b>${per === 'w' ? 'На этой неделе занятий по дням ещё нет' : 'За этот период занятий не было'}</b></p><p>${per === 'w' && wkSec() ? `Всего за неделю ${hm(wkSec())}: по дням время считается только с сегодняшнего дня.` : 'Столбик появится после первой минуты.'}</p></div>`;
  const best = a.findIndex(x => x[1] === top), m = v => v == null ? '' : v && v < 60 ? '<1' : Math.round(v / 60), lost = per === 'w' ? wkSec() - sum : 0;
  return `<div class="ch0" role="img" aria-label="${a.filter(x => x[1] != null).map(x => x[2] + ': ' + Math.round(x[1] / 60) + ' мин').join(', ')}"><div class="gr0"></div>${a.map((x, i) => `<div class="cb ${i === best ? 'best' : ''}"><span class="v">${m(x[1])}</span><i style="height:${x[1] ? Math.max(2, x[1] / top * 100) : 0}%"></i><span class="l">${x[0]}</span></div>`).join('')}</div>${lost > 90 ? `<p class="sm mut">Ещё ${hm(lost)} за эту неделю без разбивки по дням: дневник появился позже.</p>` : ''}`;
}
// вероятность вспомнить по модели FSRS: средняя по начатым словам сегодня и в следующие 14 дней, если не повторять
const recall = (id, ms) => { const p = st.prog[id]; return p && p.lr && p.s ? fsR(p, ms) : null; };
function memFig(ids){
  const a = ids.filter(id => recall(id, Date.now()) != null); if(a.length < 5) return '';
  const pts = Array.from({ length: 15 }, (_, d) => a.reduce((n, id) => n + recall(id, Date.now() + d * 864e5), 0) / a.length * 100), X = d => 34 + d * 22, Y = v => 10 + (100 - v) * 1.1, n7 = Math.round(pts[7] / 100 * a.length), n0 = Math.round(pts[0] / 100 * a.length);
  return `<section><h2>Если перестать повторять</h2><p>Из ${count(a.length, 'слова', 'слов', 'слов')} сейчас вспомнишь примерно ${n0}, через неделю без повторения ${n7}. Средний шанс через 7 дней ${Math.round(pts[7])}%: ${a.length} × ${(pts[7] / 100).toFixed(2).replace('.', ',')} = ${(a.length * pts[7] / 100).toFixed(1).replace('.', ',')}.</p>
    <svg class="fig" viewBox="0 0 360 150" role="img" aria-label="Доля слов, которые вспомнишь: сегодня ${Math.round(pts[0])} процентов, через 7 дней ${Math.round(pts[7])}, через 14 дней ${Math.round(pts[14])}">${[100, 50, 0].map(v => `<path d="M34 ${Y(v)}H342" stroke="var(--rule)"/><text x="28" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<path d="${pts.map((v, d) => (d ? 'L' : 'M') + X(d) + ' ' + Y(v).toFixed(1)).join('')}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${[0, 7, 14].map(d => `<circle cx="${X(d)}" cy="${Y(pts[d]).toFixed(1)}" r="5" fill="var(--acc)" stroke="var(--bg)" stroke-width="2"/><text class="b" x="${X(d) + (d ? 0 : 6)}" y="${Y(pts[d]) + (pts[d] > 88 ? 22 : -10)}" text-anchor="${d ? d > 7 ? 'end' : 'middle' : 'start'}">${Math.round(pts[d])}%</text><text x="${X(d)}" y="142" text-anchor="${d ? d > 7 ? 'end' : 'middle' : 'start'}">${d ? 'через ' + d + ' дн.' : 'сегодня'}</text>`).join('')}</svg><p class="mut sm">Расчёт по модели FSRS: она оценивает память по твоим прошлым ответам. Это прогноз, а не измерение.</p></section>`;
}
function riskList(ids){
  const risk = ids.map(id => [id, recall(id, Date.now())]).filter(x => x[1] != null && x[1] < 0.9 && wById[x[0]]).sort((x, y) => x[1] - y[1]).slice(0, 6);
  return risk.length < 3 ? '' : `<section><h2>Забудутся первыми</h2><p>Процент показывает шанс вспомнить слово прямо сейчас.</p><div class="list">${risk.map(([id, r]) => { const w = wById[id]; return `<a class="hit" href="#/word/${id}">${zh(w.hz)}<span>${esc(w.ru)}<br><small class="py">${pyW(w)}</small></span><b class="num">${Math.round(r * 100)}%</b></a>`; }).join('')}</div></section>`;
}
const overview = () => {
  const per = repF.per, kn = knownCount(), seen = seenIds(), ac = accuracy(per), sk = streakNow(), g = wordsGain(per), wk = weakIds().filter(id => wById[id]), er = errIds().length;
  return `<div class="n3"><p><b>${kn}</b><span>${plural(kn, 'слово изучено', 'слова изучено', 'слов изучено')}</span><small>${g > 0 ? `+${g} ${per === 'w' ? 'за неделю' : 'за период'}` : seen.length > kn ? `ещё ${seen.length - kn} учишь` : 'всего в курсе ' + deckIds.length}</small></p>
      <p><b>${ac.n ? pct(ac.c, ac.n) + '<small>%</small>' : '—'}</b><span>точность</span><small>${ac.n ? `${ac.c} из ${ac.n} верно` : 'ответов не было'}</small></p>
      <p><b>${sk}<small> ${plural(sk, 'день', 'дня', 'дней')}</small></b><span>серия</span><small>сегодня ${Math.floor(actSec() / 60)} из ${goalMin()} мин</small></p></div>
    <section class="blk g tm"><h2>Время занятий<small>мин</small></h2>${chart(per)}</section>
    <section class="blk er"><h2>Работа над ошибками</h2>${wk.length ? `<ul>${wk.slice(0, 3).map(id => { const w = wById[id]; return `<li><a href="#/word/${id}">${zh(w.hz)}<span>${esc(w.ru)}</span></a></li>`; }).join('')}</ul><p class="sm">Слов с ошибками ${wk.length}${er ? `, заданий по правилам ${er}. <a href="#/task/0/err">Разобрать</a>` : ''}</p><button type="button" class="go wide" id="rwk">Повторить слова${SVG.ar}</button>`
      : `<p>Слов, в которых ты ошибаешься, сейчас нет.${er ? ` Есть ${count(er, 'задание', 'задания', 'заданий')} по правилам с неверным первым ответом.` : ''}</p>${er ? `<a class="go wide" href="#/task/0/err">Разобрать${SVG.ar}</a>` : `<a class="alt wide" href="#/cards">К карточкам</a>`}`}</section>`;
};
const noProgress = () => !Object.keys(st.prog).length && !Object.keys(st.pt || {}).length;
const repEmpty = () => `<div class="rp0"><div><p class="ds">Здесь появятся слова, точность, серия дней и минуты занятий. Пока считать нечего: пройди первый раздел, это около трёх минут.</p><div class="btns"><a class="go" href="#/task/1/intro">Начать урок 1${SVG.ar}</a><a class="alt" href="#/task/0/place">Найти свой урок</a></div></div></div>`;
const tigerPic = () => `<div class="rpic" aria-hidden="true">${art('seal', 'sealb')}${art('tiger', 'tg', true)}</div>`;
screen('report', { wide: true, course: true, title: () => 'Прогресс', view(){
  const none = noProgress(), seen = seenIds();
  return `${repTabs('')}<div class="rpt ${none ? 'none' : ''}"><div class="ph"><h1 tabindex="-1">${dotted('Мой прогресс')}</h1></div>${none ? '' : `<select class="fld per" data-sel="per" aria-label="Период">${PER.map(([v, t]) => `<option value="${v}" ${v === repF.per ? 'selected' : ''}>${t}</option>`).join('')}</select>`}${tigerPic()}<div class="ov" id="ov">${none ? repEmpty() : overview()}</div></div>
    ${none ? '' : `<div class="duo">${memFig(seen)}${riskList(seen)}</div><p class="mut sm nt1">«Изучено» — слово, которое можно не повторять трое суток и дольше: до этого оно должно несколько раз вспомниться в разные дни. Точность: верные первые ответы делим на все ответы и умножаем на 100.</p>`}`;
}, mount(p, el){
  wire(el, (k, v) => { if(k === 'per'){ repF.per = v; $('#ov', el).innerHTML = overview(); } });
  el.addEventListener('click', e => { if(!e.target.closest('#rwk')) return; const pool = poolUpTo(LMAX), m = ['ru', 'hz', 'listen', 'spell'], ws = weakIds().map(id => wById[id]).filter(Boolean).slice(0, 12), t = ws.map((w, i) => wordTask(w, m[i % m.length], pool) || wordTask(w, 'ru', pool)).filter(Boolean); if(t.length) startExtra('drill', 0, t); });
} });
/* Соседние вкладки. Имя вкладки берём только из списка. */
const REP = {
  lessons: { t: 'Уроки', html(){
    const sem = curSem(), ls = LESSONS.filter(l => semOf(l.L) === sem), full = lessonsFull(sem), sc = LESSONS.reduce((a, l) => a + lessonState(l.L).total, 0), dn = doneNodes();
    return `<div class="pg"><div class="mn"><ol class="lrs">${ls.map(l => { const x = lessonState(l.L); return `<li><a href="#/lesson/${l.L}"><span class="n">${p2n(l.L)}</span><span><b>${esc(l.ru)}</b>${bar(pct(x.done, x.total))}</span><span class="num">${x.full ? tick : x.done + '/' + x.total}</span></a></li>`; }).join('')}</ol></div>
      <aside class="sd blk"><p class="nn">${full}<small>/${ls.length}</small></p><p class="ds">${plural(full, 'урок пройден', 'урока пройдено', 'уроков пройдено')} целиком</p>${bar(pct(dn, sc))}<p class="sm">Разделов ${dn} из ${sc}: ${dn} : ${sc} × 100 = ${pct(dn, sc)}%.</p><p class="sm">Топиков наизусть ${topicsDone()} из 5. <a href="#/topics">Открыть топики</a></p><p class="sm">Уроки 16–30 готовятся.</p></aside></div>`; } },
  awards: { t: 'Награды', html(){
    const lv = level(st.xp || 0), g = st.ach || {}, n = Object.keys(g).length;
    return `<div class="pg"><div class="mn"><ul class="aws">${ACHS.map(([k, t]) => `<li class="${g[k] ? 'on2' : ''}"><span class="ws zh" lang="zh-CN" aria-hidden="true">${g[k] ? '好' : ''}</span><b>${esc(t)}</b><small>${g[k] ? new Date(g[k]).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : 'ещё нет'}</small></li>`).join('')}</ul></div>
      <aside class="sd blk"><p class="nn">${n}<small>/${ACHS.length}</small></p><p class="ds">${plural(n, 'награда', 'награды', 'наград')}</p><h2>Уровень ${lv.n}. ${esc(lv.name)}</h2>${lv.to ? bar(pct((st.xp || 0) - lv.from, lv.to - lv.from)) : ''}<p class="sm">${count(st.xp || 0, 'очко', 'очка', 'очков')}${lv.to ? `, до следующего уровня ${lv.to} − ${st.xp || 0} = ${lv.to - (st.xp || 0)}` : ''}. Два очка за верный ответ и 10 за раздел.</p></aside></div>`; } },
  rating: { t: 'Рейтинг', html: () => `<div class="nar" id="lb">${boardIntro()}</div>` }
};
screen('report/:t', { wide: true, course: true, title: p => (Object.prototype.hasOwnProperty.call(REP, p.t) ? REP[p.t] : {}).t || 'Прогресс', view(p){
  if(!Object.prototype.hasOwnProperty.call(REP, p.t)){ go('#/report', true); return null; }
  return `${repTabs(p.t)}<div class="ph"><h1 tabindex="-1">${dotted(REP[p.t].t)}</h1></div>${REP[p.t].html()}`;
}, mount(p, el){
  if(!$('#lb', el)) return; wire(el, (k, v) => { if(k === 'board'){ repF.board = v; drawBoard(); } });
  el.addEventListener('click', async e => {
    if(e.target.closest('#jn')){ const n = cleanNick($('#nick').value); if(n.length < 2) return toast('Псевдоним: от 2 до 20 знаков.'); const b = $('#jn'); b.disabled = true; b.textContent = 'Добавляем…'; let ok = false; try{ ok = await joinBoard(n); }catch(x){ st.rate = false; save(); } if(!ok) toast('Рейтинг не ответил. Попробуй ещё раз позже.'); if($('#lb')) ok ? drawBoard() : $('#lb').innerHTML = boardIntro(); }
    if(e.target.closest('#lv')){ if(await ask('Выйти из рейтинга?', '<p>Строка с твоим псевдонимом будет удалена. Прогресс останется.</p>', [['y', 'Выйти из рейтинга', 'go'], ['n', 'Остаться']]) === 'y'){ const g = await leaveBoard(); toast(g ? 'Ты больше не в рейтинге' : 'Строка пока не удалена: нет связи. Выйди ещё раз, когда появится сеть.'); if($('#lb')) $('#lb').innerHTML = boardIntro(); } }
    if(e.target.closest('#rl')) drawBoard();
  });
  if(st.rate) drawBoard();
} });
const boardIntro = () => `<p>По желанию: место среди тех, кто тоже занимается. Все увидят псевдоним, минуты за неделю, серию и число выученных слов. Настоящее имя не пиши.</p><label class="lb" for="nick">Псевдоним</label><input class="fld" id="nick" maxlength="20" autocomplete="off" value="${esc(st.nick || '')}"><div class="btns"><button type="button" class="go" id="jn">Участвовать в рейтинге</button></div>`;
async function drawBoard(){
  const box = $('#lb'); if(!box) return; box.innerHTML = '<p class="mut">Загружаю рейтинг…</p>';
  try{
    await publishMe(); const me = (rUser() || {}).uid, w = repF.board === 'w', a = (await loadBoard()).filter(r => w ? r.s > 0 || r.id === me : true).sort((x, y) => w ? y.s - x.s : y.m - x.m || y.l - x.l), i = a.findIndex(r => r.id === me), show = a.slice(0, 20); if(!$('#lb')) return; if(i >= 20) show.push(a[i]);
    $('#lb').innerHTML = sw('board', repF.board, [['w', 'Неделя'], ['k', 'Знания']], 'Рейтинг') + `<table class="rt" style="margin-top:12px"><thead><tr><th>Место</th><th>Псевдоним</th><th>${w ? 'Время' : 'Слов, уроков'}</th></tr></thead><tbody>${show.map(r => `<tr class="${r.id === me ? 'me' : ''}"><td>${a.indexOf(r) + 1}</td><td>${esc(r.n)}${r.id === me ? ' (ты)' : ''}</td><td>${w ? hm(r.s) : r.m + ', ' + r.l}</td></tr>`).join('')}</tbody></table>${a.length ? '' : '<p>На этой неделе ещё никто не занимался.</p>'}<p style="margin-top:10px"><button type="button" class="lnk" id="lv">Выйти из рейтинга</button></p>`;
  }catch(e){ if($('#lb')) $('#lb').innerHTML = '<div class="fail"><b>Рейтинг не загрузился.</b><p>Нужен интернет. Твой прогресс сохранён.</p></div><button type="button" class="alt" id="rl">Повторить</button>'; }
}

/* Для автора: какие задания чаще всего решают неверно (без имён). Адрес …#taskstats. */
screen('taskstats', { wide: true, course: true, title: () => 'Статистика заданий', view: () => head('Статистика заданий', 'Задания, на которые ответили не меньше пяти раз, от самых трудных. Меньше 30% верных — стоит проверить ответ в базе.') + '<div id="ts"><p class="mut">Загружаю…</p></div>', async mount(){
  try{
    if(!rUser()) await guestCreate(); const rows = []; let tk = '';
    do{ const j = await fsReq('GET', '/taskstats?pageSize=300' + (tk ? '&pageToken=' + encodeURIComponent(tk) : '')); tk = j.nextPageToken || ''; (j.documents || []).forEach(d => { const f = d.fields || {}; rows.push({ id: d.name.split('/').pop(), a: +(f.a && f.a.integerValue) || 0, c: +(f.c && f.c.integerValue) || 0 }); }); }while(tk);
    const u = rows.filter(x => x.a >= 5).sort((x, y) => x.c / x.a - y.c / y.a); if($('#ts')) $('#ts').innerHTML = `<p>В базе ${rows.length}, показано ${u.length}.</p><table class="rt"><thead><tr><th>Задание</th><th>Ответов</th><th>Верно</th></tr></thead><tbody>${u.map(x => `<tr><td>${esc(x.id)}</td><td>${x.a}</td><td>${x.c} (${pct(x.c, x.a)}%)</td></tr>`).join('')}</tbody></table>`;
  }catch(e){ if($('#ts')) $('#ts').innerHTML = '<div class="fail"><b>Не удалось прочитать статистику.</b><p>Проверь связь и открой страницу ещё раз.</p></div>'; }
} });
