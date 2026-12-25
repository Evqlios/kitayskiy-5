// Новая страница считает так же, как боевая: планировщик, статусы слов, зачёты уроков, очистка состояния, слияние с облаком, проверка пиньиня.
// Берём случайные (с постоянным зерном) данные и сравниваем ответы двух страниц.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), cur = require('./cur.js'), { ROOT, serve, open, done } = require('./app_lib.js');
(async () => {
  const srv = await serve(ROOT), br = await chromium.launch(), bad = [], ctx = await br.newContext();
  const old = await ctx.newPage(); await old.goto(cur.URL); await old.waitForTimeout(700); const nw = await open(ctx, srv.url + 'next.html'); await nw.evaluate(() => KT.needCourse());
  let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n, T0 = Date.UTC(2026, 10, 2, 9), day = 864e5;
  // 1. планировщик: 300 карточек по 8 ответов
  const runs = Array.from({ length: 300 }, () => Array.from({ length: 8 }, () => [1 + rnd(4), rnd(5) === 0 ? rnd(900) * 1000 : rnd(40) * day + rnd(80000) * 1000]));
  const sim = async runs => { const f = typeof fsReview === 'function' ? fsReview : KT.fsReview, out = []; for(const r of runs){ let c = null, now = Date.UTC(2026, 10, 2, 9); for(const [g, dt] of r){ now += dt; const o = f(c, g, now); c = o.c; out.push([+c.s.toFixed(6), +c.df.toFixed(6), c.st, c.sp, o.due]); } } return JSON.stringify(out); };
  const a = await old.evaluate(sim, runs), b = await nw.evaluate(sim, runs); if(a !== b) bad.push('планировщик считает иначе');
  // 2. случайные состояния
  const ids = await nw.evaluate(() => ({ w: KT.WORD_DECK.map(x => x.id), g: KT.D.gram.map(x => x.id).concat(KT.D.phon.map(x => x.id)), s: KT.D.sgu.map(x => x.id), n: KT.LESSONS.flatMap(l => KT.nodesOf(l.L).map(n => l.L + ':' + n[0])) }));
  const card = () => { const n = 1 + rnd(9), lr = T0 - rnd(60) * day - rnd(8e4) * 1000; return { b: rnd(7), d: lr + rnd(40) * day, n, c: rnd(n + 1), s: +(0.2 + rnd(4000) / 100).toFixed(3), df: 1 + rnd(90) / 10, st: 1 + rnd(3), sp: rnd(2), lr }; };
  const state = k => { const o = { prog: {}, pt: {}, pp: {}, xp: rnd(4000), wr: {}, wl: {}, tl: {}, tp: {}, err: {}, errx: {}, wh: {}, _ts: T0 - rnd(9e6), sk: { n: rnd(40), d: '2026-11-' + (1 + rnd(28)) }, wk: { w: '2026-11-02', s: rnd(9000), m: rnd(100) }, act: { d: '2026-11-2', s: rnd(900) }, voice: rnd(2) ? 'f' : 'm', gm: [3, 5, 10, 15][rnd(4)], ach: { first: T0 - rnd(1e9) } };
    for(let i = 0; i < 60; i++){ o.prog[ids.w[rnd(ids.w.length)]] = card(); if(i < 25){ o.prog[ids.g[rnd(ids.g.length)]] = card(); o.prog[ids.s[rnd(ids.s.length)]] = card(); const n = ids.n[rnd(ids.n.length)]; if(rnd(3)) o.pt[n] = { s: 1 + rnd(3), n: 1 + rnd(5) }; else if(!/test/.test(n)) o.pp[n] = 1 + rnd(99); o[rnd(2) ? 'err' : 'errx'][ids.g[rnd(ids.g.length)]] = T0 - rnd(1e9); o.wl['c' + String(1 + rnd(230)).padStart(3, '0')] = { n: rnd(9), k: rnd(5), l: T0 - rnd(1e9), f: T0 - rnd(1e9) }; } }
    if(k % 3 === 0) for(const n of ids.n) o.pt[n] = { s: 1 + rnd(3), n: 1 }; [1, 2, 3].forEach(t => { if(rnd(2)) o.tl[t] = { s: rnd(5), d: T0 - rnd(1e9), p: rnd(101) }; }); ['26-10-05', '26-10-12', '26-10-19'].forEach(w => { o.wh['20' + w] = { s: rnd(9000), m: rnd(90) }; }); if(k % 7 === 0) o.reset = T0 - rnd(1e9); if(k % 5 === 0){ o.prog.zzz = 1; o.xp = 'много'; o.pt['1:x'] = {}; } return o; };
  const S = Array.from({ length: 60 }, (_, k) => state(k)), sorted = `const sorted = v => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, window.sorted(v[k])])) : v;`;
  const clean = async ([S, sorted]) => { const f = typeof cleanState === 'function' ? cleanState : KT.cleanState; eval(sorted.replace('const sorted', 'window.sorted')); return S.map(o => JSON.stringify(window.sorted(f(JSON.parse(JSON.stringify(o)))))); };
  const c1 = await old.evaluate(clean, [S, sorted]), c2 = await nw.evaluate(clean, [S, sorted]); c1.forEach((x, i) => { if(x !== c2[i] && bad.length < 8) bad.push('cleanState, набор ' + i); });
  // 3. слияние: функции старой страницы закрыты внутри модуля, берём их текст из исходника
  const src = fs.readFileSync(path.join(ROOT, 'src/js/101-part.js'), 'utf8'), i0 = src.indexOf('  const LOCAL_ONLY'), i1 = src.indexOf('  // --- работа с облаком'); if(i0 < 0 || i1 < 0) bad.push('не найден код слияния в src/js/101');
  const pairs = S.slice(0, 40).map((x, i) => [x, S[(i * 7 + 3) % S.length]]);
  const m1 = await old.evaluate(([code, P, sorted]) => { eval(sorted.replace('const sorted', 'window.sorted')); const f = new Function(code + '\nreturn mergeState;')(); return P.map(([a, b]) => JSON.stringify(window.sorted(f(cleanState(a), cleanState(b))))); }, [src.slice(i0, i1), pairs, sorted]).catch(e => { bad.push('слияние: ' + e.message.slice(0, 200)); return []; });
  const m2 = await nw.evaluate(P => P.map(([a, b]) => JSON.stringify(window.sorted(KT.mergeState(KT.cleanState(a), KT.cleanState(b))))), pairs); m1.forEach((x, i) => { if(x !== m2[i] && bad.length < 8) bad.push('слияние, пара ' + i); });
  // 4. показатели по состоянию
  const look = async o => { const s = window.KT ? KT.st : st; Object.keys(s).forEach(k => delete s[k]); Object.assign(s, (window.KT ? KT.cleanState : cleanState)(o)); const W = window.KT ? KT.WORD_DECK : WORD_DECK, m = window.KT ? KT.memState : memState; return { mem: W.map(w => m(w.id)).join(), full: window.KT ? KT.LESSONS.filter(l => KT.lessonState(l.L).full).length : lessonsFull10(), streak: (window.KT ? KT.streakNow : streakNow)() }; };
  for(let i = 0; i < 20; i++){ const x = JSON.stringify(await old.evaluate(look, S[i])), y = JSON.stringify(await nw.evaluate(look, S[i])); if(x !== y && bad.length < 8) bad.push('показатели, набор ' + i + ': ' + x.slice(-40) + ' / ' + y.slice(-40)); }
  // 5. проверка пиньиня: верный, без тона, с ошибкой, цифрами
  const pin = async () => { const W = window.KT ? KT.WORD_DECK : WORD_DECK, f = window.KT ? KT.checkPy : checkPy; return W.map(w => { const p = String(w.py || w.disp || ''), plain = p.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return [p, plain, p.replace(/a/, 'o'), p + 'x', p.toUpperCase()].map(v => f(w, v)).join(); }).join('|'); };
  if(await old.evaluate(pin) !== await nw.evaluate(pin)) bad.push('проверка пиньиня отличается');
  // 6. одинаковые материалы: задания не потерялись
  const n = await old.evaluate(() => [WORDS.length, CHARS.length, SENTS.length, GRAM.length, PHON.length, SG.length].join()), n2 = await nw.evaluate(() => [KT.D.words, KT.D.chars, KT.D.sents, KT.D.gram, KT.D.phon, KT.D.sgu].map(x => x.length).join()); if(n !== n2) bad.push('материалы: было ' + n + ', стало ' + n2);
  nw.errs.forEach(e => bad.push(e)); await br.close(); srv.close(); done('t_app_core', bad, 'материалы (слова, знаки, фразы, правила, фонетика, сборник): ' + n2);
})();
