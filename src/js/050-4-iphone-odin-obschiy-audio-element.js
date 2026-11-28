/* ---------- 4. iPhone: один общий аудио-элемент ----------
   Safari разрешает звук только тому элементу, который запустили по касанию. Поэтому при первом касании
   «разблокируем» общий элемент тихим звуком, а дальше все записи играют через него. */
const AEL = (() => { try{ return new Audio(); }catch(e){ return null; } })();
function silentWav(){
  const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for(let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return mkBlob(b);
}
let audioUnlocked = false;
function unlockAudio(){
  if(audioUnlocked || !AEL) return; audioUnlocked = true;
  try{ if(!AEL.src){ AEL.src = silentWav(); const p = AEL.play(); if(p && p.catch) p.catch(() => {}); } }catch(e){}
}
['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlockAudio, { capture: true, once: true }));
function tryPlay11(c, k, text, onend){
  if(k >= c.length) return speak(text, onend);
  const [sp, id] = c[k], key = sp + id, my = ++playSeq;
  if(audioFail[key] || !AIDX[sp] || !AIDX[sp][id]) return tryPlay(c, k + 1, text, onend);
  blobUrl(sp, id).then(u => {
    if(my !== playSeq) return;                                        // пока грузилось, нажали другое
    const a = AEL || new Audio(); curAudio = a;
    a.onended = () => { if(my === playSeq && onend) onend(); };
    a.onerror = () => { if(my !== playSeq || (a.error && a.error.code === 1)) return; audioFail[key] = true; tryPlay(c, k + 1, text, onend); };
    a.src = u;
    const pr = a.play();
    if(pr && pr.catch) pr.catch(err => { if(my === playSeq && err && err.name !== 'NotAllowedError' && err.name !== 'AbortError'){ audioFail[key] = true; tryPlay(c, k + 1, text, onend); } });
  }).catch(() => { if(my === playSeq){ audioFail[key] = true; tryPlay(c, k + 1, text, onend); } });
}
// голос браузера: подсказка и для iPhone
function speak(text, onend){
  try{
    pickVoice();
    const gv = voiceFor65(VNOW65), anyV = zhVoice;
    if(gv === null && anyV && !speak['w' + VNOW65]){ speak['w' + VNOW65] = 1; toast(VNOW65 === 'm' ? 'Не нашёл мужской китайский голос в системе, читает другой. Мужские записи диктора есть только для уроков 1–10.' : 'Не нашёл женский китайский голос в системе, читает другой.'); }
    if(!zhVoice && !speak.w){ speak.w = 1; toast('Нет записи и китайского голоса в системе. Android: Настройки → Синтез речи → Google → Китайский. iPhone: Настройки → Универсальный доступ → Устная речь → Голоса → Китайский.'); }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; if(gv || zhVoice) u.voice = gv || zhVoice; u.rate = SPD[spOverride || curSpeed()]; spOverride = null;
    if(onend){ u.onend = onend; u.onerror = onend; }
    speechSynthesis.speak(u);
  }catch(e){ toast('Звук недоступен в этом браузере.'); if(onend) onend(); }
}

