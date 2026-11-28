/* ---------- 4. топики: выучить наизусть ---------- */
const TNAME10 = { 1: 'Я и мои друзья', 2: 'Друг и его семья', 3: 'Друзья и вещи', 4: 'Одноклассники и учитель', 5: 'День рождения' };
const TSTEP10 = ['Читать', 'Вставить', 'Вспомнить', 'Рассказать'];
const TDUE10 = 7;                                                 // через сколько дней предложить повторить рассказ (моё решение, не из учебника)
const TL10 = { mode: 'list', t: 1, step: 1, back: 0 };
const tlGet = t => (st.tl && st.tl[t]) || { s: 0, d: 0, p: 0 };
function tlSet(t, o){ st.tl = st.tl || {}; st.tl[t] = Object.assign({}, tlGet(t), o); save(); }
const tSents10 = t => TP[t].map(i => sById[i]);
function tStatus10(t){
  const o = tlGet(t);
  if(o.d){ const days = Math.floor((Date.now() - o.d) / 864e5); return days >= TDUE10 ? { k: 'due', label: 'Пора повторить' } : { k: 'done', label: 'Выучен' }; }
  return o.s > 0 ? { k: 'prog', label: 'В процессе' } : { k: 'new', label: 'Не начат' };
}
const topicsDone10 = () => [1, 2, 3, 4, 5].filter(t => tlGet(t).d).length;

function viewTopic(){
  if(TL10.mode === 'learn') return viewLearn10();
  if(TL10.mode === 'extra') return viewExtra10();
  viewTList10();
}

// --- список топиков ---
function viewTList10(){
  const rec = [1, 2, 3, 4, 5].find(t => { const k = tStatus10(t).k; return k !== 'done'; });      // что делать следующим
  const doneReq = [1, 2, 3].filter(t => tlGet(t).d).length;
  let h = '<section class="t10intro"><h2>Топики наизусть</h2><p>Топик нужно рассказать без подсказок. Выбери топик: пройдём четыре шага, в конце — рассказ вслух и самопроверка.</p>' +
    '<p class="t10cnt"><b>' + doneReq + ' из 3</b> обязательных выучено</p></section>';
  h += [1, 2, 3, 4, 5].map(t => {
    const o = tlGet(t), s = tStatus10(t), n = TP[t].length;
    const next = o.d ? 4 : Math.min(4, o.s + 1);
    const label = s.k === 'new' ? 'Начать' : s.k === 'prog' ? 'Продолжить: шаг ' + next + ' · ' + TSTEP10[next - 1] : s.k === 'due' ? 'Повторить рассказ' : 'Рассказать ещё раз';
    const steps = TSTEP10.map((nm, i) => '<span class="' + ((o.d || o.s > i) ? 'on' : '') + '"><i></i>' + nm + '</span>').join('');
    return '<section class="t10c' + (s.k === 'done' ? ' full' : '') + '" data-tc="' + t + '">' +
      '<div class="t10h"><span class="t10n">' + t + '</span><div class="t10t"><b>' + esc(TNAME10[t]) + '</b><span>' + n + ' ' + plural7(n, 'фраза', 'фразы', 'фраз') + ' · СГУ с. ' + SGU[t] + (t > 3 ? ' · необязательный' : '') + '</span></div><span class="t10s ' + s.k + '">' + s.label + '</span></div>' +
      '<div class="t10p" aria-label="Шаги">' + steps + '</div>' +
      '<div class="t10a"><button class="b' + (t === rec ? ' pri' : '') + '" data-go10="' + t + ':' + next + '">' + label + '</button><button class="t10l" data-ex10="' + t + '">Другие упражнения</button></div></section>';
  }).join('');
  h += '<p class="small" style="margin-top:16px">Шаги: 1 — читать и слушать, 2 — вставить пропущенные слова, 3 — вспомнить фразу по русскому тексту, 4 — рассказать топик вслух и отметить, что получилось (с топика 2 рассказываем подряд: 1; потом 1, 2; потом 1, 2, 3 и так далее). Топик считается выученным, если верно не меньше 90% строк (например, 8 из 9: 8 ÷ 9 = 0,89 — ещё нет, 9 из 9 — да).</p>';
  view.innerHTML = h;
  view.onclick = e => {
    const g = e.target.closest('[data-go10]'); if(g){ const [t, s] = g.dataset.go10.split(':').map(Number); TL10.t = t; TL10.step = s; TL10.mode = 'learn'; viewTopic(); return; }
    const x = e.target.closest('[data-ex10]'); if(x){ TL10.t = +x.dataset.ex10; TL10.mode = 'extra'; viewTopic(); }
  };
  if(TL10.back){ const el = view.querySelector('[data-tc="' + TL10.back + '"]'); TL10.back = 0; if(el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); else window.scrollTo(0, 0); }
  else window.scrollTo(0, 0);
}

