/* Звук. Всё, что звучит на сайте, идёт через play(): один проигрыватель, одно правило «новое нажатие отменяет старое».
   Записи диктора лежат пакетами pack2_<голос><скорость>.mp3; из пакета берём только нужный кусок (Range, 10–20 КБ).
   Порядок поиска клипа: память → кеш браузера → скачанный пакет → сеть (с повтором) → голос системы.
   Громкость меняем в самих MP3-кадрах (поле global_gain, шаг 1,5 дБ): на iPhone свойство volume у страницы не работает,
   а записи пяти голосов отличаются на 7 дБ, поэтому без выравнивания при смене голоса звук «прыгал» бы. */
const VOICES = [['m', 'm6', 'y', 'Юньян', 1, 92], ['m', 'm3', 'j', 'Юньцзянь', 0, 62], ['m', 'm5', 'b', 'Брайан', -2, 50], ['f', 'f1', 'f', 'Сяосяо', -3, 51], ['f', 'f4', 'e', 'Эмма', -4, 56]];   // пол, код в настройках, буква пакета, имя, выравнивание (шаги по 1,5 дБ), МБ
const SPEEDS = [['s', 'Медленно', '0,6×'], ['m', 'Спокойно', '0,8×'], ['n', 'Обычно', '1×']];
const soundPrefs = (() => { const o = lsJson('hz5snd', null) || {}; return { vol: [25, 50, 75, 100].includes(o.vol) ? o.vol : 100, rep: [1, 2, 3].includes(o.rep) ? o.rep : 1 }; })();
const saveSound = () => { lsSet('hz5snd', JSON.stringify(soundPrefs)); clipUrls.forEach(u => URL.revokeObjectURL(u)); clipUrls.clear(); };
const autoOn = () => st.auto !== false;
const voiceOf = g => { const code = g === 'f' ? (st.vf || 'f1') : (st.vm || 'm6'); return VOICES.find(v => v[1] === code); };
const voiceNow = () => voiceOf(st.voice === 'f' ? 'f' : 'm');
const speedNow = () => st.speed || 'm';
const AUDIO_BASE = window.__AUDIO_BASE != null ? window.__AUDIO_BASE : /(^|\.)evqlios\.github\.io$/.test(location.hostname) ? 'https://evqlios.github.io/kitayskiy-audio/' : './';
const packUrl = key => new URL(AUDIO_BASE + 'pack2_' + key + '.mp3', location.href).href;
const EXAM_URL = { f: 'assets/a1/mandarin-v8-female.mp3', m: 'assets/a1/mandarin-v8-male.mp3' };

/* Индексы: где в пакете лежит запись и когда звучит каждый знак. Грузятся только для выбранного голоса и скорости. */
const aidx = {};
function needIndex(key){ return aidx[key] || (aidx[key] = getJson(FILES.audio[key], 1, 12000).catch(e => { delete aidx[key]; throw e; })); }
// знак без собственной записи звучит как слово, из которого он взят
const clipId = id => { const c = cById[id]; return c && !c.own && c.rep ? c.rep : id; };

/* Громкость: прибавить n шагов к global_gain каждого кадра. Кадры: MPEG-1/2/2.5, Layer III. */
function mp3Gain(buf, n){
  if(!n) return buf;
  const b = new Uint8Array(buf.slice(0)), BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], SR = [44100, 48000, 32000];
  const bits = (pos, len) => { let v = 0; for(let k = 0; k < len; k++) v = v * 2 + ((b[(pos + k) >> 3] >> (7 - ((pos + k) & 7))) & 1); return v; };
  const put = (pos, v) => { for(let k = 0; k < 8; k++){ const i = (pos + k) >> 3, m = 1 << (7 - ((pos + k) & 7)); if((v >> (7 - k)) & 1) b[i] |= m; else b[i] &= ~m; } };
  let i = 0, frames = 0;
  while(i + 40 < b.length){
    if(b[i] !== 0xFF || (b[i + 1] & 0xE0) !== 0xE0){ i++; continue; }
    const ver = (b[i + 1] >> 3) & 3, layer = (b[i + 1] >> 1) & 3, br = b[i + 2] >> 4, sr = (b[i + 2] >> 2) & 3;
    if(ver === 1 || layer !== 1 || !br || br === 15 || sr === 3){ i++; continue; }
    const v1 = ver === 3, rate = SR[sr] / (v1 ? 1 : ver === 2 ? 2 : 4), len = Math.floor((v1 ? 144 : 72) * (v1 ? BR1 : BR2)[br] * 1000 / rate) + ((b[i + 2] >> 1) & 1);
    const mono = (b[i + 3] >> 6) === 3, ch = mono ? 1 : 2, side = (i + 4 + ((b[i + 1] & 1) ? 0 : 2)) * 8, gr = v1 ? 2 : 1, step = v1 ? 59 : 63, head = v1 ? 9 + (mono ? 5 : 3) + 4 * ch : 8 + (mono ? 1 : 2);
    for(let g = 0; g < gr * ch; g++){ const p = side + head + g * step; if(bits(p, 12)) put(p + 21, Math.max(0, Math.min(255, bits(p + 21, 8) + n))); }
    frames++; i += len;
  }
  return frames ? b.buffer : buf;
}
const volSteps = () => ({ 25: -8, 50: -4, 75: -2, 100: 0 }[soundPrefs.vol]);

