// Offsets into the versioned MP3 sprite: [normal offset, bytes, slow offset, bytes].
const a1AudioIndex = Object.freeze({"你叫什么名字":[0,7881,7881,10754],"我叫安娜":[18635,6313,24948,8664],"你的朋友叫什么名字":[33612,10885,44497,14934],"我的朋友叫大卫":[59431,9317,68748,12844],"你的汉语老师叫什么名字":[81592,13105,94697,18199],"我的汉语老师叫李明":[112896,11407,124303,15587],"你的英语老师叫什么名字":[139890,13236,153126,18330],"我的英语老师叫王兰":[171456,11538,182994,15848],"谁是你的汉语老师":[198842,9970,208812,13628],"我的汉语老师是陈老师":[222440,12452,234892,17023],"谁是你的好朋友":[251915,9970,261885,13758],"小林是我的好朋友":[275643,10493,286136,14281],"谁是你的英语老师":[300417,9970,310387,13628],"我的英语老师是张老师":[324015,12974,336989,17807],"你是中学生吗":[354796,8534,363330,11799],"我是中学生":[375129,8011,383140,11015],"你是大学生吗":[394155,8795,402950,12060],"我不是大学生":[415010,8534,423544,11668],"谁是大学生":[435212,8142,443354,11146],"我姐姐是大学生":[454500,10101,464601,13889],"你的朋友是中学生吗":[478490,11538,490028,15848],"我的朋友是中学生":[505876,10623,516499,14542],"你的朋友是大学生吗":[531041,11538,542579,15979],"我的朋友是大学生":[558558,10623,569181,14672],"你学汉语吗":[583853,7358,591211,10101],"我学汉语":[601312,6966,608278,9448],"你学西班牙语吗":[617726,9579,627305,12974],"我不学西班牙语":[640279,9970,650249,13628],"你的好朋友学英语吗":[663877,10885,674762,14934],"我的好朋友不学英语":[689696,10885,700581,14934],"你的好朋友学西班牙语吗":[715515,13497,729012,18591],"我的好朋友不学西班牙语":[747603,13497,761100,18460],"你的好朋友学什么语":[779560,11015,790575,15064],"我的好朋友学法语":[805639,10885,816524,14803],"你有几个好朋友":[831327,9579,840906,13105],"我有两个好朋友":[854011,9709,863720,13366],"你打什么球":[877086,7489,884575,10101],"我踢足球":[894676,7097,901773,9709],"你的朋友打什么球":[911482,10362,921844,14150],"我的朋友打排球":[935994,9970,945964,13758],"你的朋友有中文光盘吗":[959722,12321,972043,17023],"我的朋友有中文光盘":[989066,11538,1000604,15848],"今天你吃蛋糕吗":[1016452,9448,1025900,12974],"今天我吃蛋糕":[1038874,8403,1047277,11407],"你有文具盒吗":[1058684,8403,1067087,11407],"我没有文具盒":[1078494,8272,1086766,11277],"今天你听音乐吗":[1098043,9448,1107491,12974],"我今天听音乐":[1120465,8795,1129260,12060],"你有笔记本吗":[1141320,8011,1149331,10754],"我有笔记本":[1160085,7358,1167443,10101],"你有几个笔记本":[1177544,9187,1186731,12713],"我有三本笔记本":[1199444,9709,1209153,13236],"你有几个文具盒":[1222389,9448,1231837,12974],"我有两个文具盒":[1244811,9579,1254390,13105],"今天是你的生日吗":[1267495,9709,1277204,13366],"今天不是我的生日":[1290570,10362,1300932,14281],"你有中文光盘吗":[1315213,9317,1324530,12844],"我没有中文光盘":[1337374,9187,1346561,12583],"你今天高兴吗":[1359144,8534,1367678,11668],"我今天很高兴":[1379346,8664,1388010,11799],"妈":[1399809,3309,1403118,4485],"麻":[1407603,3309,1410912,4485],"马":[1415397,5138,1420535,7097],"骂":[1427632,3309,1430941,4485],"请再说一遍":[1435426,8142,1443568,11146],"我是大学生":[1454714,8011,1462725,10885],"今天我听音乐":[1473610,8534,1482144,11799],"陈老师是我的汉语老师":[1493943,12191,1506134,16762],"我今天吃蛋糕":[1522896,8534,1531430,11799],"我叫李明":[1543229,6444,1549673,8664],"明天我打球":[1558337,8011,1566348,10885],"她是老师":[1577233,6444,1583677,8795],"不听":[1592472,3701,1596173,4877],"你听吗":[1601050,4746,1605796,6444],"我没有书":[1612240,5921,1618161,8011],"两个朋友":[1626172,6705,1632877,9187],"打篮球":[1642064,4746,1646810,6444],"学日语":[1653254,5007,1658261,6836],"我很高兴":[1665097,6966,1672063,9448]});

