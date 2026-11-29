/* ---------- сессия ---------- */
let SS = null;
function startSession10(L, node){
  const tasks = node === 'rev' ? reviewSession() : buildSession(L, node);
  if(!tasks.length){ toast(node === 'sgu' ? 'Упражнения СГУ для этого урока ещё не оцифрованы.' : node === 'gram' ? 'Грамматика для этого урока ещё не добавлена.' : node === 'phon' ? 'Фонетика для этого урока ещё не добавлена.' : node === 'rev' ? 'Пока нечего повторять — пройди несколько заданий.' : node === 'err' ? 'Ошибок в заданиях нет.' : 'В этом уроке такого задания пока нет.'); return; }
  stopAll(); view.onclick = null;
  SS = { L, node, tasks: tasks.map(t => Object.assign({}, t)), q: null, i: 0, total: tasks.length, first: 0, answered: 0, shows: 0, done: false };
  SS.q = SS.tasks.slice();
  $('#sub').style.display = 'none'; $('#ctlbar').style.display = 'none';
  renderTask();
}
function sessHead(){
  const pc = Math.round(100 * SS.answered / SS.total);
  return '<div class="sess"><div class="sh"><button class="x" id="sx2" aria-label="Выйти">✕</button><div class="pbar"><i style="width:' + pc + '%"></i></div><span class="cnt">' + Math.min(SS.answered + 1, SS.total) + '/' + SS.total + '</span></div><div id="stask"></div></div>';
}
function renderTask17(){
  if(!SS.q.length) return endSession();
  const t = SS.q[0];
  view.innerHTML = sessHead();
  $('#sx2').onclick = () => { stopAll(); if(SS && SS.pend) grade(SS.pend, true, 3); SS = null; route(); };
  const box = $('#stask');
  if(t.k === 'show') return renderShow(t, box);
  if(t.k === 'mc') return renderMc(t, box);
  return renderBuild(t, box);
}
function afterAnswer17(t, ok){
  if(!t.counted){
    t.counted = true; SS.answered++; if(ok) SS.first++;
    if(t.gid){
      const gd = SS.gr || (SS.gr = {});                          // слова, уже оценённые в этой сессии: второе верное задание на то же слово повторно не оценивается (иначе 10 мин → сразу 2 суток)
      if(ok && isWordId(t.gid)){ if(!gd[t.gid]){ gd[t.gid] = 1; grade(t.gid, true, 3); } }   // верный ответ по слову: оценка ставится сама («Нормально»); спрашивать «Трудно/Нормально/Легко» в курсе и в тесте не нужно (A.4)
      else { if(isWordId(t.gid)) gd[t.gid] = 1; grade(t.gid, ok); }
      if(isErrId(t.gid)) errMark56(t.gid, ok);   // site56: gram/phon/СГУ — неверный первый ответ в st.err, верный убирает
    }
  }
  if(!ok && !t.retry){ const c = Object.assign({}, t, { retry: true, counted: true }); SS.q.push(c); }
}
// site56: учёт ошибок в заданиях gram/phon/СГУ
function errMark56(id, ok){
  const now = Date.now();
  if(!ok){
    (st.err || (st.err = {}))[id] = now; trimErr(st.err);
    if(st.errx){ delete st.errx[id]; if(!Object.keys(st.errx).length) delete st.errx; }
  }else if(st.err && id in st.err){
    delete st.err[id]; if(!Object.keys(st.err).length) delete st.err;
    (st.errx || (st.errx = {}))[id] = now; trimErr(st.errx);
  }else return;
  save();
}
const errEntry56 = id => /^gr/.test(id) ? GRAM.find(e => e.id === id) : /^pn/.test(id) ? PHON.find(e => e.id === id) : SG.find(e => e.id === id);
const errCount56 = () => st.err ? Object.keys(st.err).filter(id => isErrId(id) && errEntry56(id)).length : 0;
// сессия «Повторить ошибки»: самые свежие ошибки первыми, не больше 10; id без задания в данных удаляются
function errSession56(){
  const e = st.err; if(!e) return [];
  const out = []; let purged = false;
  Object.keys(e).sort((a, b) => e[b] - e[a] || (a < b ? -1 : 1)).forEach(id => {
    const it = isErrId(id) && errEntry56(id);
    if(!it){ delete e[id]; purged = true; return; }
    if(out.length < 10){ const t = sguTask(it); if(t) out.push(t); }
  });
  if(purged){ if(!Object.keys(e).length) delete st.err; save(); }
  return out;
}
function errEnd56(S){
  st.xp = (st.xp || 0) + S.first * 2; save(); updChip();
  const left = errCount56();
  view.innerHTML = '<div class="card"><div class="lbl">Повтор ошибок — готово</div><div class="ru">С первого раза верно: ' + S.first + ' из ' + S.total + '</div><div class="small">' + (left ? 'Ошибок в заданиях осталось: ' + left + '.' : 'Ошибок в заданиях больше нет.') + ' Верный ответ с первого раза убирает ошибку из списка.</div></div>' +
    (left ? '<div class="row"><button class="b pri" id="e56re">Повторить ещё ▶</button></div>' : '') + '<div class="row"><button class="b" id="e56map">К карте</button></div>';
  if(left) $('#e56re').onclick = () => startSession(0, 'err', true);
  $('#e56map').onclick = () => { SS = null; route(); };
  SS = null;
}
function nextBtn10(t, fbHTML, ok){
  const f = document.createElement('div');
  f.innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><div class="t">' + (ok ? 'Верно ✓' : 'Неверно ✗') + '</div>' + fbHTML + whyTask(t) + (t.src ? '<span class="src">Источник: ' + esc(t.src) + '</span>' : '') + '</div>' + (t.gid ? '<div class="rep13" data-rep13="' + esc(String(t.gid)) + '"><button class="rp13" data-rp="open">⚑ Нашли ошибку? Сообщите</button></div>' : '') + '<div class="row"><button class="b pri" id="snx">Дальше ▶</button></div>';   // site55: жалоба в панели ответа — ПЕРЕД рядом кнопок, иначе .row перестаёт быть последним и «Дальше» не липнет к низу (CSS #stask .row:last-child)
  $('#stask').appendChild(f);
  if(t.defer && ok){
    const pv = fsPreview(t.gid);
    f.querySelector('.row').outerHTML = '<div class="row rate">' + [[2, 'Трудно'], [3, 'Нормально'], [4, 'Легко']].map(([r, n]) => '<button class="b' + (r === 3 ? ' pri' : '') + '" data-r="' + r + '">' + n + '<small>' + pv[r] + '</small></button>').join('') + '</div>';
    f.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { grade(t.gid, true, +b.dataset.r); SS.pend = null; t.defer = false; SS.q.shift(); renderTask(); });
    f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  if(!ok && t.gid && isWordId(t.gid) && st.prog[t.gid]) f.querySelector('.fb').insertAdjacentHTML('beforeend', '<div class="small" style="margin-top:6px">Повторим через ' + fmtIv(st.prog[t.gid].d - Date.now()) + '</div>');
  $('#snx').onclick = () => { SS.q.shift(); renderTask(); };
  f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function renderShow15(t, box){
  const it = t.it;
  // Слово на экране — только знак, пиньинь, значение и звук; разбор знака и примеры свёрнуты («Подробнее»), чтобы не перегружать новичка.
  const shows = SS.tasks.filter(x => x.k === 'show' && !x.nwlist && !x.intro15 && !x.primer && !x.rulelist), pos = shows.indexOf(t) + 1;
  const more = '<div class="chips">' + chips(it) + '</div>' + ctxHTML(it, { fold: true });
  box.innerHTML = cardHTML(it, { src: false, tag: (t.name ? 'Имя из урока' : 'Новое слово') + (pos ? ' · ' + pos + ' из ' + shows.length : '') }) + (more ? '<details class="dt11 more113"><summary>Подробнее: разбор знака, примеры</summary>' + more + '</details>' : '') + '<div class="row"><button class="b pri" id="snx">Запомнил ▶</button></div>';
  bindPlay(it, box); playItem(it);
  $('#snx').onclick = () => {
    if(!t.counted){ t.counted = true; SS.answered++; SS.first++; SS.shows++; if(!st.prog[it.id]) st.prog[it.id] = { b: 0, d: Date.now() + 3 * 60e3, n: 0, c: 0 }; save(); }   // только «увидел»: оценка будет по проверке
    SS.q.shift(); renderTask();
  };
}
function optInner(o){
  if(o.big) return '<span style="font-size:22px;font-weight:700;color:var(--acc)">' + esc(o.big) + '</span><span class="d">' + esc(o.t2) + '</span>';
  if(o.h && o.hz) return o.h + '<span class="p" style="visibility:hidden">' + esc(o.p) + '</span>';
  if(o.h) return '<span class="oh">' + o.h + '</span>' + (o.p ? '<span class="op">' + esc(o.p) + '</span>' : '');
  return esc(o.t);
}
function renderMc(t, box){
  const cls = o => 'opt' + (o.hz ? ' hz' : '') + (o.sm ? ' sm' : '');
  box.innerHTML = '<div class="card">' + t.q + '</div><div class="opts' + (t.cols === 1 ? ' one' : '') + '" style="' + (t.cols === 2 ? 'grid-template-columns:1fr 1fr' : '') + '">' + t.opts.map((o, k) => '<button class="' + cls(o) + '" data-k="' + k + '">' + optInner(o) + '</button>').join('') + '</div>';
  const sp = box.querySelector('[data-showpy]'); if(sp) sp.onclick = () => { box.querySelector('.cp').hidden = false; sp.remove(); };
  if(t.auto) playItem(t.auto);
  let done = false;
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if(done) return; done = true;
    const k = +b.dataset.k, ok = t.opts[k].ok;
    box.querySelectorAll('.opt').forEach((x, j) => { if(t.opts[j].ok) x.classList.add('right'); x.disabled = true; const p = x.querySelector('.p'); if(p) p.style.visibility = 'visible'; });
    if(!ok) b.classList.add('wrong');
    afterAnswer(t, ok);
    const wi = (t.gid && t.gid[0] !== 'g' && t.gid[0] !== 's') ? byId(t.gid) : null, au = t.audio || (wi ? { id: wi.id, text: wi.hz } : null);
    nextBtn(t, t.fb + (au ? '<button class="b" style="margin-top:8px;padding:8px 14px" data-say="1">🔊 Послушать</button>' : ''), ok);
    const sb = box.querySelector('[data-say]'); if(sb) sb.onclick = () => playAudio(au.id, au.text);
    if(t.gid && t.gid[0] !== 'g' && t.gid[0] !== 's'){ const it = byId(t.gid); if(it) playItem(it); }
    else if(t.audio) playAudio(t.audio.id, t.audio.text);
  });
}
function renderBuild27(t, box){
  let bank = t.tiles.map((x, i) => ({ id: i, t: x.t, p: x.p })), ans = [], tries = 0;
  const tile = (x, cls) => '<button class="tok ' + (cls || '') + '" data-t="' + x.id + '"><span class="h">' + esc(x.t) + '</span>' + (x.p && st.tiles ? '<span class="p">' + esc(x.p) + '</span>' : '') + '</button>';
  const okNow = () => { const a = ans.map(x => x.t); return t.acc.some(c => c.length === a.length && c.every((v, i) => v === a[i])); };
  function draw(){
    box.innerHTML = '<div class="card"><div class="lbl">' + (t.pyp ? 'Собери пиньинем' : 'Собери иероглифами') + '</div><div class="qtxt">' + esc(t.q) + '</div>' + (t.audio && t.sid ? '<button class="play sm" data-pl="' + t.sid + '" aria-label="Звук">🔊</button>' : '') + '</div>' +
      '<div class="zone" id="zone">' + (ans.length ? ans.map(x => tile(x)).join('') : '<span class="small">нажимай плитки по порядку</span>') + '</div>' +
      '<div class="zone" id="bank" style="border-style:solid">' + (bank.length ? bank.map(x => tile(x)).join('') : '<span class="small">все плитки выбраны</span>') + '</div><div id="bres"></div>' +
      '<div class="row"><button class="b" id="bclr">Сбросить</button><button class="b pri" id="bchk">Проверить</button></div>';
    $('#bank').onclick = e => { const b = e.target.closest('.tok'); if(!b) return; const k = bank.findIndex(x => x.id == b.dataset.t); ans.push(bank.splice(k, 1)[0]); draw(); };
    $('#zone').onclick = e => { const b = e.target.closest('.tok'); if(!b) return; const k = ans.findIndex(x => x.id == b.dataset.t); bank.push(ans.splice(k, 1)[0]); draw(); };
    $('#bclr').onclick = () => { bank = bank.concat(ans); ans = []; draw(); };
    $('#bchk').onclick = () => {
      const ok = okNow();
      if(ok || tries >= 1){
        box.querySelectorAll('.zone .tok').forEach(x => x.disabled = true); $('#bclr').parentNode.remove();
        afterAnswer(t, ok && tries === 0);
        // beta: верный, но не предусмотренный порядок засчитывается ошибкой — даём ученику сообщить свой вариант (уходит автору вместе с ответом)
        const altBtn = ok || !t.gid || !ans.length ? '' : '<div class="rep13 alt13" data-rep13="' + esc(String(t.gid)) + '"><button class="rp13" data-rp="alt" data-ans="' + esc(ans.map(x => x.t).join(' ')) + '">⚑ Мой вариант тоже верен — сообщить</button></div>';
        nextBtn(t, '<div class="ans">' + esc(t.hz) + '</div>' + (t.py ? '<div class="apy">' + esc(t.py) + '</div>' : '') + (ok && ans.map(x => x.t).join('') !== t.acc[0].join('') ? '<div class="small">Твой вариант тоже верен: ' + esc(ans.map(x => x.t).join('')) + '. В заданиях ждём форму из урока (А-не-А), на экзамене подойдут обе.</div>' : '') + '<div class="exp">' + esc(t.exp || '') + '</div>' + (t.audio ? '<button class="b" style="margin-top:8px;padding:8px 14px" data-say="1">🔊 Послушать</button>' : '') + altBtn, ok);
        const sb = box.querySelector('[data-say]');
        if(sb) sb.onclick = () => t.sid ? playById(t.sid) : playAudio(t.audio.id, t.audio.text);
        if(t.sid) playById(t.sid); else if(t.audio) playAudio(t.audio.id, t.audio.text);
        return;
      }
      tries++; draw(); $('#bres').innerHTML = '<div class="res no">Не совпало. Поменяй порядок или состав — одна попытка осталась.</div>';
    };
  }
  draw();
}
function endSession15(){
  const S = SS, nt = S.total - S.shows, acc = nt > 0 ? (S.first - S.shows) / nt : 1, stars = acc >= .9 ? 3 : acc >= .7 ? 2 : 1;
  if(S.node !== 'rev' && S.node !== 'warm'){   // site62: разминка в зачёт урока не идёт
    st.pt = st.pt || {}; const k = nodeKey(S.L, S.node), o = st.pt[k] || { s: 0, n: 0 };
    o.s = Math.max(o.s, stars); o.n++; st.pt[k] = o;
  }
  const gain15 = 10 + (S.first - S.shows) * 2;   // аудит UX 3.4: очки теперь видны
  st.xp = (st.xp || 0) + gain15; save(); updChip();
  const idx = NODES.findIndex(([n]) => n === S.node);
  let nxt = null; if(S.node !== 'rev'){ for(let j = idx + 1; j < NODES.length; j++){ const n = NODES[j][0]; if(typeof nodeAv7 === 'function' ? !nodeAv7(S.L, n) : (n === 'sgu' && !lessonSgu(S.L).length)) continue; nxt = { L: S.L, n, nm: NODES[j][2] }; break; } if(!nxt && S.L < NL) nxt = { L: S.L + 1, n: 'intro', nm: 'Слова' }; }
  const sh = /^intro[2-4]?$/.test(S.node) ? 3 : stars;
  view.innerHTML = '<div class="card"><div class="lbl">' + (S.node === 'rev' ? 'Повторение' : 'Урок ' + S.L + ' · ' + esc(idx > -1 ? NODES[idx][2] : 'Разминка')) + ' — готово</div><div class="stars-big">' + [1, 2, 3].map(i => '<span class="' + (i <= sh ? '' : 'off') + '">★</span>').join('') + '</div>' +
    '<div class="ru">' + (/^intro[2-4]?$/.test(S.node) ? 'Слова просмотрены: ' + S.total : 'С первого раза верно: ' + (S.first - S.shows) + ' из ' + nt + ' (' + Math.round(acc * 100) + '%)') + '</div><div class="small">Три точки: не меньше 90% ответов верно с первого раза. Две: от 70%. Одна: раздел пройден.</div><div class="small">Очки: +' + gain15 + ' (10 за раздел + 2 за каждый ответ верно с первого раза). Всего: ' + st.xp + '</div></div>' +
    '<div class="row">' + (nxt ? '<button class="b pri" id="sn">Дальше: ' + (nxt.L !== S.L ? 'урок ' + nxt.L + ' · ' : '') + esc(nxt.nm) + ' ▶</button>' : '') + '</div><div class="row"><button class="b" id="sa">Ещё раз</button><button class="b" id="sm">К карте</button></div>';
  if(nxt) $('#sn').onclick = () => startSession(nxt.L, nxt.n);
  $('#sa').onclick = () => startSession(S.L, S.node);
  $('#sm').onclick = () => { SS = null; st.open = S.L; route(); };
  SS = null;
}

