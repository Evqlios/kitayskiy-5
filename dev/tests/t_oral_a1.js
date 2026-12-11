// Offline Playwright scenario. Set A1_SHOTS to an existing directory for PNGs.
const assert = require('node:assert/strict');
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');
const {chromium} = require('playwright');
const cur = require('./cur');
const key = 'exam-a1.v2';

(async () => {
  const server = http.createServer((req,res) => {
    const name = new URL(req.url,'http://localhost').pathname.slice(1);
    if (!['index.html',cur.NAME,'next.html'].includes(name)) { res.writeHead(404).end(); return; }
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    fs.createReadStream(path.join(cur.ROOT,name)).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:'+server.address().port+'/';
  const browser = await chromium.launch();
  try {
    for (const width of (process.env.A1_SHOTS?[320,390,1280]:[320,390])) for (const colorScheme of ['light','dark']) {
      const context = await browser.newContext({viewport:{width,height:width===320?640:width===1280?900:844},colorScheme,serviceWorkers:'block'});
      await context.route(/^(https?|wss?):/, route => route.request().url().startsWith(base)?route.continue():route.abort());
      await context.addInitScript(() => localStorage.setItem('hz5ask',String(Date.now())));
      const page = await context.newPage();
      page.setDefaultTimeout(4500);
      const errors = [];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(new URL(colorScheme==='light'?'index.html':'next.html',process.env.A1_FILE ? cur.URL : base).href);
      const entry = page.locator('.a1-entry'), root = page.locator('#oral-a1');
      const act = (name) => root.locator('[data-a1="'+name+'"]').first().click();
      const input = root.locator('input[type=text]');
      const read = () => page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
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
      await entry.click();
      assert.equal(await page.locator('dialog[open]').count(),0);
      assert(await root.locator('[data-a1=start]').isDisabled());
      await layout('menu');
      await act('questions');
      await root.getByRole('heading',{name:'Вопросы экзамена',exact:true}).waitFor();
      assert.equal(await root.locator('.a1-question-list > li').count(),30);
      assert.equal(await root.locator('.a1-list-zh').first().innerText(),'你叫什么名字？');
      assert.equal(await root.locator('.a1-list-zh').last().innerText(),'你今天高兴吗？');
      const answers = root.locator('.a1-qa-zh');
      if (await answers.count()) {
        assert.equal(await answers.count(),30);
        assert.equal(await answers.last().innerText(),'我今天很高兴。');
        assert.equal(await root.locator('[data-a1=audio-list]').count(),60);
      }
      assert.equal(await read(),null,'preview must not change training progress');
      await layout('all-questions');
      await act('back');
      await page.goBack();
      await entry.waitFor();
      await page.locator('#nav').getByText('Учить',{exact:true}).click();
      await entry.focus(); await page.keyboard.press('Enter');
      await root.getByLabel('Работа над ошибками').check();
      await root.getByText(/Пока нечего повторять/).waitFor();
      assert.equal(await root.locator('[data-a1=start]').count(),0);
      await act('practice');
      assert(await root.getByLabel('Тренировка').isChecked());
      await root.getByLabel('Письменно').check();
      await act('start');
      await layout('question');
      const toggle = page.locator('header .pybtn'), py=root.locator('.a1-focus-question .a1-reading');
      assert(await py.isVisible());
      await toggle.click(); assert(!await py.isVisible());
      await toggle.click(); assert(await py.isVisible());
      await act('hint'); await act('hint');
      assert.equal(await root.locator('[data-a1=hint]').count(),0);
      await input.fill('我叫玛丽');
      await input.dispatchEvent('keydown',{key:'Enter',isComposing:true,keyCode:229});
      assert.equal(await root.locator('.a1-feedback').count(),0);
      // Exercise the tab-local backup when file:// storage disappears on reload.
      if (process.env.A1_FILE) await page.evaluate(k=>localStorage.removeItem(k),key);
      await page.reload();
      await input.waitFor().catch(async e=>{throw Error([e.message,page.url(),JSON.stringify(await read()),await page.locator('#view').innerText(),errors].join(' | '));});
      assert.equal(await input.inputValue(),'我叫玛丽');
      await input.press('Enter');
      await root.getByRole('heading',{name:'Верно',exact:true}).waitFor();
      await page.reload();
      await root.getByText(/Твой ответ: 我叫玛丽/).waitFor().catch(async e=>{throw Error([e.message,page.url(),JSON.stringify(await read()),await page.locator('#view').innerText(),errors].join(' | '));});
      await toggle.click(); assert.equal(await root.locator('.a1-reading:visible').count(),0);
      await toggle.click(); await act('next');
      await input.fill('是'); await act('check');
      assert(await root.getByRole('heading',{name:'Разберём ответ'}).isVisible());
      await layout('feedback');
      await root.locator('[data-a1=drill][data-index="4"]').click();
      await root.getByText(/Попробуй другой вариант/).waitFor();
      await root.locator('[data-a1=drill][data-index="3"]').click();
      assert.equal((await read()).errors['02'],'Имя');
      await act('next');
      for (const n of [2,0,1]) await root.locator('[data-a1=tile][data-index="'+n+'"]').click();
      await act('check'); await act('next');
      await input.fill('По-разному'); await act('check');
      assert(await root.getByRole('heading',{name:'Самопроверка'}).isVisible());
      assert.equal((await read()).marks['04'],undefined);
      await act('ok'); await act('next');
      await toggle.click();
      assert.equal(await root.locator('.a1-reading:visible').count(),0);
      await toggle.click();
      assert.equal(await root.locator('.a1-reading:visible').count(),4);
      await root.locator('[name=answer]').first().check(); await act('check');
      await root.getByText(/название роли вместо имени/).waitFor();
      await act('back');
      await root.getByLabel('Работа над ошибками').check();
      await root.getByLabel('Устно').check(); await act('start');
      await root.getByRole('heading',{name:/Ответь вслух/}).waitFor();
      const oldId=await page.evaluate(()=>{
        const k='exam-a1.v2', state=JSON.parse(localStorage.getItem(k)), run=state.runs['review/oral'];
        run.result={status:'open'};
        localStorage.setItem(k,JSON.stringify(state));
        return run.ids[run.pos];
      });
      await page.reload();
      await root.getByRole('heading',{name:/Ответь вслух/}).waitFor();
      assert.equal(await root.locator('.a1-example:visible').count(),0);
      assert.equal(await root.locator('[data-a1=check],[data-a1=ok],[data-a1=again]').count(),0);
      await root.locator('.a1-exam-disclosure summary').click();
      assert.equal(await root.locator('.a1-example:visible').count(),1);
      await act('oral-next');
      assert.equal(await root.locator('.a1-example:visible').count(),0);
      assert.equal((await read()).marks[oldId],'again','preview and skip do not award a mark');
      await act('oral-next');
      await root.getByRole('heading',{name:'Занятие завершено'}).waitFor();
      await act('back');
      await page.locator('#nav').getByText('Путь',{exact:true}).click();
      await entry.waitFor();
      await page.addInitScript(k=>{
        localStorage.removeItem(k);
        localStorage.setItem('oral-a1.v1',JSON.stringify({marks:{'01':'again','30':'ok'}}));
      },key);
      await page.reload({waitUntil:'load'}); await entry.click();
      await root.getByText(/1 на повторение/).waitFor();
      await root.getByText(/1 \/ 30 освоено/).waitFor().catch(async e=>{throw Error(e.message+' '+page.url()+' '+await page.locator('#view').innerText());});
      const checks = await page.evaluate(() => {
        const check=(id,value)=>a1Evaluate(a1Tasks[id-1],value).status;
        return [a1Tasks.length,check(1,'我叫小雨。'),check(23,'我不有文具盒'),check(23,'没有。'),
          check(27,'我有三文具盒'),check(27,'我有四个文具盒'),check(13,'我学汉语吗？'),check(22,'1302'),check(22,'3102'),
          check(1,'大家都叫我小雨'),check(26,'本'),check(26,'个'),
          check(1,'我叫名字'),check(4,'我的英语老师叫名字'),check(4,'我的英语老师叫张明')];
      });
      assert.deepEqual(checks,[30,'ok','again','ok','again','ok','again','ok','ok','open','ok','ok','again','again','ok']);
      if (width===390 && colorScheme==='dark') {
        for (const f of ['Письменно','Устно']) {
          await root.getByLabel(f).check();
          await act('start');
          const cards = await page.evaluate(()=>a1Cards.map((card,i)=>({question:card.question,...a1Tasks[i]})));
          for (const t of cards) {
            const stimulus = root.locator('.a1-question[lang=zh]');
            if (f==='Устно') {
              assert.equal(await stimulus.isVisible(),false);
              await root.locator('.a1-focus-question .a1-question-reveal summary').click();
              assert.equal(await stimulus.isVisible(),true);
            }
            assert.equal(await stimulus.innerText(),t.question);
            if (f==='Письменно') {
              if (t.kind==='build') {
                for (const n of t.orders[0]) await root.locator('[data-a1=tile][data-index="'+n+'"]').click();
              } else if (t.kind==='choice') {
                await root.locator('[name=answer]').nth(t.options.findIndex(o=>o.split('|').length===2)).check();
              } else await input.fill(t.kind==='gap'?t.words[0]:'我想自己比较');
            }
            if (f==='Устно') {
              assert.equal(await root.locator('.a1-example:visible').count(),0);
              await act('oral-next');
            } else {
              await act('check');
              if (await root.locator('[data-a1=ok]').count()) await act('ok');
              await act('next');
            }
          }
          await root.getByRole('heading',{name:'Занятие завершено'}).waitFor();
          await act('back');
        }
      }
      assert.deepEqual(errors,[]);
      assert.equal(context.pages().length,1);
      console.log(width,colorScheme,'OK');
      await context.close();
    }
  } finally { await browser.close(); server.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
