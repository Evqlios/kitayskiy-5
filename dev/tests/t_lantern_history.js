const pollPage = require('./poll_page.cjs');
// Офлайн: проверяет навигацию из экзамена по настоящим кнопкам, popstate и reload.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs');
const { FILE, NAME } = require('./cur');
(async () => {
  const server = http.createServer((req,res) => {
    if (req.url.split('?')[0] !== '/' + NAME) { res.writeHead(404); return res.end(); }
    res.setHeader('Content-Type','text/html; charset=utf-8'); fs.createReadStream(FILE).pipe(res);
  });
  await new Promise(r => server.listen(0,'127.0.0.1',r));
  const b = await chromium.launch();
  const url = 'http://127.0.0.1:' + server.address().port + '/' + NAME;
  try {
    for (const dest of ['bank','stats','path','reload','direct']) {
      const ctx = await b.newContext({ viewport: { width:360,height:800 },hasTouch:true, serviceWorkers:'block' });
      await ctx.route('**/*',r=>r.request().url().startsWith(url) ? r.continue() : r.abort());
      await ctx.addInitScript(() => {try { localStorage.setItem('hz5ask',String(Date.now())); localStorage.setItem('hz5how','1'); } catch {} });
      const p = await ctx.newPage();
      const errs=[]; p.on('pageerror',e=>errs.push(e.message));
      const wait = async(tab,ls,hash='') => {
        try { await pollPage(p,([a,b,h])=>st.tab===a&&st.ls===b&&location.hash===h&&!!document.querySelector('#oral-a1')===!!h,[tab,ls,hash],{timeout:2500}); }
        catch (e) { throw new Error(dest+': ожидалось '+[tab,ls,hash]+', сейчас '+await p.evaluate(()=>JSON.stringify([st.tab,st.ls,location.hash,history.state]))+' ('+e.message+')'); }
      };
      const tap = s=>p.locator(s).first().tap();
      await p.goto('about:blank');
      await p.goto(url+(dest==='direct'?'#oral-a1':''));
      await p.evaluate(()=>{ document.getElementById('welcome')?.remove(); localStorage.setItem('hz5how','1'); });
      if (dest==='reload') {
        await tap('#nav [data-tab=practice]');
        await p.reload(); await wait('study','hub');
        await p.goBack(); await wait('path','hub');
      } else {
        if (dest!=='direct') {
          await tap('#nav [data-tab=practice]');
          await tap('.a1-entry'); await wait('study','hub','#oral-a1');
        }
        await tap('[data-a1=questions]');
        await pollPage(p,()=>location.hash==='#oral-a1/questions');
        await tap(dest==='bank'||dest==='direct'?'.lp-bank':'#nav [data-tab='+dest+']');
        if(dest==='bank'||dest==='direct') await wait('study','dict');
        if(dest==='stats') await wait('stats','hub');
        if(dest==='path') await wait('path','hub');
        if(dest!=='path') { await p.goBack(); await wait('path','hub'); }
      }
      // The app consumes its own in-page history entry asynchronously.
      await pollPage(p,()=>history.state?.lp!==1 && !LPIGN);
      await p.goBack();
      assert.equal(p.url(),'about:blank', dest+': осталась лишняя запись истории');
      assert.deepEqual(errs,[],dest);
      console.log(dest+' OK'); await ctx.close();
    }
  } finally { await b.close(); server.close(); }
})().catch(e=>{console.error(e); process.exitCode=1;});
