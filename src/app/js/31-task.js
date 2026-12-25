/* Экран занятия: один лист, ответы двух последних заданий остаются сверху, главная кнопка всегда внизу на одном месте. */
const NODE_T = { rev: 'Повторение', err: 'Разбор ошибок', place: 'Найти свой урок', warm: 'Разминка', fix: 'Ошибки занятия', drill: 'Практика' };
let taskEl = null, pickI = -1, chosen = [], tries = 0, checked = false, okT = 0;
const T = () => S && S.q[0];
const taskHome = () => S && S.L && S.node !== 'drill' ? '#/lesson/' + S.L : S && S.node === 'drill' ? '#/practice/kinds' : '#/';
// ближайшие записи: чтобы звук следующего задания уже был на месте
const ahead = () => preload(S.q.slice(0, 4).map(t => t.play || t.say || (t.what === 'word' && wById[t.gid] ? sayOf(wById[t.gid]) : null)));

screen('task/:L/:node', { bare: true, course: true, cls: 'task', title: p => +p.L ? nodeName(+p.L, p.node) + ', урок ' + p.L : NODE_T[p.node] || 'Занятие', view(p){
  const L = +p.L, node = p.node, keepRun = S && !S.end && S.L === L && S.node === node && (node === 'fix' || node === 'drill');
  if((node === 'fix' || node === 'drill') && !keepRun){ go(L ? '#/lesson/' + L : '#/practice/kinds', true); return null; }
  if(!keepRun && isCourseNode(node) && !nodeAv(L, node)){ go(LMETA[L] ? '#/lesson/' + L : '#/', true); return null; }
  if(!keepRun && !openSession(L, node)){
    document.body.removeAttribute('data-bare');
    return head(NODE_T[node] || 'Заданий нет') + (node === 'rev' ? empty('Повторять пока нечего', 'Пройди первый раздел со словами: они сами придут на повторение, когда начнут забываться.') : node === 'err' ? empty('Ошибок не осталось', 'Сюда попадают задания по правилам и сборнику, где первый ответ был неверным.') : empty('Заданий пока нет', 'Для этого раздела материалов в уроке нет.')) + '<div class="btns"><a class="go" href="#/">На главную</a></div>';
  }
  return `<div class="tb"><a class="back" href="${taskHome()}" id="quit">${SVG.back}${L && node !== 'drill' ? 'Урок ' + L : 'Выйти'}</a><span><span id="tn" class="num"></span><button type="button" class="ico" id="flag" aria-label="Сообщить об ошибке в задании">${SVG.flag}</button></span></div><div class="ln"><i id="lni"></i></div>
    <div id="past" aria-label="Прошлые ответы"></div><div class="sheet" id="sheet"></div><div class="dn"><button class="go" type="button" id="ok">Проверить</button></div>`;
}, mount(p, el){
  if(!$('#sheet', el)) return; taskEl = el;
  $('#ok', el).onclick = okClick; $('#flag', el).onclick = () => reportDlg(T());
  $('#sheet', el).addEventListener('click', sheetClick); $('#sheet', el).addEventListener('input', e => { if(e.target.id === 'tw') okState(!!e.target.value.trim()); });
  if(S.resumed){ S.resumed = false; S.note = 'Продолжаем с места, где ты вышел'; }
  drawTask();
}, leave(){ taskEl = null; if(S && !S.end) snapshot(); if(S && !(S.end && location.hash === '#/end')) S = null; } });

