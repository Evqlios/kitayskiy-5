/* Отчёт: что в памяти, как шли недели, что скоро забудется, уроки, награды, рейтинг. Все числа считаются из прогресса, без догадок. */
const hm = s => { const m = Math.round(s / 60); return m < 60 ? m + ' мин' : Math.floor(m / 60) + ' ч ' + (m % 60 ? m % 60 + ' мин' : ''); };
function lastWeeks(n){ const d = new Date(weekKey() + 'T12:00:00'), out = []; for(let i = 0; i < n; i++){ const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7 * i), k = x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()), h = i ? (st.wh || {})[k] || (st.wk && st.wk.w === k ? st.wk : null) : { s: wkSec() }; out.unshift({ x, s: h ? h.s : 0 }); } return out; }
const wkLabel = x => x.getDate() + '.' + p2(x.getMonth() + 1);
function weekFig(){
  const a = lastWeeks(6), top = Math.max(600, ...a.map(x => x.s)); if(!a.some(x => x.s)) return '';
  return `<h2>Недели</h2><p>Минуты занятий, неделя начинается в понедельник.</p><svg class="fig" viewBox="0 0 360 150" role="img" aria-label="${a.map(x => 'с ' + wkLabel(x.x) + ' — ' + Math.round(x.s / 60) + ' мин').join(', ')}"><path d="M0 120.5H360" stroke="var(--line)"/>${a.map((x, i) => { const h = Math.round(x.s / top * 92), l = 14 + i * 60; return (h > 2 ? `<path d="M${l} 120V${120 - h + 4}q0-4 4-4h24q4 0 4 4V120z" fill="var(${i === 5 ? '--blue' : '--ink'})"/>` : '') + `<text x="${l + 16}" y="${112 - h}" text-anchor="middle" style="fill:var(--ink)">${Math.round(x.s / 60)}</text><text x="${l + 16}" y="140" text-anchor="middle">${i === 5 ? 'сейчас' : wkLabel(x.x)}</text>`; }).join('')}</svg>`;
}
// вероятность вспомнить по модели FSRS: средняя по начатым словам сегодня и в следующие 14 дней, если не повторять
const recall = (id, ms) => { const p = st.prog[id]; return p && p.lr && p.s ? fsR(p, ms) : null; };
function memFig(ids){
  const a = ids.filter(id => recall(id, Date.now()) != null); if(a.length < 5) return '';
  const pts = Array.from({ length: 15 }, (_, d) => a.reduce((n, id) => n + recall(id, Date.now() + d * 864e5), 0) / a.length * 100), X = d => 34 + d * 22, Y = v => 10 + (100 - v) * 1.1, n7 = Math.round(pts[7] / 100 * a.length), n0 = Math.round(pts[0] / 100 * a.length);
  return `<h2>Если перестать повторять</h2><p>Из ${count(a.length, 'слова', 'слов', 'слов')} сейчас вспомнишь примерно ${n0}, через неделю без повторения — ${n7}.</p>
    <svg class="fig" viewBox="0 0 360 150" role="img" aria-label="Доля слов, которые вспомнишь: сегодня ${Math.round(pts[0])} процентов, через 7 дней ${Math.round(pts[7])}, через 14 дней ${Math.round(pts[14])}">${[100, 50, 0].map(v => `<path d="M34 ${Y(v)}H342" stroke="var(--rule)"/><text x="28" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<path d="${pts.map((v, d) => (d ? 'L' : 'M') + X(d) + ' ' + Y(v).toFixed(1)).join('')}" fill="none" stroke="var(--blue)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${[0, 7, 14].map(d => `<circle cx="${X(d)}" cy="${Y(pts[d]).toFixed(1)}" r="4.5" fill="var(--blue)" stroke="var(--bg)" stroke-width="2"/><text x="${X(d) + (d ? 0 : 6)}" y="${Y(pts[d]) + (pts[d] > 88 ? 22 : -10)}" text-anchor="${d ? d > 7 ? 'end' : 'middle' : 'start'}" style="fill:var(--ink)">${Math.round(pts[d])} %</text><text x="${X(d)}" y="142" text-anchor="${d ? d > 7 ? 'end' : 'middle' : 'start'}">${d ? 'через ' + d + ' дн.' : 'сегодня'}</text>`).join('')}</svg><p class="mut sm">Расчёт по модели FSRS: она оценивает память по твоим прошлым ответам. Это прогноз, а не измерение.</p>`;
}
const repF = { sem: 0, board: 'w' };
function repBody(){
  const sem = repF.sem, all = deckIds.filter(w => inSem(w[1], sem)), ls = LESSONS.filter(l => inSem(l.L, sem)), seen = seenIds(sem), kn = knownCount(sem);
  if(!all.length) return empty('Во втором семестре пока нет уроков', 'Когда появятся уроки 16–30, их прогресс будет считаться здесь отдельно от первого семестра.');
  const risk = seen.map(id => [id, recall(id, Date.now())]).filter(x => x[1] != null && x[1] < 0.9).sort((x, y) => x[1] - y[1]).slice(0, 8), full = lessonsFull(sem);
  return `<div class="big3"><p><b>${kn}</b><span>${plural(kn, 'слово', 'слова', 'слов')} в памяти из ${all.length}</span></p><p><b>${full}</b><span>${plural(full, 'урок пройден', 'урока пройдено', 'уроков пройдено')} из ${ls.length}</span></p><p><b>${dueAll(sem)}</b><span>${plural(dueAll(sem), 'задание', 'задания', 'заданий')} на повторение</span></p></div>
    <p class="mut sm" style="margin-top:8px">«В памяти» — слово, которое можно не повторять трое суток и дольше. Новые слова попадают сюда после нескольких повторений в разные дни.</p>
    ${memFig(seen)}${risk.length >= 3 && D ? `<h2>Забудутся первыми</h2><div class="list">${risk.map(([id, r]) => { const w = wById[id]; return w ? `<a class="hit" href="#/word/${id}">${zh(w.hz)}<span>${esc(w.ru)}<br><small class="py">${pyW(w)}</small></span><small class="num">${Math.round(r * 100)} %</small></a>` : ''; }).join('')}</div>` : ''}
    <h2>Уроки</h2>${ls.map(l => { const x = lessonState(l.L); return `<a class="lr" href="#/lesson/${l.L}"><span class="num">${l.L}</span>${bar(pct(x.done, x.total), x.full)}<span>${x.full ? 'пройден' : x.done + ' из ' + x.total}</span></a>`; }).join('')}`;
}
screen('report', { course: true, view(){
  const sk = streakNow(), lv = level(st.xp || 0), best = Object.keys(st.ach || {}).length, a = Object.keys(st.prog).length;
  if(!a && !Object.keys(st.pt || {}).length) return head('Отчёт') + empty('Пока считать нечего', 'После первого раздела здесь появятся слова в памяти, минуты по неделям и прогноз, что пора повторить.') + '<div class="btns"><a class="go" href="#/task/1/intro">Начать урок 1</a></div>';
  return head('Отчёт', `${sk ? days(sk) + ' подряд' : 'Серия пока не идёт'}. Сегодня ${hm(actSec())} из ${goalMin()}, на этой неделе ${hm(wkSec())}.`)
    + `<div style="margin-top:14px">${sw('sem', repF.sem, [[0, 'Весь курс'], [1, '1 семестр'], [2, '2 семестр']], 'Семестр')}</div><div id="rb">${repBody()}</div>` + weekFig()
    + `<h2>Топики наизусть</h2><p>${topicsDone()} из 5. <a class="lnk" href="#/topics">Открыть топики</a></p>
    <h2>Уровень ${lv.n}: ${esc(lv.name)}</h2><p>${count(st.xp || 0, 'очко', 'очка', 'очков')}${lv.to ? `, до следующего уровня ${lv.to - (st.xp || 0)}` : ''}. Два очка за верный ответ и 10 за раздел.</p>${lv.to ? bar(pct((st.xp || 0) - lv.from, lv.to - lv.from)) : ''}
    <h2>Награды: ${best} из ${ACHS.length}</h2><div class="list">${ACHS.map(([k, t]) => { const g = (st.ach || {})[k]; return `<div class="row"><span ${g ? '' : 'class="mut"'}>${esc(t)}</span><span class="m">${g ? new Date(g).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) : 'ещё нет'}</span></div>`; }).join('')}</div>
    <h2 id="rate">Рейтинг</h2><div id="lb">${boardIntro()}</div>`;
}, mount(p, el){
  if(!$('#lb', el)) return; wire(el, (k, v) => { if(k === 'sem'){ repF.sem = +v; $('#rb').innerHTML = repBody(); } if(k === 'board'){ repF.board = v; drawBoard(); } });
  el.addEventListener('click', async e => {
    if(e.target.closest('#jn')){ const n = cleanNick($('#nick').value); if(n.length < 2) return toast('Псевдоним: от 2 до 20 знаков.'); const b = $('#jn'); b.disabled = true; b.textContent = 'Добавляем…'; let ok = false; try{ ok = await joinBoard(n); }catch(x){ st.rate = false; save(); } if(!ok) toast('Рейтинг не ответил. Попробуй ещё раз позже.'); if($('#lb')) ok ? drawBoard() : $('#lb').innerHTML = boardIntro(); }
    if(e.target.closest('#lv')){ if(await ask('Выйти из рейтинга?', '<p>Строка с твоим псевдонимом будет удалена. Прогресс останется.</p>', [['y', 'Выйти из рейтинга', 'go'], ['n', 'Остаться']]) === 'y'){ const g = await leaveBoard(); toast(g ? 'Ты больше не в рейтинге' : 'Строка пока не удалена: нет связи. Выйди ещё раз, когда появится сеть.'); if($('#lb')) $('#lb').innerHTML = boardIntro(); } }
    if(e.target.closest('#rl')) drawBoard();
  });
  if(st.rate) drawBoard();
} });
const boardIntro = () => `<p>По желанию: место среди тех, кто тоже занимается. Все увидят псевдоним, минуты за неделю, серию и число выученных слов. Настоящее имя не пиши.</p><label class="lb" for="nick">Псевдоним</label><input class="fld" id="nick" maxlength="20" autocomplete="off" value="${esc(st.nick || '')}"><div class="btns"><button type="button" class="alt" id="jn">Участвовать в рейтинге</button></div>`;
async function drawBoard(){
  const box = $('#lb'); if(!box) return; box.innerHTML = '<p class="mut">Загружаю рейтинг…</p>';
  try{
    await publishMe(); const me = (rUser() || {}).uid, w = repF.board === 'w', a = (await loadBoard()).filter(r => w ? r.s > 0 || r.id === me : true).sort((x, y) => w ? y.s - x.s : y.m - x.m || y.l - x.l), i = a.findIndex(r => r.id === me), show = a.slice(0, 20); if(!$('#lb')) return; if(i >= 20) show.push(a[i]);
    $('#lb').innerHTML = sw('board', repF.board, [['w', 'Неделя'], ['k', 'Знания']], 'Рейтинг') + `<table class="rt" style="margin-top:12px"><thead><tr><th>Место</th><th>Псевдоним</th><th>${w ? 'Время' : 'Слов, уроков'}</th></tr></thead><tbody>${show.map(r => `<tr class="${r.id === me ? 'me' : ''}"><td>${a.indexOf(r) + 1}</td><td>${esc(r.n)}${r.id === me ? ' (ты)' : ''}</td><td>${w ? hm(r.s) : r.m + ', ' + r.l}</td></tr>`).join('')}</tbody></table>${a.length ? '' : '<p>На этой неделе ещё никто не занимался.</p>'}<p style="margin-top:10px"><button type="button" class="lnk" id="lv">Выйти из рейтинга</button></p>`;
  }catch(e){ if($('#lb')) $('#lb').innerHTML = '<div class="fail"><b>Рейтинг не загрузился.</b><p>Нужен интернет. Твой прогресс сохранён.</p></div><button type="button" class="alt" id="rl">Повторить</button>'; }
}