function t10Back(){ TL10.back = TL10.t; TL10.mode = 'list'; stopAll(); chainTok++; viewTopic(); }

// --- экран шага ---
function viewLearn10(){
  const t = TL10.t, step = TL10.step, o = tlGet(t);
  stopAll(); chainTok++;
  view.innerHTML = '<div class="t10top"><button class="t10back" id="t10b" aria-label="К списку топиков">← Топики</button><span>Топик ' + t + ' · ' + esc(TNAME10[t]) + '</span></div>' +
    '<div class="t10steps" role="tablist">' + TSTEP10.map((nm, i) => '<button role="tab" data-st="' + (i + 1) + '" class="' + (step === i + 1 ? 'on' : '') + ((o.d || o.s > i) ? ' done' : '') + '" aria-selected="' + (step === i + 1) + '"><b>' + (i + 1) + '</b><span>' + nm + '</span></button>').join('') + '</div>' +
    '<div id="t10body"></div>';
  $('#t10b').onclick = t10Back;
  view.onclick = e => { const b = e.target.closest('[data-st]'); if(b){ TL10.step = +b.dataset.st; viewLearn10(); } };
  const box = $('#t10body'), L = tSents10(t);
  ({ 1: t10Read, 2: t10Fill, 3: t10Recall, 4: t10Tell })[step](box, L, t);
  window.scrollTo(0, 0);
}
const t10Next = k => { tlSet(TL10.t, { s: Math.max(tlGet(TL10.t).s, k) }); TL10.step = k + 1; viewLearn10(); };

// шаг 1: читать и слушать
function t10Read(box, L, t){
  const draw = () => {
    box.innerHTML = '<p class="t10i">Прочитай вслух и послушай. Цель — понимать, о чём каждая фраза.</p>' +
      '<div class="row"><button class="b" id="t10all">▶ Слушать весь топик</button></div>' +
      L.map((s, k) => '<div class="card t10line">' + sentHP(s) + '<div class="ru">' + esc(s.ru) + '</div><button class="play sm" data-k="' + k + '" aria-label="Звук">🔊</button></div>').join('') +
      '<div class="row t10act"><button class="b pri" id="t10n">Дальше: вставить слова ▶</button></div>';
    $('#t10all').onclick = () => playChain(L);
    box.querySelectorAll('.play').forEach(b => b.onclick = () => playItem(L[+b.dataset.k]));
    $('#t10n').onclick = () => t10Next(1);
  };
  draw();
}

// шаг 2: вставить пропущенные слова (по одной фразе)
function t10Fill(box, L, t){
  let i = 0, clean = 0;
  const all = L.reduce((a, s) => a.concat(s.tokens), []);
  const show = () => {
    if(i >= L.length){
      box.innerHTML = '<div class="res ' + (clean === L.length ? 'ok' : 'mid') + '">Без ошибок: ' + clean + ' из ' + L.length + ' фраз</div><p class="t10i">Дальше — вспоминать фразы по русскому тексту, без подсказок на экране.</p>' +
        '<div class="row t10act"><button class="b pri" id="t10n">Дальше: вспомнить ▶</button><button class="b" id="t10re">Ещё раз</button></div>';
      $('#t10n').onclick = () => t10Next(2); $('#t10re').onclick = () => { i = 0; clean = 0; show(); }; return;
    }
    const s = L[i]; let e = 0, pos = 0;
    const hid = s.tokens.map((tk, k) => s.tokens.length === 1 || (s.tokens.length === 2 ? k === 1 : k % 2 === 1));
    const need = s.tokens.filter((tk, k) => hid[k]);
    const extra = extra11(s, need, all);
    const bank = shuffle(need.concat(extra).map((tk, k) => ({ id: k, t: tk })));
    const draw = () => {
      const fin = pos >= need.length;
      box.innerHTML = '<div class="t10cnt2">Фраза ' + (i + 1) + ' из ' + L.length + '</div><div class="card t10fill"><div class="ru" style="font-size:20px">' + esc(s.ru) + '</div>' +
        '<div class="t10row">' + s.tokens.map((tk, k) => {
          if(hid[k]){ const idx = hid.slice(0, k).filter(Boolean).length; if(idx >= pos) return '<span class="tok blank' + (idx === pos ? ' cur' : '') + '"><span class="h">＿</span></span>'; }
          const w = wByHz[tk]; return '<span class="tok' + (hid[k] ? ' good' : '') + '"><span class="h">' + esc(tk) + '</span>' + (w ? '<span class="p">' + esc(w.disp) + '</span>' : '') + '</span>';
        }).join('') + '</div>' + (fin ? '<div class="py" style="font-size:18px">' + esc(s.py) + '</div>' : '') + '</div>' +
        (fin ? '' : '<div class="t10bank" id="t10bank">' + bank.map(b => '<button class="tok" data-b="' + b.id + '"><span class="h">' + esc(b.t) + '</span>' + (wByHz[b.t] ? '<span class="p">' + esc(wByHz[b.t].disp) + '</span>' : '') + '</button>').join('') + '</div>') +
        (fin ? '<div class="row t10act"><button class="b" id="t10p">🔊 Послушать</button><button class="b pri" id="t10nx">' + (i + 1 < L.length ? 'Дальше ▶' : 'Закончить ▶') + '</button></div>' : '');
      if(fin){ playItem(s); $('#t10p').onclick = () => playItem(s); $('#t10nx').onclick = () => { if(!e) clean++; i++; show(); }; return; }
      $('#t10bank').onclick = ev => {
        const b = ev.target.closest('.tok'); if(!b) return;
        const k = bank.findIndex(x => x.id == b.dataset.b);
        if(bank[k].t === need[pos]){ bank.splice(k, 1); pos++; } else { e++; toast('Не то слово для этого места'); }
        draw();
      };
    };
    draw();
  };
  box.innerHTML = '<p class="t10i">Нажимай слова из списка в порядке фразы: первое пропущенное место отмечено рамкой.</p><div class="row t10act"><button class="b pri" id="t10go">Начать</button></div>';
  $('#t10go').onclick = show;
}

