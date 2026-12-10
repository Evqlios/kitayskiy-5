// Mobile checks on the real Path → task → results path. Optional COURSE_UI_SHOTS writes PNGs.
// COURSE_UI_BASELINE points to a build-45 HTML fixture for comparable before screenshots.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const cur = require('./cur.js');
const shots = process.env.COURSE_UI_SHOTS;
if(shots) fs.mkdirSync(shots, { recursive: true });

async function journey(browser, url, prefix, vw, vh, theme) {
  const ctx = await browser.newContext({ viewport: { width: vw,height: vh }, colorScheme: theme,
    isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('hz5ask',String(Date.now())); } catch {}
    let seed = 31;
    Math.random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  });
  const p = await ctx.newPage(), errors = [], external = [];
  p.on('pageerror', e => errors.push(e.message));
  await ctx.route('**/*', route => {
    if(/^https?:/.test(route.request().url())){
      external.push(new URL(route.request().url()).hostname);
      return route.abort();
    }
    return route.continue();
  });
  const save = async phase => {
    assert.ok(await p.evaluate(w => document.documentElement.scrollWidth <= w + 1 && innerWidth <= w + 1,vw),`${prefix} ${theme} ${vw} ${phase}: горизонтальная прокрутка`);
    if(shots && vw !== 320) await p.screenshot({ path: `${shots}/${prefix}_${phase}_${theme}_${vw}.png`, style:'#toast,.toast{visibility:hidden!important}' });
  };
  try {
    await p.goto(url);
    const cta=p.locator('.hero107 .cta107');
    await cta.waitFor();
    if(prefix==='after'){
      assert.equal(await p.locator('h1.lp-today-title').innerText(),'Сегодня');
      assert.ok((await cta.boundingBox()).y < 310,'следующий шаг должен быть вверху');
      const summary = p.locator('.lp-day-metrics summary');
      assert.equal(await p.locator('.lp-day-metrics').getAttribute('open'), null);
      await summary.tap();
      assert.ok(await p.locator('.lp-day-metrics .lvl107').isVisible());
      await summary.tap();
      assert.equal(await p.locator('.hero107 + .a1-entry-group a').count(),2);
    }
    await save('path');
    const expectKey=await cta.getAttribute('data-go');
    await cta.tap();
    const key=await p.evaluate(()=>SS && `${SS.L}:${SS.node}`);
    assert.equal(key,expectKey);
    const f=p.locator('#stask .fb');
    let steps=0, seenQuestion=false, wrong=false;
    while(await p.evaluate(()=>!!SS)){
      const kind=await p.evaluate(()=>SS.q[0]?.k);
      assert.ok(++steps < 60,'занятие не дошло до итога');
      if(kind==='show'){
        await p.locator('#snx').tap();
        continue;
      }
      if(await f.count()){
        if(await p.locator('#snx').count()) await p.locator('#snx').tap();
        else await p.locator('#stask .row.rate [data-r="3"]').tap();
        continue;
      }
      assert.equal(kind,'mc');
      if(!seenQuestion){
        if(prefix==='after'){
          assert.ok(await p.locator('#stask .lp-answer-list').isVisible());
          assert.equal(await p.locator('#stask .lp-answer-index').count(),await p.locator('#stask .opt').count());
        }
        await save('task');
        seenQuestion=true;
      }
      const i=await p.evaluate(ok=>SS.q[0].opts.findIndex(o=>!!o.ok===ok),wrong);
      assert.notEqual(i,-1);
      await p.locator('#stask .opt').nth(i).tap();
      if(!wrong){ assert.ok(await p.locator('#stask .fb.no').isVisible()); await save('answered'); wrong=true; }
    }
    assert.ok(seenQuestion && wrong);
    await p.locator('.lp-end').waitFor();
    await p.evaluate(()=>window.scrollTo(0,0));
    await save('result');
    const result=await p.evaluate(k=>({ stars:st.pt[k]?.s||0,xp:st.xp, progress:Object.entries(st.prog).map(([id,v])=>[id,v.b,v.n]).sort() }),key);
    assert.ok(result.stars>0 && result.xp>0);
    if(prefix==='after'){
      const next=p.locator('.lp-result-next #sn');
      assert.ok(await next.isVisible());
      assert.ok((await next.boundingBox()).y < vh - 60,'следующий шаг доступен на первом экране итога');
      assert.ok(await p.locator('.lp-result-other #sm').isVisible());
    }
    if(vw===390){
      await p.locator('#sn').tap();
      const nextKey=await p.evaluate(()=>SS ? `${SS.L}:${SS.node}` : null);
      assert.ok(nextKey && nextKey!==key);
      await p.locator('#sx2').tap();
      await p.locator('#dlg106 [data-r="go"]').tap();
    }else await p.locator('#sm').tap();
    await cta.waitFor();
    assert.notEqual(await cta.getAttribute('data-go'),key);
    assert.deepEqual(errors,[]);
    console.log(prefix, theme, vw, steps, result.stars, result.xp, [...new Set(external)].join(',') || 'без сетевых запросов');
    return result;
  } finally { await ctx.close(); }
}

(async()=>{
  const b=await chromium.launch();
  try {
    for(const theme of ['light','dark']) for(const [w,h] of [[320,570],[360,800],[390,844]]) {
      const before=process.env.COURSE_UI_BASELINE && await journey(b,pathToFileURL(process.env.COURSE_UI_BASELINE).href,'before',w,h,theme);
      const after=await journey(b,cur.URL,'after',w,h,theme);
      if(before) assert.deepEqual(after,before,`прогресс изменился: ${theme} ${w}`);
    }
    console.log('PASS: mobile course UI and completion parity');
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
