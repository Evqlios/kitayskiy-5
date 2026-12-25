/* Сборка заданий. Задание — простые данные (без HTML), рисует их экран занятия. Правила отбора прежние (src/js/038, 084, 088, 095, 098, 099, 103, 104, 112, 117).
   Виды: show — карточка до вопросов (what: word | char | new | rule | tones), mc — выбор, build — собрать из плиток, type — ввод пиньиня.
   Поля: gid — что оцениваем; ask — что сделать; hz/py/ru/q/ctx — условие; play {id,text} — кнопка звука; auto — звучит сразу; opts [{t, zh, py, ok, why}]; fb — разбор; src — источник; say — что звучит после ответа. */
const sayOf = it => ({ id: it.id, text: it.hz });
const fbOf = it => ({ hz: it.hz, py: pyOf(it), ru: it.ru });
// слово или знак в одном из режимов; null — если для слова такой вопрос не составить
function wordTask(it, mode, pool){
  const near = key => shuffle([it].concat(distW(it, 3, pool, key, mode === 'listen' || mode === 'lru'))), base = { k: 'mc', gid: it.id, fb: fbOf(it), say: sayOf(it) };
  const asHz = near2 => near2.map(o => ({ t: o.hz, zh: true, py: pyOf(o), ok: o.id === it.id })), asRu = a => a.map(o => ({ t: o.ru, ok: o.id === it.id }));
  if(mode === 'listen') return Object.assign(base, { ask: 'Какое слово звучит?', play: sayOf(it), ear: true, auto: true, opts: asHz(near(x => x.hz)) });
  if(mode === 'lru') return Object.assign(base, { ask: 'Что значит то, что звучит?', play: sayOf(it), ear: true, auto: true, opts: asRu(near(x => x.ru)) });
  if(mode === 'ru') return Object.assign(base, { ask: 'Что это значит?', hz: it.hz, py: pyOf(it), play: sayOf(it), auto: true, opts: asRu(near(x => x.ru)) });
  if(mode === 'hz') return Object.assign(base, { ask: 'Как это по-китайски?', q: it.ru, opts: asHz(near(x => x.hz)) });
  if(mode === 'spell') return spellTask(it, pool);
  if(mode === 'ear') return Object.assign(base, { k: 'type', ask: 'Запиши на слух пиньинем', play: sayOf(it), ear: true, auto: true, ru: '', loose: true, exp: it.syl.map(digits27).join(' '), shown: it.syl.join(' ') });
  const O = toneOptions(it); if(!O) return null;
  const opts = O.map(o => ({ t: o.show, py2: true, ok: o.ok }));
  return mode === 'tonel' ? Object.assign(base, { ask: 'Какой тон ты слышишь?', play: sayOf(it), ear: true, auto: true, ru: it.ru, opts }) : Object.assign(base, { ask: 'Какой тон правильный?', hz: it.hz, ru: it.ru, opts });
}
// собрать слово из знаков: к нужным добавляем два похожих
function spellTask(it, pool){
  const cs = [...it.hz]; if(cs.length < 2 || !cs.every(c => cByHz[c])) return null;
  const near = distW(it, 4, pool, x => x.hz).concat(shuffle(pool)).reduce((a, w) => a.concat([...w.hz]), []);
  const extra = [...new Set(near)].filter(c => !cs.includes(c) && cByHz[c] && !(TWIN11.has(c) && cs.some(x => TWIN11.has(x)))).slice(0, 2);
  return { k: 'build', gid: it.id, ask: 'Собери слово из знаков', q: it.ru, tiles: shuffle(cs.concat(extra)).map(t => ({ t, py: cByHz[t].py })), acc: [cs], hz: it.hz, py: pyOf(it), fb: fbOf(it), say: sayOf(it) };
}
function charTask(c, mode, pool){
  const os = shuffle([c].concat(distW(c, 3, pool, mode ? x => x.hz : x => x.ru))), base = { k: 'mc', gid: c.id, fb: fbOf(c), say: sayOf(c) };
  return mode ? Object.assign(base, { ask: 'Какой это знак?', q: c.ru, opts: os.map(o => ({ t: o.hz, zh: true, py: o.py, ok: o.id === c.id })) })
    : Object.assign(base, { ask: 'Что значит знак?', hz: c.hz, py: c.py, play: sayOf(c), opts: os.map(o => ({ t: o.ru, ok: o.id === c.id })) });
}
// «напиши пиньинь цифрами»: ni3 hao3; два 3-х тона подряд можно записать и как слышно (ni2 hao3)
function typeTask(w){
  const dg = w.syl.map(digits27), alt = dg.map((d, i) => /3$/.test(d) && /3$/.test(dg[i + 1] || '') ? d.replace(/3$/, '2') : d).join(' ');
  return { k: 'type', gid: w.id, ask: 'Напиши пиньинь, после слога цифра тона', hz: w.hz, ru: w.ru, play: sayOf(w), auto: true, exp: dg.join(' '), alt, shown: w.syl.join(' '), fb: fbOf(w), say: sayOf(w) };
}
// вопрос «да/нет» можно задать короче: 是不是 → 是, 有没有 → 有; такие ответы тоже верны
function qVariants(tok, q){
  const out = []; if(!/\?\s*$/.test(String(q || ''))) return out;
  for(let i = 0; i < tok.length - 1; i++){
    if(tok[i + 1] === '不' && tok[i] === tok[i + 2]) out.push(tok.slice(0, i + 1).concat(tok.slice(i + 3)));
    if(tok[i] === '有' && tok[i + 1] === '没有') out.push(tok.slice(0, i + 1).concat(tok.slice(i + 2)));
  }
  return out;
}
function sentTask(s, pool){
  const base = { gid: s.id, fb: { hz: s.hz, py: s.py, ru: s.ru, why: true }, src: s.src, say: sayOf(s) }, ok = x => !x.dup && x.id !== s.id;
  if(s.tokens.length < 2){
    const pick = a => shuffle(a.filter(x => x.tokens.length < 3)).concat(shuffle(a.filter(x => x.tokens.length >= 3)));
    let o = pick(SENTS.filter(x => ok(x) && x.hz !== s.hz && x.L <= s.L)).slice(0, 3);
    if(o.length < 3) o = o.concat(pick(SENTS.filter(x => ok(x) && x.hz !== s.hz && !o.includes(x))).slice(0, 3 - o.length));
    return Object.assign(base, { k: 'mc', ask: 'Как это по-китайски?', q: s.ru, opts: shuffle([s].concat(o)).map(x => ({ t: x.hz, zh: true, py: x.py, ok: x.id === s.id })) });
  }
  const same = SENTS.filter(x => ok(x) && x.ru === s.ru).map(x => x.tokens), have = new Set(s.tokens.concat(...same));   // лишняя плитка не должна складываться в другой верный перевод
  const ex = shuffle(pool.filter(w => !have.has(w.hz) && !s.tokens.some(t => sameMean(wByHz[t], w)))).slice(0, 2);
  return Object.assign(base, { k: 'build', ask: 'Собери фразу', q: s.ru, tiles: shuffle(s.tokens.map(t => ({ t, py: wByHz[t].disp })).concat(ex.map(w => ({ t: w.hz, py: w.disp })))), acc: [s.tokens].concat(same, qVariants(s.tokens, s.ru)), hz: s.tokens.join(''), py: s.py });
}
const pyKey = s => String(s).toLowerCase().replace(/[\s,.!?，。！？'’\-·]/g, '');
let PYMAP = null;                                 // пиньинь без пробелов → запись слова или фразы
const pyMap = () => { if(!PYMAP){ PYMAP = {}; WORD_DECK.concat(SENTS.filter(s => !s.dup)).forEach(x => { const k = pyKey(x.py || ''); if(k && !PYMAP[k]) PYMAP[k] = sayOf(x); }); } return PYMAP; };
// в вариантах спрашивают сам пиньинь: подсказку над знаками показывать нельзя
const asksPinyin = e => (e.opts || []).some(o => /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(o) || (/\d/.test(o) && /[a-z]/.test(o)));
const ZHONLY = /^(?=.*[\u3400-\u9fff])[^A-Za-zА-Яа-яЁё+…_/]+$/;   // вариант ответа целиком на китайском
// задание сборника, грамматики или фонетики
function bookTask(e0){
  if(!e0) return null;
  const e = e0.t === 'build' && e0.pyp && convertPyp(e0) || e0, base = { gid: e.id, src: e.src, ctx: e.ctx || '', cpy: e.cpy || '', bare: asksPinyin(e) };
  const heard = e0.pyp ? pyMap()[pyKey(e0.ans[0].join(''))] || (e0.hza ? { id: e.id, text: e0.hza } : null) : null;
  const cn = e.t === 'mc' && (!!e.hz || ZHONLY.test(e.opts[0]));
  if(e.t === 'mc') return Object.assign(base, { k: 'mc', ask: '', q: e.q, opts: shuffle(e.opts.map((o, k) => ({ t: o, zh: ZHONLY.test(o), py: e.opy ? e.opy[k] : '', ok: k === 0, why: k && e.why ? e.why[k - 1] || '' : '' }))),
    fb: { hz: cn ? e.opts[0] : '', py: cn && e.opy ? e.opy[0] : '', ru: cn ? '' : e.opts[0], exp: e.exp }, say: cn ? { id: e.id, text: e.opts[0] } : null });
  const a0 = e.ans[0], text = a0.join(''), say = heard || (e0.pyp ? null : { id: e.id, text });
  if(a0.length === 1) return Object.assign(base, { k: 'mc', ask: '', q: e.q, opts: shuffle([a0[0]].concat(e.extra.slice(0, 3)).map((t, k) => ({ t, zh: HZ_RE.test(t), py: '', ok: k === 0 }))), fb: { hz: a0[0], exp: e.exp }, say });
  return Object.assign(base, { k: 'build', ask: '', q: e.q, pyp: !!e.pyp, tiles: shuffle(a0.concat(e.extra).map(t => ({ t, py: e.pyp ? '' : pyTok(t) }))), acc: e.pyp ? e.ans : e.ans.concat(qVariants(a0, e.q)), hz: e.pyp ? a0.join(' ') : text, py: e.pyp ? '' : a0.map(pyTok).join(' '),
    fb: { hz: e.pyp ? '' : text, py: e.pyp ? a0.join(' ') : a0.map(pyTok).join(' '), exp: e.exp }, say });
}
/* Часть заданий сборника записана только пиньинем. Если есть запись ответа иероглифами и она однозначно раскладывается по плиткам, показываем иероглифы. */
let SYL = null, EXACT = null;
const pyNorm = s => String(s || '').replace(/[üǖǘǚǜÜ]/g, 'v').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, ''), pyExact = s => String(s || '').toLowerCase().replace(/[\s.·'’]/g, '');
function sylTable(){
  if(SYL) return; SYL = {}; EXACT = {};
  const add = (c, p) => { const n = pyNorm(p); if(n) (SYL[c] = SYL[c] || new Set()).add(n); };
  CHARS.forEach(c => String(c.py || '').split(/[\/,;]| или /).forEach(p => add(c.hz, p)));
  Object.entries({ 万: 'wan', 下: 'xia', 伊: 'yi', 刘: 'liu', 卫: 'wei', 开: 'kai', 板: 'ban', 看: 'kan', 说: 'shuo', 课: 'ke', 黑: 'hei' }).forEach(([c, p]) => { if(!SYL[c]) add(c, p); });
  WORDS.forEach(w => { const a = [...w.hz]; if(w.syl && w.syl.length === a.length) a.forEach((c, i) => add(c, w.syl[i])); });
  WORDS.map(w => [w.hz, pyExact(w.disp || w.py), w.L]).concat(CHARS.map(c => [c.hz, pyExact(c.py), c.L])).sort((a, b) => a[2] - b[2] || a[0].length - b[0].length).forEach(([hz, p]) => { if(p && !EXACT[p]) EXACT[p] = hz; });
}
function convertPyp(e){
  if(!e.hza || !e.ans || !e.ans.length) return null; sylTable();
  const chars = [...e.hza].filter(c => HZ_RE.test(c)), map = {}; let j = 0;
  const span = (pos, rest) => { if(!rest) return pos; if(pos >= chars.length) return 0; for(const s of (SYL[chars[pos]] || [])) if(rest.startsWith(s)){ const r = span(pos + 1, rest.slice(s.length)); if(r) return r; } return 0; };
  for(const t of e.ans[0]){ const end = span(j, pyNorm(t)); if(!end) return null; const hz = chars.slice(j, end).join(''); j = end; if(map[t] && map[t] !== hz) return null; map[t] = hz; }
  if(j !== chars.length) return null;
  const toHz = t => map[t] || EXACT[pyExact(t)] || null, ans = e.ans.map(a => a.map(toHz)); if(ans.some(a => a.some(x => !x))) return null;
  let q = e.q; const m = /^(.*?):\s+(.+)$/.exec(q || '');
  if(m){ const ws = (m[2].match(/\S+/g) || []).map(w => w.replace(/[.,!?…«»]/g, '')); if(ws.length && ws.every(w => /^[A-Za-zÀ-ɏ\u0300-\u036f]+$/.test(w))){ const o = ws.map(toHz); if(o.every(Boolean)) q = m[1] + ': ' + o.join(' '); } }
  return Object.assign({}, e, { pyp: false, ans, extra: (e.extra || []).map(toHz).filter(x => x && !ans[0].includes(x)), q });
}

/* Слова задания, которые курс вводит позже (или которых нет в словаре): их объясняем до вопросов. */
let FIRST = null;
function newWords(t, L){
  if(!FIRST){ FIRST = {}; WORDS.forEach(w => [...w.hz].forEach(c => { FIRST[c] = Math.min(FIRST[c] || 99, w.L); })); CHARS.forEach(c => { FIRST[c.hz] = Math.min(FIRST[c.hz] || 99, c.L); }); }
  const text = [t.ctx, t.q, t.hz].concat((t.opts || []).map(o => o.t), (t.tiles || []).map(x => x.t)).join(' '), late = new Set((text.match(/[\u3400-\u9fff]/g) || []).filter(c => (FIRST[c] || 99) > L));
  if(!late.size) return [];
  const used = new Set(), out = [], G = D.gloss.map(g => ({ hz: g[0], py: g[1], ru: g[3], src: g[4], own: !g[4] }));
  G.concat(WORDS.map(w => ({ hz: w.hz, py: w.disp, ru: w.ru }))).filter(w => w.hz.length > 1 && text.includes(w.hz) && [...w.hz].some(c => late.has(c))).sort((a, b) => b.hz.length - a.hz.length)
    .forEach(w => { if([...w.hz].some(c => late.has(c) && !used.has(c))){ out.push(w); [...w.hz].forEach(c => used.add(c)); } });
  late.forEach(c => { if(used.has(c)) return; const k = cByHz[c], g = G.find(x => x.hz === c); if(k) out.push({ hz: c, py: k.py, ru: k.ru }); else if(g) out.push(g); });
  return out;
}

/* Слова урока: по 4 новых (показ, затем проверка значения). Больше восьми слов делим на части, имена — в конце последней. */
function introParts(L){
  const pool = poolUpTo(L), lw = lessonWords(L), groups = [];
  for(let i = 0; i < lw.length; i += 4) groups.push(lw.slice(i, i + 4));
  const tail = groups.length > 1 && groups[groups.length - 1].length <= 2 ? groups.pop() : null;
  const tasks = groups.map((ch, gi) => { const f = c => c.map(w => ({ k: 'show', what: 'word', gid: w.id })).concat(shuffle(c).map((w, i) => (i % 4 === 3 ? spellTask(w, pool) : null) || wordTask(w, 'ru', pool))); return tail && gi === groups.length - 1 ? f(ch).concat(f(tail)) : f(ch); });
  const P = Math.max(1, Math.min(4, Math.ceil(tasks.length / 2))), parts = [];
  for(let k = 0; k < P; k++) parts.push([].concat(...tasks.slice(Math.round(k * tasks.length / P), Math.round((k + 1) * tasks.length / P))));
  parts[P - 1].push(...lessonNames(L).slice(0, 4).map(w => ({ k: 'show', what: 'word', gid: w.id, name: true })));
  return parts;
}
// расстановка, при которой одно слово не стоит два раза подряд
function spread(src){
  const rest = src.slice(), res = [];
  while(rest.length){
    const cnt = {}; rest.forEach(x => { cnt[x.id] = (cnt[x.id] || 0) + 1; });
    let c = rest.filter(x => !res.length || x.id !== res[res.length - 1].id); if(!c.length) c = rest;
    const mx = Math.max(...c.map(x => cnt[x.id])), top = c.filter(x => cnt[x.id] === mx), p = top[rnd(top.length)]; rest.splice(rest.indexOf(p), 1); res.push(p);
  }
  return res;
}
const WMODES = { listen: ['listen', 'lru', 'ear'], sign: ['hz', 'ru', 'spell'], tone: ['tone', 'tonel'] };
function wordDrill(L, node){
  const pool = poolUpTo(L), lw = lessonWords(L).filter(w => node !== 'tone' || toneOptions(w)); if(!lw.length) return [];
  let src = lw.slice(); while(src.length < 8) src = src.concat(lw);
  if(src.length < 12 && lw.length > 4) src = src.concat(lw);
  const turn = {}, out = spread(shuffle(src).slice(0, Math.min(12, Math.max(8, lw.length * 2)))).map((w, i) => {
    const m = WMODES[node], n = turn[w.id] = (turn[w.id] == null ? i : turn[w.id] + 1);   // у повтора слова — другой вид вопроса
    return wordTask(w, m[n % m.length], pool) || wordTask(w, m[0], pool);
  }).filter(Boolean);
  if(node === 'tone') shuffle(out.map((t, i) => i).filter(i => { const w = wById[out[i].gid]; return w.syl.length <= 3 && w.syl.some(x => /[1-4]$/.test(digits27(x))); })).slice(0, 3).forEach(i => { out[i] = typeTask(wById[out[i].gid]); });
  return out;
}
function testTasks(L){
  const pool = poolUpTo(L), modes = toneOff() ? ['ru', 'hz', 'listen', 'spell'] : ['ru', 'hz', 'listen', 'tone', 'spell'], lw = shuffle(lessonWords(L)).slice(0, 10), out = [];
  lw.forEach((w, i) => out.push(wordTask(w, modes[i % modes.length], pool) || wordTask(w, 'ru', pool)));
  const have = new Set(lw.map(w => w.hz)), cp = CHARS.filter(c => c.L <= L), ch = shuffle(CHARS.filter(c => c.L === L && !have.has(c.hz))).slice(0, 6);
  ch.forEach((c, i) => out.push(charTask(c, i % 2, cp.length >= 6 ? cp : CHARS)));
  for(let i = 0; out.length < 8 && lw.length && i < 12; i++) out.push(wordTask(lw[i % lw.length], modes[(i + 1) % 3], pool));
  const dl = dialogOf(L), ds = dl ? dl.lines.map(x => SENTS.find(q => normHz(q.hz) === normHz(x.hz))).filter((q, i, a) => q && !q.dup && q.L === L && a.indexOf(q) === i) : [];
  const gr = shuffle(lessonGram(L)).slice(0, 3).map(bookTask), sn = shuffle(ds.length >= 2 ? ds : lessonSents(L)).slice(0, 2).map(q => sentTask(q, pool));
  return ch.map((c, i) => ({ k: 'show', what: 'char', cid: c.id, pos: i + 1, of: ch.length })).concat(shuffle(out.concat(gr, sn).filter(Boolean)));
}
/* Изменение тонов на слух (урок 9): что слышно в записи. */
function sandTask(d){
  const it = byId(d.id); if(!it) return null;
  return { k: 'mc', gid: d.id, ask: 'Послушай. ' + d.lbl, hz: it.hz, bare: true, play: sayOf(it), auto: true, opts: shuffle([{ t: d.ok, ok: true, why: '' }].concat(d.bad.map((b, i) => ({ t: b, ok: false, why: d.why[i] })))), fb: { hz: '', ru: d.ok, exp: d.exp }, say: sayOf(it) };
}
const seenRules = new Set(), seenNew = new Set();                  // уже показанное в этой вкладке второй раз не показываем
function buildTasks(L, node){
  if(node === 'rev') return reviewTasks();
  if(node === 'warm') return warmTasks(L);
  if(node === 'err') return errIds().slice(0, 10).map(id => bookTask(eById[id])).filter(Boolean);
  if(node === 'place') return placeTasks();
  if(isIntro(node)){ const p = introParts(L)[partNo(node) - 1] || []; return L === 1 && node === 'intro' ? [{ k: 'show', what: 'tones' }].concat(p) : p; }
  if(WMODES[node]) return wordDrill(L, node);
  if(node === 'test') return testTasks(L);
  let out = [];
  if(node === 'gram') out = lessonGram(L).map(bookTask);
  if(node === 'phon'){
    out = lessonPhon(L).map(bookTask);
    if(L === 9) [/^(w003|w068|s073|s074)$/, /^(s009|s085)$/, /^(s028|s047)$/, /^(s042|s049|s014|w105)$/].forEach(re => out.push(sandTask(shuffle(D.sand.filter(d => re.test(d.id)))[0])));
  }
  if(node === 'sent') out = shuffle(lessonSents(L)).slice(0, 10).map(s => sentTask(s, poolUpTo(L)));
  if(node === 'sgu'){ const all = lessonSgu(L); out = (all.length > 12 ? shuffle(all).slice(0, 12).sort((a, b) => a.id < b.id ? -1 : 1) : all).map(bookTask); }
  out = out.filter(Boolean); if(!out.length) return out;
  const pre = [], rule = lessonTheory(L, node === 'phon' ? 1 : 2).find(a => !seenRules.has(a.id));
  if(node !== 'sgu' && rule) pre.push({ k: 'show', what: 'rule', rule: rule.id });
  const nw = [], seen = new Set(); out.forEach(t => newWords(t, L).forEach(x => { if(!seen.has(x.hz) && !seenNew.has(x.hz)){ seen.add(x.hz); nw.push(x); } }));
  if(nw.length) pre.push({ k: 'show', what: 'new', list: nw });
  return pre.concat(out);
}
// сколько войдёт в одно занятие: до 10 слов и до 5 правил. Главная страница обещает ровно это
const REV_W = 10, REV_R = 5;
const revPlan = sem => ({ w: Math.min(REV_W, dueWordIds(sem).length), r: Math.min(REV_R, dueRuleIds(sem).length) });
function reviewTasks(){
  const sem = curSem(), maxL = Math.max(1, ...seenIds().map(id => wById[id] ? wById[id].L : 1)), RM = ['ru', 'listen', 'hz', 'spell'];
  let ids = dueWordIds(sem).slice(0, REV_W); const rules = dueRuleIds(sem).slice(0, REV_R);
  if(!ids.length && !rules.length) ids = seenIds(sem).filter(id => isPlain(wById[id])).sort((a, b) => st.prog[a].d - st.prog[b].d).slice(0, 10);   // ничего не просрочено: берём то, чей срок ближе
  const pool = poolUpTo(maxL);
  return ids.map((id, i) => wordTask(wById[id], RM[i % 4], pool) || wordTask(wById[id], 'ru', pool)).concat(rules.map(id => bookTask(eById[id]))).filter(Boolean);
}
function warmTasks(L){
  if(L < 2 || semOf(L - 1) !== semOf(L)) return [];
  const pool = poolUpTo(L - 1), M = ['ru', 'listen', 'hz'], ws = shuffle(lessonWords(L - 1)).slice(0, 5).concat(WORD_DECK.filter(w => w.L < L - 1 && isPlain(w) && isDue(w.id)).slice(0, 3));
  return ws.map((w, i) => wordTask(w, M[i % 3], pool)).concat(dueRuleIds(0, L).slice(0, 3).map(id => bookTask(eById[id]))).filter(Boolean);
}
/* Стартовый тест: по 2 слова из уроков 1, 3, 5, 7, 10, 13. Начинать предлагаем после последней группы, где угаданы оба слова. */
const PLACE = [1, 3, 5, 7, 10, 13];
function placeTasks(){ return [].concat(...PLACE.map(L => shuffle(lessonWords(L)).slice(0, 2).map(w => Object.assign(wordTask(w, 'ru', poolUpTo(L)), { gid: null, once: true, grp: L })))); }
function placeStart(pl){ for(let k = 0; k < PLACE.length; k++) if((pl[PLACE[k]] || 0) < 2) return k ? PLACE[k - 1] + 1 : 1; return 14; }
