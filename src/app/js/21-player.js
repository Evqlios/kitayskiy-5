/* Части экрана задания: верхняя строка с отрезками прогресса, скалы в углах и чёрный проигрыватель с волной.
   Волна настоящая: запись декодируется, высота столбика — громкость этого куска. Звук по-прежнему запускает только play(). */
SVG.play = svg('<path d="M7 4.500v15l12.500-7.500z" fill="currentColor"/>', 'i1'); SVG.halt = svg('<path d="M6.500 6.500h11v11h-11z" fill="currentColor"/>', 'i2');
SVG.mic = svg('<path d="M20 5a8 8 0 0 0-8 8v14a8 8 0 0 0 16 0V13a8 8 0 0 0-8-8zM5 25v2a15 15 0 0 0 30 0v-2M20 42v8M12 51h16"/>', '', '0 0 40 56');

/* ---- верхняя строка: назад, прогресс, пиньинь ---- */
// переключатель пиньиня; onPy(включён ли) вызывается после смены
const pyTgl = () => `<button type="button" class="pyt" role="switch" aria-checked="${!noPy()}" data-pyt><span>Пиньинь</span><i></i></button>`;
const topBar = (href, name, o) => { o = o || {}; return `<div class="tb"><a class="back" href="${href}" ${o.id ? `id="${o.id}"` : ''}>${SVG.back}<span>${name}</span></a><div class="pgr"><span class="sg" id="sg"></span><span id="tn" class="num"></span></div><div class="rt">${o.py ? pyTgl() : ''}${o.right || ''}</div></div>`; };
// отрезки: по одному на задание, до 24; если заданий больше — одна сплошная полоса
function segs(done, total){
  const b = $('#sg'); if(!b) return; const many = total > 24, n = many ? 1 : total; b.hidden = !total;
  if(b.children.length !== n || b.dataset.n !== String(total)){ b.dataset.n = total; b.innerHTML = '<i><b></b></i>'.repeat(n); }
  $$('b', b).forEach((x, i) => { x.style.transform = `scaleX(${many ? done / total : i < done ? 1 : 0})`; });
}
const prog = (i, n) => { $('#tn').textContent = Math.min(i + 1, n) + ' из ' + n; segs(i, n); };
/* Скалы и беседка по нижним углам. На телефоне места под них нет: там рисунки грузим только на просторных экранах (big). */
const scene = (n, big) => bigArt.matches || big ? `<div class="scn ${big ? 'big' : ''}" aria-hidden="true">${art(n % 2 ? 'cliff' : 'cliff2', 'l')}${art('pavilion', 'r')}</div>` : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pyt]'); if(!b) return;
  setPinyin(noPy()); pySync(b.closest('main') || document);
});
function pySync(el){ const off = noPy(); $$('[data-pyt]', el).forEach(b => b.setAttribute('aria-checked', !off)); $$('.pyx', el).forEach(x => x.classList.toggle('nopy', off)); $$('.pyx .zh', el).forEach(x => { if($('ruby', x)) x.classList.toggle('nopy', off); }); }