/* Клип → адрес blob:. Ключ памяти включает громкость, поэтому при её смене память очищается. */
const clipUrls = new Map(), wholePack = {};      // wholePack: пакеты, для которых сервер не умеет Range, — держим целиком
const CLIPS = 'hz5-clips', PACKS = 'hz5-static';
const cacheOpen = n => (window.caches ? caches.open(n).catch(() => null) : Promise.resolve(null));
async function rawClip(key, id, signal){
  const ix = await needIndex(key), e = ix.o[clipId(id)]; if(!e) throw new Error('noclip');
  const url = e[2] ? new URL(FILES.extra[key], location.href).href : packUrl(key);
  return rawBytes(url, e[0], e[1], signal);
}
async function rawBytes(url, off, len, signal){
  const cache = await cacheOpen(CLIPS), ck = 'https://clip.local/' + encodeURIComponent(url) + '/' + off + '-' + len;
  if(cache){ const hit = await cache.match(ck).catch(() => null); if(hit) return hit.arrayBuffer(); }
  if(wholePack[url]) return (await wholePack[url]).slice(off, off + len);
  const packs = await cacheOpen(PACKS), full = packs && await packs.match(url).catch(() => null);
  if(full){ const bl = await full.blob(); if(bl.size >= off + len) return bl.slice(off, off + len).arrayBuffer(); }
  for(let i = 0; ; i++){
    const ctl = new AbortController(), stop = () => ctl.abort(), t = setTimeout(stop, 9000);
    if(signal){ if(signal.aborted){ clearTimeout(t); throw new DOMException('', 'AbortError'); } signal.addEventListener('abort', stop); }
    try{
      const r = await fetch(url, { headers: { Range: 'bytes=' + off + '-' + (off + len - 1) }, signal: ctl.signal });
      if(r.status === 206){ const b = await r.arrayBuffer(); if(cache) cache.put(ck, new Response(b, { headers: { 'Content-Type': 'audio/mpeg' } })).catch(() => {}); return b; }
      if(!r.ok) throw new Error('http ' + r.status);
      clearTimeout(t); wholePack[url] = r.arrayBuffer(); wholePack[url].catch(() => { delete wholePack[url]; }); return (await wholePack[url]).slice(off, off + len);
    }catch(e){ if(signal && signal.aborted) throw e; if(i >= 1) throw ctl.signal.aborted ? new Error('timeout') : e; await new Promise(z => setTimeout(z, 500)); }
    finally{ clearTimeout(t); if(signal) signal.removeEventListener('abort', stop); }
  }
}
async function clipUrl(k, get, gain){
  const have = clipUrls.get(k); if(have){ clipUrls.delete(k); clipUrls.set(k, have); return have; }
  const u = URL.createObjectURL(new Blob([mp3Gain(await get(), gain)], { type: 'audio/mpeg' })), dup = clipUrls.get(k);
  if(dup){ URL.revokeObjectURL(u); return dup; }
  clipUrls.set(k, u);
  if(clipUrls.size > 60){ const [old, ou] = clipUrls.entries().next().value; if(ou !== player.src){ clipUrls.delete(old); URL.revokeObjectURL(ou); } }
  return u;
}