// шаг 3: вспомнить фразу по русскому тексту (ошибки возвращаются в конец очереди)
function t10Recall(box, L, t, only){
  const base = (only || L).slice(); const q = base.slice(); let first = 0, n = base.length, hint = false;
  const show = () => {
    if(!q.length){
      box.innerHTML = '<div class="res ' + (first === n ? 'ok' : 'mid') + '">С первого раза: ' + first + ' из ' + n + '</div>' +
        '<div class="row t10act"><button class="b pri" id="t10n">Дальше: рассказать топик ▶</button><button class="b" id="t10re">Ещё раз</button></div>';
      $('#t10n').onclick = () => t10Next(3); $('#t10re').onclick = () => t10Recall(box, L, t, only); return;
    }
    const s = q[0]; hint = false;
    box.innerHTML = '<div class="t10cnt2">Осталось ' + q.length + ' ' + plural7(q.length, 'фраза', 'фразы', 'фраз') + '</div><div class="card"><div class="lbl">Скажи вслух по-китайски</div><div class="ru" style="font-size:22px">' + esc(s.ru) + '</div><div id="t10h" class="t10hint"></div></div><div id="t10ans"></div>' +
      '<div class="row t10act" id="t10r"><button class="b" id="t10hi">Подсказка</button><button class="b pri" id="t10sh">Показать ответ</button></div>';
    $('#t10hi').onclick = () => { $('#t10h').innerHTML = '<span class="hz" style="font-size:26px">' + esc(s.tokens[0]) + ' ＿ ＿ …</span>'; $('#t10hi').disabled = true; hint = true; };
    $('#t10sh').onclick = () => {
      $('#t10ans').innerHTML = '<div class="card" style="margin-top:8px">' + sentHP(s) + '</div>';
      $('#t10r').innerHTML = '<button class="b" id="t10no">Ошибся</button><button class="b ok" id="t10yes">Сказал верно</button>';
      playItem(s);
      $('#t10yes').onclick = () => { if(!s._r && !hint) first++; grade(s.id, true); q.shift(); show(); };
      $('#t10no').onclick = () => { grade(s.id, false); s._r = true; q.shift(); q.push(s); show(); };   // вернётся в конце очереди
    };
  };
  box.innerHTML = '<p class="t10i">' + (only ? 'Слабые строки: ' + n + '. ' : '') + 'Смотри на русский текст, скажи фразу вслух, потом проверь себя. Ошибся — фраза вернётся в конце.</p><div class="row t10act"><button class="b pri" id="t10go">Начать</button></div>';
  $('#t10go').onclick = show;
}

