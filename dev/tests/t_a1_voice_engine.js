const pollPage = require('./poll_page.cjs');
// Offline unit fixtures: no microphone/network permission or real APIs needed.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const source=readFileSync(path.join(__dirname,'../../src/js/120-a1-voice.js'),'utf8');
function load(globals={}) {
  return vm.runInNewContext(source+'\na1Voice',{Blob,DOMException,setTimeout,clearTimeout,...globals});
}
const a1Voice=load();
const rate=24000;
const length=rate*.9;
function signal(tone,startHz=135) {
  let phase=0;
  return Float32Array.from({length},(_,i)=>{
    const t=(i/rate-.12)/.61;
    if(t<0||t>1)return 0;
    const shapes={1:Math.sin(2*Math.PI*t)*.28,2:7*t,3:6.6*Math.abs(2*t-1),4:7*(1-t)};
    phase+=2*Math.PI*startHz*2**(shapes[tone]/12)/rate;
    const ramp=Math.min(1,t*22,(1-t)*22);
    return ramp*.15*(Math.sin(phase)+.13*Math.sin(phase*2));
  });
}
for(const hz of [92,135,235]){
  for(const tone of [1,2,3,4]){
    const {contour,verdict}=a1Voice.analyze(signal(tone,hz),rate,tone);
    assert.equal(verdict.status,'match','isolated synthetic tone '+tone+' at '+hz);
    assert.equal(verdict.observed,tone);
    assert(contour.length>12&&contour.every(([a,b])=>a>=0&&a<=1&&b>=0&&b<=1));
  }
}
assert.equal(a1Voice.analyze(signal(2),rate,4).verdict.status,'different');
assert.equal(a1Voice.analyze(signal(1),rate,3).verdict.status,'unclear');
assert.equal(a1Voice.analyze(new Float32Array(length),rate,1).verdict.status,'unclear');
let seed=3742;
const noise=Float32Array.from({length},()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5)*.3);
assert.equal(a1Voice.analyze(noise,rate,1).verdict.status,'unclear');
const twice=new Float32Array(length*2);
twice.set(signal(2),0); twice.set(signal(2),length);
assert.equal(a1Voice.analyze(twice,rate,2).verdict.status,'unclear');
console.log('PASS four tone contours at three pitch ranges; wrong contour, ambiguous level third, silence, noise and two syllables');

function phraseFixture(tones,{gap=.07,length=.55,base=138,leading=.10,noise=false}={}) {
  const pcm=new Float32Array(Math.ceil(rate*(2*leading+tones.length*(gap+length))));
  let phase=0,seed=17;
  for(let i=0;i<pcm.length;i++){
    const t=i/rate-leading, idx=Math.floor(t/(length+gap)), f=(t-idx*(length+gap))/length;
    if(t<0||idx>=tones.length||f<0||f>=1)continue;
    const shape=tones[idx]===2?7*f:tones[idx]===3?8*Math.abs(2*f-1):tones[idx]===4?7*(1-f):.25*Math.sin(6.28*f);
    phase+=2*Math.PI*base*2**(shape/12)/rate;
    const sound=noise ? ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5)*2 : Math.sin(phase)+.12*Math.sin(phase*2);
    pcm[i]=.15*sound*Math.min(1,f*22,(1-f)*22);
  }
  return pcm;
}
const verdicts=(capture,expected)=>Array.from(a1Voice.analyzePhrase(capture,rate,expected).syllables,s=>s.verdict.status);
const pair=a1Voice.analyzePhrase(phraseFixture([2,4]),rate,[2,4]);
assert.equal(pair.status,'aligned');
assert.deepEqual(Array.from(pair.syllables,s=>[s.position,s.verdict.status,s.verdict.observed]),[[0,'match',2],[1,'match',4]]);
assert(pair.syllables[0].to<pair.syllables[1].from);
assert.deepEqual(verdicts(phraseFixture([1,2,4,1]),[1,2,4,0]),['match','match','match','unclear']);
assert.deepEqual(verdicts(phraseFixture([4,2]),[2,2]),['different','match']);
assert.deepEqual(verdicts(phraseFixture([4,2]),[3,2]),['unclear','match']);
assert.deepEqual(verdicts(phraseFixture([2,3]),[2,3]),['match','match']);
for(const capture of [phraseFixture([2]),phraseFixture([2,4,2]),phraseFixture([2,4],{noise:true}),phraseFixture([2,4],{gap:.49}),new Float32Array(rate*3)]) {
  assert.equal(a1Voice.analyzePhrase(capture,rate,[2,4]).status,'unclear');
}
console.log('PASS 2–4 syllables, surface-tone targets and refusal of bad boundaries');

