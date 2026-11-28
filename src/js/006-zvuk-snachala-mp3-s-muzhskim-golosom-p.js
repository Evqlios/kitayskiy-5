/* ===== звук: сначала mp3 с мужским голосом (папка audio/), иначе голос браузера ===== */
const audioFail = {};
let curAudio = null;
function stopAll11(){ playSeq++; try{ if(curAudio){ curAudio.pause(); curAudio = null; } }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} }
let zhVoice = null;
function pickVoice(){
  try{
    const vs = speechSynthesis.getVoices();
    const zh = vs.filter(v => /zh[-_]CN/i.test(v.lang));
    // предпочитаем мужской голос для единообразия с TTS-записями (YunyangNeural male)
    zhVoice = voiceFor65('m') || zh[0] || vs.find(v => /^zh/i.test(v.lang)) || null;
  }catch(e){}
}
