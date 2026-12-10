const pollPage = require('./poll_page.cjs');
// Browser UI, mocked microphone and local server only. The engine has independent PCM/capture tests.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium,devices}=require('playwright');
const {ROOT,NAME}=require('./cur');

(async()=>{
  const srv=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    if(/^\/assets\/a1\/mandarin-v8-(?:female|male)\.mp3$/.test(url.pathname)) {
      res.setHeader('Content-Type','audio/mpeg');
      return fs.createReadStream(path.join(ROOT,url.pathname.slice(1))).pipe(res);
    }
    if(url.pathname!=='/'+NAME) return res.writeHead(404).end();
    res.setHeader('Content-Type','text/html; charset=utf-8');
    fs.createReadStream(path.join(ROOT,NAME)).pipe(res);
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
          // Dispatch a rising tone when checking the isolated-sound lesson.
          // Keep bundled sample audio decoding native; substitute only captured WebM bytes.
          const decode=AudioContext.prototype.decodeAudioData;
          AudioContext.prototype.decodeAudioData=function(bytes,...args) {
            const header=new Uint8Array(bytes).slice(0,4).join(',');
            if(!window.mockExamVoice || header!=='26,69,223,163') return decode.call(this,bytes,...args);
            const rate=24000, output=this.createBuffer(1,Math.floor(rate*1.58),rate), pcm=output.getChannelData(0);
            let phase=0;
            for(let i=0;i<pcm.length;i++) {
              const t=i/rate-.10, f=t/.55;
              if(f<0||f>=1)continue;
              phase+=2*Math.PI*155*2**(7*f/12)/rate;
              pcm[i]=.15*Math.sin(phase)*Math.min(1,f*22,(1-f)*22);
            }
            return Promise.resolve(output);
          };
        }
      },deny);
      const p=await c.newPage(); p.setDefaultTimeout(5500);
      const errs=[];p.on('pageerror',e=>errs.push(e.message));
      await p.goto(base+'/'+NAME);
      if (deny) await p.evaluate(()=> {
        const play=HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play=function(){
          if (window.fixtureBlockAudio) return Promise.reject(new DOMException('fixture autoplay blocked','NotAllowedError'));
          return play.call(this);
        };
        window.fixtureBlockAudio=true;
      });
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
        await root.getByLabel('Устно').tap(); await act('start');
        await root.getByText(/Браузер не включил звук сам/).waitFor();
        assert.equal(await root.locator('.a1-question').isVisible(),false);
        await p.evaluate(()=>window.fixtureBlockAudio=false);
        await act('audio-question');
        await root.getByRole('button',{name:'Остановить звук'}).waitFor();
        await act('record-answer'); // Recording stops the example so the mic cannot record it.
        await root.getByText('Нет доступа к микрофону',{exact:true}).waitFor();
        assert.equal(await root.getByRole('button',{name:'Остановить звук'}).count(),0);
        assert.equal(await root.locator('.a1-example:visible').count(),0);
        await root.locator('.a1-exam-disclosure summary').tap();
        assert.equal(await root.locator('.a1-example:visible').count(),1);
        await act('speaker-male');
        await root.getByRole('button',{name:'Остановить звук'}).waitFor();
        assert.equal(await root.locator('.a1-example:visible').count(),1,'voice switch preserves the open example');
        assert.equal(await root.getByText('Нет доступа к микрофону',{exact:true}).count(),1);
      } else {
        await root.getByText(/Идёт запись/).waitFor();
        await root.locator('audio').waitFor();
        const blob=await root.locator('audio').getAttribute('src');
        assert.match(blob,/^blob:/);
        await p.goBack();
        assert.equal(await p.evaluate(url=>fetch(url).then(()=>false,()=>true),blob),true);
        await root.getByLabel('Устно').tap();
        const female=p.waitForResponse(r=>r.url().endsWith('/assets/a1/mandarin-v8-female.mp3')&&r.ok());
        await act('start');
        await female;
        await root.getByRole('button',{name:'Остановить звук'}).waitFor();
        assert.equal(await root.locator('.a1-question').isVisible(),false);
        assert.equal(await root.locator('.a1-focus-question .a1-reading').isVisible(),false);
        const rate=root.getByRole('slider',{name:'Темп'});
        assert.equal(await rate.getAttribute('aria-valuetext'),'1×');
        await rate.press('Home');
        assert.equal(await rate.getAttribute('aria-valuetext'),'0,75×');
        assert.equal(await p.evaluate(()=>localStorage.getItem('a1-rate')),'0.75');
        await rate.press('ArrowRight');
        assert.equal(await rate.getAttribute('aria-valuetext'),'0,8×');
        assert.equal(await root.locator('[data-a1=voice-open]').count(),0);
        if (process.env.A1_VOICE_SHOTS) await p.screenshot({path:path.join(process.env.A1_VOICE_SHOTS,'mobile-oral-listen.png')});
        await root.locator('.a1-focus-question .a1-question-reveal summary').tap();
        assert.equal(await root.locator('.a1-question').isVisible(),true);
        assert.equal(await root.locator('.a1-focus-question .a1-reading').isVisible(),true);
        const male=p.waitForResponse(r=>r.url().endsWith('/assets/a1/mandarin-v8-male.mp3')&&r.ok());
        await act('speaker-male');
        await male;
        assert.equal(await p.evaluate(()=>localStorage.getItem('a1-speaker')),'male');
        await root.locator('.a1-exam-disclosure summary').tap();
        assert.equal(await root.locator('.a1-example:visible').count(),1);
        await act('oral-next');
        assert.equal(await root.locator('.a1-example:visible').count(),0);
        await root.getByRole('button',{name:'Остановить звук'}).waitFor();
        assert.equal(await root.locator('.a1-question').isVisible(),false);
        assert.equal(await root.locator('audio').count(),0);
        for(const prompt of ['你的汉语老师叫什么名字？','你的英语老师叫什么名字？']) {
          await act('oral-next'); // Q03 and Q04, adjacent prompts from the reported cases.
          await root.locator('.a1-focus-question .a1-question-reveal summary').tap();
          assert.equal(await root.locator('.a1-question').innerText(),prompt);
          const questionClips = await p.evaluate(async prompt=>{
            const digest=async buf=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),n=>n.toString(16).padStart(2,'0')).join('');
            const hashes = await Promise.all([a1AudioIndex,a1AudioMaleIndex].map(async (index,i)=>{
              const path='assets/a1/mandarin-v8-'+(i?'male':'female')+'.mp3';
              const [start,len]=index[prompt.slice(0,-1)];
              const all=await fetch(path).then(r=>r.arrayBuffer());
              return digest(all.slice(start,start+len));
            }));
            if(!window.examClipHashes) {
              const original=HTMLMediaElement.prototype.play;
              window.examClipHashes=[];
              HTMLMediaElement.prototype.play=function(){
                fetch(this.src).then(r=>r.arrayBuffer()).then(digest).then(hash=>window.examClipHashes.push(hash));
                return original.call(this);
              };
            }
            return hashes;
          },prompt);
          assert.notEqual(questionClips[0],questionClips[1]);
          await p.evaluate(()=>{
            if(window.trackPlayer) return;
            const play=HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play=function(){window.lastA1Playback=this;return play.call(this);};
            window.trackPlayer=true;
          });
          for(const [i,voice] of ['female','male'].entries()) {
            await act('speaker-'+voice);
            await pollPage(p,hash=>window.examClipHashes.includes(hash),questionClips[i]);
            assert.equal(await root.locator('.a1-question').innerText(),prompt);
            const playback=await p.evaluate(()=>({rate:window.lastA1Playback.playbackRate,pitch:window.lastA1Playback.preservesPitch,url:window.lastA1Playback.src}));
            assert.deepEqual([playback.rate,playback.pitch],[.8,true]);
            await root.getByRole('slider',{name:'Темп'}).press('End');
            assert.deepEqual(await p.evaluate(()=>[window.lastA1Playback.playbackRate,window.lastA1Playback.src]),[1.15,playback.url],'speed changes live without changing the source');
            for(let i=0;i<7;i++) await root.getByRole('slider',{name:'Темп'}).press('ArrowLeft');

          }
        }
        await p.reload();
        assert.equal(await root.getByRole('slider',{name:'Темп'}).getAttribute('aria-valuetext'),'0,8×','saved over reload');
      }
      assert.deepEqual(errs,[]);
      await c.close();
      console.log('PASS Android viewport:',deny?'autoplay denied → manual replay; microphone denied → example works':'isolated tone recording, auto playback for both voices, reveal on demand, next card resets');
    }
  }finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
