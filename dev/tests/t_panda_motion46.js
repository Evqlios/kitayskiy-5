/* Real offline guest journey: Path > lesson > results, with non-pass + retry coverage. */
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { URL: pageURL } = require('./cur.js');
const shots = process.env.PANDA_SHOTS;
if(shots) fs.mkdirSync(shots, { recursive: true });

async function journey(browser, w, h, colorScheme, reducedMotion, result){
  const context = await browser.newContext({ viewport:{width:w,height:h}, colorScheme, reducedMotion,
    isMobile:true, hasTouch:true, deviceScaleFactor:1 });
  try{
    const p = await context.newPage(), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await context.route(/^https?:/, r => r.abort());
    await context.addInitScript(() => {
      localStorage.setItem('hz5ask', String(Date.now()));
      let seed = 31;
      Math.random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
      window.motionLog = [];
      document.addEventListener('animationstart', event => motionLog.push(event.animationName));
      window.addEventListener('securitypolicyviolation', event => motionLog.push(event.violatedDirective));
      new PerformanceObserver(list => {
        for(const entry of list.getEntries()) if(!entry.hadRecentInput && entry.value > .001) motionLog.push('layout-shift');
      }).observe({ type:'layout-shift', buffered:true });
    });
    const save = async phase => {
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), phase + ' overflow');
      if(shots) await p.screenshot({ path:`${shots}/${phase}_${w}_${colorScheme}_${reducedMotion}_${result}.png`,
        animations:'allow', style:'#toast,.toast{visibility:hidden!important}' });
    };
    const reduce = reducedMotion === 'reduce';
    await p.goto(pageURL);
    const start = p.locator('.hero107 .cta107');
    await start.waitFor();
    await save('today');
    if(result === 'failed'){
      const unit = p.locator('.unit107[data-L="1"]');
      if (!(await unit.getAttribute('class')).includes(' open')) await unit.locator('.uh107').tap();
      await unit.locator('button[data-go="1:sign"]').tap();
    }else await start.tap();
    const bar = p.getByRole('progressbar', { name:'Выполнено шагов занятия' });
    const value = async () => +(await bar.getAttribute('aria-valuenow'));
    assert.equal(await value(), 0);
    let step = 0, seenWrong = false, firstTask = true, beforeEnd;
    while(await p.evaluate(() => !!SS)){
      assert.ok(++step < 70);
      const {kind, counted} = await p.evaluate(() => ({kind:SS.q[0].k, counted:!!SS.q[0].counted}));
      if(await p.locator('#stask .fb').count()){
        beforeEnd = await p.evaluate(() => ({ correct: SS.first - SS.shows, total: SS.total - SS.shows }));
        const more = p.locator('#snx');
        if(await more.count()) await more.tap();
        else await p.locator('.row.rate [data-r="3"]').tap();
        if(await p.evaluate(() => !!SS)){
          assert.equal(await p.evaluate(() => scrollY), 0, 'new question starts at top after feedback');
          assert.ok(await p.locator('#stask > .lp-task-arrival').count());
        }
      }else if(kind === 'show'){
        await p.locator('#snx').tap();
      }else{
        assert.equal(kind, 'mc');
        if(firstTask){ await save('question'); firstTask = false; }
        const before = await value(), ok = result === 'perfect' || (result !== 'failed' && seenWrong) || counted;
        const i = await p.evaluate(ok => SS.q[0].opts.findIndex(o => !!o.ok === ok), ok);
        await p.locator('#stask .opt').nth(i).tap();
        assert.equal(await value(), before + (counted ? 0 : 1));
        if(await p.locator('#stask .fb.no').count() && !seenWrong){ seenWrong = true; await save('feedback'); }
      }
    }
    const recap = p.locator('.lp-recap');
    await recap.waitFor();
    assert.equal(await recap.count(), 1);
    assert.equal(await recap.locator('.lp-rmascot').getAttribute('aria-hidden'), 'true');
    assert.ok(await p.locator('.lp-end .ru').innerText().then(t=>t.includes(`${beforeEnd.correct} из ${beforeEnd.total}`)));
    assert.ok(await p.evaluate(() => document.activeElement.matches('.end-h107')));
    const advice = await recap.locator('p').innerText();
    const animation = await recap.locator('.lp-panda').evaluate(el => ({ name:getComputedStyle(el).animationName, iterations:getComputedStyle(el).animationIterationCount }));
    const next = result==='failed' ? p.locator('#f20fix') : p.locator('#sn');
    assert.ok((await next.boundingBox()).y < h - 62, 'real next action visible above the fold');
    assert.equal(await p.locator('#sn').count(), result==='failed' ? 0 : 1);
    if(result==='failed'){
      assert.match(advice, /Разбери задания/);
      assert.ok(await recap.locator('.lp-panda-think').count());
      assert.ok(await p.locator('.m20').count() > 0);
    }else if(result==='perfect'){
      assert.match(advice, /Все ответы верны с первого раза/);
      assert.ok(await recap.locator('.lp-panda-cheer').count());
    }else{
      assert.match(advice, /где ошибся/);
      assert.ok(await recap.locator('.lp-panda-think').count());
    }
    assert.equal(animation.name, reduce ? 'none' : result==='perfect' ? 'lpCheerOnce' : 'lpPandaCue');
    assert.equal(animation.iterations, '1');
    await save('result');
    await p.waitForTimeout(500);
    assert.equal(await recap.locator('.lp-panda').evaluate(el => el.getAnimations().filter(a => a.playState==='running').length), 0);
    const log = await p.evaluate(() => motionLog);
    assert.equal(log.includes('lpTaskArrival'), !reduce);
    assert.equal(log.includes('lpLanternCue'), !reduce);
    assert.ok(!log.includes('layout-shift') && !log.includes('script-src'));
    assert.deepEqual(errors, []);
    await next.tap();
    assert.equal(await p.evaluate(() => SS.node === 'fix'), result === 'failed');
    assert.equal(await recap.count(), 0, 'recap does not survive navigation');
    console.log(`PASS ${w}×${h} ${colorScheme}/${reducedMotion} ${result} ${beforeEnd.correct}/${beforeEnd.total}`);
  }finally{ await context.close(); }
}
(async()=>{
  const browser = await chromium.launch();
  try{
    for(const [w,h] of [[360,800], [390,844]]) for(const theme of ['light','dark']) for(const motion of ['no-preference','reduce']){
      await journey(browser,w,h,theme,motion, w===360 ? 'passed-with-errors' : 'perfect');
    }
    await journey(browser,360,800,'light','no-preference','failed');
  }finally{ await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