const up1 = s => String(s).replace(/^[а-яё]/, c => c.toUpperCase()).replace(/[,;]$/, '');   // фразы вырезаны из диалогов: с большой буквы и без запятой в конце
const okState = (on, t) => { const b = $('#ok', taskEl); b.disabled = !on; if(t) b.textContent = t; };
const optHtml = o => o.zh ? `<span class="zh" lang="zh-CN">${esc(o.t)}</span>` : /[a-zü]/i.test(o.t) && !/[а-яё\u3400-\u9fff]/i.test(o.t) ? `<span class="py">${esc(o.t)}</span>` : zhWrap(o.t);
function drawTask(){
  const t = T(); if(!t) return go('#/end', true);
  pickI = -1; chosen = []; tries = 0; checked = false;
  const wide = !t.bare && !noPy(), seen = S.answered + 1;
  $('#tn', taskEl).textContent = t.again ? 'ещё раз' : Math.min(seen, S.total) + ' из ' + S.total; $('#lni', taskEl).style.transform = `scaleX(${S.answered / S.total})`;
  $('#past', taskEl).innerHTML = S.past.map(([x, ok]) => `<div class="pst"><span>${x}</span><span class="${ok ? 'o' : 'f'}">${ok ? 'верно' : 'повторим'}</span></div>`).join('') + (S.note ? `<div class="pst"><span>${S.note}</span></div>` : ''); S.note = '';
  const box = $('#sheet', taskEl); box.classList.remove('held');
  if(t.k === 'show'){ box.innerHTML = '<div>' + showHtml(t) + '</div>'; okState(true, 'Дальше'); }
  else {
    const cond = (t.ctx ? `<p class="ctx">${zhWrap(t.ctx)}</p>${t.cpy && wide ? `<p class="py mut sm">${esc(t.cpy)}</p>` : ''}` : '')
      + (t.ask ? (t.q || t.hz && t.k !== 'build' ? `<p class="do">${esc(t.ask)}</p>` : `<h1 class="do">${esc(t.ask)}</h1>`) : '')
      + (t.ear ? `<div class="q">${sayBtn(t.play, { cls: 'big' })}${sayBtn(t.play, { slow: true })}${noSoundLink(t)}</div>` : '')
      + (t.hz && t.k !== 'build' ? `<div class="q"><h1 class="zh hz ${[...t.hz].length === 1 ? 'one' : ''}" lang="zh-CN">${esc(t.hz)}</h1>${t.play && !t.ear ? sayBtn(t.play) : ''}</div>` + (t.py && wide ? `<p class="py">${py(t.py)}</p>` : '') : '')
      + (t.q ? `<h1>${zhWrap(up1(t.q))}</h1>` : '') + (t.ru && t.k !== 'build' ? `<p>${esc(t.ru)}</p>` : '');
    const ans = t.k === 'mc' ? `<ol class="ch">${t.opts.map((o, i) => `<li><button type="button" aria-pressed="false" data-i="${i}"><em>${i + 1}</em><span><span class="o">${optHtml(o)}</span>${o.py && wide && o.zh ? `<small class="py">${esc(o.py)}</small>` : ''}</span></button></li>`).join('')}</ol>`
      : t.k === 'build' ? `<div class="lineup" id="lineup" aria-label="Твой ответ"></div><div class="pool" id="pool">${t.tiles.map((x, i) => `<button type="button" class="tl ${HZ_RE.test(x.t) ? 'zh' : 'lat'}" data-p="${i}" ${HZ_RE.test(x.t) ? 'lang="zh-CN"' : ''}>${esc(x.t)}${x.py && wide ? `<small>${esc(x.py)}</small>` : ''}</button>`).join('')}</div>`
      : `<div><label class="sr" for="tw">Пиньинь</label><input class="tw" id="tw" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${/ma/.test(t.exp) ? 'например, shu4' : 'например, ma1'}"></div>`;
    box.innerHTML = `<div>${cond}</div><div id="ans">${ans}</div>`; okState(false, 'Проверить'); reserve();
    if(t.k === 'type') $('#tw').focus({ preventScroll: true });
  }
  scrollTo(0, 0); saySync();
  const a = t.k === 'show' ? (t.what === 'word' ? sayOf(wById[t.gid]) : t.what === 'char' ? sayOf(cById[t.cid]) : null) : t.auto ? t.play : null;
  if(a && autoOn()) play(a, { tag: a.id }); else stopSound();
  ahead();
}
/* Разбор появляется под ответами. Чтобы варианты при этом не прыгали, заранее оставляем под ними до 150 px свободного места, а перед показом разбора закрепляем их положение. */
const HOLD = 150;
function reserve(){ const a = $('#ans'), q = a.previousElementSibling; a.style.marginBottom = Math.max(0, Math.min(HOLD, a.getBoundingClientRect().top - q.getBoundingClientRect().bottom - 28)) + 'px'; }
function hold(){ const a = $('#ans'), q = a.previousElementSibling; a.style.marginTop = Math.max(0, a.getBoundingClientRect().top - q.getBoundingClientRect().bottom) + 'px'; a.style.marginBottom = 0; $('#sheet').classList.add('held'); }
// занимаешься без звука — задание на слух можно пропустить без ошибки
const noSoundLink = t => '<button type="button" class="lnk" data-mute>Не могу слушать сейчас</button>';
function showHtml(t){
  if(t.what === 'word'){
    const w = wById[t.gid], ex = examplesFor(w)[0], an = analysis(w), kn = st.prog[w.id];
    return `<div class="wcard"><p class="do">${t.name ? 'Имя из урока' : kn && kn.n ? 'Вспоминаем слово' : 'Новое слово'}</p><div class="q"><h1 class="zh hz" lang="zh-CN">${esc(w.hz)}</h1>${sayBtn(sayOf(w))}${sayBtn(sayOf(w), { slow: true })}</div><p class="py">${pyW(w)}</p><p class="ru">${esc(w.ru)}</p>${an.length ? `<dl class="kv">${an.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}${ex ? `<div class="ex" data-hl><div>${rubyBox(ex.hz)}${sayBtn(sayOf(ex), { label: ex.ru })}</div><small>${esc(ex.ru)}</small></div>` : ''}</div>`;
  }
  if(t.what === 'char'){ const c = cById[t.cid], an = analysis(c); return `<div class="wcard"><p class="do">Знак ${t.pos} из ${t.of}: вспомни перед проверкой</p><div class="q"><h1 class="zh hz" lang="zh-CN">${esc(c.hz)}</h1>${sayBtn(sayOf(c))}</div><p class="py">${py(c.py)}</p><p class="ru">${esc(c.ru)}</p>${an.length ? `<dl class="kv">${an.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}</div>`; }
  if(t.what === 'rule') return `<div class="doc"><p class="do">Правило перед заданиями</p>${ruleHtml(THEORY.find(a => a.id === t.rule), '', 'h1')}</div>`;
  if(t.what === 'new') return `<p class="do">Эти слова встретятся в заданиях раньше, чем в словаре курса</p><h1>Слова для этого раздела</h1><div class="list" style="margin-top:16px">${t.list.map(x => `<div class="hit">${zh(x.hz)}<span>${esc(x.ru)}<br><small class="py">${py(x.py || '')}</small>${x.own ? '<br><small>пояснение сайта</small>' : ''}</span>${sayBtn(newSay(x))}</div>`).join('')}</div>`;
  const TN = [['mā', '妈', 'мама', 'ровный, высокий'], ['má', '麻', 'конопля', 'вверх, как вопрос «а?»'], ['mǎ', '马', 'лошадь', 'вниз и вверх'], ['mà', '骂', 'ругать', 'резко вниз, как «а!»']];
  return `<p class="do">Перед первыми словами</p><h1>Как читать по-китайски</h1><p style="margin:10px 0 14px">Пиньинь записывает звучание латиницей: <span class="py">${py('nǐ hǎo')}</span>. Знак над гласной показывает тон. Тонов четыре, и они меняют значение слова. Послушай каждый:</p><div class="list">${TN.map((x, i) => `<div class="hit" style="align-items:center"><span class="py" style="font-size:26px">${py(x[0])}</span><span>${zh(x[1])} ${x[2]}<br><small>${i + 1}-й тон: ${x[3]}</small></span>${sayBtn({ id: 'nw' + x[1], text: x[1] }, { label: x[2] })}</div>`).join('')}</div>`;
}
const newSay = x => wByHz[x.hz] ? sayOf(wByHz[x.hz]) : cByHz[x.hz] ? sayOf(cByHz[x.hz]) : { id: 'nw' + x.hz, text: x.hz };

function sheetClick(e){
  const t = T(); if(!t) return;
  if(e.target.closest('[data-mute]')){ S.q.shift(); const cut = x => { if(!x.counted){ S.total--; S.skip++; } }; cut(t); S.q = S.q.filter(x => { const m = x.ear && !x.done; if(m) cut(x); return !m; }); if(!S.q.length && S.total - S.shows <= 0){ toast('Здесь все задания на слух. Вернись к ним, когда сможешь слушать'); rsDel(nodeKey(S.L, S.node)); const h = taskHome(); S = null; return go(h, true); } toast('Задания на слух в этом занятии пропущены'); if(!S.q.length) finish(); return drawTask(); }
  if(checked) return;
  const c = e.target.closest('.ch button');
  if(c){ const i = +c.dataset.i; if(i === pickI) return okClick(); pickI = i; $$('.ch button', taskEl).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); okState(true); if(t.opts[i].zh && t.opts[i].say) play(t.opts[i].say); return; }
  const p = e.target.closest('[data-p]'), l = e.target.closest('[data-l]');
  if(p && !p.classList.contains('used')){ chosen.push(+p.dataset.p); lineup(p); } else if(l){ const i = chosen.splice(+l.dataset.l, 1)[0]; lineup(null, i); }
}
function lineup(from, freed){
  const t = T(), box = $('#lineup'), r0 = from && from.getBoundingClientRect(); box.classList.remove('err');
  box.innerHTML = chosen.map((i, k) => `<button type="button" class="tl ${HZ_RE.test(t.tiles[i].t) ? 'zh' : 'lat'}" data-l="${k}" aria-label="${esc(t.tiles[i].t)}, убрать">${esc(t.tiles[i].t)}</button>`).join('');
  $$('#pool .tl').forEach((b, i) => { const u = chosen.includes(i); b.classList.toggle('used', u); b.disabled = u; }); okState(chosen.length > 0);
  if(from && !calm.matches && box.lastChild.animate){ const r = box.lastChild.getBoundingClientRect(); box.lastChild.animate([{ transform: `translate(${r0.left - r.left}px,${r0.top - r.top}px)` }, { transform: 'none' }], { duration: 160, easing: 'cubic-bezier(.2,.7,.3,1)' }); }
  if(freed != null){ const b = $(`#pool [data-p="${freed}"]`); if(b) b.focus({ preventScroll: true }); }
}
function okClick(){
  const t = T(); if(!t || Date.now() - okT < 220) return; okT = Date.now();   // защита от двойного касания: второе нажатие не пролистывает разбор
  if(t.k === 'show'){ stopSound(); showDone(); return drawTask(); }
  if(checked){ stopSound(); nextTask(); return drawTask(); }
  if(t.k === 'mc'){ if(pickI < 0) return; const o = t.opts[pickI]; $$('.ch li', taskEl).forEach((li, i) => { if(t.opts[i].ok) li.className = 'r'; else if(i === pickI) li.className = 'e'; $('button', li).setAttribute('aria-disabled', 'true'); }); return verdict(o.ok, o.ok ? '' : o.why); }
  if(t.k === 'build'){
    const got = chosen.map(i => t.tiles[i].t), ok = t.acc.some(a => a.length === got.length && a.every((x, k) => x === got[k])), box = $('#lineup');
    if(ok || tries){ box.classList.add(ok ? 'fix' : 'err'); $$('button', taskEl).forEach(b => { if(b.classList.contains('tl')) b.disabled = true; }); return verdict(ok, '', ok && tries > 0); }
    tries = 1; box.classList.add('err'); const a = t.acc.slice().sort((x, y) => pre(y, got) - pre(x, got))[0], n = pre(a, got);
    $$('.tl', box).forEach((b, k) => b.classList.add(k < n ? 'v' : 'x')); okState(false); sfx('no');
    const h = $('.note', taskEl); if(h) h.remove(); hold(); $('#ans').insertAdjacentHTML('beforeend', `<div class="note f" role="status"><b>Пока не так</b><p>${got.length < a.length && n === got.length ? 'Начало верное, не хватает слов.' : n ? `Верно ${count(n, 'первая плитка', 'первые плитки', 'первых плиток').replace(/^1 /, '')}, дальше поменяй порядок.` : 'На первом месте должно быть другое слово.'} Есть ещё одна попытка.</p></div>`); return;
  }
  const v = $('#tw').value, w = wById[t.gid], r = checkPy(w, v), ok = r === 'ok' || (t.alt && norm27(v) === norm27(t.alt)) || (t.loose && r === 'tone');
  $('#tw').readOnly = true; $('#tw').classList.add(ok ? 'fix' : 'err'); verdict(ok, r === 'tone' && !ok ? 'Буквы верны, ошибка только в тоне.' : r === 'tone' ? 'Звуки верны. Тоны: ' + t.shown + '.' : '');
}
const pre = (a, g) => { let n = 0; while(n < a.length && n < g.length && a[n] === g[n]) n++; return n; };
function verdict(ok, why, retried){
  const t = T(), f = t.fb || {}; checked = true;
  const line = f.hz ? zh(f.hz) + ' ' + esc(f.ru || f.py || '') : zhWrap(String(f.ru || t.q || '').slice(0, 60));
  const ex = [why, f.exp].filter(Boolean).map(x => `<p>${zhWrap(x)}</p>`).join('') + (f.why ? whyFor(f.hz).map(w => `<p>${zhWrap(w[1])}</p>`).join('') : '');
  $('#sheet', taskEl).querySelectorAll('.note').forEach(n => n.remove()); hold();
  $('#ans').insertAdjacentHTML('beforeend', `<div class="note ${ok ? '' : 'f'}" data-hl><b>${ok ? (retried ? 'Верно со второй попытки' : 'Верно') : 'Неверно'}</b>${f.hz ? `<div class="q">${zh(f.hz)}${t.say ? sayBtn(t.say) : ''}</div>${f.py ? `<p class="py">${py(f.py)}</p>` : ''}` : ''}${f.ru && (!ok || f.hz) ? `<p>${zhWrap(f.ru)}</p>` : ''}${ex}${t.src ? `<p class="src">${esc(t.src)}</p>` : ''}${!ok && t.k !== 'mc' ? '<button class="lnk" type="button" data-alt>Мой ответ тоже верен</button>' : ''}</div>`);
  const al = $('[data-alt]', taskEl); if(al) al.onclick = () => reportDlg(t, 'alt');
  answer(ok, line, retried); sfx(ok ? 'ok' : 'no'); okState(true, 'Дальше'); live(ok ? 'Верно' : 'Неверно. Правильно: ' + (f.hz || f.ru || ''));
  const n = $('.note', taskEl), r = n.getBoundingClientRect(), lim = innerHeight - 100; if(r.bottom > lim) scrollBy({ top: Math.min(r.bottom - lim, r.top - 70), behavior: calm.matches ? 'auto' : 'smooth' });
  if(t.say && autoOn() && !t.ear) play(t.say, { tag: t.say.id });
  $('#ok').focus({ preventScroll: true });
}
document.addEventListener('keydown', e => {
  if(!taskEl || !T() || $('#dlg').open || e.metaKey || e.ctrlKey || e.altKey) return;
  if(e.key === 'Enter' && (e.target.id === 'tw' || !e.target.closest('button,a') || e.target.closest('.ch') && pickI >= 0)){ if(!$('#ok').disabled){ e.preventDefault(); okClick(); } }
  else if(/^[1-9]$/.test(e.key) && e.target.id !== 'tw' && !checked){ const b = $$('.ch button', taskEl)[+e.key - 1]; if(b && +b.dataset.i !== pickI) b.click(); }
  else if(e.key === ' ' && !e.target.closest('button,a,input')){ const b = $('[data-say]', $('#sheet')); if(b){ e.preventDefault(); b.click(); } }
  else if(e.key === 'Backspace' && e.target.id !== 'tw' && T().k === 'build' && chosen.length && !checked){ const i = chosen.pop(); lineup(null, i); }
});

