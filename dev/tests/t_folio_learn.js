const pollPage = require('./poll_page.cjs');
// Offline tap-through. Set FOLIO_LEARN_BASELINE (absolute Build46 HTML path),
// FOLIO_LEARN_SHOTS (directory) and optionally CHROMIUM_PATH.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const fs = require('node:fs');
const path = require('node:path');
const {URL} = require('./cur.js');
const shots = process.env.FOLIO_LEARN_SHOTS;
if(shots) fs.mkdirSync(shots, {recursive:true});
const baseline = process.env.FOLIO_LEARN_BASELINE;

async function visit(browser, url, variant, width, theme, detailed){
  const context = await browser.newContext({
    viewport:{width,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1,
    colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'
  });
  await context.route(/^https?:\/\//, route => route.abort());
  await context.addInitScript(() => { try { localStorage.setItem('hz5ask',String(Date.now())); } catch {} });
  const p = await context.newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if(m.type()==='error' && /^route/.test(m.text())) errors.push(m.text()); });
  const shot = async section => {
    await p.evaluate(() => document.fonts.ready.then(() => true));
    assert.ok(await p.evaluate(w => document.documentElement.scrollWidth <= w+1 && innerWidth <= w+1,width),
      `${variant} ${theme} ${width} ${section}: horizontal overflow`);
    if(shots && width>320) await p.screenshot({path:path.join(shots,`${variant}-${section}-${width}-${theme}.png`),
      style:'#toast,.toast{visibility:hidden!important}'});
  };
  try {
    await p.goto(url);
    await p.locator('#nav [data-tab=practice]').tap();
    const after = variant === 'after';
    if(after){
      assert.equal(await p.locator('.fl47-hub h1').innerText(),'Учить');
      assert.equal(await p.locator('.fl47-lead').count(),1);
      assert.equal(await p.locator('.fl47-exam a[href^="#oral-a1"]').count(),2);
      assert.ok((await p.locator('.fl47-lead').boundingBox()).height>=44);
    }
    await shot('learn');
    if(after) await p.locator('[data-fl-ref=dict]').tap();
    else await p.locator('.lp-bank').tap();
    await shot('words');
    if(after){
      assert.equal(await p.locator('.fl47-ref h1').innerText(),'Справочник');
      assert.ok(await p.locator('.fl47-word').count());
      assert.ok((await p.locator('.atlas-filters summary').boundingBox()).height>=44);
      assert.ok((await p.locator('.fl47-audio').first().boundingBox()).width>=44);
    }
    await p.locator('[data-dsw=theory]').tap();
    await shot('theory');
    const a = p.locator('.th13c').first();
    const title = (await a.locator('b').innerText()).trim();
    await a.tap();
    assert.equal((await p.locator('.th13a h3').innerText()).trim(),title);
    if(after) assert.ok(await p.locator('.th13a h3').evaluate(el=>el===document.activeElement));
    await shot('article');
    if(after){
      await p.goBack();
      await a.waitFor();
      await a.tap();
    }
    await p.locator('[data-thback]').tap();
    await p.locator('[data-dsw=dict]').tap();
    if(!after || !detailed) return;
    const input = p.locator('#dq'), result = p.locator('#fl47-count');
    for(const q of ['你好','nihao','nǐhǎo','привет']){
      await input.fill(q);
      assert.ok(await p.locator('.fl47-word').count(),q+' matches');
      assert.match(await result.innerText(),/^Все уроки/);
    }
    const word = p.locator('button.fl47-word-text').first();
    const wordId = await word.getAttribute('data-open');
    const wordRoot = word.locator('..');
    // Spy only on playback; the offline data pack can be unavailable in this fixture.
    await p.evaluate(() => {window.__folioPlayed=[]; playById=id=>window.__folioPlayed.push(id);});
    await wordRoot.locator('.fl47-audio').tap();
    assert.deepEqual(await p.evaluate(()=>window.__folioPlayed),[wordId]);
    assert.equal(await p.evaluate(()=>SH.length),0,'audio must not open details');
    await word.tap();
    assert.equal(await p.evaluate(()=>SH.at(-1)),wordId);
    await p.goBack();
    assert.equal(await p.evaluate(()=>SH.length),0,'Back closes the word details');
    assert.equal(await input.inputValue(),'привет');
    await p.locator('header .pybtn').tap();
    assert.equal(await p.locator('.fl47-word-title .py').first().isVisible(),false);
    await p.locator('header .pybtn').tap();
    assert.equal(await p.locator('.fl47-word-title .py').first().isVisible(),true);
    await shot('query');
    const badLesson = await p.evaluate(()=> String(WORDS.find(w=>w.hz.includes('你好')).L === NL ? 1 : NL));
    await p.locator('.atlas-filters summary').tap();
    await p.locator('#dlsn').selectOption(badLesson);
    await input.fill('你好');
    assert.match(await result.innerText(),new RegExp('^Урок '+badLesson+' · Найдено: 0$'));
    await shot('empty');
    await p.locator('#fl47-reset').tap();
    assert.equal(await input.inputValue(),'');
    assert.equal(await p.locator('#dlsn').inputValue(),'all');
    assert.equal(await p.locator('.fl47-word').count(),50);
    await p.locator('#dmore114').tap();
    await p.locator('.atlas-filters summary').tap();
    assert.equal(await p.locator('.fl47-word').count(),100);
    await p.locator('#dkind').selectOption('char');
    await p.locator('[data-atlas-facet=dkind]').tap();
    assert.equal(await p.locator('#dkind').inputValue(),'word');
    assert.equal(await p.locator('[data-atlas-facet=dkind]').count(),0);
    await p.locator('#dkind').selectOption('char');
    assert.ok(await p.locator('button.fl47-word-text[data-open^="c"]').count()>0);
    await p.locator('#dstt').selectOption('learn');
    assert.match(await result.innerText(),/Найдено: 0$/);
    await p.locator('#dstt').selectOption('new');
    assert.ok(await p.locator('.fl47-word').count());
    await input.fill('你好');
    await p.locator('#fl47-clear').tap();
    assert.equal(await input.inputValue(),'');
    await p.reload();
    await p.locator('.fl47-ref h1').waitFor();
    await p.goBack();
    await p.locator('.fl47-hub h1').waitFor();
    assert.equal(await p.locator('.fl47-hub h1').innerText(),'Учить','Back from a child reference returns to its hub even across reload');
    await p.locator('header .lp-bank').tap();
    await p.locator('.fl47-ref h1').waitFor();
    await p.goBack();
    await pollPage(p,()=>st.tab==='path');
    await p.locator('#nav [data-tab=practice]').tap();
    await p.locator('.fl47-lead[data-hub=learn]').tap();
    await p.locator('#flip').tap();
    assert.ok(await p.locator('#back .fsrs-row').isVisible());
    await p.locator('#back [data-r="3"]').tap();
    assert.ok(await p.locator('#flip').isVisible());
    await p.goBack();
    assert.equal(await p.locator('.fl47-hub h1').innerText(),'Учить');
    await p.locator('[data-hub=write]').tap();
    await pollPage(p,()=>st.ls==='write');
    await p.locator('#sub [data-sub=hub]').tap();
    assert.equal(await p.locator('.fl47-hub h1').innerText(),'Учить');
    assert.ok(await p.locator('.fl47-exam a[href="#oral-a1"]').isVisible());
    await p.evaluate(() => { const key = WORD_DECK[0].id; grade(key, true, 3); st.prog[key].d = Date.now() - 5000; });
    await p.locator('#nav [data-tab=practice]').tap();
    assert.match(await p.locator('.fl47-lead').innerText(),/Повторить сегодня/);
    await p.locator('.fl47-lead[data-go=rev]').tap();
    assert.equal(await p.evaluate(()=>SS?.node),'rev');
  } finally {
    await context.close();
    assert.deepEqual(errors,[],`${variant} ${width} ${theme}: runtime errors`);
  }
}

(async()=>{
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
  try {
    for(const width of [320,360,390]) for(const theme of ['light','dark']){
      if(baseline) await visit(browser,pathToFileURL(baseline).href,'before',width,theme,false);
      await visit(browser,URL,'after',width,theme,width===390);
    }
    console.log('ok: Learn → reference → theory + article; 320/360/390 in both themes; search/filters, details/audio, pinyin and Back');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
