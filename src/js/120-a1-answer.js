// This is formative feedback on a transcript, not an examiner score or a phoneme diagnosis.
// Positive rules look for a short answer pattern. Unrecognised variants are not marked wrong.
const a1SpokenAnswer = (() => {
  const fits = {
    '01': /(?:我(?:的名字)?叫|我姓)[^什么]{1,18}$/,
    '02': /(?:朋友|他|她)(?:的名字)?叫[^什么]{1,18}$/,
    '03': /(?:汉语老师|中文老师|我老师|他|她)(?:的名字)?叫[^什么]{1,18}$/,
    '04': /(?:英语老师|英文老师|我老师|他|她)(?:的名字)?叫[^什么]{1,18}$/,
    '05': /是(?:我(?:的)?(?:汉语|中文)老师|[^谁什么]{1,12}老师)$/,
    '06': /(?:是我(?:的)?(?:好)?朋友|我(?:的)?(?:好)?朋友是[^谁什么]{1,15})$/,
    '07': /是(?:我(?:的)?(?:英语|英文)老师|[^谁什么]{1,12}老师)$/,
    '08': /(?:^|[，,我])(?:也)?(?:不)?是(?:中学生|学生)?$/,
    '09': /(?:^|[，,我])(?:也)?(?:不)?是(?:大学生|学生)?$/,
    '10': /[^谁什么]{1,18}是大学生$/,
    '11': /(?:^|朋友|他|她)(?:不)?是(?:中学生)?$/,
    '12': /(?:^|朋友|他|她)(?:不)?是(?:大学生)?$/,
    '13': /(?:^|我)(?:也)?不?学(?:汉语|中文)?$/,
    '14': /(?:^|我)(?:也)?不?学(?:西班牙语)?$/,
    '15': /(?:^|朋友|他|她)(?:也)?不?学(?:英语|英文)?$/,
    '16': /(?:^|朋友|他|她)(?:也)?不?学(?:西班牙语)?$/,
    '17': /学(?:[中汉英俄法德日韩泰越意葡]语|中文|英文|西班牙语)$/,
    '18': /(?:[一两二三四五六七八九十零百多\d]+个(?:好)?朋友$|有[一两二三四五六七八九十零百多\d]+个$|没(?:有)?(?:好朋友)?$|^[一两二三四五六七八九十零百\d]+个$)/,
    '19': /(?:打[^什么]{1,5}球|踢足球|不(?:打|踢)(?:球|足球)?)$/,
    '20': /(?:打[^什么]{1,5}球|踢足球|不(?:打|踢)(?:球|足球)?)$/,
    '21': /(?:^|朋友|他|她)(?:没)?有(?:中文光盘)?$/,
    '22': /(?:^|今天|我)(?:不)?吃(?:蛋糕)?$/,
    '23': /(?:^|我)(?:没)?有(?:文具盒)?$/,
    '24': /(?:^|今天|我)(?:不)?听(?:音乐)?$/,
    '25': /(?:^|我)(?:没)?有(?:笔记本)?$/,
    '26': /(?:[一两二三四五六七八九十零百多\d]+[个本册](?:笔记本)?|没有(?:笔记本)?)$/,
    '27': /(?:[一两二三四五六七八九十零百多\d]+个(?:文具盒)?|没有(?:文具盒)?)$/,
    '28': /(?:^|今天)(?:不)?是(?:(?:我的?)?生日)?$/,
    '29': /(?:^|我)(?:没)?有(?:中文光盘)?$/,
    '30': /(?:^|今天|我)(?:(?:不太|不|很|非常|有点|真)?高兴|开心|还好|不开心)$/
  };
  function evaluate(id, transcript) {
    const heard=String(transcript ?? '').trim().slice(0,180);
    const text=heard.normalize('NFKC')
      .replace(/[\s。！!，,、.?？]/gu,'').replace(/^(?:嗯+|呃+|对的|对|好的)+/u,'');
    if(!/\p{Script=Han}/u.test(text) || /^[嗯啊呃哦唔]+$/u.test(text)) return {
      kind:'unclear',heard:'', title:'Не удалось разобрать ответ',
      detail:'Скажи ответ ещё раз, ближе к микрофону. Говори обычным голосом и не торопись.'
    };
    if (/吗$|不有|叫名字$/.test(text)) return {
      kind:'retry',heard,title:'Ответ записался. Проверь фразу',
      detail:/吗$/.test(text)?'Если отвечаешь, а не задаёшь новый вопрос, убери 吗 на конце.':/不有/.test(text)?'Для «нет» говорят 没有, не 不有.':'После 叫 назови имя, а не слово 名字.'
    };
    if (Object.hasOwn(fits,id) && !(['05','06','07','10'].includes(id)&&text.includes('不是')) && fits[id].test(text)) return {
      kind:'clear',heard,title:'Сайт разобрал ответ',
      detail:'В распознанном тексте есть подходящая конструкция. Сверь, совпало ли с тем, что ты сказал.'
    };
    return {kind:'review',heard,title:'Сайт услышал слова, но не подтвердил ответ',
      detail:'Если текст совпадает с твоими словами, возможно, это другой допустимый ответ. Сравни с примером. Если текст не совпал, попробуй произнести непонятое слово чуть яснее.'};
  }
  function measurements(pcm,rate) {
    if (!pcm?.length || !Number.isFinite(rate) || rate<4000 || pcm.length/rate<.3)
      return {quality:'short'};
    const bin=Math.max(1,Math.floor(rate*.025)), levels=[];
    for(let i=0;i+bin<=pcm.length;i+=bin) {
      let sum=0,dc=0;
      for(let j=i;j<i+bin;j++){sum+=pcm[j]*pcm[j];dc+=pcm[j];}
      levels.push(Math.sqrt(Math.max(0,sum/bin-(dc/bin)**2)));
    }
    const threshold=Math.max(.008,Math.max(...levels)*.075);
    const activity=levels.map(level=>level>threshold);
    if(activity.filter(Boolean).length<6)return {quality:'quiet'};
    const first=activity.indexOf(true),last=activity.lastIndexOf(true);
    let pauses=0,gap=0;
    for(let i=first;i<=last;i++){
      if(activity[i]) {if(gap>=28)pauses++;gap=0;} else gap++;
    }
    const duration=Math.round((last-first+1)*bin/rate*10)/10;
    return {quality:'usable',duration,pauses};
  }
  const signalCheck=(pcm,rate)=>measurements(pcm,rate).quality;
  return Object.freeze({evaluate,signalCheck,measurements});
})();
