// Browser UI, mocked microphone and local server only. The engine has independent PCM/capture tests.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium,devices}=require('playwright');
const {ROOT}=require('./cur');

(async()=>{
  const srv=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    if(/^\/assets\/a1\/mandarin-v3-(?:female|male)\.mp3$/.test(url.pathname)) {
      res.setHeader('Content-Type','audio/mpeg');
      return fs.createReadStream(path.join(ROOT,url.pathname.slice(1))).pipe(res);
    }
    if(url.pathname!=='/beta.html') return res.writeHead(404).end();
    res.setHeader('Content-Type','text/html; charset=utf-8');
    fs.createReadStream(path.join(ROOT,'beta.html')).pipe(res);
  });
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
  const base='http://127.0.0.1:'+srv.address().port;
  const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
  try {
    for(const deny of [false,true]) {
      const c=await b.newContext({...devices['Pixel 5'],permissions:['microphone'],serviceWorkers:'block'});
      await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
      await c.addInitScript(deny=>{
        localStorage.setItem('hz5ask',String(Date.now()));
        if(deny) navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('fixture denied','NotAllowedError'));
        else {
          // Dispatch a known rising second syllable through the real analysis path.
          // Keep bundled sample audio decoding native; substitute only captured WebM bytes.
          const decode=AudioContext.prototype.decodeAudioData;
          AudioContext.prototype.decodeAudioData=function(bytes,...args) {
            const header=new Uint8Array(bytes).slice(0,4).join(',');
            if(!window.mockExamVoice || header!=='26,69,223,163') return decode.call(this,bytes,...args);
            const rate=24000, output=this.createBuffer(1,Math.floor(rate*1.58),rate), pcm=output.getChannelData(0);
            let phase=0;
            for(let i=0;i<pcm.length;i++) {
              const t=i/rate-.10, idx=Math.floor(t/.64), f=(t-idx*.64)/.55;
              if(t<0||idx>1||f<0||f>=1)continue;
              phase+=2*Math.PI*155*2**(7*f/12)/rate;
              pcm[i]=.15*Math.sin(phase)*Math.min(1,f*22,(1-f)*22);
            }
            return Promise.resolve(output);
          };
        }
      },deny);
      const p=await c.newPage(); p.setDefaultTimeout(5500);
      const errs=[];p.on('pageerror',e=>errs.push(e.message));
      await p.goto(base+'/beta.html');
      await p.locator('.a1-entry').tap();
      const root=p.locator('#oral-a1');
      const act=name=>root.locator('[data-a1="'+name+'"]').first().tap();
      await act('tones');
      await root.getByRole('heading',{name:'Четыре тона'}).waitFor();
      await root.getByLabel(/2 · má/).tap();
      await root.getByText(/подними голос/).waitFor();
      if (!deny && process.env.A1_VOICE_SHOTS) await p.screenshot({path:path.join(process.env.A1_VOICE_SHOTS,'mobile-tones.png')});
      await act('record');
      if(deny) {
        await root.getByText(/Микрофон выключен/).waitFor();
        await act('back'); await root.getByRole('heading',{name:'Подготовка к экзамену А1'}).waitFor();
      } else {
        await root.getByText(/Идёт запись/).waitFor();
        await root.locator('audio').waitFor();
        await root.locator('[data-verdict]').waitFor();
        const blob=root.locator('audio');
        assert.match(await blob.getAttribute('src'),/^blob:/);
        await p.goBack();
        await root.getByLabel('Устно').tap(); await act('start');
        const audioRequest=p.waitForResponse(r=>r.url().endsWith('/assets/a1/mandarin-v3-female.mp3')&&r.ok());
        await act('audio-question'); await audioRequest;
        await root.getByRole('button',{name:'Остановить звук'}).waitFor();
        await act('audio-question');
        await root.getByRole('button',{name:'Послушать вопрос',exact:true}).waitFor();
        await root.getByRole('button',{name:'Мужской',exact:true}).tap();
        assert.equal(await root.getByRole('button',{name:'Мужской',exact:true}).getAttribute('aria-pressed'),'true');
        const maleRequest=p.waitForResponse(r=>r.url().endsWith('/assets/a1/mandarin-v3-male.mp3')&&r.ok());
        await act('audio-question'); await maleRequest;
        await root.getByRole('button',{name:'Остановить звук'}).waitFor();
        await act('audio-question');
        assert.equal(await p.evaluate(()=>localStorage.getItem('a1-speaker')),'male');
        await act('listen-only'); await root.getByText('Вопрос на слух',{exact:true}).waitFor();
        assert.equal(await root.locator('.a1-question').count(),0);
        await act('listen-only'); await root.locator('.a1-question').waitFor();
        await act('voice-open');
        await root.getByRole('heading',{name:'Проверка тонов'}).waitFor();
        assert.equal(await root.locator('.a1-target strong').innerText(),'我叫');
        await act('record');
        await root.getByText(/Идёт запись/).waitFor();
        await p.waitForTimeout(500);
        await act('record-stop');
        await root.locator('audio').waitFor();
        const firstPhrase=await root.locator('audio').getAttribute('src');
        await root.getByText(/Не получилось различить слоги/).waitFor();
        await p.evaluate(()=>window.mockExamVoice=true);
        await act('record'); await root.getByText(/Идёт запись/).waitFor();
        await p.waitForTimeout(500); await act('record-stop');
        await root.locator('.a1-tone-result li[data-verdict="different"]').getByText(/Голос шёл вверх.*опусти/).waitFor();
        if (process.env.A1_VOICE_SHOTS) {
          await root.locator('.a1-tone-result').scrollIntoViewIfNeeded();
          await p.screenshot({path:path.join(process.env.A1_VOICE_SHOTS,'mobile-tone-feedback.png')});
        }
        const phrase=await root.locator('audio').getAttribute('src');
        assert.notEqual(phrase,firstPhrase);
        await act('check'); await root.getByRole('heading',{name:'Пример ответа',exact:true}).waitFor();
        assert.equal(await root.locator('audio').getAttribute('src'),phrase);
        if (process.env.A1_VOICE_SHOTS) await p.screenshot({path:path.join(process.env.A1_VOICE_SHOTS,'mobile-oral-review.png')});
        await root.getByRole('button',{name:'Проверить слог jiào'}).tap();
        assert.equal(await root.locator('.a1-target strong').innerText(),'叫');
        await act('whole');
        assert.equal(await root.locator('.a1-target strong').innerText(),'我叫');
        await act('ok'); await act('next');
        assert.equal(await root.locator('audio').count(),0);
        assert.equal(await p.evaluate(url=>fetch(url).then(()=>false,()=>true),phrase),true);
      }
      assert.deepEqual(errs,[]);
      await c.close();
      console.log('PASS Android viewport:',deny?'microphone denied, navigation preserved':'tone and phrase recorded; unclear and wrong-pitch feedback; recording removed after leaving');
    }
  }finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
