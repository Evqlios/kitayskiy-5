// Offline mobile: real taps, same pre/post exercise availability, no cloud state.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const cur = require('./cur.js');
const shots = process.env.FOLIO_PATH_SHOTS;

(async () => {
  if(shots) fs.mkdirSync(shots, { recursive: true });
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
  try {
    for(const theme of ['light', 'dark']) for(const width of [360,390]) {
      const ctx = await b.newContext({viewport:{width,height:width === 360 ? 800 : 844}, colorScheme:theme,
        deviceScaleFactor:1, hasTouch:true, isMobile:true, reducedMotion:'reduce'});
      try {
        await ctx.route('**/*',r => /^https?:/.test(r.request().url()) ? r.abort() : r.continue());
        await ctx.addInitScript(() => {
          try { localStorage.setItem('hz5ask',String(Date.now())); } catch {}
        });
        const p = await ctx.newPage(), errors = [];
        p.on('pageerror', error => errors.push(String(error)));
        const screenshot = async (variant, state) => {
          assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
            'overflow: '+theme+' '+width);
          if(shots) await p.screenshot({path:shots+'/'+variant+'-'+state+'-'+theme+'-'+width+'.png',
            style:'#toast,.toast{visibility:hidden!important}'});
        };
        const baseline = process.env.FOLIO_PATH_BASELINE;
        if(baseline) {
          await p.goto(pathToFileURL(baseline).href);
          await p.locator('.hero107 .cta107').waitFor();
          await screenshot('before','home');
          await p.locator('.unit107[data-L="1"]').evaluate(el => el.scrollIntoView());
          await screenshot('before','map');
          await p.locator('.bs107').nth(1).evaluate(el => el.scrollIntoView());
          await screenshot('before','chapter');
        }
        await p.goto(cur.URL);
        const map = p.locator('.fp47-map'), first = map.locator('.uh107[data-les="1"]');
        const cta = p.locator('.hero107 .cta107');
        await first.waitFor();
        assert.ok((await cta.boundingBox()).y < 310);
        assert.equal(await first.getAttribute('aria-expanded'),'true');
        assert.equal(await first.getAttribute('aria-current'),'step');
        assert.equal(await map.locator('.fp47-chapter').count(),3);
        assert.deepEqual(await map.locator('[data-les]').evaluateAll(els=>els.map(el=>Number(el.dataset.les))),
          Array.from({length:15},(_,i)=>i+1));
        assert.equal(await p.locator('.hero107+.a1-entry-group a').count(),2);
        await screenshot('after','home');
        await map.locator('#fp47-chapter-1').evaluate(el=>el.scrollIntoView());
        await screenshot('after','map');
        await map.getByRole('button',{name:'Глава 2: Мои друзья'}).tap();
        assert.equal(await p.evaluate(()=>document.activeElement.id),'fp47-chapter-2');
        await screenshot('after','chapter');
        const progress = () => p.evaluate(()=>JSON.stringify({pt:st.pt, prog:st.prog, xp:st.xp}));
        const pre = await progress();
        await map.locator('.uh107[data-les="6"]').tap();
        assert.equal(await map.locator('.uh107[aria-expanded="true"]').getAttribute('data-les'),'6');
        assert.equal(await p.evaluate(()=>document.activeElement.dataset.les),'6');
        await map.locator('[data-fp-lesson="5"]').tap();
        assert.equal(await map.locator('.uh107[aria-expanded="true"]').getAttribute('data-les'),'5');
        await map.locator('[data-fp-lesson="6"]').tap();
        assert.equal(await map.locator('.uh107[aria-expanded="true"]').getAttribute('data-les'),'6');
        // Verify every action preserved for every lesson, including theory links and non-scored activities.
        const keys = ['data-go','data-dictl','data-act13','data-th13'];
        for(let L = 1; L <= 15; L++) {
          const row = map.locator('[data-les="'+L+'"]');
          if(await row.getAttribute('aria-expanded') !== 'true') await row.tap();
          const compare = await p.evaluate(({L,keys}) => {
            const legacy = document.createElement('div');
            legacy.innerHTML = unit107(L,L,nextNode());
            const current = view.querySelector('.unit107[data-L="'+L+'"]');
            const all = root => keys.flatMap(k=>[...root.querySelectorAll('['+k+']')].map(el=>k+'='+el.getAttribute(k))).sort();
            return [all(current),all(legacy)];
          }, {L,keys});
          assert.deepEqual(...compare,'exercise mismatch for lesson '+L);
        }
        assert.equal(await progress(),pre,'navigation changed progress');
        await map.locator('.fp47-jcurrent').tap();
        assert.equal(await first.getAttribute('aria-expanded'),'true');
        const otherStage = map.locator('.unit107.open .fp47-stage').nth(1).locator('summary');
        await otherStage.tap();
        const exercise = otherStage.locator('..').locator('.nb107').first();
        assert.ok(await exercise.isVisible());
        for(const target of [cta,first,otherStage,exercise]){
          const size = await target.boundingBox();
          assert.ok(size.height >= 44 && size.width >= 44);
        }
        const key = await exercise.getAttribute('data-go');
        await exercise.tap();
        assert.equal(await p.evaluate(()=>SS ? SS.L+':'+SS.node : null),key);
        await p.locator('#sx2').tap();
        await p.locator('#dlg106 [data-r="go"]').tap();
        assert.ok(await first.isVisible());
        await p.locator('.a1-entry-group a[href="#oral-a1/questions"]').tap();
        await p.waitForURL('**/*#oral-a1/questions');
        assert.ok(await p.locator('#oral-a1').isVisible());
        assert.deepEqual(errors,[]);
        console.log('PASS: chronology, 15 lesson action sets, 44px targets, launch and exam',theme,width);
      } finally { await ctx.close(); }
    }
  } finally { await b.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
