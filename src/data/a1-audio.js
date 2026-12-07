// Offsets into the versioned MP3 sprite: [normal offset, bytes, slow offset, bytes].
const a1AudioIndex = Object.freeze({"你叫什么名字":[0,8936,8936,11240],"我叫安娜":[20176,7316,27492,8684],"你的朋友叫什么名字":[36176,11960,48136,15164],"我的朋友叫大卫":[63300,10052,73352,12644],"你的汉语老师叫什么名字":[85996,14696,100692,18296],"我的汉语老师叫李明":[118988,11420,130408,14372],"你的英语老师叫什么名字":[144780,14300,159080,17720],"我的英语老师叫王兰":[176800,11348,188148,14444],"谁是你的汉语老师":[202592,11312,213904,14516],"我的汉语老师是陈老师":[228420,13220,241640,16676],"谁是你的好朋友":[258316,9980,268296,12500],"小林是我的好朋友":[280796,10844,291640,13580],"谁是你的英语老师":[305220,10916,316136,13904],"我的英语老师是张老师":[330040,13112,343152,17036],"你是中学生吗":[360188,8756,368944,10952],"我是中学生":[379896,8288,388184,10556],"你是大学生吗":[398740,8648,407388,10700],"我不是大学生":[418088,9296,427384,11528],"谁是大学生":[438912,8144,447056,10268],"我姐姐是大学生":[457324,11024,468348,13688],"你的朋友是中学生吗":[482036,12032,494068,15380],"我的朋友是中学生":[509448,11780,521228,14660],"你的朋友是大学生吗":[535888,12428,548316,15416],"我的朋友是大学生":[563732,11924,575656,15020],"你学汉语吗":[590676,7100,597776,8972],"我学汉语":[606748,6200,612948,7604],"你学西班牙语吗":[620552,9512,630064,11888],"我不学西班牙语":[641952,9440,651392,11924],"你的好朋友学英语吗":[663316,11312,674628,13940],"我的好朋友不学英语":[688568,11564,700132,14444],"你的好朋友学西班牙语吗":[714576,13436,728012,17324],"我的好朋友不学西班牙语":[745336,14300,759636,18188],"你的好朋友学什么语":[777824,11168,788992,14048],"我的好朋友学法语":[803040,10340,813380,12932],"你有几个好朋友":[826312,9800,836112,11780],"我有两个好朋友":[847892,9800,857692,12536],"你打什么球":[870228,8000,878228,9944],"我踢足球":[888172,7028,895200,8504],"你的朋友打什么球":[903704,10952,914656,13688],"我的朋友打排球":[928344,10592,938936,13112],"你的朋友有中文光盘吗":[952048,13508,965556,16856],"我的朋友有中文光盘":[982412,13040,995452,16568],"今天你吃蛋糕吗":[1012020,9296,1021316,11564],"今天我吃蛋糕":[1032880,8468,1041348,10592],"你有文具盒吗":[1051940,7640,1059580,9980],"我没有文具盒":[1069560,8360,1077920,10376],"今天你听音乐吗":[1088296,8828,1097124,11600],"我今天听音乐":[1108724,8864,1117588,11672],"你有笔记本吗":[1129260,8216,1137476,10124],"我有笔记本":[1147600,7928,1155528,9764],"你有几个笔记本":[1165292,9116,1174408,12176],"我有三本笔记本":[1186584,10520,1197104,12860],"你有几个文具盒":[1209964,9836,1219800,12284],"我有两个文具盒":[1232084,10736,1242820,13112],"今天是你的生日吗":[1255932,9692,1265624,12356],"今天不是我的生日":[1277980,10952,1288932,13796],"你有中文光盘吗":[1302728,10160,1312888,13148],"我没有中文光盘":[1326036,10268,1336304,13004],"你今天高兴吗":[1349308,8360,1357668,10664],"我今天很高兴":[1368332,9368,1377700,12140],"妈":[1389840,3309,1393149,4485],"麻":[1397634,3309,1400943,4485],"马":[1405428,5138,1410566,7097],"骂":[1417663,3309,1420972,4485],"请再说一遍":[1425457,7388,1432845,9116],"我是大学生":[1441961,8360,1450321,10736],"今天我听音乐":[1461057,8432,1469489,10952],"陈老师是我的汉语老师":[1480441,13400,1493841,17108],"我今天吃蛋糕":[1510949,9188,1520137,11132],"我叫李明":[1531269,7136,1538405,8468],"明天我打球":[1546873,8252,1555125,10124],"她是老师":[1565249,7316,1572565,8900],"不听":[1581465,4148,1585613,4976],"你听吗":[1590589,5696,1596285,6920],"我没有书":[1603205,6704,1609909,8252],"两个朋友":[1618161,6020,1624181,7892],"打篮球":[1632073,5588,1637661,6416],"学日语":[1644077,4112,1648189,5048],"我很高兴":[1653237,6776,1660013,8540],"我叫":[1668553,4148,1672701,5048],"朋友":[1677749,3320,1681069,4004],"汉语":[1685073,3536,1688609,4472],"英语":[1693081,3356,1696437,4256],"老师":[1700693,3608,1704301,4400],"好朋友":[1708701,4364,1713065,5516],"中学生":[1718581,3464,1722045,4004],"大学生":[1726049,5120,1731169,6632],"西班牙语":[1737801,5480,1743281,6848],"法语":[1750129,3716,1753845,4544],"两个":[1758389,4508,1762897,5552],"足球":[1768449,3644,1772093,4580],"排球":[1776673,3572,1780245,4616],"光盘":[1784861,3464,1788325,4400],"蛋糕":[1792725,3788,1796513,4508],"没有":[1801021,3860,1804881,4652],"音乐":[1809533,4472,1814005,5552],"笔记本":[1819557,5084,1824641,6668],"三本":[1831309,3644,1834953,4436],"文具盒":[1839389,5804,1845193,6956],"生日":[1852149,2888,1855037,3644],"高兴":[1858681,4508,1863189,5624]});

// See assets/a1/README.md for the local voice and sprite generation details.
const a1Audio = (() => {
  const packPath = 'assets/a1/mandarin-v2.mp3';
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