/* ---- проигрыватель ---- */
const spLabel = () => SPEEDS.find(s => s[0] === speedNow())[2], clock = s => Math.floor(s / 60) + ':' + p2(Math.floor(s % 60));
const player1 = (it, o) => { o = o || {}; const n = bigArt.matches ? 60 : 32; return `<div class="plr" data-plr>${sayBtn(it, Object.assign({ cls: 'pl', icon: SVG.play + SVG.halt }, o))}<span class="wv" aria-hidden="true">${'<i></i>'.repeat(n)}</span><span class="tm num" aria-hidden="true"></span><button type="button" class="spd" data-spd aria-label="Скорость речи ${spLabel()}, сменить">${spLabel()}</button></div>`; };
const waves = new Map();                          // ключ записи → { a: громкость по отрезкам 0…1, d: длина в секундах }
async function waveOf(key, v, it, n){
  const k = key + it.id + '|' + n; if(waves.has(k)) return waves.get(k);
  const url = await clipUrl(key + it.id, () => rawClip(key, it.id), v[4] + volSteps()), C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const buf = await new Promise(async (r, j) => new C(1, 1, 44100).decodeAudioData(await (await fetch(url)).arrayBuffer(), r, j)), x = buf.getChannelData(0), step = x.length / n, a = [];
  for(let i = 0; i < n; i++){ let s = 0, m = 0; for(let j = Math.floor(i * step); j < Math.floor((i + 1) * step); j += 4){ s += x[j] * x[j]; m++; } a.push(Math.sqrt(s / Math.max(1, m))); }
  const top = Math.max(...a) || 1, w = { a: a.map(q => q / top), d: buf.duration }; waves.set(k, w); if(waves.size > 80) waves.delete(waves.keys().next().value); return w;
}
/* Волну рисуем после того, как запись уже пошла: иначе один и тот же кусок скачался бы дважды. */
async function plrLoad(p){
  const b = $('[data-say]', p), [it, o] = sayReg[b.dataset.say] || [], bars = $$('.wv i', p); if(!it) return;
  for(let i = 0; i < 40 && sound.state === 'loading'; i++) await pause(100);
  if(!p.isConnected) return; const v = o.voice ? voiceOf(o.voice) : voiceNow(), key = v[2] + speedNow();
  try{ const w = await waveOf(key, v, it, bars.length); if(!p.isConnected || key !== v[2] + speedNow()) return; p.dataset.d = w.d; bars.forEach((x, i) => { x.style.height = Math.round(8 + 92 * w.a[i]) + '%'; }); p.classList.add('on1'); $('.tm', p).textContent = clock(Math.max(1, Math.round(w.d))); }
  catch(e){ p.classList.remove('on1'); $('.tm', p).textContent = ''; }     // записи нет: читает голос системы, волны и времени не показываем
}
const plrInit = el => $$('[data-plr]', el).forEach(p => plrLoad(p));
let plrRaf = 0;
soundSubs.add(state => {
  cancelAnimationFrame(plrRaf); const all = $$('[data-plr]'); if(!all.length) return;
  const paint = (p, k) => { const bars = $$('.wv i', p), n = Math.round(k * bars.length); bars.forEach((x, i) => x.classList.toggle('p', i < n)); if(p.dataset.d) $('.tm', p).textContent = clock(k ? Math.min(+p.dataset.d, player.currentTime) : Math.max(1, Math.round(+p.dataset.d))); };
  const cur = all.find(p => $('[data-say]', p).dataset.tag === sound.id); all.forEach(p => { if(p !== cur || state !== 'playing') paint(p, 0); });
  if(!cur || state !== 'playing' || sound.sys) return; const my = sound.seq;
  const tick = () => { if(my !== sound.seq || sound.state !== 'playing' || !cur.isConnected) return; const d = player.duration; if(d) paint(cur, Math.min(1, player.currentTime / d)); plrRaf = requestAnimationFrame(tick); }; tick();
});
// скорость: по кругу 0,8 → 0,6 → 1. Это та же настройка, что в «Настройках»
document.addEventListener('click', e => {
  const b = e.target.closest('[data-spd]'); if(!b) return; const p = b.closest('[data-plr]');
  st.speed = { m: 's', s: 'n', n: 'm' }[speedNow()]; save(); $$('[data-spd]').forEach(x => { x.textContent = spLabel(); x.setAttribute('aria-label', `Скорость речи ${spLabel()}, сменить`); });
  stopSound(); $('[data-say]', p).click(); plrInit(main);
});
/* Крупная китайская фраза. --n: сколько знаков в строке, по нему CSS подбирает кегль, чтобы строка заняла ширину экрана.
   data-c у каждого слова нужен подсветке во время звука. */
const bigZh = (t, tag, cls) => { const n = [...String(t)].length, k = n > 9 ? Math.ceil(n / 2) + 1 : Math.max(n, 2); return `<${tag || 'p'} class="fz zh ${cls || ''}" lang="zh-CN" style="--n:${k};--m:${Math.max(n, 2)}">${segHz(t).map(([x]) => HZ_RE.test(x) ? `<span data-c="${[...x].length}">${esc(x)}</span>` : esc(x)).join('')}</${tag || 'p'}>`; };
