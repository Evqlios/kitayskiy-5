const pollPage = require('./poll_page.cjs');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const out = {};
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(require('./cur.js').URL); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.setItem('hz5how', '1'); }); await p.reload(); await p.waitForTimeout(1000);
  await p.evaluate(() => document.getElementById('welcome')?.remove());
  out.theory = await p.evaluate(() => ({ n: THEORY13.length, first: THEORY13.slice(0, 4).map(a => a.lv + ':' + a.L + ':' + a.id), lesson13: Object.keys(LESSON13).join(',') }));
  out.rows = [];
  for (let L = 11; L <= 15; L++) {
    const nodes = await p.evaluate(L => NODES.map(([n]) => n).filter(n => nodeAv7(L, n)), L);
    const r = { L, avail: nodes.join(',') };
    for (const n of nodes) {
      
      await p.evaluate(() => { if(SS) exitSession106(); });
      await pollPage(p,()=>!SS && !POPIGN17 && !LPIGN);
      await p.evaluate(([L, n]) => { st.tab = 'path'; startSession(L, n, true); }, [L, n]); await p.waitForTimeout(450);
      r[n] = await p.evaluate(() => SS ? SS.q.length + (document.querySelector('#view')?.innerText.length > 30 ? '' : '!empty') : 'noSS');
    }
    out.rows.push(r);
  }
  // путь урока 12: этапы и теория
  await p.evaluate(() => { if(SS) exitSession106(); });
  await pollPage(p,()=>!SS && !POPIGN17 && !LPIGN);
  await p.evaluate(() => { st.tab = 'path'; st.open = 12; route(); }); await p.waitForTimeout(400);
  out.path12 = await p.evaluate(() => {
    const row = view.querySelector('.fp47-map .unit107.open[data-L="12"]');
    return {title: row?.querySelector('.ut107')?.textContent.trim(),
      stages: row?.querySelectorAll('.fp47-stage').length || 0,
      actions: row?.querySelectorAll('[data-go],[data-act13],[data-th13]').length || 0};
  });
  out.errs = errs; console.log(JSON.stringify(out, null, 1)); await b.close();
  if(!out.path12.title || out.path12.stages < 1 || !out.path12.actions || errs.length || out.rows.some(row=>Object.entries(row).some(([k,v])=>k!=='avail' && k!=='L' && (v==='noSS' || String(v).includes('!empty'))))) process.exitCode=1;
})();
