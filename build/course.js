// Собирает содержание курса для новой страницы из тех же исходников, что и старая (src/data, таблицы src/js).
// Возвращает: course — всё содержание, meta — короткая сводка для первого экрана, clips — какие записи нужны, idx — индексы звука.
const { read, run, table, file } = require('./data.js');
const HZ = /[\u3400-\u9fff]/, ZHONLY = /^(?=.*[\u3400-\u9fff])[^A-Za-zА-Яа-яЁё+…_/]+$/;   // ZHONLY — вариант ответа целиком на китайском
module.exports = function(){
  const D = run(read('data/d.js'), 'd').D, X = run(read('data/d13.js'), 'd13').D13, TH = run(read('data/theory13.js'), 'th').THEORY13, HW = run(read('data/hwdata.js'), 'hw');
  ['words', 'chars', 'sents', 'sgu', 'gram', 'phon'].forEach(k => D[k].push(...X[k]));
  D.tpy = D.tpy || {}; X.words.forEach(w => { if(!D.tpy[w.hz]) D.tpy[w.hz] = w.disp; });
  const hw = HW[Object.keys(HW)[0]], t = (n, name) => table(file(n), name), A = t('066', 'ANA'), L13 = Object.assign({}, X.lesson13, t('084', 'LESSON13')), stage = t('084', 'THSTAGE13');
  const pick = (o, ks) => { const r = {}; ks.forEach(k => { if(o[k] !== undefined && o[k] !== null && o[k] !== false && o[k] !== '') r[k] = o[k]; }); return r; };
  const cards = run(read('data/a1-cards.js'), 'a1').a1Cards, au = run(read('data/a1-audio.js'), 'a1a'), norm = s => s.replace(/[，。？！、,.?!\s]/g, ''), a1idx = { f: au.a1AudioIndex, m: au.a1AudioMaleIndex };
  cards.forEach(c => [c.question, c.answer].forEach(x => { if(!a1idx.f[norm(x)] || !a1idx.m[norm(x)]) throw new Error('экзамен А1: нет записи ' + x); }));
  const roles = t('085', 'ROLEG13'), narr = t('085', 'NARRG13');
  const strokes = {}; const course = {
    words: D.words.map(w => Object.assign(pick(w, ['id', 'hz', 'py', 'disp', 'ru', 'L', 'p', 'kind', 'src', 'syl']), {})),
    chars: D.chars.map(c => { if(hw[c.hz]) strokes[c.hz] = hw[c.hz].strokes.length; return Object.assign(pick(c, ['id', 'hz', 'py', 'ru', 'note', 'L', 'p', 'firstw', 'rep', 'own']), strokes[c.hz] ? { sc: strokes[c.hz] } : {}); }),
    sents: D.sents.map(s => pick(s, ['id', 'tokens', 'hz', 'py', 'ru', 'src', 'kind', 'dup', 'topic'])),
    gram: D.gram, phon: D.phon, sgu: D.sgu, tpy: D.tpy, lit: D.lit, topics: D.topics, l2t: D.l2t, tlist: D.tlist,
    qa: D.qa.map(q => Object.assign(pick(q, ['t', 'n', 'ru', 'note', 'id', 'aid', 'hz', 'py', 'tokens']), { ans: q.ans.map(a => pick(a, ['tokens', 'hz', 'py', 'ru'])) })),
    theory: TH, thstage: stage, dialogs: X.dialogs.map(d => Object.assign({}, d, { lines: d.lines.map(x => Object.assign({}, x, { g: x.who ? roles[x.who] || null : narr[d.L] || null })) })),
    ana: A.c, kru: Object.fromEntries(Object.entries(A.k).map(([k, v]) => [k, v.ru || ''])), gloss: t('095', 'GLOSS21'), why: t('046', 'WHY').map(w => [w[0].source, ...w.slice(1)]), sand: t('098', 'SAND27'), sit: t('081', 'SIT12'), who: t('081', 'CHAR12'), a1: cards, a1idx
  };
  require('./fixes.js')(course);                     // правки только для новой страницы
  // какие разделы есть у урока: без загрузки содержания это нужно главной странице
  const plain = w => w.kind !== 'name' && w.kind !== 'sample', byHz = {}; D.words.forEach(w => { byHz[w.hz] = w; });
  const sentL = s => Math.max(...s.tokens.map(x => byHz[x].L)), HTONE = require('./tone-check.js');
  const lessons = Array.from({ length: 15 }, (_, i) => i + 1).map(L => {
    const lw = D.words.filter(w => w.L === L && plain(w)), n = lw.length, g = Math.ceil(n / 4) - (n > 4 && n % 4 && n % 4 <= 2 ? 1 : 0), parts = Math.max(1, Math.min(4, Math.ceil(g / 2))), av = [];
    if(n) for(let k = 1; k <= parts; k++) av.push(k === 1 ? 'intro' : 'intro' + k);
    if(n) av.push('listen', 'sign'); if(lw.some(HTONE)) av.push('tone');
    if(D.phon.some(e => e.L === L)) av.push('phon'); if(D.gram.some(e => e.L === L)) av.push('gram');
    if(D.sents.some(s => !s.dup && sentL(s) === L)) av.push('sent'); if(D.sgu.some(e => e.L === L)) av.push('sgu'); av.push('test');
    const x = L13[L]; return { L, ru: x.ru, zh: x.zh, goal: x.goal, pg: x.pg, words: n, av, topic: D.l2t[L] || 0, dlg: (X.dialogs.find(d => d.L === L) || {}).kind || '' };
  });
  const rules = {}; D.gram.concat(D.phon).forEach(e => { rules[e.id] = e.L; });
  const meta = { lessons, words: D.words.map(w => [+w.id.slice(1), w.L, w.kind === 'name' ? 'n' : w.kind === 'sample' ? 's' : '']), rules, parts: t('107', 'BOOKSEC107').map(b => b.slice(0, 4)), n: { sgu: D.sgu.length, gram: D.gram.length, phon: D.phon.length, sents: D.sents.filter(s => !s.dup).length } };
  // записи: что может прозвучать на странице и под каким id
  const AI = run(read('data/aidx.js') + '\n;\n' + read('data/aidx_v.js'), 'aidx'), AT = run(read('data/atim.js') + '\n;\n' + read('data/atim_v.js'), 'atim');
  const need = {}, add = (id, text) => { if(text && HZ.test(text)) need[id] = String(text).replace(/\s+/g, ''); };
  D.words.concat(D.sents).forEach(w => add(w.id, w.hz)); D.chars.forEach(c => add(c.own || !c.rep ? c.id : c.rep, c.own || !c.rep ? c.hz : (D.words.find(w => w.id === c.rep) || c).hz));
  D.qa.forEach(q => { add(q.id, q.hz); add(q.aid, q.ans[0].hz); });
  course.theory.forEach(a => (a.ex || []).forEach(x => { if(x[3]) add(x[3], x[4]); }));
  X.dialogs.forEach(d => d.lines.forEach((x, i) => { const s = D.sents.find(q => norm(q.hz) === norm(x.hz)); if(!s) add('d' + d.L + '_' + i, x.hz); }));
  D.sgu.concat(D.gram, D.phon).forEach(e => { if(e.t === 'mc'){ if(e.hz || ZHONLY.test(e.opts[0])) add(e.id, e.opts[0]); } else add(e.id, e.pyp ? e.hza : e.ans[0].join('')); });
  course.gloss.forEach(g => { if(!byHz[g[0]] && !D.chars.some(c => c.hz === g[0])) add('nw' + g[0], g[0]); }); [...'妈麻马骂'].forEach(c => add('nw' + c, c));
  return { course, meta, need, AIDX: AI.AIDX_V || AI.AIDX, ATIM: AT.ATIM_V || AT.ATIM, hw: Object.fromEntries(D.chars.filter(c => hw[c.hz]).map(c => [c.hz, hw[c.hz]])) };   // hwdata отдаёт черты по одному знаку (Proxy), поэтому собираем обычный объект
};