/* Один элемент <audio>: Safari разрешает звук только тому элементу, который впервые запустили по касанию. */
const player = new Audio(); player.preload = 'auto';
let unlocked = false;
function unlock(){
  if(unlocked) return; unlocked = true;
  if(player.src) return;
  const n = 400, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (o, s) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  player.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); player.play().catch(() => {});
}
['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, once: true }));

const sound = { seq: 0, ctl: null, id: null, state: 'idle', end: null, sys: false };   // state: idle | loading | playing | error | blocked
const soundSubs = new Set();                     // кто перерисовывает кнопки
function setSound(state, id){ sound.state = state; if(id !== undefined) sound.id = id; soundSubs.forEach(f => f(state, sound.id)); }
function stopSound(){
  sound.seq++; if(sound.ctl){ sound.ctl.abort(); sound.ctl = null; }
  try{ player.pause(); }catch(e){} try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){}
  const end = sound.end; sound.end = null; if(end) end();      // тот, кто ждал конца записи («Слушать подряд»), узнаёт об остановке
  if(sound.state !== 'idle') setSound('idle', null);
}
// сколько звучит один проход клипа: ждём окончания или отмены
const playOnce = (url, rate, my) => new Promise((res, rej) => {
  sound.end = res; player.onended = () => res(); player.onerror = () => { if(my === sound.seq) rej(new Error('decode')); };
  player.src = url; player.playbackRate = rate || 1; if('preservesPitch' in player) player.preservesPitch = true;
  const p = player.play(); if(p && p.then) p.then(() => { if(my === sound.seq) setSound('playing'); }, rej);
});
const pause = ms => new Promise(z => setTimeout(z, ms));
/* Проиграть запись. it: {id, text}; o: voice — пол голоса реплики, slow — медленный вариант, rep — сколько раз, exam — запись раздела «Экзамен», rate — темп экзамена.
   Возвращает true, если дослушали до конца. */
async function play(it, o){
  o = o || {}; stopSound();
  const my = sound.seq, ctl = sound.ctl = new AbortController(), v = o.voice ? voiceOf(o.voice) : voiceNow(), sp = o.slow ? 's' : speedNow(), key = v[2] + sp, tag = o.tag || it.id;
  sound.sys = false; sound.key = key; setSound('loading', tag);
  const rep = o.rep || soundPrefs.rep;
  try{
    const g = v[0], url = o.exam ? await clipUrl('a1' + g + it.text, async () => { const e = D.a1idx[g][normHz(it.text)]; if(!e) throw new Error('noclip'); return rawBytes(new URL(EXAM_URL[g], location.href).href, e[0], e[1], ctl.signal); }, volSteps())
      : await clipUrl(key + it.id, () => rawClip(key, it.id, ctl.signal), v[4] + volSteps());
    for(let i = 0; i < rep; i++){ if(i) await pause(450); if(my !== sound.seq) return false; await playOnce(url, o.rate, my); if(my !== sound.seq) return false; }
    setSound('idle', null); return true;
  }catch(e){
    if(my !== sound.seq) return false;                 // отменили новым нажатием. Таймаут сети сюда не относится: ниже читает голос системы
    if(e && e.name === 'NotAllowedError'){ setSound('blocked'); return false; }                 // браузер ждёт касания
    return speakSystem(it.text, v[0], sp, my, o.rate);
  }
}
/* Запасной путь: голос системы. Пол голоса подбираем по имени, если система его сообщает. */
let sysTold = false;
function speakSystem(text, g, sp, my, rate){
  return new Promise(res => {
    sound.end = () => res(false); const fail = m => { if(my === sound.seq) setSound('error'); if(!sysTold){ sysTold = true; toast(m); } res(false); };
    if(!window.speechSynthesis || !text) return fail('Звук не загрузился. Проверь связь и нажми ещё раз.');
    const vs = speechSynthesis.getVoices().filter(x => /^zh/i.test(x.lang) && !/HK|TW/i.test(x.lang)), male = /yunyang|yunjian|yunxi|kangkang|li-?mu|male/i, fem = /xiaoxiao|huihui|yaoyao|ting-?ting|female/i;
    if(!vs.length) return fail('Запись не загрузилась, а китайского голоса в системе нет. Проверь связь и нажми ещё раз.');
    const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; u.voice = vs.find(x => (g === 'm' ? male.test(x.name) && !/female/i.test(x.name) : fem.test(x.name))) || vs[0]; u.rate = rate || { s: 0.6, m: 0.8, n: 1 }[sp]; u.volume = soundPrefs.vol / 100;
    sound.sys = true; if(!sysTold && navigator.onLine === false){ sysTold = true; toast('Нет связи: читает голос телефона.'); }
    u.onstart = () => { if(my === sound.seq) setSound('playing'); }; u.onend = () => { if(my === sound.seq) setSound('idle', null); res(my === sound.seq); }; u.onerror = () => { if(my === sound.seq) setSound('error'); res(false); };
    speechSynthesis.speak(u);
  });
}
// подряд: список {id, text, voice}; onLine(i) — какая строка звучит
async function playAll(list, onLine){
  for(let i = 0; i < list.length; i++){ if(onLine) onLine(i); if(!await play(list[i], { voice: list[i].voice, rep: 1, tag: list[i].tag || list[i].id })) { if(onLine) onLine(-1); return false; } const my = sound.seq; await pause(350); if(my !== sound.seq){ if(onLine) onLine(-1); return false; } }
  if(onLine) onLine(-1); return true;
}
/* Заранее загрузить записи ближайших заданий. На медленной связи и в режиме экономии трафика — не больше одной. */
let preCtl = null;
async function preload(items){
  if(preCtl) preCtl.abort(); const c = preCtl = new AbortController(), net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || '');
  const v = voiceNow(), key = v[2] + speedNow();
  for(const it of items.filter(Boolean).slice(0, slow ? 1 : 4)){ if(c.signal.aborted) return; try{ await clipUrl(key + it.id, () => rawClip(key, it.id, c.signal), v[4] + volSteps()); }catch(e){ if(e && e.name === 'AbortError') return; } }
}
addEventListener('online', () => { sysTold = false; });

