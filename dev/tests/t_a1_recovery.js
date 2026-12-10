const pollPage = require('./poll_page.cjs');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { ROOT, NAME } = require('./cur');

const worker = 'sw-' + NAME.replace(/\.html$/,'') + '.js';
const key = 'exam-a1.v2';
const failures = [];
const run = (id, extra = {}) => ({ids:[id],pos:0,draft:'',hint:0,result:null,mark:'',drill:null,...extra});
async function check(name, fn) {
  try { await fn(); console.log('PASS',name); }
  catch (err) { failures.push(name); console.error('FAIL',name,err.message); }
}

(async () => {
  let failPage = false;
  const server = http.createServer((req,res) => {
    const name = new URL(req.url,'http://localhost').pathname.slice(1);
    if (name===NAME && failPage) return res.writeHead(503).end('offline fixture');
    if (![NAME,worker].includes(name)) return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':name.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});
    fs.createReadStream(path.join(ROOT,name)).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:'+server.address().port+'/';
  const browser = await chromium.launch();
  async function scenario(hash, data, fn, storageMode='normal') {
    const context = await browser.newContext({serviceWorkers:'block'});
    const errors = [];
    try {
      await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort('internetdisconnected'));
      await context.addInitScript(({key,data,storageMode})=>{
        localStorage.setItem('hz5ask',String(Date.now()));
        // Seed once, so reloads actually read the state last saved by the app.
        if (!sessionStorage.getItem('seeded')) {
          sessionStorage.setItem('seeded','1');
          if (data) localStorage.setItem(key,JSON.stringify(data));
        }
        if (storageMode==='fail-writes') {
          const set = Storage.prototype.setItem;
          Storage.prototype.setItem = function(k,v) {
            if (this===localStorage && k===key) throw new DOMException('Simulated quota','QuotaExceededError');
            return set.call(this,k,v);
          };
        }
      },{key,data,storageMode});
      const p = await context.newPage();
      p.setDefaultTimeout(3100);
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto(base+NAME+'#oral-a1'+hash);
      const root = p.locator('#oral-a1');
      const act = name=>root.locator('[data-a1="'+name+'"]').click();
      await fn(p,root,act);
      assert.deepEqual(errors,[]);
    } finally { await context.close(); }
  }
  try {
    await check('punctuation-only is not an answer; reserved JS names are ordinary input',()=>scenario('',null,async(p,root,act)=>{
      await root.getByLabel('Письменно').check(); await act('start');
      const input = root.locator('#a1-input'), submit = root.locator('[data-a1=check]');
      await input.fill('！？ 。'); assert(await submit.isDisabled());
      await input.press('Enter'); assert.equal(await root.locator('.a1-feedback').count(),0);
      await input.fill('我叫安娜'); await act('check'); await act('next');
      await input.fill('constructor'); await act('check');
      await root.getByRole('heading',{name:'Разберём ответ'}).waitFor();
      assert.match(await root.locator('.a1-feedback').innerText(),/Здесь подходит «叫»/);
    }));
    await check('the literal word for name is not a valid self-introduction',()=>scenario('/practice/written',{
      marks:{},errors:{},runs:{'practice/written':run('01')}
    },async(p,root,act)=>{
      await root.locator('#a1-input').fill('我叫名字。');
      await act('check');
      await root.getByRole('heading',{name:'Разберём ответ'}).waitFor();
      await root.getByText(/нужно само имя, а не слово 名字/).waitFor();
    }));
    await check('damaged optional fields cannot produce undefined hints or phantom results',()=>scenario('/practice/written',{
      marks:{},errors:{},runs:{'practice/written':run('01',{hint:-2,mark:'ok',drill:4})}
    },async(p,root,act)=>{
      assert.doesNotMatch(await root.innerText(), /undefined/);
      await act('hint'); await root.getByText('Кого представляют?').waitFor();
    }));
    await check('saved invalid choice key is dropped, not treated as an option',()=>scenario('/practice/written',{
      marks:{},errors:{},runs:{'practice/written':run('05',{draft:'constructor'})}
    },async(p,root,act)=>{
      assert(await root.locator('[data-a1=check]').isDisabled());
      await root.locator('input[name=answer]').nth(1).check(); await act('check');
      await root.getByRole('heading',{name:'Верно',exact:true}).waitFor();
    }));
    await check('unanswered review skips a question already cleared in the other format',()=>scenario('/review/written',{
      marks:{'01':'ok','02':'again'},errors:{'02':'Имя'},runs:{'review/written':{...run('01'),ids:['01','02']}}
    },async(p,root)=>{
      assert.match(await root.locator('.a1-question').innerText(),/你的朋友叫什么名字/);
    }));
    await check('quota failure recovers newest draft and result after interrupted reload',()=>scenario('/practice/written',{
      marks:{},errors:{},runs:{'practice/written':run('01',{draft:'我叫旧名'})}
    },async(p,root,act)=>{
      const input = root.locator('#a1-input');
      await input.fill('我叫小雨');
      assert(await root.getByText(/Браузер не сохранил прогресс/).isVisible());
      assert(await input.evaluate(el=>el===document.activeElement));
      await p.reload();
      assert.equal(await input.inputValue(),'我叫小雨');
      await act('check'); await p.reload();
      await root.getByRole('heading',{name:'Верно',exact:true}).waitFor();
      await act('next'); await p.reload();
      await root.getByRole('heading',{name:'Занятие завершено'}).waitFor();
    },'fail-writes'));
    await check('cached site restores an in-flight exercise after local server returns 503',async()=>{
      const context = await browser.newContext();
      const errors = [];
      try {
        await context.addInitScript(()=>localStorage.setItem('hz5ask',String(Date.now())));
        const p = await context.newPage();
        p.setDefaultTimeout(4500);
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto(base+NAME+'#oral-a1');
        await pollPage(p,()=>!!navigator.serviceWorker.controller);
        const root = p.locator('#oral-a1'), input = root.locator('#a1-input');
        await root.getByLabel('Письменно').check();
        await root.locator('[data-a1=start]').click();
        await input.fill('我叫小雨');
        failPage = true;
        assert.equal((await p.reload()).status(),200);
        assert.equal(await input.inputValue(),'我叫小雨');
        await input.press('Enter');
        await root.getByRole('heading',{name:'Верно',exact:true}).waitFor();
        assert.deepEqual(errors,[]);
      } finally { failPage = false; await context.close(); }
    });
  } finally { await browser.close(); server.close(); }
  assert.equal(failures.length,0,failures.join('; '));
})().catch(err=>{console.error(err);process.exitCode=1;});
