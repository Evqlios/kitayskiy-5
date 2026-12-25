// Offline Playwright scenario for the A1 exam page (12.12.2026: one list of 30 questions, no training modes).
// Set A1_SHOTS to an existing directory for PNGs.
const assert = require('node:assert/strict');
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');
const {chromium} = require('playwright');
const cur = require('./cur');
const pollPage = require('./poll_page.cjs');

(async () => {
  const packs = [];
  const server = http.createServer((req,res) => {
    const name = new URL(req.url,'http://localhost').pathname.slice(1);
    if (/^assets\/a1\/mandarin-v8-(female|male)\.mp3$/.test(name)) {
      packs.push(name);
      res.writeHead(200,{'Content-Type':'audio/mpeg'});
      fs.createReadStream(path.join(cur.ROOT,name)).pipe(res);
      return;
    }
    if (!['index.html',cur.NAME].includes(name)) { res.writeHead(404).end(); return; }
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    if (name === 'index.html') { res.end(cur.INDEX); return; }
    fs.createReadStream(path.join(cur.ROOT,name)).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:'+server.address().port+'/';
  const browser = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  try {
    for (const width of (process.env.A1_SHOTS?[320,390,1280]:[320,390])) for (const colorScheme of ['light','dark']) {
      const context = await browser.newContext({viewport:{width,height:width===320?640:width===1280?900:844},colorScheme,serviceWorkers:'block'});
      await context.route(/^(https?|wss?):/, route => route.request().url().startsWith(base)?route.continue():route.abort());
      await context.addInitScript(() => localStorage.setItem('hz5ask',String(Date.now())));
      const page = await context.newPage();
      page.setDefaultTimeout(4500);
      const errors = [];
      page.on('pageerror',e=>errors.push(e.message));
      const file = colorScheme==='light'?'index.html':cur.NAME;
      await page.goto(new URL(file,process.env.A1_FILE ? cur.URL : base).href);
      const entry = page.locator('.a1-entry'), root = page.locator('#oral-a1');
      async function layout(stage) {
        assert(await root.isVisible());
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert(await root.locator('button,input').evaluateAll(els=>els.every(el=>{
          const r=el.getBoundingClientRect(); return r.left>=0 && r.right<=innerWidth+1;
        })));
        if (process.env.A1_SHOTS) {
          await page.locator('#toast').waitFor({state:'hidden'});
          await page.screenshot({animations:'disabled',path:path.join(process.env.A1_SHOTS,width+'-'+colorScheme+'-'+stage+'.png')});
        }
      }
      // One entry, straight to the list: no intermediate screen.
      await page.locator('#nav').getByText('Учить',{exact:true}).click();
      await entry.waitFor();
      assert.equal(await page.locator('.a1-entry-group a').count(),1);
      assert.equal(await page.locator('.a1-entry-questions').count(),0);
      await entry.click();
      await pollPage(page,()=>location.hash==='#oral-a1');
      await root.getByRole('heading',{name:'Подготовка к экзамену А1',exact:true}).waitFor();
      assert.equal(await root.locator('.a1-question-list > li').count(),30);
      assert.equal(await root.locator('.a1-list-zh').first().innerText(),'你叫什么名字？');
      assert.equal(await root.locator('.a1-list-zh').last().innerText(),'你今天高兴吗？');
      assert.equal(await root.locator('.a1-qa-zh').count(),30);
      assert.equal(await root.locator('.a1-qa-zh').last().innerText(),'我今天很高兴。');
      assert.equal(await root.locator('[data-a1=audio-list]').count(),60);
      // Training, review, oral/written, tones and the A1 voice picker are gone.
      for (const gone of ['[data-a1=start]','[data-a1=questions]','[data-a1=tones]','[data-a1^=speaker-]','[name=track]','[name=format]'])
        assert.equal(await root.locator(gone).count(),0,gone);
      assert.equal(await root.getByText(/Тренировка|Работа над ошибками|Письменно/).count(),0);
      await layout('list');
      // Pinyin follows the site toggle.
      const toggle = page.locator('header .pybtn'), py = root.locator('.a1-qa-part .a1-reading').first();
      if (await toggle.count()) {
        assert(await py.isVisible());
        await toggle.click(); assert(!await py.isVisible());
        await toggle.click(); assert(await py.isVisible());
      }
      // Sound uses the site's voice: male by default, female after the site setting changes.
      if (width===390) {
        packs.length = 0;
        await root.locator('[data-a1=audio-list][data-part=a]').first().click();
        await pollPage(page,()=>!document.querySelector('#oral-a1 [data-a1=audio-list][data-part=a]').textContent.includes('Стоп'),[],{timeout:8000});
        assert.deepEqual(packs,['assets/a1/mandarin-v8-male.mp3']);
        await page.evaluate(()=>{ st.voice='f'; flushSave(); });
        await page.reload();
        await root.getByRole('heading',{name:'Подготовка к экзамену А1',exact:true}).waitFor();
        packs.length = 0;
        await root.locator('[data-a1=audio-list][data-part=q]').first().click();
        await pollPage(page,()=>!document.querySelector('#oral-a1 [data-a1=audio-list][data-part=q]').textContent.includes('Стоп'),[],{timeout:8000});
        assert.deepEqual(packs,['assets/a1/mandarin-v8-female.mp3']);
        await page.evaluate(()=>{ st.voice='m'; flushSave(); });
      }
      // Back leaves the exam page.
      await root.locator('[data-a1=back]').click();
      await pollPage(page,()=>!document.querySelector('#oral-a1'));
      // An old bookmark to the former sub-screen still opens the list.
      await page.goto(new URL((file==='index.html'?cur.NAME:file)+'#oral-a1/questions',base).href);
      await root.locator('.a1-question-list').waitFor();
      assert.equal(await root.locator('.a1-question-list > li').count(),30);
      assert.deepEqual(errors,[]);
      assert.equal(context.pages().length,1);
      console.log(width,colorScheme,'OK');
      await context.close();
    }
  } finally { await browser.close(); server.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
