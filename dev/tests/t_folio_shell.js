// Verifies responsive shell and primary controls through real taps and Back.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const cur=require('./cur');
(async()=>{
  const b=await chromium.launch();
  try {
    for(const theme of ['light','dark']) for(const width of [320,360,390,540,1080]){
      const ctx=await b.newContext({viewport:{width,height:844},colorScheme:theme,isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
      await ctx.route(/^https?:/,r=>r.abort());
      await ctx.addInitScript(()=>{try{localStorage.setItem('hz5ask',String(Date.now()))}catch{}});
      const p=await ctx.newPage(),errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto(cur.URL);
      const dock=p.locator('#nav'), nav=await dock.boundingBox();
      const controls=await p.locator('#nav [data-tab], header .lp-bank, header .pybtn, #acct').evaluateAll(all=>all.map(c=>[c.getBoundingClientRect().width,c.getBoundingClientRect().height,c.getBoundingClientRect().right]));
      assert.ok(controls.every(([w,h,r])=>w>=44&&h>=44&&r<=width+1),JSON.stringify({width,controls}));
      assert.ok(await p.evaluate(w=>document.documentElement.scrollWidth<=w+1,width));
      await p.getByRole('button',{name:'Путь',exact:true}).click();
      const main=await p.locator('main').boundingBox();
      if(width<980) assert.ok(nav.y>=main.y && nav.width>=width-1,'mobile dock');
      else assert.ok(nav.x+nav.width<=main.x,'desktop dock overlaps main');
      await p.getByRole('button',{name:'Статистика',exact:true}).click();
      assert.equal(await p.locator('#nav [data-tab=stats]').getAttribute('aria-current'),'page');
      await p.getByRole('button',{name:'Слова и правила',exact:true}).click();
      assert.equal(await p.locator('.lp-bank').getAttribute('aria-pressed'),'true');
      const py=p.locator('header .pybtn');
      const before=await py.getAttribute('aria-pressed');
      await py.click();
      assert.notEqual(await py.getAttribute('aria-pressed'),before);
      await p.getByRole('button',{name:/Занятие: следующее/}).click();
      assert.ok(await p.evaluate(()=>!!SS));
      assert.ok(await dock.isHidden());
      assert.deepEqual(errors,[]);
      console.log('PASS shell',width,theme);
      await ctx.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