async function mediaLifecycle() {
  let stopped=0,captureFail=false,captureHook=()=>{};
  const clip=new Blob(['local test clip'],{type:'audio/webm'});
  class Recorder {
    state='inactive';mimeType='audio/webm';
    start(){this.state='recording';}
    stop(){this.state='inactive';setTimeout(()=>{this.ondataavailable({data:clip});this.onstop();},0);}
  }
  class BrokenDecoder {
    state='suspended';
    async close(){this.state='closed';}
    async decodeAudioData(){throw Error('unsupported fake format');}
  }
  const api=load({isSecureContext:true,MediaRecorder:Recorder,AudioContext:BrokenDecoder,navigator:{mediaDevices:{
    async getUserMedia(){
      if(captureFail)throw new DOMException('denied','NotAllowedError');
      captureHook();
      return {getTracks:()=>[{stop:()=>stopped++}]};
    }
  }}});
  assert(!a1Voice.available());assert(api.available());
  const speech=await api.record();speech.stop();
  const result=await speech.done;
  assert.equal(result.blob.size,clip.size);assert.equal(result.verdict,null);
  const tone=await api.record({tone:2});tone.stop();
  const fallback=await tone.done;assert.equal(fallback.blob.size,clip.size);assert.equal(fallback.verdict.status,'unclear');
  const phrase=await api.record({tones:[1,4]});phrase.stop();
  const noDecode=await phrase.done;
  assert.equal(noDecode.phrase.status,'unclear');
  assert.equal(noDecode.verdict,null);
  const ctl=new AbortController(), cancelled=await api.record({signal:ctl.signal});
  ctl.abort();
  await assert.rejects(cancelled.done,{name:'AbortError'});
  const pending=new AbortController();
  captureHook=()=>pending.abort();
  const before=stopped;
  await assert.rejects(api.record({signal:pending.signal}),{name:'AbortError'});
  assert(stopped>before,'does not keep microphone after stale permission');
  captureFail=true;
  await assert.rejects(api.record(),{name:'NotAllowedError'});
  console.log('PASS fake media lifecycle: clip, decoder fallback, abort while recording, stale permission, access denied');
}
async function browserFakeMic() {
  const {chromium}=require('playwright'), fs=require('node:fs/promises'), os=require('node:os');
  const http=require('node:http');
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'a1-mic-'));
  const file=path.join(dir,'rising.wav'), pcm=signal(2), size=pcm.length*2;
  const wav=Buffer.alloc(44+size);
  wav.write('RIFF');wav.writeUInt32LE(size+36,4);wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);
  wav.write('data',36);wav.writeUInt32LE(size,40);
  pcm.forEach((value,i)=>wav.writeInt16LE(Math.round(value*32767),44+i*2));
  await fs.writeFile(file,wav);
  const server=http.createServer((req,res)=>{
    if(req.url==='/voice.js'){res.setHeader('Content-Type','text/javascript');res.end(source);}
    else {res.setHeader('Content-Type','text/html');res.end('<button id="start">Start</button><script src="/voice.js"></script>');}
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  let browser;
  try {
    const url='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+file]});
    const ctx=await browser.newContext({permissions:['microphone']});
    await ctx.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
    const page=await ctx.newPage();
    await page.goto(url);
    await page.evaluate(()=>{
      document.querySelector('#start').onclick=async()=>{
        try {
          const session=await a1Voice.record({tone:2,maxMs:870});
          const {blob,verdict,contour}=await session.done;
          const player=new Audio(URL.createObjectURL(blob));
          player.onloadedmetadata=()=>{window.testResult={bytes:blob.size,verdict,points:contour.length,playable:true};URL.revokeObjectURL(player.src);};
          player.onerror=()=>{window.testResult={error:'unplayable clip'};URL.revokeObjectURL(player.src);};
        }catch(e){window.testResult={error:e.message};}
      };
    });
    await page.click('#start');
    await pollPage(page,()=>!!window.testResult,{},{timeout:5000});
    const r=await page.evaluate(()=>window.testResult);
    assert.equal(r.playable,true,JSON.stringify(r));
    assert(r.bytes>0&&r.points>12,JSON.stringify(r));
    assert.equal(r.verdict.status,'match',JSON.stringify(r));
    console.log('PASS Chromium fake microphone: secure loopback capture, real MediaRecorder playback metadata and local rising-tone recognition');
  }finally{
    if(browser)await browser.close();
    await new Promise(ok=>server.close(ok));
    await fs.rm(dir,{recursive:true,force:true});
  }
}

(async()=>{
  await mediaLifecycle();
  if(process.env.A1_VOICE_BROWSER)await browserFakeMic();
})().catch(e=>{console.error(e);process.exitCode=1;});
