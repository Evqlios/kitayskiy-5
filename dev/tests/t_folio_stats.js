// Local fixtures only. FOLIO_STATS_BASELINE=path/to/stock.html enables before/after numeric parity.
// FOLIO_STATS_SHOTS=dir writes viewport evidence.
'use strict';
require('./offline-browser.cjs');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { URL } = require('./cur.js');
const dir = process.env.FOLIO_STATS_SHOTS;
if(dir) fs.mkdirSync(dir, { recursive:true });
const ref = process.env.FOLIO_STATS_BASELINE;
const wait = (page, selector) => page.locator(selector).waitFor({ state:'visible', timeout:5000 });
async function journey(browser, baseline, mode, width) {
  const label = (baseline ? 'before' : 'after') + '-' + mode + '-' + width;
  const ctx = await browser.newContext({ viewport:{ width, height:width === 390 ? 844 : 800 }, colorScheme:mode,
    isMobile:true, hasTouch:true, deviceScaleFactor:1, reducedMotion:'reduce', serviceWorkers:'block' });
  const page = await ctx.newPage();
  const errors = [], requests = [];
  page.on('pageerror', e => errors.push(e.message));
  await ctx.route('**/*', r => {
    if(/^https?:/.test(r.request().url())){
      requests.push(new globalThis.URL(r.request().url()).hostname);
      return r.abort();
    }
    return r.continue();
  });
  await ctx.addInitScript(() => {
    localStorage.setItem('hz5ask', String(Date.now()));
    localStorage.setItem('hz5hello', [new Date().getFullYear(), new Date().getMonth()+1, new Date().getDate()].join('-'));
  });
  const horizontal = async () => assert.ok(await page.evaluate(w => document.documentElement.scrollWidth <= w+1 && innerWidth <= w+1, width), label + ' overflow');
  const picture = async what => {
    await horizontal();
    if(dir){
      await page.evaluate(async () => { await document.fonts.ready; window.scrollTo(0,0); });
      await page.screenshot({path:dir + '/' + label + '-' + what + '.png', style:'#toast,.toast{visibility:hidden!important}'});
    }
  };
  try {
    await page.goto(baseline ? pathToFileURL(ref).href : URL);
    const stats = page.locator('#nav [data-tab="stats"]');
    await stats.tap();
    await wait(page, baseline ? '.tiles11' : '.fs47');
    assert.equal(await stats.getAttribute('aria-current'), 'page');
    if(!baseline){
      assert.equal(await page.locator('.fs47 h1').innerText(),'Статистика');
      assert.equal(await page.locator('.fs47-number').innerText(),'0%');
      assert.equal(await page.locator('.fs47-activity').count(),0);
      assert.ok(await page.locator('.fs47-empty').isVisible());
      assert.equal(await page.locator('.fs47 details[open]').count(),0);
    }
    await picture('empty');
    if(!baseline){
      await page.evaluate(() => { st.wk = {w:weekKey(),s:1}; viewStats(); });
      assert.equal(await page.locator('.fs47-readings dd').nth(1).innerText(),'<1');
      assert.match(await page.locator('.fs47-activity figcaption').innerText(), /до 5 мин/);
      assert.ok(await page.locator('.fs47-current .fs47-chart-bar i').evaluate(i => parseFloat(i.style.height) < 1));
    }
    const fixture = await page.evaluate(() => {
      st.pt = {};
      for(const [k] of NODES) if(nodeAv7(1,k)) st.pt[nodeKey(1,k)] = { s:3 };
      st.tl = { 1:{ d:Date.now() } };
      st.prog = Object.fromEntries(WORD_DECK.slice(0,3).map(({id}) => [id,{s:5,df:5,st:2,lr:Date.now()}]));
      st.xp = 112;
      st.sk = { d:today(), n:3 };
      st.wk = { w:weekKey(), s:1440 };
      const monday = dayNum57(weekKey());
      st.wh = {
        [weekKeyOf57(monday-7)]:{s:600,m:2},
        [weekKeyOf57(monday-14)]:{s:1800,m:2},
        [weekKeyOf57(monday-21)]:{s:0,m:1},
        [weekKeyOf57(monday-28)]:{s:25,m:1}
      };
      // Exercise leaderboard tabs without any production request or sign-in.
      window.hzGetUser = () => ({uid:'fixture'});
      st.rate = true; st.nick = 'Проверка';
      publishMe = async () => true;
      loadBoard = async () => [
        {id:'fixture',n:'Проверка',s:1440,k:3,m:3,l:1,p:1,r:13},
        {id:'second',n:'Ученик с длинным ником',s:600,k:5,m:30,l:7,p:3,r:53}
      ];
      errLog24('fixture','Local QA fixture','test');
      const l = lessonsFull10(), t = topicsDone10();
      return { ready:ready10(l,t), l,t, near:[streakNow(), Math.floor(wkSec()/60), knownCount()], seconds:weeks57(6).map(r => r.s).reverse() };
    });
    await page.locator('#nav [data-tab="path"]').tap();
    await stats.tap();
    await page.locator('#rating [data-rt="all"]').waitFor({ state:'attached' });
    const actual = await page.evaluate(old => {
      const ready = +(old ? document.querySelector('.ring11 b') : document.querySelector('.fs47-number')).textContent.replace('%','');
      const near = Array.from(document.querySelectorAll(old ? '.tiles11 b' : '.fs47-readings dd')).map(b => +b.textContent);
      const totals = old ? document.querySelector('.rdt11 span').textContent : document.querySelector('.fs47-totals').textContent;
      return {ready, near:old ? near : near.reverse(), totals:totals.match(/\d+/g).map(Number)};
    }, baseline);
    assert.deepEqual(actual,{ready:fixture.ready, near:fixture.near, totals:[fixture.l,15,fixture.t,5]});
    assert.equal(fixture.l,1);
    assert.equal(fixture.t,1);
    if(!baseline){
      assert.equal(fixture.ready,13);
      const expected = fixture.seconds.map((s,i) => i === 0 ? '—Нет записи' : (s > 0 && s < 60 ? '<1' : String(Math.floor(s / 60))) + ' мин');
      const actualTimes = await page.locator('.fs47-chart-time').allTextContents();
      assert.deepEqual(actualTimes, expected);
      assert.deepEqual(await page.locator('.fs47-chart-bar i').evaluateAll(els=>els.map(e=>parseFloat(e.style.height)).map(Math.round)),fixture.seconds.map(s=>Math.round(100*s/1800)));
      assert.ok((await page.locator('.fs47-hero').boundingBox()).y < 250);
    }
    await picture('filled');
    if(!baseline){
      assert.equal(await page.getByRole('button',{name:/Эта нед\./}).count(),1);
      await page.locator('[data-atlas-week]:not([aria-pressed=true])').first().tap();
      assert.match(await page.locator('#atlas-week-status').innerText(), /Неделя с/);
      assert.equal(await page.locator('[data-atlas-week][aria-pressed=true]').count(),1);
      const setup = page.locator('#fs47-setup > summary');
      await page.locator('#atlas-settings').tap();
      assert.equal(await page.locator('#atlas-settings').getAttribute('aria-expanded'),'true');
      await wait(page,'#setAuto');
      for(const selector of ['#setPm','#setRuby','#setRR','#setSfx','#setEr','#setHlo','#gmSeg','#voiceSeg','#ntSeg','.themeseg','#ver25']){
        assert.ok(await page.locator(selector).isVisible(), selector);
      }
      await page.locator('#setAuto').uncheck();
      assert.equal(await page.evaluate(()=>st.auto),false);
      const tone = page.locator('#ntSeg [data-nt="1"]');
      await tone.focus();
      await tone.press('Enter');
      assert.equal(await page.evaluate(()=>st.nt),1);
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.nt),'1');
      assert.ok(await page.locator('#fs47-setup[open] .themeseg').isVisible());
      await page.locator('.themeseg [data-theme="dark"]').tap();
      assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
      await page.locator('.themeseg [data-theme="auto"]').tap();
      assert.equal(await page.locator('html').getAttribute('data-theme'),null);
      await setup.tap();
      await page.locator('#atlas-rating').tap();
      assert.equal(await page.locator('#atlas-rating').getAttribute('aria-expanded'),'true');
      const knowledge = page.locator('#rating [data-rt="all"]');
      await knowledge.focus();
      await knowledge.press('Enter');
      await wait(page,'#rating [data-rt="all"][aria-pressed="true"]');
      assert.equal(await page.locator('#rating tr:nth-child(2) td:nth-child(2)').innerText(),'Ученик с длинным ником');
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.rt),'all');
      await horizontal();
      await page.locator('#rating [data-rt="wk"]').tap();
      await wait(page,'#rating [data-rt="wk"][aria-pressed="true"]');
      assert.equal(await page.locator('#rating tr:nth-child(2) td:nth-child(2)').innerText(),'Проверка');
      await page.locator('#fs47-league > summary').tap();
      await page.locator('#fs47-profile > summary').tap();
      assert.ok(await page.locator('.me107').isVisible());
      await page.locator('#fs47-profile > summary').tap();
      await page.locator('#d11b > summary').tap();
      await wait(page,'#dlpk');
      await wait(page,'#errcp24');
      await page.locator('#exp').tap();
      const snapshot = await page.locator('#code').inputValue();
      assert.ok(snapshot.length > 50);
      const resetting = page.locator('#rst');
      await resetting.tap();
      assert.match(await resetting.innerText(),/ещё раз/);
      await resetting.tap();
      await wait(page,'#undoRst');
      assert.equal(await page.evaluate(()=>knownCount()),0);
      await page.locator('#undoRst').tap();
      assert.equal(await page.evaluate(()=>knownCount()),fixture.near[2]);
      await wait(page,'#exp');
      await horizontal();
      await page.goBack();
      await wait(page,'#nav [data-tab="path"][aria-current="page"]');
      assert.equal(await page.locator('.fs47').count(),0);
    }
    assert.deepEqual(errors,[]);
    console.log(label, JSON.stringify(actual), 'Firebase test doubles, ' + requests.length + ' blocked remote requests');
    return actual;
  } finally { await ctx.close(); }
}

(async()=>{
  const browser = await chromium.launch();
  try {
    for(const mode of ['light','dark']) for(const width of [360,390]){
      const before = ref ? await journey(browser,true,mode,width) : null;
      const after = await journey(browser,false,mode,width);
      if(before) assert.deepEqual(after,before);
    }
    console.log('PASS: Stats dashboard,' + (ref ? ' baseline parity,' : '') + ' disclosures, settings, leaderboard tabs, reset/undo, mobile history');
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