/* Сообщить об ошибке в материале. */
async function reportDlg(t, type){
  if(!t) return; const id = t.gid || t.cid || t.rule || (t.list ? 'new' : 'task'), what = (t.hz || t.q || (t.fb && (t.fb.hz || t.fb.ru)) || id);
  const k = type || await ask('Что не так?', `<p class="mut sm">Задание ${esc(id)}: ${zhWrap(String(what).slice(0, 80))}</p>`, REPORT.filter(r => r[0] !== 'alt' || t.k === 'build' || t.k === 'type').map(r => [r[0], r[1]])); if(!k) return;
  const mine = t.k === 'build' ? chosen.map(i => t.tiles[i].t).join(' ') : t.k === 'type' && $('#tw') ? $('#tw').value : pickI >= 0 && t.opts ? t.opts[pickI].t : '';
  const text = String(what).slice(0, 90) + (mine ? ' | ответ: ' + mine : '');
  if(await sendReport(id, k, text)) return toast('Отправлено, спасибо');
  const full = `Ошибка в задании ${id} (${(REPORT.find(r => r[0] === k) || [])[1]}): ${text}`;
  try{ await navigator.clipboard.writeText(full); toast('Без входа в аккаунт сообщение не уходит. Текст скопирован, пришли его преподавателю.'); }catch(e){ ask('Сообщение не ушло', `<p>Нужен вход через Google. Можно переслать текст самому:</p><p class="ex">${esc(full)}</p>`, [['x', 'Понятно']]); }
}

