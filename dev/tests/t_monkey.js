// «Обезьяна»: случайные нажатия по интерфейсу (500 шагов, 3 прохода с разными зёрнами), ловим ошибки страницы и зависания.
// Не проверяет смысл, ловит падения: undefined, обращения к null, бесконечные циклы после нажатий.
const { chromium } = require('playwright'); const cur = require('./cur.js');
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
(async () => {
  const b = await chromium.launch(); const out = { runs: [], problems: [] };
  for (const seed of [11, 202, 3033]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const errs = []; const R = rng(seed);
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto(cur.URL); await p.waitForTimeout(700); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove());
    let clicks = 0, hung = 0;
    for (let i = 0; i < 170; i++) {
      const n = await p.evaluate(() => { const els = [...document.querySelectorAll('button,[data-go],[data-hub],[data-les],[data-th],[data-sub],.opt,.tok,.node,.chip107,.nb107,.uh107,.tab,input[type=checkbox],select')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.disabled && !e.closest('#welcome') && !(e.id === 'rst' || /сброс|Сбросить прогресс|Выйти из рейтинга|Участвовать|Войти|Google/i.test(e.textContent)); }); window.__els = els; return els.length; });
      if (!n) { await p.evaluate(() => { stopAll(); SS = null; st.tab = 'path'; route(); }); continue; }
      const idx = Math.floor(R() * n);
      const t0 = Date.now();
      try { await p.evaluate(i => { const e = window.__els[i]; if (e.tagName === 'SELECT') { e.selectedIndex = (e.selectedIndex + 1) % e.options.length; e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click(); }, idx); clicks++; } catch (e) { errs.push('evaluate: ' + String(e).slice(0, 160)); }
      if (Date.now() - t0 > 4000) hung++;
      await p.waitForTimeout(40);
      if (i % 40 === 39) await p.evaluate(() => { const d = document.getElementById('dlg106'); if (d) d.remove(); });
    }
    const e2 = errs.filter(e => !/file:|Failed to fetch|NetworkError|AbortError|NotAllowed/.test(e));
    out.runs.push({ seed, clicks, hung, errs: [...new Set(e2)].slice(0, 6) }); if (e2.length || hung) out.problems.push('seed ' + seed + ': ' + [...new Set(e2)].slice(0, 3).join(' | ') + (hung ? ' hung ' + hung : ''));
    await ctx.close();
  }
  console.log(JSON.stringify(out, null, 1)); await b.close(); if (out.problems.length) process.exit(1);
})();