// шаг 4: рассказать весь топик. Beta: с топика 2 по умолчанию рассказываем ПОДРЯД топики 1…N (1; потом 1, 2; потом 1, 2, 3 …), переключатель можно снять
function t10Tell(box, L, t){
  const o = tlGet(t);
  if(TL10.cumTellT !== t){ TL10.cumTell = t > 1; TL10.cumTellT = t; }
  const groups = () => (TL10.cumTell && t > 1 ? Array.from({ length: t }, (_, i) => i + 1) : [t]).map(k => ({ k, L: k === t ? L : tSents10(k) }));
  const flatOf = gs => gs.reduce((a, g) => a.concat(g.L.map(s => ({ s, k: g.k }))), []);
  const plan = () => {
    const gs = groups(), cum = gs.length > 1;
    box.innerHTML = '<p class="t10i">' + (cum ? 'Расскажи вслух подряд: сначала топик 1, потом 2' + (t > 2 ? ', … до топика ' + t : '') + '. Без подсказок, опора — русский план. Потом откроешь китайский текст и отметишь каждую строку.' : 'Расскажи весь топик вслух, без подсказок. Опора — русский план. Потом откроешь китайский текст и отметишь каждую строку.') + '</p>' +
      (t > 1 ? '<div class="sw"><label><input type="checkbox" id="t10cum" ' + (cum ? 'checked' : '') + '> рассказать подряд: топики 1…' + t + '</label></div>' : '') +
      gs.map(g => '<div class="card t10plan">' + (cum ? '<div class="lbl">Топик ' + g.k + ' · ' + esc(TNAME10[g.k]) + '</div>' : '') + g.L.map((s, k) => '<div><b>' + (k + 1) + '.</b> ' + esc(s.ru) + '</div>').join('') + '</div>').join('') +
      (o.d ? '<p class="small">Топик ' + t + ' выучен ' + new Date(o.d).toLocaleDateString('ru-RU') + ', результат ' + o.p + '%.</p>' : '') +
      '<div class="row t10act"><button class="b pri" id="t10chk">Я рассказал — проверить</button></div>';
    const cb = $('#t10cum'); if(cb) cb.onchange = e => { TL10.cumTell = e.target.checked; plan(); };
    $('#t10chk').onclick = check;
  };
  const check = () => {
    const gs = groups(), items = flatOf(gs), cum = gs.length > 1, mark = items.map(() => null);
    const draw = () => {
      const done = mark.filter(x => x !== null).length; let last = 0;
      box.innerHTML = '<p class="t10i">Сравни с тем, что сказал. Отметь каждую строку.</p>' +
        items.map((it, k) => (cum && it.k !== last ? (last = it.k, '<div class="lbl" style="margin:14px 0 4px">Топик ' + it.k + ' · ' + esc(TNAME10[it.k]) + '</div>') : '') +
          '<div class="card t10line">' + sentHP(it.s) + '<div class="ru">' + esc(it.s.ru) + '</div>' +
          '<button class="play sm" data-k="' + k + '" aria-label="Звук">🔊</button><div class="t10mk"><button class="b' + (mark[k] === true ? ' ok' : '') + '" data-m="' + k + ':1">Верно</button><button class="b' + (mark[k] === false ? ' pri' : '') + '" data-m="' + k + ':0">Ошибся</button></div></div>').join('') +
        '<div class="row t10act"><button class="b pri" id="t10fin"' + (done < items.length ? ' disabled' : '') + '>' + (done < items.length ? 'Отмечено ' + done + ' из ' + items.length : 'Подвести итог') + '</button></div>';
      box.querySelectorAll('.play').forEach(b => b.onclick = () => playItem(items[+b.dataset.k].s));
      box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.m.split(':'); mark[+k] = v === '1'; const y = window.scrollY; draw(); window.scrollTo(0, y); });
      $('#t10fin').onclick = () => result(items, mark, cum);
    };
    draw(); window.scrollTo(0, 0);
  };
  const result = (items, mark, cum) => {
    // итог по каждому топику отдельно; выученным топик считается при ≥90% его строк. При рассказе подряд топик t — главный, но прежние топики тоже обновляют срок повтора
    const per = {}; items.forEach((it, k) => { const q = per[it.k] || (per[it.k] = { ok: 0, n: 0 }); q.n++; if(mark[k]) q.ok++; });
    Object.keys(per).forEach(k => { per[k].pct = Math.round(100 * per[k].ok / per[k].n); });
    const own = per[t], ok = own.ok, pct = own.pct, pass = pct >= 90;
    Object.keys(per).forEach(k => { if(per[k].pct >= 90) tlSet(+k, { s: 4, d: Date.now(), p: per[k].pct }); });
    if(pass){ bumpStreak && bumpStreak(); updChip && updChip(); }
    const weak = items.filter((it, k) => !mark[k]).map(it => it.s);
    box.innerHTML = '<div class="res ' + (pass ? 'ok' : 'mid') + '">' + (pass ? 'Топик ' + t + ' выучен' : 'Топик ' + t + ' пока не выучен') + ': ' + ok + ' из ' + own.n + ' строк (' + ok + ' ÷ ' + own.n + ' = ' + pct + '%)</div>' +
      (cum ? '<div class="card"><div class="lbl">Итог по топикам</div>' + Object.keys(per).map(k => '<div class="t10weak"><b>Топик ' + k + '</b> · ' + esc(TNAME10[k]) + ': ' + per[k].ok + ' из ' + per[k].n + ' (' + per[k].pct + '%) ' + (per[k].pct >= 90 ? '✓' : 'ещё нет') + '</div>').join('') + '</div>' : '') +
      '<p class="t10i">' + (pass ? 'Повтори рассказ через ' + TDUE10 + ' дней — напомню в списке топиков.' : 'Нужно не меньше 90%. Потренируй слабые строки и расскажи ещё раз.') + (pass && t < 5 ? ' Дальше — топик ' + (t + 1) + ': его рассказывают после топиков 1…' + t + '.' : '') + '</p>' +
      (weak.length ? '<div class="card"><div class="lbl">Слабые строки</div>' + weak.map(s => '<div class="t10weak"><span class="hz" style="font-size:22px">' + esc(s.hz) + '</span><div class="small">' + esc(s.ru) + '</div></div>').join('') + '</div>' : '') +
      '<div class="row t10act">' + (weak.length ? '<button class="b pri" id="t10wk">Потренировать слабые</button>' : '') + '<button class="b' + (weak.length ? '' : ' pri') + '" id="t10again">Рассказать ещё раз</button><button class="b" id="t10list">К списку топиков</button></div>';
    if(weak.length) $('#t10wk').onclick = () => { TL10.step = 3; viewLearn10(); t10Recall($('#t10body'), L, t, weak); };
    $('#t10again').onclick = () => { TL10.step = 4; viewLearn10(); };
    $('#t10list').onclick = t10Back;
    window.scrollTo(0, 0);
  };
  plan();
}