/* Повторить ошибки занятия: зачёт раздела не меняется. */
function startExtra(node, L, tasks){ S = { L, node, q: tasks.map(t => Object.assign({}, t, { done: false, counted: false, again: false, opts: t.opts ? shuffle(t.opts) : undefined })), total: tasks.length, answered: 0, first: 0, shows: 0, graded: {}, miss: [], past: [], pl: {}, t0: Date.now(), end: null }; go(`#/task/${L || 0}/${node}`); }

screen('end', { bare: true, course: true, cls: 'end', title: () => 'Итог', view(){
  if(!S || !S.end){ go('#/', true); return null; }
  const E = S.end, L = S.L, node = S.node, intro = isIntro(node), course = isCourseNode(node); taskEl = null;
  if(node === 'place'){
    const s = E.start; return `<h1 tabindex="-1">${s > 1 ? 'Начни с урока ' + s : 'Начни с первого урока'}</h1><p>Верно ${E.first} из ${E.n}. Тест берёт по два слова из уроков ${PLACE.join(', ')}; отсчёт идёт от последней пары, где ты знаешь оба слова.</p><p class="mut">Уроки до него останутся открытыми: к ним можно вернуться.</p><div class="btns"><button class="go wide" type="button" data-start="${s}">Начать с урока ${s}</button><button class="alt wide" type="button" data-start="1">Начать с урока 1</button></div>`;
  }
  const miss = E.miss.filter((t, i, a) => a.findIndex(x => (x.gid || x.q) === (t.gid || t.q)) === i);   // одно слово, спрошенное дважды, показываем один раз
  const rows = miss.map(t => { const f = t.fb || {}; return `<div class="hit" style="grid-template-columns:1fr 44px;align-items:center"><span>${f.hz ? zh(f.hz) + '<br>' : ''}<small>${f.hz && f.py ? `<span class="py">${py(f.py)}</span> ` : ''}${zhWrap(f.ru || f.exp || '')}</small></span>${t.say ? sayBtn(t.say) : '<span></span>'}</div>`; }).join('');
  const nx = course ? (() => { const a = nodesOf(L), i = a.findIndex(x => x[0] === node), n = a.slice(i + 1).find(([x]) => !nodeStars(L, x)) || a.find(([x]) => !nodeStars(L, x)); return n ? { h: `#/task/${L}/${n[0]}`, t: nodeName(L, n[0]) } : LMETA[L + 1] && semOf(L + 1) === semOf(L) ? { h: '#/lesson/' + (L + 1), t: 'Урок ' + (L + 1) } : null; })() : null;
  const h1 = !E.pass ? 'Пока не засчитано' : intro ? 'Слова просмотрены' : course ? (lessonState(L).full && E.pass ? 'Урок ' + L + ' пройден' : 'Раздел пройден') : 'Готово';
  const math = E.n > 0 ? `Верно с первого раза ${E.first} из ${E.n}, это ${pct(E.first, E.n)} %.` : 'Все карточки просмотрены.';
  const why = E.skip > E.n ? ` Пропущено на слух: ${E.skip}. Раздел зачтётся, когда сделаешь больше половины заданий.` : !E.pass ? ` Для зачёта нужно ${E.need}: не хватило ${E.need - E.first}.` : '';
  return `<h1 tabindex="-1">${h1}</h1><p>${math}${why}</p><p class="mut sm">+${E.xp} очков${E.xp ? ` (${E.xp - 2 * E.first ? '10 за раздел и ' : ''}2 × ${E.first} верных)` : ''}. Заняло ${E.sec < 60 ? E.sec + ' с' : Math.round(E.sec / 60) + ' мин'}.</p>
    ${E.got.length ? `<p style="margin-top:10px"><b class="hl">${E.got.length > 1 ? 'Награды' : 'Награда'}: ${E.got.map(esc).join(', ')}</b></p>` : ''}
    ${rows ? `<h2>Ошибки: ${miss.length}</h2><p class="mut sm">Эти слова и правила вернутся в повторение раньше остальных.</p><div class="list" style="margin-top:10px">${rows}</div>` : ''}
    <div class="btns">${!E.pass && E.miss.length ? '<button class="go wide" type="button" data-fix>Повторить ошибки</button><button class="alt wide" type="button" data-again>Пройти заново</button>'
      : (nx ? `<a class="go wide" href="${nx.h}">Дальше: ${esc(nx.t)}</a>` : node === 'drill' ? '<a class="go wide" href="#/practice">К практике</a>' : '<a class="go wide" href="#/">На главную</a>') + (E.miss.length ? '<button class="alt wide" type="button" data-fix>Повторить ошибки</button>' : course ? '<button class="alt wide" type="button" data-again>Пройти ещё раз</button>' : '')}
      ${L && node !== 'drill' ? `<a class="lnk" style="justify-content:center" href="#/lesson/${L}">К уроку ${L}</a>` : ''}</div>`;
}, mount(p, el){
  if(S && S.end) sfx(S.end.pass ? 'win' : 'no');
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b || !S) return;
    if('fix' in b.dataset) startExtra('fix', S.L, S.end.miss);
    if('again' in b.dataset){ const { L, node } = S; rsDel(nodeKey(L, node)); S = null; go(`#/task/${L}/${node}`); }
    if(b.dataset.start){ st.sl = +b.dataset.start; if(st.sl < 2) delete st.sl; save(); S = null; go('#/lesson/' + b.dataset.start); }
  });
}, leave(){ if(S && S.end) S = null; } });

