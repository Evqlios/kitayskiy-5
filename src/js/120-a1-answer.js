// Measurements for microphone quality and long pauses; no pronunciation score.
const a1SpokenAnswer = (() => {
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
  return Object.freeze({signalCheck,measurements});
})();