// --- «Другие упражнения» (прежние упражнения топика) ---
const EXTRA10 = [['nopy', 'Читать без пиньиня', 'Читай вслух, пиньинь и перевод — по нажатию'], ['cloze', 'Пропуски со словами из списка', 'Нажимай слова в порядке текста'], ['recall', 'По памяти, пиньинь цифрами', 'Напиши фразу по русскому тексту'], ['dict', 'Диктовка', 'Послушай и запиши иероглифами'], ['qa', 'Вопросы СГУ', 'Ответы на вопросы к топику']];
function viewExtra10(){
  const t = TL10.t; st.ttopic = t; TS.stage = TS.stage || 'nopy';
  const open = TL10.ex;
  stopAll(); chainTok++;
  view.innerHTML = '<div class="t10top"><button class="t10back" id="t10b">← Топики</button><span>Топик ' + t + ' · другие упражнения</span></div>' +
    (open ? '<div class="t10top2"><button class="t10back" id="t10x">← К упражнениям</button></div><div id="tbody"></div>' :
    '<div class="t10ex">' + EXTRA10.map(([k, n, d]) => { const b = tpGet()[(k + '|' + t + '|' + (st.tcum ? 1 : 0))]; return '<button class="t10xr" data-x="' + k + '"><b>' + n + '</b><span>' + d + (b ? ' · лучший: ' + b.best + ' из ' + b.total : '') + '</span></button>'; }).join('') + '</div>' +
    '<div class="sw"><label><input type="checkbox" id="cum" ' + (st.tcum ? 'checked' : '') + '> накопительно: топики 1…' + t + ' подряд</label></div>');
  $('#t10b').onclick = () => { TL10.ex = null; t10Back(); };
  if(open){
    TS.stage = open; $('#t10x').onclick = () => { TL10.ex = null; viewExtra10(); };
    ({ nopy: stNopy, cloze: stCloze, recall: stRecall, dict: stDict, qa: stQA })[open]($('#tbody')); window.scrollTo(0, 0);
  } else {
    view.onclick = e => { const b = e.target.closest('[data-x]'); if(b){ TL10.ex = b.dataset.x; viewExtra10(); } };
    $('#cum').onchange = e => { st.tcum = e.target.checked; save(); viewExtra10(); };
    window.scrollTo(0, 0);
  }
}

