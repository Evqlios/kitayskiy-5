// Сквозной прогон: уроки 1, 2 и 6 целиком (все разделы), на каждый вопрос — верный ответ.
// Проверяет, что нигде нет тупика (раздел доходит до итога), все разделы получают 3 звезды, а награды, очки и «Продолжить» ведут дальше.
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = [], out = { problems: [], nodes: {} };
  p.on('pageerror', e => errs.push(String(e))); const bad = m => out.problems.push(m);
  await p.goto(cur.URL); await p.waitForTimeout(800); await p.evaluate(() => { document.getElementById('welcome') && document.getElementById('welcome').remove(); document.body.insertAdjacentHTML('beforeend', '<style>#toast{display:none!important}</style>'); });
  const step = () => p.evaluate(() => {
    if (!SS) return 'end'; const t = SS.q[0]; if (!t) return 'noq';
    const nxt = () => [...document.querySelectorAll('#view button')].find(b => /Дальше|Итог|Далее/.test(b.textContent));
    if (t.k === 'show') { const n = document.getElementById('snx'); if (n) n.click(); return 'show'; }
    if (document.querySelector('#stask .fb')) { const n = nxt(); if (n) { n.click(); return 'next'; } return 'fb-no-button'; }
    if (t.k === 'mc') { const i = t.opts.findIndex(o => o.ok); const o = document.querySelectorAll('#view .opt')[i]; if (!o) return 'no-opt'; o.click(); return 'mc'; }
    if (t.k === 'build') {
      const used = new Set(); for (const tok of t.acc[0]) { const tiles = [...document.querySelectorAll('#bank .tok')].filter(x => !used.has(x)); const hit = tiles.find(x => (x.querySelector('.h') || x).textContent.trim() === tok); if (!hit) return 'no-tile:' + tok; used.add(hit); hit.click(); }
      const c = document.getElementById('bchk'); if (!c) return 'no-check'; c.click(); return 'build';
    }
    if (t.k === 'type') { const inp = document.querySelector('#stask input'); if (!inp) return 'no-input'; inp.value = t.exp; inp.dispatchEvent(new Event('input', { bubbles: true })); const c = [...document.querySelectorAll('#stask button')].find(b => /Проверить/.test(b.textContent)); if (!c) return 'no-check2'; c.click(); return 'type'; }
    return 'unknown:' + t.k;
  });
  for (const L of [1, 2, 6, 12]) {
    const nodes = await p.evaluate(L => NODES.filter(([n]) => nodeAv7(L, n)).map(x => x[0]), L);
    for (const n of nodes) {
      await p.evaluate(([L, n]) => { stopAll(); SS = null; startSession(L, n, true); }, [L, n]); await p.waitForTimeout(250);
      let steps = 0, last = '', stuck = 0, resFirst = null;
      while (steps++ < 160) {
        const r = await step(); if (r === 'end') break;
        if (/^(no-|unknown|fb-no|noq)/.test(r)) { stuck++; if (stuck > 3) { bad(L + ':' + n + ' тупик: ' + r); break; } } else stuck = 0;
        await p.waitForTimeout(40); last = r;
      }
      if (steps >= 160) bad(L + ':' + n + ' не дошёл до итога');
      const stars = await p.evaluate(([L, n]) => nodeStars(L, n), [L, n]); out.nodes[L + ':' + n] = stars;
      if (stars < 3 && n !== 'rev') bad(L + ':' + n + ' звёзд ' + stars + ' при всех верных');
      await p.evaluate(() => { stopAll(); SS = null; });
    }
  }
  const xp = await p.evaluate(() => st.xp || 0), lv = await p.evaluate(() => level107(st.xp || 0).n), ach = await p.evaluate(() => { checkAch107(); return Object.keys(st.ach || {}).length; });
  if (xp < 300) bad('очков мало: ' + xp); if (ach < 4) bad('наград мало: ' + ach);
  const nx = await p.evaluate(() => { const n = nextNode(); return n ? n.L + ':' + n.n : null; }); if (!nx || /^(1|2):/.test(nx)) bad('«Продолжить» не ушёл дальше: ' + nx);
  const e2 = errs.filter(e => !/file:/.test(e)); out.xp = xp; out.lv = lv; out.ach = ach; out.next = nx;
  console.log(JSON.stringify(out), 'errs', e2); await b.close(); if (out.problems.length || e2.length) process.exit(1);
})();
