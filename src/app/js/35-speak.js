/* Говорение: послушай диктора, повтори, сравни. Пять фраз подряд. Запись не покидает устройство.
   Что измеряется на самом деле: «Интонация» — кривая высоты голоса против кривой диктора (17-voice-core); «Слова» — что распознал сервис браузера.
   Звуки и «акцент» код не оценивает, поэтому таких слов на экране нет. */
const SRec = window.SpeechRecognition || window.webkitSpeechRecognition;
const SP_N = 5, sp = { L: 'started', by: 'tone', q: [], i: 0, res: [], one: false };
const spPool = () => { const Ls = sp.L === 'started' ? doneLs() : [+sp.L]; return SENTS.filter(s => !s.dup && Ls.includes(s.L)).concat(WORD_DECK.filter(w => Ls.includes(w.L) && [...w.hz].length > 1)); };
const spNew = () => { sp.q = shuffle(spPool()).slice(0, SP_N); sp.i = 0; sp.res = []; sp.one = false; };
let recStop = null;
const itPy = it => it.tokens ? py(it.py) : pyW(it);
/* Состояния кнопки: idle ждёт, play звучит диктор, rec запись, work обработка. Итог показываем отдельно, под кнопкой. */
const MIC_T = { idle: 'Нажми, чтобы говорить', play: 'Слушай диктора', rec: 'Говори. Нажми, когда закончишь', hear: 'Слушаю', work: 'Сравниваю' };
function mic(state, t){ const b = $('#rb'); if(!b) return; b.dataset.st = state; b.setAttribute('aria-label', state === 'rec' ? 'Остановить запись' : 'Говорить'); b.disabled = state === 'work'; $('#rt').textContent = t || MIC_T[state]; if(state !== 'rec') $$('.rg', b).forEach(x => { x.style.transform = ''; }); }
soundSubs.add(s => { const b = $('#rb'); if(b && (b.dataset.st === 'idle' || b.dataset.st === 'play')) mic(s === 'playing' && sound.id !== 'mine' ? 'play' : 'idle', b.dataset.t); });
const speakView = it => `<div class="cond" data-hl><h1 class="ask s" tabindex="-1">${dotted('Повтори фразу')}</h1>${bigZh(it.hz)}<p class="py fp hp">${itPy(it)}</p><p class="fr">${esc(it.ru)}</p>${player1(sayOf(it))}</div>
  <div class="mbox"><button type="button" class="mic" id="rb" data-st="idle" aria-label="Говорить"><span class="rg"></span><span class="rg"></span>${SVG.mic}</button><p class="mt" id="rt" role="status">${MIC_T.idle}</p></div><div id="rr" role="status"></div>`;
