// сдвиг подсветки, мс (ползунок в «Статистике»): + = позже, − = раньше. Хранится на устройстве (у наушников Bluetooth задержка своя).
const hlOffset11 = () => { try{ return (+localStorage.getItem('hz5hlo') || 0) / 1000; }catch(e){ return 0; } };
function hlStart14(id, text, sp){
  hlStop11();
  const target = target11(id, text); if(!target) return;
  const car = pick11(target); if(!car) return;
  const U = units11(car, target), total = U.reduce((s, u) => s + u.w, 0);
  const T = ATIM[sp] && ATIM[sp][id];
  let tm = null;
  if(T && T.length > 1){ const t0 = T[0] / 100, t1 = T[T.length - 1] / 100; tm = U.map(u => T.length - 1 === total ? T[u.c0] / 100 : t0 + (t1 - t0) * u.c0 / total); tm.end = t1; }
  const H = { car, U, total, tm, t0: performance.now(), est: Math.max(0.8, total * 0.34 / (SPD[curSpeed()] || 1)), k: -2, aud: null, tts0: 0, bk: undefined, btn: null, raf: 0, to: 0, seq: 0 };
  HL11 = H;
  if(car.el) car.el.classList.add('hl-live');
  if(LC11 && performance.now() - LC11.time < 900 && LC11.t && LC11.t.closest){          // кнопка, по которой нажали, «звучит»
    const b = LC11.t.closest('button.play, button.pl, button[data-say], #snd, #pall, #dp, #t10p, #t10all'); if(b){ H.btn = b; b.classList.add('spk-on'); }
  }
  try{
    if(car.el){ const r = car.el.getBoundingClientRect(); if(r.height && (r.top < 70 || r.bottom > innerHeight - 110)) car.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }catch(e){}
  // какое слово звучит в момент t (сек от начала записи)
  const kAt = t => { if(t < tm[0]) return -1; if(t >= tm.end) return U.length; for(let i = U.length - 1; i >= 0; i--) if(t >= tm[i]) return i; return -1; };
  const kFrac = p => { const q = Math.min(1, p * 1.03) * total; let acc = 0; for(let i = 0; i < U.length; i++){ acc += U[i].w; if(q < acc) return i; } return U.length; };
  const tick = () => {
    if(HL11 !== H) return;
    if(H.seq && H.seq !== playSeq){ hlStop11(); return; }                    // нажали другое / остановили
    let k = -2, fin = false;                                                  // -2 — нет данных
    const a = curAudio;
    if(a && !a.paused && !a.ended){
      H.aud = a;
      if(H.tm) k = kAt(a.currentTime - hlOffset11() + 0.04);                  // по таблице времён (+40 мс: слово загорается чуть раньше звука)
      else { const d = isFinite(a.duration) && a.duration > 0 ? a.duration : H.est; k = kFrac(a.currentTime / d); }
    } else if(H.aud && (H.aud.ended || H.aud.paused)){ fin = true; }
    else if(!H.aud){
      let sp2 = false; try{ sp2 = speechSynthesis.speaking; }catch(e){}
      if(sp2){
        if(H.bk !== undefined) k = H.bk;                                      // голос системы прислал границу слова
        else { if(!H.tts0) H.tts0 = performance.now(); k = kFrac((performance.now() - H.tts0) / 1000 / H.est); }
      } else if(performance.now() - H.t0 > 4000){ hlStop11(); return; }       // ничего не зазвучало
    }
    if(fin) k = U.length;
    if(k !== -2 && k !== H.k){ H.k = k; hlShow11(car, U, k); }
    if(fin){ H.to = setTimeout(() => { if(HL11 === H) hlStop11(); }, 350); return; }
    H.raf = requestAnimationFrame(tick);
  };
  H.raf = requestAnimationFrame(tick);
  return H;
}
// голос системы: если браузер присылает границы слов — подсвечиваем по ним
try{
  const sp0 = speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak = u => {
    try{ u.onboundary = e => { const H = HL11; if(!H || H.aud || e.charIndex == null) return; const ci = onlyHz11(String(u.text).slice(0, e.charIndex)).length; const i = H.U.findIndex(x => x.c1 > ci); if(i >= 0) H.bk = i; }; }catch(e){}
    return sp0(u);
  };
}catch(e){}
// все воспроизведения идут через tryPlay (кнопки, цепочка «слушать всё», автозвук)
function tryPlay(c, k, text, onend){
  const cur = c && c[k] ? c[k] : ['', ''];
  const H = hlStart11(cur[1], text, cur[0]);
  const r = tryPlay11.apply(this, arguments);
  if(H && HL11 === H) H.seq = playSeq;
  return r;
}
function stopAll17(){ hlStop11(); return stopAll11.apply(this, arguments); }

// нажали кнопку звука — запоминаем (для подсветки нужной строки и «звучащей» кнопки), даём отклик нажатия
const SPKBTN11 = 'button.play, button.pl, button[data-say], #snd, #pall, #dp, #t10p, #t10all';
document.addEventListener('click', e => {
  LC11 = { t: e.target, time: performance.now() };
  const b = e.target.closest && e.target.closest(SPKBTN11);
  if(b){ b.classList.remove('spk-tap'); void b.offsetWidth; b.classList.add('spk-tap'); setTimeout(() => b.classList.remove('spk-tap'), 350); }
}, true);

// озвучка по тексту: фраза → слово → знак → голос системы
function speakHz(text){
  const t = String(text).replace(/[，。！？、\s]/g, '');
  if([...t].length === 1 && !wByHz[t] && cByHz[t]) return playItem(cByHz[t]);
  return speakHz8(text);
}
// тап по иероглифу, фразе или карточке
const NOSPEAK11 = 'button, input, textarea, select, a, summary, label, .opt, .tok, .tile, .tk, .srow, .zone, .seg, [data-open], [data-nospeak], #sheet .row';
document.addEventListener('click', e => {
  const t = e.target; if(!t || !t.closest || e.defaultPrevented) return;
  if(t.closest(NOSPEAK11)) return;
  try{ if(window.getSelection && String(getSelection()).length > 0) return; }catch(err){}
  let el = t.closest(HLSEL11);
  if(!el){                                                                  // тап по пустому месту карточки → её главный иероглиф
    const card = t.closest('.card, .t10line'); if(!card) return;
    el = [...card.querySelectorAll(HLSEL11)].find(x => visible11(x) && scan11(x).length);
  }
  if(!el) return;
  const pts = scan11(el); if(!pts.length) return;
  const text = pts.map(p => p.c).join('');
  manualT = performance.now();                                              // «нажал сам» — звук играет даже при выключенном автозвуке
  HLPREF11 = { el, t: performance.now() };
  el.classList.remove('hz-tap'); void el.offsetWidth; el.classList.add('hz-tap'); setTimeout(() => el.classList.remove('hz-tap'), 450);
  speakHz(text);
}, false);

