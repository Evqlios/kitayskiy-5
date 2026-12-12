const pollPage = require('./poll_page.cjs');
// Verify microphone metrics offline, then run the real worker if local fixtures are supplied.
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const http=require('node:http'),path=require('node:path');
const {ROOT,NAME}=require('./cur');
const checker=vm.runInNewContext(fs.readFileSync(path.join(ROOT,'src/js/120-a1-answer.js'),'utf8')+'\na1SpokenAnswer');
assert.equal(checker.signalCheck(new Float32Array(24000),24000),'quiet');
assert.equal(checker.signalCheck(new Float32Array(2000),24000),'short');
assert.equal(checker.signalCheck(Float32Array.from({length:24000},(_,i)=>.03*Math.sin(i*.1)),24000),'usable');
console.log('PASS microphone quality checks: usable, quiet and short');

const fixtures=process.env.A1_ASR_FIXTURES;
if(fixtures) (async()=>{
  const {chromium,devices}=require('playwright');
  const modelDir=fs.readdirSync(fixtures).find(n=>n.startsWith('sherpa-onnx-streaming-zipformer-'));
  const model=path.join(fixtures,modelDir,'model.int8.onnx'), wasm=path.join(fixtures,'package/sherpa-onnx-wasm-nodejs.wasm');
  const clips=(process.env.A1_ASR_CLIP?[process.env.A1_ASR_CLIP]:[path.join(fixtures,modelDir,'test_wavs/0.wav')]);
  // The codec path uses a real prerecorded fake microphone. The fixture must
  // include a lead-in so recording/UI setup doesn't clip the first syllable.
  const codec=process.env.A1_ASR_REAL_CODEC==='1';
  const captureMs=codec ? Number(process.env.A1_ASR_CAPTURE_MS||3500) : 600;
  if(codec){
    assert(process.env.A1_ASR_CLIP && fs.existsSync(clips[0]),'Provide a padded PCM WAV for the fake microphone');
    assert(captureMs>=1000 && captureMs<=10000,'Invalid fixture capture duration');
  }
  const srv=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost'), n=url.pathname;
    const target=n==='/voice-test.wav'?clips[0]:n==='/'+NAME?path.join(ROOT,NAME):
      (/^\/assets\/a1\/asr\/[\w.-]+$/.test(n)?path.join(ROOT,n.slice(1)):null);
    if(!target||!fs.existsSync(target))return res.writeHead(404).end();
    res.setHeader('Content-Type',n.endsWith('.js')?'text/javascript':n.endsWith('.html')?'text/html; charset=utf-8':n.endsWith('.wav')?'audio/wav':'text/plain');
    fs.createReadStream(target).pipe(res);
  });
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+srv.address().port;
  let b;
  try {
    const args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'];
    if(codec)args.push('--use-file-for-fake-audio-capture='+path.resolve(clips[0])+'%noloop');
    b=await chromium.launch({args});
    const ctx=await b.newContext({...devices['Pixel 5'],serviceWorkers:'block',permissions:['microphone']});
    const loads={wasm:0,model:0}, types={wasm:'application/wasm',model:'application/octet-stream'};
    await ctx.addInitScript(()=>localStorage.setItem('hz5ask',String(Date.now())));
    await ctx.route(/^(https?|wss?):/,route=>{
      const req=route.request(), url=req.url();
      if(url.startsWith(base+'/'))return route.continue();
      const key=url==='https://cdn.jsdelivr.net/npm/sherpa-onnx@2.0.3/sherpa-onnx-wasm-nodejs.wasm'?'wasm':
        url.startsWith('https://huggingface.co/csukuangfj/sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01/resolve/')&&url.endsWith('/model.int8.onnx')?'model':null;
      if(!key)return route.abort();
      assert.equal(req.method(),'GET','No voice data can be sent to model hosts');
      loads[key]++;
      return route.fulfill({path:key==='wasm'?wasm:model,headers:{'Access-Control-Allow-Origin':'*','Content-Type':types[key]}});
    });
    const page=await ctx.newPage();page.setDefaultTimeout(18000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(['error','warning'].includes(m.type())&&process.env.A1_DEBUG)console.log('Browser:',m.text());});
    await page.goto(base+'/'+NAME);
    const list=page.getByRole('link',{name:'Все 30 вопросов с ответами и озвучкой'});
    for(const tab of ['Путь','Учить']){
      await page.locator('#nav').getByText(tab,{exact:true}).click();
      assert(await list.evaluate(el=>el.getBoundingClientRect().bottom<innerHeight-64),'exam list must be visible without scrolling on '+tab);
      if(process.env.A1_SHOTS) await page.screenshot({path:path.join(process.env.A1_SHOTS,'entry-'+tab+'.png')});
      await list.click();
      assert.equal(await page.locator('.a1-question-list li').count(),30);
      await page.locator('[data-a1=back]').click();
      await list.waitFor();
    }
    const transcript=await page.evaluate(async()=>{
      const audio=new AudioContext();
      try {
        const wave=await audio.decodeAudioData(await fetch('/voice-test.wav').then(r=>r.arrayBuffer()));
        return await a1ASR.transcribe(wave.getChannelData(0),wave.sampleRate);
      }finally{await audio.close();}
    });
    if (process.env.A1_ASR_STATE!=='unclear') assert.match(transcript,/\p{Script=Han}/u);
    if(process.env.A1_ASR_EXPECT) assert.match(transcript,new RegExp(process.env.A1_ASR_EXPECT,'u'));
    console.log('PASS actual Mandarin worker transcription:',transcript);
    if(!codec) await page.evaluate(()=>{
      const original=AudioContext.prototype.decodeAudioData;
      AudioContext.prototype.decodeAudioData=async function(blob,...args){
        if(new Uint8Array(blob.slice(0,4)).join(',')==='26,69,223,163') {
          if(window.asrTestQuiet)return this.createBuffer(1,24000,24000);
          return original.call(this,await fetch('/voice-test.wav').then(r=>r.arrayBuffer()));
        }
        return original.call(this,blob,...args);
      };
    });
    await page.locator('.a1-entry').click();
    const exam=page.locator('#oral-a1');
    await exam.getByLabel('Устно').check();
    await exam.locator('[data-a1=start]').click();
    const question = Number(process.env.A1_ASR_Q || 1);
    const id = n => String(n).padStart(2,'0');
    for(let n=1;n<question;n++) await exam.locator('[data-a1=oral-next]').click();
    await exam.locator('[data-a1=record-answer]').click();
    await exam.getByText('Идёт запись',{exact:false}).waitFor();
    await page.waitForTimeout(captureMs);
    await exam.locator('[data-a1=full-stop]').click();
    const result=exam.locator('#a1-speech-feedback');
    await result.waitFor();
    const status=await result.getAttribute('data-state');
    const judged=['clear','retry'].includes(status);
    if(judged) assert.equal(await result.locator('.a1-heard [lang=zh]').innerText(),transcript);
    else {
      assert.equal(await result.locator('.a1-heard').count(),0,'uncertain guesses must not be displayed');
      assert.equal(await result.locator('[lang=zh]').count(),0);
    }
    const player=exam.locator('audio[aria-label="Прослушать свой ответ"]');
    await player.waitFor();
    await pollPage(page,()=>Number.isFinite(document.querySelector('#oral-a1 audio')?.duration));
    const replay=await player.evaluate(async a=>({seconds:a.duration,type:(await fetch(a.src).then(r=>r.blob())).type}));
    assert.equal(replay.type,'audio/wav');
    assert(replay.seconds>0 && replay.seconds<=12.1,'recording duration: '+replay.seconds);
    if(transcript==='我叫安娜') assert.equal(await result.getAttribute('data-state'),'clear');
    if(process.env.A1_ASR_STATE) assert.equal(await result.getAttribute('data-state'),process.env.A1_ASR_STATE);
    if(process.env.A1_ASR_STATE==='retry') {
      const expected=process.env.A1_ASR_REPAIR || 'конкретное имя';
      const feedback=await result.innerText();
      assert.match(feedback,/Что сделать:/);
      assert(feedback.includes(expected), 'Expected repair: '+expected);
    }
    if(process.env.A1_SHOTS){
      await result.scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(process.env.A1_SHOTS,process.env.A1_ASR_STATE==='retry'?'answer-repair.png':'whole-answer.png')});
    }
    assert.equal(await exam.locator('.a1-example:visible').count(),0,'examples stay hidden after automatic feedback');
    assert.equal(await exam.locator('[data-a1=ok],[data-a1=again],[data-a1=oral-repeat]').count(),0);
    const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem('exam-a1.v2')).marks[key],id(question));
    assert.equal(saved,judged?(status==='clear'?'ok':'again'):undefined,'only a judged answer produces a saved mark');
    await exam.locator('.a1-exam-disclosure summary').click();
    assert.equal(await exam.locator('.a1-example:visible').count(),status==='unclear'?1:2);
    await exam.locator('.a1-exam-disclosure summary').click();
    assert.equal(await exam.locator('.a1-question').isVisible(),false);
    await exam.locator('[data-a1=oral-next]').click();
    assert.equal(await result.count(),0);
    assert.equal(await exam.locator('.a1-example:visible').count(),0);
    if(!codec){
      await page.evaluate(()=>window.asrTestQuiet=true);
      await exam.locator('[data-a1=record-answer]').click();
      await exam.getByText('Идёт запись',{exact:false}).waitFor();
      await page.waitForTimeout(450);
      await exam.locator('[data-a1=full-stop]').click();
      await result.getByText('Запись слишком тихая',{exact:true}).waitFor();
      assert.equal(await result.locator('[lang=zh]').count(),0);
      assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem('exam-a1.v2')).marks[key],id(question+1)),undefined,'unclear audio is not automatically failed');
    }
    assert.deepEqual(loads,{wasm:1,model:1});
    assert.deepEqual(errors,[]);
    console.log('PASS mobile entry from Path and Practice; '+(codec?'real fake-mic capture→codec→decode':'decoder fixture')+'→worker→hint; no audio uploads; next clears transcript');
  } finally{try{await b?.close();}finally{srv.close();}}
})().catch(e=>{console.error(e);process.exitCode=1;});