const speakScreen = { bare: true, wide: true, course: true, cls: 'task spk', title: () => 'Говорение', view(p){
  const one = p.id && byId(p.id); if(p.id && !one){ go('#/speak', true); return null; }
  if(one){ sp.q = [one]; sp.i = 0; sp.res = []; sp.one = true; } else if(sp.one || !sp.q.length || sp.i >= sp.q.length) spNew();
  return topBar(one ? '#/word/' + one.id : '#/practice', one ? 'К слову' : 'Практика', { py: true }) + `<div class="sheet pyx" id="sheet"></div>
    <div class="dn"><button type="button" class="alt" id="nb">Пропустить</button></div>
    <details class="more opt"><summary><b>Что проверять и откуда фразы</b></summary>${SRec ? `<label class="lb">Что проверять</label>${sw('by', sp.by, [['tone', 'Интонация'], ['words', 'Слова']], 'Что проверять')}` : ''}${one ? '' : sel('L', sp.L, lesOpts([['started', 'Начатые уроки']]), 'Откуда брать фразы')}<p class="mut sm">Интонация сравнивается приблизительно: видны подъёмы и падения голоса, а не отдельные звуки. Запись остаётся на устройстве.${SRec ? ' «Слова» отправляют речь в сервис распознавания браузера, нужен интернет.' : ''}</p></details>${scene(1, true)}`;
}, mount(p, el){
  if(!$('#sheet', el)) return;
  const draw = () => {
    stopSound(); if(recStop) recStop(); const it = sp.q[sp.i], n = sp.q.length;
    if(!it){ segs(1, 1); $('#tn').textContent = ''; const done = sp.res.filter(Boolean); $('#sheet').innerHTML = `<div class="cond"><h1 class="ask s" tabindex="-1">${dotted(done.length ? 'Пять фраз' : 'Фразы пропущены')}</h1><p class="fr">${done.length ? `Записано ${done.length} из ${n}. Процент показывает, насколько твоя кривая голоса похожа на кривую диктора.` : 'Ни одной записи в этот раз.'}</p></div><ul class="sres">${sp.q.map((x, i) => `<li>${zh(x.hz)}<span>${esc(x.ru)}</span><b>${sp.res[i] || '—'}</b></li>`).join('')}</ul>`; $('.dn', el).innerHTML = `<a class="alt" href="#/practice">К практике</a><button type="button" class="go" id="ng">Ещё пять${SVG.ar}</button>`; if(done.length){ sfx('win'); markDay('speak'); } return; }
    if(sp.one){ $('#tn').textContent = ''; segs(0, 0); } else prog(sp.i, n);
    $('#sheet').innerHTML = speakView(it); $('.dn', el).innerHTML = sp.one ? '' : '<button type="button" class="alt" id="nb">Пропустить</button>'; pySync(el); saySync(); plrInit(el); preload(sp.q.slice(sp.i, sp.i + 3).map(sayOf));
    if(autoOn()) play(sayOf(it));
  };
  wire(el, (k, v) => { if(k === 'by'){ sp.by = v; $('#rr').innerHTML = ''; mic('idle'); return; } sp.L = v; spNew(); draw(); });
  el.addEventListener('click', e => {
    if(e.target.closest('#nb')){ sp.i++; draw(); } if(e.target.closest('#ng')){ spNew(); draw(); }
    if(e.target.closest('#rb')){ const it = sp.q[sp.i]; if(recStop) return recStop(); sp.by === 'words' && SRec ? recognize(it) : record(it); }
  });
  draw();
}, leave(){ if(recStop) recStop(); if(sp.i >= sp.q.length) sp.q = []; } };
screen('speak', speakScreen); screen('speak/:id', speakScreen);
// итог попытки: good верно, part частично, bad расходится
function spDone(kind, title, body, score){
  sp.res[sp.i] = score; $('#rr').innerHTML = `<div class="note ${kind === 'good' ? '' : kind === 'part' ? 'p' : 'f'}"><b>${title}</b>${body}</div>`; mic('idle', 'Нажми, чтобы повторить'); $('#rb').dataset.t = 'Нажми, чтобы повторить';
  if(!sp.one) $('.dn').innerHTML = `<button type="button" class="go" id="nb">${sp.i + 1 < sp.q.length ? 'Дальше' : 'Итог'}${SVG.ar}</button>`;
  $('#rr').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
}
const sayFail = (t, p) => { mic('idle'); $('#rr').innerHTML = `<div class="note f"><b>${esc(t)}</b>${p ? `<p>${esc(p)}</p>` : ''}</div>`; $('#rr').scrollIntoView({ block: 'nearest' }); };
/* Кольца вокруг микрофона растут от настоящей громкости: берём её из потока микрофона, пока идёт запись. */
function rings(ms){
  if(calm.matches) return () => {}; let ac, raf = 0; const rg = $$('#rb .rg');
  try{ const C = window.AudioContext || window.webkitAudioContext; ac = new C(); if(ac.state === 'suspended') ac.resume(); const an = ac.createAnalyser(), buf = new Float32Array(1024); an.fftSize = 1024; ac.createMediaStreamSource(ms).connect(an); let v = 0;
    const tick = () => { an.getFloatTimeDomainData(buf); let s = 0; for(const x of buf) s += x * x; const r = Math.min(1, Math.sqrt(s / buf.length) * 7); v += (r - v) * 0.35; rg.forEach((x, i) => { x.style.transform = `scale(${(1 + v * (0.18 + i * 0.2)).toFixed(3)})`; }); raf = requestAnimationFrame(tick); }; tick();
  }catch(e){} return () => { cancelAnimationFrame(raf); try{ ac.close(); }catch(e){} };
}
async function record(it){
  stopSound(); const b = $('#rb'); $('#rr').innerHTML = ''; if(!navigator.mediaDevices || !window.MediaRecorder) return sayFail('Этот браузер не умеет записывать звук', 'Открой сайт в Chrome или Safari.');
  let ms; try{ ms = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }catch(e){ return !b.isConnected ? 0 : e && /NotAllowed|Security/.test(e.name) ? sayFail('Нет доступа к микрофону', 'Разреши его в настройках сайта: значок слева от адреса, «Микрофон», «Разрешить».') : sayFail('Микрофон не найден или занят', 'Закрой другие программы с записью звука и нажми ещё раз.'); }
  if(!b.isConnected) return ms.getTracks().forEach(x => x.stop());
  const parts = [], mr = new MediaRecorder(ms), off = rings(ms); let gone = false; mr.ondataavailable = e => { if(e.data.size) parts.push(e.data); };
  const t = setTimeout(() => recStop && recStop(), 5000); recStop = () => { recStop = null; clearTimeout(t); off(); gone = !b.isConnected; try{ mr.stop(); }catch(e){} };
  mr.onstop = async () => {
    ms.getTracks().forEach(x => x.stop()); if(gone || !b.isConnected) return; mic('work');
    try{
      const C = window.AudioContext || window.webkitAudioContext, ac = new C(), dec = x => new Promise((r, j) => ac.decodeAudioData(x, r, j)), blob = new Blob(parts, { type: mr.mimeType }), v = voiceNow();
      const me = await dec(await blob.arrayBuffer()), ref = await dec(await rawClip(v[2] + speedNow(), it.id)); ac.close(); if(!b.isConnected) return; const a = f0Contour(f0Track(me.getChannelData(0), me.sampleRate)), r = f0Contour(f0Track(ref.getChannelData(0), ref.sampleRate));
      if(!a) return sayFail('Голоса почти не слышно', 'Говори ближе к микрофону.'); if(!r) return sayFail('Здесь интонацию не сравнить', 'В записи диктора слишком мало звонких звуков.');
      const s = dtwScore(r, a, 12), all = r.concat(a), lo = Math.min(...all), hi = Math.max(...all), P = c => c.map((y, i) => (i ? 'L' : 'M') + (8 + i * 304 / (c.length - 1)).toFixed(1) + ' ' + (92 - (y - lo) / Math.max(0.5, hi - lo) * 84).toFixed(1)).join(''), u = URL.createObjectURL(blob);
      spDone(s.pct >= 70 ? 'good' : s.pct >= 40 ? 'part' : 'bad', `${s.pct >= 70 ? 'Интонация близка' : s.pct >= 40 ? 'Местами расходится' : 'Интонация другая'}: ${s.pct}%`, `<svg class="pitch" viewBox="0 0 320 100" fill="none" role="img" aria-label="Кривые высоты голоса: диктор и ты"><path class="c1" d="${P(r)}"/><path class="c2" d="${P(a)}"/></svg><p class="lg"><span class="c1">диктор</span><span class="c2">ты</span><button type="button" class="lnk" id="mine">Послушать себя</button></p>`, s.pct + '%');
      $('#mine').onclick = () => { stopSound(); player.onended = player.onerror = null; player.src = u; player.playbackRate = 1; player.play().catch(() => {}); };
    }catch(e){ if(b.isConnected) sayFail(e && e.message === 'noclip' ? 'Для этой фразы нет записи диктора' : 'Не удалось обработать запись', 'Попробуй ещё раз.'); }
  };
  mr.start(); mic('rec');
}
function recognize(it){
  stopSound(); const r = new SRec(), b = $('#rb'); r.lang = 'zh-CN'; r.maxAlternatives = 3; $('#rr').innerHTML = ''; mic('hear'); let got = false;
  recStop = () => { recStop = null; try{ r.stop(); }catch(e){} };
  r.onresult = e => { got = true; recStop = null; const want = [...expectedHz11(it)], best = [...e.results[0]].map(x => onlyHz11(x.transcript)).map(t => [t, lcsMark(want, [...t])]).sort((a, b) => b[1].filter(Boolean).length - a[1].filter(Boolean).length)[0], n = best[1].filter(Boolean).length; if(!b.isConnected) return;
    spDone(n === want.length ? 'good' : n ? 'part' : 'bad', n === want.length ? 'Все слова распознаны' : `Распознано ${count(n, 'знак', 'знака', 'знаков')} из ${want.length}`, `<p class="zh big-zh" lang="zh-CN">${want.map((c, i) => best[1][i] ? c : `<u>${c}</u>`).join('')}</p><p class="sm">Сервис услышал: ${zh(best[0] || '—')}</p>`, n + ' из ' + want.length); };
  r.onerror = e => { got = true; recStop = null; if(b.isConnected) e.error === 'not-allowed' || e.error === 'service-not-allowed' ? sayFail('Нет доступа к микрофону', 'Разреши его в настройках сайта.') : e.error === 'no-speech' ? sayFail('Речи не слышно', 'Попробуй ещё раз, ближе к микрофону.') : sayFail('Распознавание сейчас недоступно', 'Проверь связь или переключись на «Интонацию»: она работает без сети.'); }; r.onend = () => { recStop = null; if(!got && b.isConnected) sayFail('Речи не слышно', 'Попробуй ещё раз.'); }; try{ r.start(); }catch(e){}
}

