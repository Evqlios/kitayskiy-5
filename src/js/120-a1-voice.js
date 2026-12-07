// Local Mandarin syllable pitch practice. It measures pitch movement, not spoken text,
// vowel/consonant accuracy or sentence intonation. No audio is stored or sent anywhere.
const a1Voice = (() => {
  const available = () => !!(globalThis.isSecureContext && globalThis.MediaRecorder &&
    globalThis.navigator?.mediaDevices?.getUserMedia);
  const height = (hz) => 12 * Math.log2(hz);
  const median = values => {
    const s = [...values].sort((a,b)=>a-b), middle = Math.floor(s.length/2);
    return s.length%2 ? s[middle] : (s[middle-1]+s[middle])/2;
  };
  const instructions = {
    1:'Удержи звук на одной высоте, не скатывайся вниз.',
    2:'Начни ниже и плавно подними голос к концу слога.',
    3:'Сначала опусти голос, затем немного подними к концу. Это упражнение на один слог.',
    4:'Начни выше и сразу опусти голос к концу слога.'
  };
  const motion = {1:'Голос почти не менял высоту.',2:'Голос шёл вверх.',3:'Голос сначала опустился, потом поднялся.',4:'Голос шёл вниз.'};
  const unclear = message => ({status:'unclear',observed:null,message});
  const unsure = 'По записи не удалось уверенно определить движение голоса. Произнеси один слог чуть протяжнее, в тишине.';
  const failure = () => ({contour:[],verdict:unclear(unsure)});

  function downsample(samples, rate) {
    const step=Math.max(1,Math.round(rate/8000)), out=new Float32Array(Math.floor(samples.length/step));
    for(let i=0;i<out.length;i++) {
      let sum=0;
      for(let j=0;j<step;j++) sum+=samples[i*step+j];
      out[i]=sum/step;
    }
    return [out,rate/step];
  }

  // Difference-function pitch estimator; small frame strides keep this cheap on mobile.
  function pitchAt(samples, start, rate) {
    const length=Math.ceil(rate*.029), minLag=Math.floor(rate/450), maxLag=Math.ceil(rate/65);
    let mean=0, energy=0;
    for(let i=0;i<length;i++) mean+=samples[start+i];
    mean/=length;
    for(let i=0;i<length;i++) energy+=(samples[start+i]-mean)**2;
    if(Math.sqrt(energy/length)<.006) return null;
    const dd=new Float32Array(maxLag+1);
    let sum=0;
    for(let lag=1;lag<=maxLag;lag++) {
      let d=0;
      for(let j=0;j<length;j++) d+=(samples[start+j]-samples[start+j+lag])**2;
      sum+=d;
      dd[lag]=sum ? d*lag/sum : 1;
    }
    for(let lag=minLag;lag<maxLag;lag++) {
      if(dd[lag]>.17) continue;
      while(lag+1<maxLag && dd[lag+1]<dd[lag]) lag++;
      const a=dd[lag-1],b=dd[lag],c=dd[lag+1];
      const delta=(a-2*b+c)>1e-8 ? (a-c)/(2*(a-2*b+c)) : 0;
      return rate/(lag+Math.max(-.5,Math.min(.5,delta)));
    }
    return null;
  }

  // A conservative estimate on one isolated voiced syllable. Multiple substantial
  // voiced islands, octave jumps, and insufficient contrast return no judgment.
  function analyze(pcm, sampleRate, expected) {
    if(![1,2,3,4].includes(expected)||!Number.isFinite(sampleRate)||sampleRate<4000||
      !pcm?.length||pcm.length/sampleRate<.23||pcm.length/sampleRate>14) return failure();
    const [samples,rate]=downsample(pcm,sampleRate), frames=[];
    const stride=Math.floor(rate*.02), window=Math.ceil(rate*.029)+Math.ceil(rate/65);
    for(let i=0;i+window<=samples.length;i+=stride) frames.push(pitchAt(samples,i,rate));
    const first=frames.findIndex(Number.isFinite);
    let last=frames.length-1;
    while(last>=0&&!Number.isFinite(frames[last])) last--;
    if(first<0||last-first<9||last-first>78) return failure();
    const segment=frames.slice(first,last+1), values=segment.map(v=>v===null?null:height(v));
    const count=values.filter(Number.isFinite).length;
    if(count/values.length<.72) return failure();
    let gap=0, prev=null;
    for(const v of values) {
      if(v===null) { if(++gap>=5) return failure(); continue; }
      if(prev!==null&&Math.abs(v-prev)>8) return failure();
      gap=0;
      prev=v;
    }
    const smoothed=values.map((v,i)=>v===null?null:median(values.slice(Math.max(0,i-2),i+3).filter(Number.isFinite)));
    const average = (from,to) => median(smoothed.slice(Math.floor(smoothed.length*from),Math.ceil(smoothed.length*to)).filter(Number.isFinite));
    const a=average(0,.25), mid=average(.36,.67), b=average(.76,1), voiced=smoothed.filter(Number.isFinite);
    if(![a,mid,b].every(Number.isFinite)) return failure();
    const ordered=[...voiced].sort((x,y)=>x-y);
    const spread=ordered[Math.floor((ordered.length-1)*.9)]-ordered[Math.floor((ordered.length-1)*.1)];
    const center=median(voiced), scale=Math.max(10,spread*1.5);
    const contour=smoothed.flatMap((v,i)=>v===null?[]:[[i/(smoothed.length-1),Math.max(.03,Math.min(.97,.5+(v-center)/scale))]]);
    let observed=null;
    if(a-mid>=2&&b-mid>=2) observed=3;
    else if(b-a>=3.2&&mid>=a-.8&&b>=mid+.7) observed=2;
    else if(a-b>=3.2&&mid<=a+.8&&mid>=b+.7) observed=4;
    else if(spread<=2&&Math.max(a,mid,b)-Math.min(a,mid,b)<=1.6) observed=1;
    if(observed===null) return {contour,verdict:unclear(unsure)};
    // A level sample and the low variant of tone 3 cannot be distinguished here.
    if(expected===3&&observed===1) return {contour,verdict:unclear('Голос звучал ровно. Для третьего тона отдельно потренируй спуск и подъём. В связной речи подъём может быть слабее.')};
    const status=observed===expected?'match':'different';
    return {contour,verdict:{status,observed,message:status==='match'?
      motion[observed]+' Это похоже на нужный тон.':
      motion[observed]+' '+instructions[expected]}};
  }

  const phraseRefusal = 'Не получилось различить слоги. Повтори чуть медленнее, с коротким промежутком между слогами, или проверь их по одному.';
  const phraseUnclear = (message=phraseRefusal) => ({status:'unclear',message,syllables:[]});
  const validTones = tones => Array.isArray(tones) && tones.length>=2 && tones.length<=7 &&
    Array.from(tones).every(t=>Number.isInteger(t)&&t>=0&&t<=4) && tones.some(t=>t!==0);

  // Require independently visible acoustic groups rather than dividing the recording evenly.
  function analyzePhrase(pcm, sampleRate, tones) {
    if(!validTones(tones)||!Number.isFinite(sampleRate)||sampleRate<4000||
      !pcm?.length||pcm.length/sampleRate<.45||pcm.length/sampleRate>12) return phraseUnclear();
    const [samples,rate] = downsample(pcm,sampleRate), stride=Math.floor(rate*.02), rms=[];
    for(let start=0;start+stride<=samples.length;start+=stride) {
      let sum=0;
      for(let i=start;i<start+stride;i++) sum+=samples[i]**2;
      rms.push(Math.sqrt(sum/stride));
    }
    const level=[...rms].sort((a,b)=>a-b)[Math.floor(rms.length*.9)];
    const gate=Math.max(.009,level*.19), groups=[];
    for(let i=0;i<rms.length;i++) {
      if(rms[i]<gate) continue;
      const prev=groups[groups.length-1];
      if(prev&&i-prev.end<=2) prev.end=i;
      else groups.push({start:i,end:i});
    }
    const voiced=groups.filter(g=>g.end-g.start>=5);
    if(voiced.length!==tones.length) return phraseUnclear();
    const widths=voiced.map(g=>g.end-g.start+1);
    if(Math.max(...widths)>57||Math.max(...widths)>3.4*Math.min(...widths)) return phraseUnclear();
    const window=Math.ceil(rate*.029)+Math.ceil(rate/65);
    for(let idx=0;idx<voiced.length;idx++) {
      const g=voiced[idx], left=voiced[idx-1];
      if(left && g.start-left.end>18) return phraseUnclear();
      let hits=0,total=0;
      for(let i=g.start*stride;i+window<=(g.end+1)*stride;i+=stride) {
        total++;
        if(Number.isFinite(pitchAt(samples,i,rate))) hits++;
      }
      if(hits<4||hits/total<.55) return phraseUnclear();
    }
    const syllables=voiced.map((g,i)=>{
      const expected=tones[i], base={position:i,expected,from:g.start*stride/rate,to:(g.end+1)*stride/rate};
      if(expected===0) return {...base,contour:[],verdict:unclear('Нейтральный слог: сравни на слух с образцом.')};
      if(expected===3&&i<tones.length-1) return {...base,contour:[],verdict:unclear('Внутри фразы третий тон часто звучит низко. Здесь его лучше проверить отдельно.')};
      const from=Math.max(0,(g.start-2)*stride);
      const to=Math.min(samples.length,(g.end+3)*stride);
      return {...base,...analyze(samples.subarray(from,to),rate,expected)};
    });
    if(!syllables.some(s=>s.verdict.status!=='unclear')) return phraseUnclear();
    return {status:'aligned',message:'Что слышно в тонах',syllables};
  }

  // Replay the exact decoded mono samples used for recognition. Unlike streaming WebM,
  // RIFF carries its true sample count and is seekable in Chromium and Safari.
  function replayWav(pcm,rate) {
    const data = new DataView(new ArrayBuffer(44 + pcm.length*2));
    const tag = (offset,text)=>{ for(let i=0;i<text.length;i++) data.setUint8(offset+i,text.charCodeAt(i)); };
    tag(0,'RIFF'); data.setUint32(4,data.byteLength-8,true);
    tag(8,'WAVE'); tag(12,'fmt '); data.setUint32(16,16,true);
    data.setUint16(20,1,true); data.setUint16(22,1,true);
    data.setUint32(24,rate,true); data.setUint32(28,rate*2,true);
    data.setUint16(32,2,true); data.setUint16(34,16,true);
    tag(36,'data'); data.setUint32(40,pcm.length*2,true);
    for(let i=0;i<pcm.length;i++) data.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,pcm[i]))*32767),true);
    return new Blob([data.buffer],{type:'audio/wav'});
  }
  async function record({signal, maxMs=3000, tone, tones, transcript=false}={}) {
    const wantsPhrase=Array.isArray(tones), wantsTone=[1,2,3,4].includes(tone);
    if(!available()) throw new Error('Микрофон здесь недоступен. Открой сайт в браузере по HTTPS.');
    if(signal?.aborted) throw new DOMException('Запись отменена','AbortError');
    const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:transcript,noiseSuppression:transcript,autoGainControl:false}});
    let tracksStopped=false;
    const stopTracks=()=>{
      if(tracksStopped)return;
      tracksStopped=true;
      stream.getTracks().forEach(track=>track.stop());
    };
    if(signal?.aborted) {stopTracks();throw new DOMException('Запись отменена','AbortError');}
    let recorder, ctx=null;
    try {
      recorder=new MediaRecorder(stream);
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
      if((wantsTone||wantsPhrase||transcript)&&Context) {
        try {ctx=new Context();} catch { /* Playback still works. */ }
      }
    } catch(e) {stopTracks();throw e;}
    const closeAudio=()=>{if(ctx&&ctx.state!=='closed') { try{ctx.close().catch(()=>{});}catch{} }};
    let timeout, cancelled=false, resolve,reject, settled=false;
    const chunks=[], done=new Promise((ok,failed)=>{resolve=ok;reject=failed;});
    // A caller may cancel before awaiting done; that should not create a global rejection.
    done.catch(()=>{});
    const abortError=()=>new DOMException('Запись отменена','AbortError');
    function finish(error,result) {
      if(settled)return;
      settled=true;
      clearTimeout(timeout);
      signal?.removeEventListener('abort',cancel);
      stopTracks();
      closeAudio();
      if(error) reject(error); else resolve(result);
    }
    function stop() {
      clearTimeout(timeout);
      if(recorder.state!=='inactive') {try{recorder.stop();}catch(e){finish(e);}}
      stopTracks();
    }
    function cancel() {
      cancelled=true;
      stop();
      finish(abortError());
    }
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    recorder.onerror=e=>finish(e.error||new Error('Не получилось записать звук.'));
    recorder.onstop=async()=>{
      if(settled)return;
      if(cancelled) {finish(abortError());return;}
      const blob=new Blob(chunks,{type:recorder.mimeType||chunks[0]?.type||''});
      if(!blob.size){finish(new Error('Запись пустая. Попробуй ещё раз.'));return;}
      let result={contour:[],verdict:null};
      if(wantsTone||wantsPhrase||transcript) {
        if(wantsPhrase) result={...result,phrase:phraseUnclear()};
        else if(wantsTone) result=failure();
        try{
          if(ctx) {
            const audio=await ctx.decodeAudioData(await blob.arrayBuffer());
            const pcm=audio.getChannelData(0), rate=audio.sampleRate;
            if(transcript) Object.assign(result,{pcm,rate,replay:replayWav(pcm,rate)});
            if(wantsPhrase) result.phrase=analyzePhrase(pcm,rate,tones);
            else if(wantsTone) result=analyze(pcm,rate,tone);
          }
        }catch{/* Some browsers cannot decode the microphone's format; keep playback. */}
      }
      if(cancelled) return;
      finish(null,{blob,...result});
    };
    signal?.addEventListener('abort',cancel,{once:true});
    try {
      recorder.start();
      timeout=setTimeout(stop,Math.max(400,Math.min(12000,Number(maxMs)||3000)));
    } catch(e) {finish(e);throw e;}
    return {stop,cancel,done};
  }
  return Object.freeze({available,record,analyze,analyzePhrase});
})();
