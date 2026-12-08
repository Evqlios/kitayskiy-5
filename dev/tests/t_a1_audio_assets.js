// Offline local fixture: real Chromium decoding + tap to play bundled Mandarin.
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const {chromium} = require('playwright');
const {ROOT} = require('./cur');

(async () => {
 for(const voice of ['female','male']) {
  const sprite=voice==='male'?'assets/a1/mandarin-v7-male.mp3':'assets/a1/mandarin-v7-female.mp3';
  const audio=fs.readFileSync(path.join(ROOT,sprite));
  const source=['src/data/a1-cards.js','src/data/a1-audio.js','src/js/120-a1-voice.js'].map(file=>fs.readFileSync(path.join(ROOT,file),'utf8')).join('\n');
  const demo=process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{};
  let loads=0, fail=false;
  const server=http.createServer((req,res)=>{
    if (req.url==='/'+sprite) {
      loads++;
      if (fail) return res.writeHead(503).end();
      return res.writeHead(200,{'Content-Type':'audio/mpeg'}).end(audio);
    }
    if (req.url!=='/') return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(
      '<button id="play">Play</button><button id="slow">Slow</button><script>'+source+
      `window.results=[];
      for(const [id,slow] of [['play',false],['slow',true]]) {
        document.getElementById(id).onclick=()=>{
          window.pending=a1Audio.play('你叫什么名字？',{slow,voice:${JSON.stringify(voice)}}).then(
            r=>window.results.push(r.source),e=>window.results.push(e.name+': '+e.message)
          );
        };
      }</script>`
    );
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({...demo,args:['--disable-background-networking','--proxy-server=http://127.0.0.1:1']});
  try {
    const context=await browser.newContext({serviceWorkers:'block'});
    await context.route(/^https?:\/\//,r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    const page=await context.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base);
    const audit=await page.evaluate(async({sprite,voice})=>{
      const assert=(condition,reason)=>{if(!condition) throw Error(reason);};
      const ctx=new AudioContext();
      const pack=await (await fetch(sprite)).arrayBuffer();
      try{
        for(const card of a1Cards) for(const asset of [card.question,card.answer]) assert(a1Audio.hasClip(asset,voice),'Missing '+asset);
        for(const ma of ['妈','麻','马','骂','mā','má','mǎ','mà']) assert(a1Audio.hasClip(ma,voice),'Missing '+ma);
        for(const word of '我叫 朋友 汉语 英语 老师 好朋友 中学生 大学生 西班牙语 法语 两个 足球 排球 光盘 蛋糕 没有 音乐 笔记本 三本 文具盒 生日 高兴'.split(' ')) assert(a1Audio.hasClip(word,voice),'Missing tone drill '+word);
        const promptKeys=new Set(a1Cards.map(card=>card.question.replace(/[\s，。！？,!?、]/gu,'')));
        const entries=Object.entries(voice==='male'?a1AudioMaleIndex:a1AudioIndex), lengths=[];
        let end=0, checkedVerdicts=0;
        for (const [text,[a,n,b,s]] of entries) {
          assert(a===end&&b===a+n&&n>500&&s>500&&b+s<=pack.byteLength,'Bad MP3 index '+text);
          end=b+s;
          const regular=await ctx.decodeAudioData(pack.slice(a,a+n));
          const slow=await ctx.decodeAudioData(pack.slice(b,b+s));
          for (const sample of [regular,slow]) {
            const floats=sample.getChannelData(0);
            assert(floats.some(v=>Math.abs(v)>.07),'Silent audio '+text);
            assert(floats.every(v=>Number.isFinite(v)&&Math.abs(v)<1),'Clipped audio '+text);
            if (!['妈','麻','马','骂'].includes(text)) {
              const dc=floats.reduce((a,b)=>a+b,0)/floats.length;
              assert(Math.abs(dc)<.003,'Excessive DC offset '+text+' '+dc);
            }
          }
          // Complete Edge clips include silence padding on very short words.
          // Check actual longer question duration and distinct encoded audio
          // rather than requiring the same raw duration ratio from every drill word.
          if (promptKeys.has(text)) assert(slow.duration>regular.duration*1.18,'Exam slow audio not longer '+text);
          assert(n!==s||new Uint8Array(pack,a,n).some((byte,i)=>byte!==new Uint8Array(pack,b,s)[i]),'Identical normal/slow clips '+text);
          lengths.push([regular.duration,slow.duration]);
          if (text.length===1 && '妈麻马骂'.includes(text)) {
            const expected='妈麻马骂'.indexOf(text)+1;
            for (const [speed,clip] of [['normal',regular],['slow',slow]]) {
              const {verdict,contour}=a1Voice.analyze(clip.getChannelData(0),clip.sampleRate,expected);
              assert(verdict.status==='match'&&verdict.observed===expected,'Coach and reference disagree: '+text+' @ '+speed+' → '+JSON.stringify(verdict));
              assert(contour.length>=10,'No drawn contour for '+text+' @ '+speed);
              checkedVerdicts++;
            }
          }
        }
        assert(end===pack.byteLength,'Unindexed audio');
        return {clips:entries.length,decoded:lengths.length*2,checkedVerdicts};
      } finally {await ctx.close();}
    },{sprite,voice});
    assert.equal(audit.clips,101);
    assert.equal(audit.decoded,audit.clips*2);
    assert.equal(audit.checkedVerdicts,8);
    const baseline=loads;
    await page.locator('#play').click();await page.waitForFunction(()=>results.length===1);
    await page.locator('#slow').click();await page.waitForFunction(()=>results.length===2);
    assert.deepEqual(await page.evaluate(()=>results),['recording','recording']);
    assert.equal(loads,baseline+1,'The sprite should be requested once by the player');
    await page.locator('#play').click();
    await page.evaluate(()=>a1Audio.stop());
    await page.waitForFunction(()=>results.length===3);
    assert.match(await page.evaluate(()=>results[2]),/^AbortError/);
    assert.deepEqual(errors,[]);
    await context.close();

    // A failure must be visible when there is no compatible on-device Mandarin voice.
    fail=true;
    const fresh=await browser.newContext({serviceWorkers:'block'});
    await fresh.addInitScript(()=>Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[]}}));
    const p=await fresh.newPage();
    await p.goto(base);await p.locator('#play').click();
    await p.waitForFunction(()=>results.length===1);
    assert.match(await p.evaluate(()=>results[0]),/Не удалось загрузить озвучку/);
    await fresh.close();
    console.log('A1 audio:',voice,JSON.stringify(audit),'question play, slow play, stop and 503 fallback passed');
  } finally {await browser.close();server.close();}
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