/* Экзамен А1: 30 устных вопросов по темам, у каждого — ответ целиком и пояснение. На широком экране темы и темп стоят слева и не уезжают. */
const TIPFIX = { 大学生: 'dàxuéshēng', 中学生: 'zhōngxuéshēng', 我的: 'wǒ de', 你的: 'nǐ de' };
const tipPy = t => { const out = []; for(const x of t.split(/(大学生|中学生|我的|你的)/).filter(Boolean)){ if(TIPFIX[x]){ out.push(TIPFIX[x]); continue; } const s = segHz(x); if(!s.every(q => q[1])) return ''; out.push(...s.map(q => q[1])); } return out.join(' '); };
const tipHtml = t => esc(t).replace(/[\u3400-\u9fff][\u3400-\u9fff，。！？、]*/g, m => { const y = tipPy(m.replace(/[，。！？、]/g, '')); return `<span class="zh" lang="zh-CN">${m}</span>${y ? ` <span class="py">${py(y)}</span>` : ''}`; });
// темп: свой, если его двигали; иначе общая скорость из настроек
const exam = { rate: 1 }, examRate = () => { const r = +lsGet('a1-rate'); return r >= 0.75 && r <= 1.15 ? r : { s: 0.75, m: 0.8, n: 1 }[speedNow()]; };
screen('exam', { wide: true, course: true, own: true, title: () => 'Экзамен А1', view(){
  let tp = ''; const tps = [...new Set(D.a1.map(c => c.topic))]; exam.rate = examRate(); return head('Экзамен А1', 'Устная часть: 30 вопросов и полные ответы на них. Прочитай вопрос, ответь вслух, потом сверь.')
    + `<div class="pg rev"><aside class="sd"><nav class="idx" aria-label="Темы вопросов">${tps.map((t, i) => `<a href="#xt${i}">${esc(t)}</a>`).join('')}</nav><label class="lb">Голос</label>${sw('ev', st.voice === 'f' ? 'f' : 'm', [['m', 'Мужской'], ['f', 'Женский']], 'Голос')}
      <label class="lb" for="xr">Темп речи: <output id="xo">${String(exam.rate.toFixed(2)).replace('.', ',')}×</output></label><input type="range" id="xr" min="0.75" max="1.15" step="0.05" value="${exam.rate}"><button type="button" class="alt wide" id="xh" aria-pressed="false">Показать все ответы</button></aside>
      <div class="mn">` + D.a1.map(c => (c.topic !== tp ? `<h2 id="xt${tps.indexOf(c.topic)}">${esc(tp = c.topic)}</h2>` : '') + `<article class="exq" id="x${c.id}"><span class="n num">${c.id}</span><div><div class="q">${zh(c.question)}${exBtn(c.id + 'q', c.question)}</div><p class="py">${py(c.pinyin)}</p><p class="mut">${esc(c.translation)}</p><button type="button" class="lnk xo" aria-expanded="false">Показать ответ</button><div class="xa" hidden><div class="q">${zh(c.answer)}${exBtn(c.id + 'a', c.answer)}</div><p class="py">${py(c.reading)}</p><p>${esc(c.meaning)}</p><p class="mut sm">${tipHtml(c.tip)}</p></div></div></article>`).join('') + '</div></div>';
}, mount(p, el){
  const r = $('#xr', el); r.oninput = () => { exam.rate = +r.value; $('#xo').textContent = exam.rate.toFixed(2).replace('.', ',') + '×'; lsSet('a1-rate', String(exam.rate)); $$('[data-say]', el).forEach(b => { sayReg[b.dataset.say][1].rate = exam.rate; }); if(sound.state === 'playing') player.playbackRate = exam.rate; };
  const show = (x, on) => { x.hidden = !on; const b = x.previousElementSibling; b.textContent = on ? 'Скрыть ответ' : 'Показать ответ'; b.setAttribute('aria-expanded', on); };
  $('#xh', el).onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $$('.xa', el).forEach(x => show(x, on)); e.currentTarget.textContent = on ? 'Скрыть все ответы' : 'Показать все ответы'; };
  $('.idx', el).addEventListener('click', e => { const a = e.target.closest('a'); if(a){ e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); } });
  el.addEventListener('click', e => { const b = e.target.closest('.xo'); if(b){ const x = b.nextElementSibling; show(x, x.hidden); } });
  wire(el, (k, v) => { stopSound(); st.voice = v; save(); $$('[data-say]', el).forEach(b => { sayReg[b.dataset.say][1].voice = v; }); });
} });
const exBtn = (id, text) => sayBtn({ id: 'x' + id, text }, { exam: true, rate: exam.rate, voice: st.voice === 'f' ? 'f' : 'm', rep: 1 });