/* Для автора: какие задания чаще всего решают неверно (без имён). Адрес …#taskstats. */
screen('taskstats', { course: true, title: () => 'Статистика заданий', view: () => head('Статистика заданий', 'Задания, на которые ответили не меньше пяти раз, от самых трудных. Меньше 30 % верных — стоит проверить ответ в базе.') + '<div id="ts"><p class="mut">Загружаю…</p></div>', async mount(){
  try{
    if(!rUser()) await guestCreate(); const rows = []; let tk = '';
    do{ const j = await fsReq('GET', '/taskstats?pageSize=300' + (tk ? '&pageToken=' + encodeURIComponent(tk) : '')); tk = j.nextPageToken || ''; (j.documents || []).forEach(d => { const f = d.fields || {}; rows.push({ id: d.name.split('/').pop(), a: +(f.a && f.a.integerValue) || 0, c: +(f.c && f.c.integerValue) || 0 }); }); }while(tk);
    const u = rows.filter(x => x.a >= 5).sort((x, y) => x.c / x.a - y.c / y.a); if($('#ts')) $('#ts').innerHTML = `<p>В базе ${rows.length}, показано ${u.length}.</p><table class="rt"><thead><tr><th>Задание</th><th>Ответов</th><th>Верно</th></tr></thead><tbody>${u.map(x => `<tr><td>${esc(x.id)}</td><td>${x.a}</td><td>${x.c} (${pct(x.c, x.a)} %)</td></tr>`).join('')}</tbody></table>`;
  }catch(e){ if($('#ts')) $('#ts').innerHTML = '<div class="fail"><b>Не удалось прочитать статистику.</b><p>Проверь связь и открой страницу ещё раз.</p></div>'; }
} });