/* Практика: один вид заданий по уроку или по всему пройденному. В зачёт урока не идёт, повторение слов учитывает. */
const DRILL = [['listen', 'На слух'], ['sign', 'Знак и значение'], ['tone', 'Тоны'], ['py', 'Написать пиньинь'], ['spell', 'Собрать слово'], ['sent', 'Собрать фразу'], ['dict', 'Диктант пиньинем'], ['gram', 'Правила'], ['phon', 'Фонетика'], ['sgu', 'Сборник'], ['mix', 'Всё вперемешку']];
const drill = { kind: 'mix', scope: 'done' };
const doneLs = () => { const a = lessonsOf(curSem()).filter(l => lessonState(l.L).started).map(l => l.L); return a.length ? a : [lessonsOf(curSem())[0].L]; };
function drillTasks(kind, scope){
  const Ls = scope === 'done' ? doneLs() : scope === 'all' ? lessonsOf(curSem()).map(l => l.L) : [+scope], inL = x => Ls.includes(x.L), pool = poolUpTo(Math.max(...Ls)), W = () => shuffle(WORD_DECK.filter(w => inL(w) && isPlain(w)));
  const w = (m, n) => W().map((x, i) => wordTask(x, m[i % m.length], pool)).filter(Boolean).slice(0, n || 12), book = (a, n) => shuffle(a.filter(inL)).slice(0, n || 12).map(bookTask).filter(Boolean);
  const K = { listen: () => w(['listen', 'lru']), sign: () => w(['ru', 'hz']), tone: () => w(['tone', 'tonel']), py: () => W().filter(x => x.syl.length <= 3).slice(0, 12).map(typeTask), spell: () => w(['spell']), dict: () => w(['ear']), sent: n => shuffle(SENTS.filter(s => !s.dup && inL(s))).slice(0, n || 10).map(s => sentTask(s, pool)), gram: n => book(GRAM, n), phon: n => book(PHON, n), sgu: n => book(SG, n) };
  if(kind !== 'mix') return K[kind]();
  return shuffle([].concat(w(['ru', 'listen', 'hz', 'spell', 'ear'], 7), K.sent(3), K.gram(3), K.sgu(3)));
}
const HUB = [['Повторить', [['#/task/0/rev', 'Повторение', 'слова и правила, у которых подошёл срок'], ['#/task/0/err', 'Работа над ошибками', 'задания, где первый ответ был неверным'], ['#/cards', 'Карточки', 'вспомнить слово и оценить себя']]],
  ['Слушать и писать', [['#/practice/kinds', 'На слух и по видам заданий', 'один вид заданий подряд по любому уроку'], ['#/write', 'Письмо по чертам', 'порядок черт, затем по памяти']]],
  ['Говорить', [['#/speak', 'Говорение', 'запись голоса и сравнение тона'], ['#/topics', 'Топики', 'пять текстов наизусть'], ['#/roles', 'Роли', 'диалоги с диктором'], ['#/situations', 'Ситуации', 'готовые фразы по случаю']]],
  ['Проверить себя', [['#/exam', 'Экзамен А1', '30 вопросов с ответами']]]];