// See assets/a1/README.md for the local voice and sprite generation details.
const a1Audio = (() => {
  const packPath = 'assets/a1/mandarin-v1.mp3';
  const normal = text => String(text ?? '').replace(/[\s，。！？,!?、]/gu,'');
  const tones = {mā:'妈',má:'麻',mǎ:'马',mà:'骂'};
  const key = text => Object.hasOwn(tones,normal(text)) ? tones[normal(text)] : normal(text);
  const hasClip = text => Object.hasOwn(a1AudioIndex,key(text));
  let ctx = null, current = null, bytes = null;

  function load() {
    if (!bytes) {
      const ctl = new AbortController();
      const timer = setTimeout(()=>ctl.abort(),10000);
      bytes = fetch(packPath,{signal:ctl.signal}).then(r=>{
        if (!r.ok) throw new Error('Озвучка не загрузилась.');
        return r.arrayBuffer();
      }).catch(e=>{bytes=null;throw e;}).finally(()=>clearTimeout(timer));
    }
    return bytes;
  }

  function done(job,err,source) {
    if (current!==job) return;
    current=null;
    clearTimeout(job.timer);
    if (err) job.reject(err);
    else job.resolve({source});
  }

  function stop() {
    const job=current;
    if (!job) return;
    done(job,new DOMException('Озвучка остановлена.','AbortError'));
    if (job.node) {
      job.node.onended=null;
      try {job.node.stop();} catch {}
      job.node.disconnect();
    }
    if (job.utterance) window.speechSynthesis?.cancel();
  }

  function deviceVoice(job,text,slow,hasBundle) {
    const synth=window.speechSynthesis;
    const voice=synth?.getVoices().find(v=>v.localService && /^(?:cmn|zh)(?:[-_](?:hans|cn|cmn))*$/i.test(v.lang));
    if (!voice || !window.SpeechSynthesisUtterance) {
      done(job,new Error(hasBundle?'Не удалось загрузить озвучку. Проверь соединение и попробуй ещё раз.':'Для этой фразы нет записи, а на устройстве нет китайского голоса.'));
      return;
    }
    try {
      const line=job.utterance=new SpeechSynthesisUtterance(text);
      line.voice=voice;
      line.lang=voice.lang;
      line.rate=slow ? .7 : .95;
      line.onend=()=>done(job,null,'device');
      line.onerror=()=>done(job,new Error('Китайский голос устройства не воспроизвёл фразу.'));
      job.timer=setTimeout(()=>{
        done(job,new Error('Китайский голос устройства не отвечает.'));
        synth.cancel();
      },12000);
      synth.speak(line);
    } catch {done(job,new Error('Не удалось запустить китайский голос устройства.'));}
  }

  function play(text,{slow=false}={}) {
    stop();
    const normalized=key(text);
    if (!normalized) return Promise.reject(new Error('Нет фразы для озвучки.'));
    const section=hasClip(text)?a1AudioIndex[normalized]:null;
    const spoken=Object.hasOwn(tones,normal(text))?normalized:String(text);
    return new Promise((resolve,reject)=>{
      const job=current={resolve,reject};
      const Ctx=window.AudioContext || window.webkitAudioContext;
      if (!section || !Ctx) return deviceVoice(job,spoken,slow,!!section);
      let start;
      try {
        ctx ??= new Ctx();
        // Resume from the same tap, before downloading or decoding the audio.
        start=ctx.resume();
      } catch {return deviceVoice(job,spoken,slow,true);}
      const from=section[slow?2:0], size=section[slow?3:1];
      Promise.all([start,load()]).then(([,all])=>{
        if (current!==job) return null;
        if (all.byteLength<from+size) throw new Error('Неполный звуковой файл.');
        return ctx.decodeAudioData(all.slice(from,from+size));
      }).then(decoded=>{
        if (current!==job || !decoded) return;
        const node=job.node=ctx.createBufferSource();
        node.buffer=decoded;
        node.connect(ctx.destination);
        node.onended=()=>{node.disconnect();done(job,null,'recording');};
        node.start();
      }).catch(()=>{
        if (current!==job) return;
        if (job.node) {job.node.onended=null;job.node.disconnect();job.node=null;}
        deviceVoice(job,spoken,slow,true);
      });
    });
  }
  return Object.freeze({play,stop,hasClip});
})();