/* Скачать голос для занятий без сети: три пакета целиком в кеш, который не чистится при обновлении сайта. */
async function packSaved(v){ const c = await cacheOpen(PACKS); if(!c) return false; for(const s of SPEEDS) if(!await c.match(packUrl(v[2] + s[0])).catch(() => null)) return false; return true; }
async function savePacks(v, onPart){
  const c = await cacheOpen(PACKS); if(!c) throw new Error('нет кеша'); let got = 0;
  for(const s of SPEEDS){
    const u = packUrl(v[2] + s[0]); if(await c.match(u)) { got += v[5] * 1e6 / 3; onPart(got / (v[5] * 1e6)); continue; }
    const r = await fetch(u); if(!r.ok || !r.body) throw new Error('http ' + r.status);
    const rd = r.body.getReader(), parts = [];
    for(;;){ const x = await rd.read(); if(x.done) break; parts.push(x.value); got += x.value.length; onPart(Math.min(0.99, got / (v[5] * 1e6))); }
    await c.put(u, new Response(new Blob(parts, { type: 'audio/mpeg' }), { headers: { 'Content-Type': 'audio/mpeg' } }));
  }
}
async function dropPacks(v){ const c = await cacheOpen(PACKS); if(c) for(const s of SPEEDS) await c.delete(packUrl(v[2] + s[0])); }

/* Подсветка слова, которое сейчас звучит: в индексе записано, в какую сотую секунды начинается каждый знак. */
let hlRaf = 0;
function followText(el, id){
  cancelAnimationFrame(hlRaf); const ws = $$('[data-c]', el); if(!ws.length || sound.sys) return;
  needIndex(sound.key).then(ix => {
    const T = ix.t[clipId(id)], my = sound.seq; if(!T) return;
    let c = 0; const at = ws.map(w => { const a = c; c += +w.dataset.c; return a; }); if(c !== T.length - 1) return;
    const lag = (+lsGet('hz5hlo') || 0) / 1000; let prev = null;
    const tick = () => {
      if(my !== sound.seq || sound.state === 'idle' || sound.state === 'error'){ if(prev) prev.classList.remove('on'); return; }
      const t = (player.currentTime - lag + 0.04) * 100; let k = -1; if(t >= T[0] && t < T[T.length - 1]) for(let i = 0; i < at.length; i++) if(t >= T[at[i]]) k = i;
      const w = k < 0 ? null : ws[k]; if(w !== prev){ if(prev) prev.classList.remove('on'); if(w) w.classList.add('on'); prev = w; }
      hlRaf = requestAnimationFrame(tick);
    };
    tick();
  }).catch(() => {});
}
