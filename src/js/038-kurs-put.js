/* ---------- курс «Путь» ---------- */
const LTITLE = { 7: 'Кто твой хороший друг? 谁是你的好朋友？', 8: 'Сколько у тебя дисков на китайском? 你有几张中文光盘？' };
const NODES = [
  ['intro', '🃏', 'Слова', 'знакомство: звук, знак, значение'],
  ['listen', '👂', 'Слушай и выбирай', 'услышал — выбрал знак'],
  ['sign', '🔍', 'Знак и значение', 'знак ↔ перевод'],
  ['tone', '🎼', 'Пиньинь и тоны', 'какой тон правильный'],
  ['gram', '📝', 'Грамматика', 'правила и проверка'],
  ['phon', '🔤', 'Фонетика', 'слоги, тоны, инициали'],
  ['sent', '🧩', 'Фразы урока', 'собери предложение учебника'],
  ['sgu', '📘', 'СГУ', 'задания из сборника'],
];
const GRAM = D.gram || [];
const PHON = D.phon || [];
const lessonGram = L => GRAM.filter(e => e.L === L);
const lessonPhon = L => PHON.filter(e => e.L === L);
const isPlain = w => w.kind !== 'name' && w.kind !== 'sample';
const lessonWords = L => WORD_DECK.filter(w => w.L === L && isPlain(w));
const poolUpTo = L => { const p = WORD_DECK.filter(w => w.L <= L && isPlain(w)); return p.length >= 8 ? p : WORD_DECK.filter(isPlain); };
const lessonSents = L => SENTS.filter(s => !s.dup && s.L === L);
const lessonSgu = L => SG.filter(e => e.L === L);
// То же для слов урока (пул задан). Прежние слои distW10 → distW сведены в одну функцию.
function distW(it, n, pool, key){
  key = noHom10(it, key);
  const sc = pool.filter(x => x.id !== it.id).map(x => ({ x, s: sim(it, x) + Math.random() * 2.5 })).sort((a, b) => b.s - a.s);
  const seen = new Set([key(it)]), out = [];
  for(const { x } of sc){ const k = key(x); if(!seen.has(k)){ seen.add(k); out.push(x); if(out.length === n) break; } }
  return out;
}
const hzBig = it => it.hz.length === 1 ? '<div class="plate"><span class="hz" style="font-size:96px;line-height:1">' + esc(it.hz) + '</span></div>' : '<div class="hz ' + hzClass(it) + '">' + esc(it.hz) + '</div>';
const fbWord = it => '<div class="ans">' + esc(it.hz) + '</div><div class="apy">' + esc(pyOf(it)) + rrInline(it.rr) + '</div><div class="exp">' + esc(it.ru) + '</div><div class="chips" style="justify-content:flex-start">' + chips(it) + '</div>';
function mcWord(L, it, mode, pool){
  if(mode === 'listen'){
    const os = shuffle([it].concat(distW(it, 3, pool, x => x.hz)));
    return { k: 'mc', gid: it.id, auto: it, q: '<div class="lbl">Послушай и выбери знак</div><button class="play" data-pl="' + it.id + '" aria-label="Звук">🔊</button><div class="nohear114"><span class="cp" hidden>' + esc(it.disp) + ' — ' + esc(it.ru) + '</span><button type="button" class="b" data-showpy="1">Не слышно? Показать подсказку</button></div>', cols: 2,
      opts: os.map(o => ({ h: '<span class="h" style="font-size:30px">' + esc(o.hz) + '</span>', p: o.disp, ok: o.id === it.id, hz: true })), fb: fbWord(it) };
  }
  if(mode === 'ru'){
    const os = shuffle([it].concat(distW(it, 3, pool, x => x.ru)));
    return { k: 'mc', gid: it.id, auto: it, q: '<div class="lbl">Что это значит?</div>' + hzBig(it) + '<div class="py" style="font-size:22px;min-height:0">' + esc(pyOf(it)) + '</div><button class="play sm" data-pl="' + it.id + '" aria-label="Звук">🔊</button>', cols: 1,
      opts: os.map(o => ({ t: o.ru, ok: o.id === it.id })), fb: fbWord(it) };
  }
  if(mode === 'hz'){
    const os = shuffle([it].concat(distW(it, 3, pool, x => x.hz)));
    return { k: 'mc', gid: it.id, q: '<div class="lbl">Выбери китайское слово</div><div class="qtxt">' + esc(it.ru) + '</div><div class="py" style="font-size:20px;min-height:0">' + esc(pyOf(it)) + '</div>', cols: 2,
      opts: os.map(o => ({ h: '<span class="h" style="font-size:30px">' + esc(o.hz) + '</span>', p: o.disp, ok: o.id === it.id, hz: true })), fb: fbWord(it) };
  }
  if(mode === 'lru'){       // на слух → значение (второй формат в разделе «Слушать»)
    const os = shuffle([it].concat(distW(it, 3, pool, x => x.ru)));
    return { k: 'mc', gid: it.id, auto: it, q: '<div class="lbl">Послушай и выбери значение</div><button class="play" data-pl="' + it.id + '" aria-label="Звук">🔊</button>', cols: 1,
      opts: os.map(o => ({ t: o.ru, ok: o.id === it.id })), fb: fbWord(it) };
  }
  if(mode === 'tonel'){     // тон на слух: слышишь слово — выбираешь верное написание тона (значение подсказывает, какое это слово)
    const O = toneOptions(it); if(!O) return null;
    return { k: 'mc', gid: it.id, auto: it, q: '<div class="lbl">Послушай и выбери верный тон</div><button class="play" data-pl="' + it.id + '" aria-label="Звук">🔊</button><div class="ru" style="margin:2px 0 0">' + esc(it.ru) + '</div>', cols: 1,
      opts: O.map(o => ({ big: o.show, t2: o.dig, ok: o.ok })), fb: fbWord(it) };
  }
  // tone
  const O = toneOptions(it); if(!O) return null;
  return { k: 'mc', gid: it.id, q: '<div class="lbl">Какой тон правильный?</div>' + hzBig(it) + '<div class="ru" style="margin:2px 0 0">' + esc(it.ru) + '</div>', cols: 1,
    opts: O.map(o => ({ big: o.show, t2: o.dig, ok: o.ok })), fb: fbWord(it) };
}
function sentTask(s, pool){
  if(s.tokens.length < 2){
    // неверные варианты — только предложения, уже пройденные к этому уроку (раньше брались из всех 10 уроков: «Доброе утро?» → «他跟老师在一起。»)
    const okL = x => !x.dup && x.id !== s.id && x.hz !== s.hz, near = SENTS.filter(x => okL(x) && (x.L || 99) <= (s.L || 99));
    const pickO = (arr) => shuffle(arr.filter(x => x.tokens.length < 3)).concat(shuffle(arr.filter(x => x.tokens.length >= 3)));
    let others = pickO(near).slice(0, 3);
    if(others.length < 3) others = others.concat(pickO(SENTS.filter(x => okL(x) && !others.includes(x))).slice(0, 3 - others.length));
    const os = shuffle([s].concat(others)).map(x => ({ h: esc(x.hz), p: x.py, ok: x.id === s.id, hz: true, sm: true }));
    return { k: 'mc', gid: s.id, q: '<div class="lbl">Как это по-китайски?</div><div class="qtxt">' + esc(s.ru) + '</div>', cols: 1, opts: os,
      fb: '<div class="ans">' + esc(s.hz) + '</div><div class="apy">' + esc(s.py) + '</div>', src: s.src, audio: { id: s.id, text: s.hz } };
  }
  const have = new Set(s.tokens);
  // лишние плитки не должны складываться в другой верный перевод той же фразы (s002 «老师好» и s073 «你好，老师» — один русский текст)
  const alt = new Set(SENTS.filter(x => !x.dup && x.id !== s.id && x.ru === s.ru).reduce((a, x) => a.concat(x.tokens), []));
  const ex = shuffle(pool.filter(w => !have.has(w.hz) && !alt.has(w.hz))).slice(0, 2);
  return { k: 'build', gid: s.id, q: s.ru, audio: s, tiles: shuffle(s.tokens.map(t => ({ t, p: wByHz[t].disp })).concat(ex.map(w => ({ t: w.hz, p: w.disp })))),
    acc: [s.tokens].concat(SENTS.filter(x => !x.dup && x.id !== s.id && x.ru === s.ru).map(x => x.tokens), qVariants(s.tokens, s.ru)), hz: s.tokens.join(''), py: s.py, exp: '', src: s.src, sid: s.id };
}
/* beta (сборка 9): вопрос «Он учитель?» допускает 他是不是老师, 他是老师 (с «?») и т.п. — раньше засчитывался только один эталон.
   qVariants: сокращённые верные формы вопроса «да/нет»: А-не-А → А (是不是→是, 漂亮不漂亮→漂亮), 有没有 → 有. Только если русский вопрос оканчивается на «?». */