screen('practice', { title: () => 'Практика', view: () => `<div class="ph"><h1 tabindex="-1">${dotted('Практика')}</h1></div>` + HUB.map(([t, a]) => `<h2>${t}</h2><div class="list">${a.map(x => `<a class="row" href="${x[0]}"><span>${x[1]}<small>${x[2]}</small></span>${SVG.ar}</a>`).join('')}</div>`).join('') });
screen('practice/kinds', { course: true, title: () => 'По видам заданий', view(){
  const n = errIds().length;
  return head('По видам заданий', 'Один вид заданий подряд, 10–16 штук. Зачёт уроков не меняется, а ошибки попадают в повторение.') + sw('kind', drill.kind, DRILL, 'Вид заданий')
    + sel('scope', drill.scope, [['done', 'Начатые уроки: ' + doneLs().join(', ')], ['all', 'Все уроки семестра']].concat(lessonsOf(curSem()).map(l => [l.L, `Урок ${l.L}. ${l.ru}`])), 'Откуда брать')
    + `<div class="btns"><button class="go wide" type="button" id="dgo">Начать</button></div><h2>Готовые занятия</h2><div class="list"><a class="row" href="#/task/0/rev"><span>Повторение<small>слова и правила, у которых подошёл срок</small></span><span class="m">${dueAll(curSem())}</span></a><a class="row" href="#/task/0/err"><span>Мои ошибки<small>задания, где первый ответ был неверным</small></span><span class="m">${n}</span></a></div>`;
}, mount(p, el){
  wire(el, (k, v) => { drill[k] = v; });
  $('#dgo', el).onclick = () => { const t = drillTasks(drill.kind, drill.scope); if(t.length < 2) return toast('В этом уроке таких заданий нет. Выбери другой вид или урок.'); startExtra('drill', drill.scope > 0 ? +drill.scope : 0, t); };
} });