function qVariants(tok, q){
  const out = [];
  if(!/\?\s*$/.test(String(q || ''))) return out;
  for(let i = 0; i < tok.length - 1; i++){
    if(tok[i + 1] === '不' && tok[i] === tok[i + 2]) out.push(tok.slice(0, i + 1).concat(tok.slice(i + 3)));
    if(tok[i] === '有' && tok[i + 1] === '没有') out.push(tok.slice(0, i + 1).concat(tok.slice(i + 2)));
  }
  return out;
}
const pyKey = s => String(s).toLowerCase().replace(/[\s,.!?，。！？'’\-·]/g, '');
const PYMAP = {};
WORD_DECK.concat(SENTS.filter(s => !s.dup)).forEach(x => { const k = pyKey(x.py || ''); if(k && !PYMAP[k]) PYMAP[k] = { id: x.id, text: x.hz }; });
function sguTask26(e){
  if(e.t === 'mc'){
    const idx = shuffle(e.opts.map((o, k) => k));
    return { k: 'mc', gid: e.id, q: (e.ctx ? '<div class="ctxbox">' + qRuby(e, e.ctx) + (e.cpy && !rubyOn() ? '<span class="cp" hidden>' + esc(e.cpy) + '</span><button class="b" style="padding:5px 10px;font-size:12px;margin-top:6px" data-showpy="1">пиньинь</button>' : '') + '</div>' : '') + '<div class="qtxt">' + esc(e.q).replace(/([㐀-鿿“”，。？！]+)/g, m => '<span class="c">' + qRuby(e, m) + '</span>') + '</div>', cols: e.opts.every(o => o.length <= 4) ? 2 : 1,
      opts: idx.map(k => e.hz ? { h: esc(e.opts[k]), p: e.opy ? e.opy[k] : '', ok: k === 0, sm: true } : { t: e.opts[k], ok: k === 0 }),
      fb: (e.hz ? '<div class="ans">' + esc(e.opts[0]) + '</div><div class="apy">' + esc(e.opy ? e.opy[0] : '') + '</div>' : '<div class="ans">' + esc(e.opts[0]) + '</div>') + '<div class="exp">' + esc(e.exp) + '</div>', src: e.src, audio: e.hz ? { id: e.id, text: e.opts[0] } : null };
  }
  const all = e.ans[0].concat(e.extra);
  const pm = e.pyp ? (PYMAP[pyKey(e.ans[0].join(''))] || (e.hza ? { id: e.id, text: e.hza } : null)) : null;       // есть ли запись для ответа, записанного пиньинем
  if(e.ans[0].length === 1){      // из одной плитки «собирать» нечего: делаем выбор из вариантов
    const os = shuffle([e.ans[0][0]].concat(e.extra.slice(0, 3)).map((t, k) => ({ t, ok: k === 0 })));
    return { k: 'mc', gid: e.id, q: '<div class="lbl">Как это по-китайски?</div><div class="qtxt">' + esc(e.q) + '</div>', cols: 1, opts: os,
      fb: '<div class="ans">' + esc(e.ans[0][0]) + '</div><div class="exp">' + esc(e.exp) + '</div>', src: e.src, audio: pm || (e.pyp ? null : { id: e.id, text: e.ans[0].join('') }) };
  }
  const hzs = e.pyp ? e.ans[0].join(' ') : e.ans[0].join('');
  return { k: 'build', gid: e.id, q: e.q, tiles: shuffle(all.map(t => ({ t, p: e.pyp ? '' : (TPY[t] || pyTok(t)) }))), acc: e.pyp ? e.ans : e.ans.concat(qVariants(e.ans[0], e.q)), hz: hzs, pyp: !!e.pyp, py: e.pyp ? '' : e.ans[0].map(t => TPY[t] || pyTok(t)).join(' '), exp: e.exp, src: e.src, audio: e.pyp ? pm : { id: e.id, text: e.ans[0].join('') } };
}
function buildSession15(L, node){
  const out = [], pool = poolUpTo(L), lw = lessonWords(L);
  if(node === 'intro'){
    // по 4 новых слова: показали -> сразу проверили (вспомнить значение), и так по кругу
    for(let i = 0; i < lw.length; i += 4){
      const ch = lw.slice(i, i + 4);
      ch.forEach(w => out.push({ k: 'show', gid: w.id, it: w }));
      shuffle(ch).forEach(w => { const t = mcWord(L, w, 'ru', pool); if(t) out.push(t); });
    }
    WORDS.filter(w => w.L === L && w.kind === 'name').slice(0, 4).forEach(w => out.push({ k: 'show', gid: w.id, it: w, name: true }));
    return out;
  }
  if(node === 'listen' || node === 'sign' || node === 'tone'){
    const lwN = node === 'tone' ? lw.filter(w => toneOptions(w)) : lw;       // «Тоны»: только слова, для которых можно составить варианты (иначе задание выпадает и соседи сходятся)
    let src = [...lwN];
    while(src.length < 8 && lwN.length > 0) src = src.concat([...lwN]);
    src = shuffle(src).slice(0, Math.min(12, Math.max(8, lwN.length * 2)));
    // одно и то же слово не подряд (раньше при 4 словах в уроке одинаковый вопрос мог идти два раза подряд)
    {
      // жадная расстановка: каждый раз берём слово, которое не совпадает с предыдущим и у которого осталось больше всего копий
      const rest = src.slice(), res = [];
      while(rest.length){
        const cnt = {}; rest.forEach(x => { cnt[x.id] = (cnt[x.id] || 0) + 1; });
        const last = res.length ? res[res.length - 1].id : null;
        let cand = rest.filter(x => x.id !== last); if(!cand.length) cand = rest;
        const mx = Math.max(...cand.map(x => cnt[x.id])), top = cand.filter(x => cnt[x.id] === mx), pick = top[Math.floor(Math.random() * top.length)];
        rest.splice(rest.indexOf(pick), 1); res.push(pick);
      }
      src = res;
    }
    // два формата в одном разделе: «Слушать» — знак и значение, «Тоны» — по написанию и на слух
    const seenW = {};
    src.forEach((w, i) => {
      let t; const rep = seenW[w.id] = (seenW[w.id] || 0) + 1;
      if(node === 'listen') t = mcWord(L, w, rep > 1 || i % 3 === 2 ? 'lru' : 'listen', pool);
      else if(node === 'sign') t = mcWord(L, w, i % 2 ? 'hz' : 'ru', pool);
      else t = (i % 2 ? mcWord(L, w, 'tonel', pool) : null) || mcWord(L, w, 'tone', pool);
      if(t) out.push(t);
    });
    return out;
  }
  if(node === 'gram'){
    const items = lessonGram(L);
    return items.length ? items.map(sguTask) : out;
  }
  if(node === 'phon'){
    const items = lessonPhon(L);
    return items.length ? items.map(sguTask) : out;
  }
  if(node === 'sent'){ return shuffle(lessonSents(L)).slice(0, 10).map(s => sentTask(s, pool)); }
  if(node === 'sgu'){
    const all = lessonSgu(L), pick = all.length > 12 ? shuffle(all).slice(0, 12).sort((a, b) => a.id < b.id ? -1 : 1) : all;
    return pick.map(sguTask);
  }
  return out;
}
function reviewSession16(){
  const maxL = Math.max(1, ...Object.keys(st.pt || {}).map(k => +k.split(':')[0]));
  const items = WORD_DECK.filter(w => w.L <= maxL && isPlain(w) && st.prog[w.id]).sort((a, b) => st.prog[a.id].d - st.prog[b.id].d).slice(0, 10);
  const pool = poolUpTo(maxL);
  return items.map((w, i) => mcWord(maxL, w, ['ru', 'listen', 'hz'][i % 3], pool)).filter(Boolean);
}
/* прогресс пути */
const nodeKey = (L, n) => L + ':' + n;
function nodeStars28(L, n){ return (st.pt && st.pt[nodeKey(L, n)] && st.pt[nodeKey(L, n)].s) || 0; }
function today(){ const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
/* site57: мягкая серия. Пропуск ровно ОДНОГО дня «замораживается»: серия не рвётся, если сегодня набрать норму.
   Заморозка не чаще раза в 7 дней (sk.f = пропущенный день, который она закрыла). Два пропуска подряд — серия сгорает. */
const FREEZE_GAP57 = 7;
const dayNum57 = d => { const p = String(d).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; };   // 'Г-М-Д' → номер дня (не зависит от часового пояса и перевода часов)
const dayStr57 = n => { const d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); };
const skGap57 = sk => sk ? dayNum57(today()) - dayNum57(sk.d) : null;   // сколько дней прошло с последнего зачтённого дня серии
// пропущенный день = sk.d + 1; заморозка свободна, если с прошлой заморозки прошло не меньше 7 дней
const freezeReady57 = sk => !sk || !sk.f || dayNum57(sk.d) + 1 - dayNum57(sk.f) >= FREEZE_GAP57;
function streakNow(){
  const sk = st.sk; if(!sk) return 0;
  const g = skGap57(sk);
  return (g >= 0 && (g <= 1 || (g === 2 && freezeReady57(sk)))) ? sk.n : 0;
}
function updChip(){ const e = $('#chip'); if(e) e.innerHTML = chipHTML(); }
function firstOpen(){
  for(let L = 1; L <= NL; L++){ if(NODES.some(([n]) => { if(!nodeAv7(L, n)) return false; if(n === 'sgu') return lessonSgu(L).length && !nodeStars(L, n); if(n === 'gram') return lessonGram(L).length && !nodeStars(L, n); if(n === 'phon') return lessonPhon(L).length && !nodeStars(L, n); return !nodeStars(L, n); })) return L; }
  return 1;
}

