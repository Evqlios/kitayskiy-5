/* Произношение: послушай, запиши себя, сравни интонацию; распознавание речи — если браузер умеет. Запись не покидает устройство. */
const SRec = window.SpeechRecognition || window.webkitSpeechRecognition;
const sp = { L: 'started', cur: null };
const spPool = () => { const Ls = sp.L === 'started' ? doneLs() : [+sp.L]; return SENTS.filter(s => !s.dup && Ls.includes(s.L)).concat(WORD_DECK.filter(w => Ls.includes(w.L) && [...w.hz].length > 1)); };
let recStop = null;
const speakView = it => `${sel('L', sp.L, lesOpts([['started', 'Начатые уроки']]), 'Откуда брать фразы')}<div class="wcard" data-hl style="margin-top:20px">${rubyBox(it.hz, 'big-zh')}<p>${esc(it.ru)}</p><p>${sayBtn(sayOf(it), { cls: 'big' })} ${sayBtn(sayOf(it), { slow: true })}</p></div>
  <div class="btns"><button type="button" class="go" id="rb">Записать себя</button>${SRec ? '<button type="button" class="alt" id="sb">Проверить слова</button>' : ''}<button type="button" class="alt" id="nb">Другая фраза</button></div><div id="rr" role="status" style="margin-top:16px"></div><p class="mut sm" style="margin-top:20px">Сравнение интонации приблизительное: оно видит подъёмы и падения голоса, а не отдельные звуки. Запись остаётся на устройстве.${SRec ? ' «Проверить слова» отправляет речь в сервис распознавания браузера, нужен интернет.' : ''}</p>`;
const speakScreen = { course: true, title: () => 'Произношение', view(p){ sp.cur = p.id && byId(p.id) || sp.cur && !p.id && spPool().includes(sp.cur) && sp.cur || shuffle(spPool())[0]; return head('Произношение', 'Послушай диктора, скажи так же и сравни.') + `<div id="sv">${speakView(sp.cur)}</div>`; }, mount(p, el){
  const next = it => { stopSound(); if(recStop) recStop(); sp.cur = it || shuffle(spPool().filter(x => x !== sp.cur))[0] || sp.cur; $('#sv').innerHTML = speakView(sp.cur); };
  wire(el, (k, v) => { sp.L = v; next(); });
  el.addEventListener('click', e => { if(e.target.closest('#nb')) next(); if(e.target.closest('#rb')) record(sp.cur); if(e.target.closest('#sb')) recognize(sp.cur); });
}, leave(){ if(recStop) recStop(); } };
screen('speak', speakScreen); screen('speak/:id', speakScreen);
const sayFail = t => { $('#rr').innerHTML = `<div class="fail"><b>${esc(t)}</b></div>`; };
async function record(it){
  if(recStop) return recStop(); stopSound(); const b = $('#rb'), box = $('#rr'); if(!navigator.mediaDevices || !window.MediaRecorder) return sayFail('Этот браузер не умеет записывать звук.');
  let ms; try{ ms = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }catch(e){ return sayFail(e && /NotAllowed|Security/.test(e.name) ? 'Нет доступа к микрофону. Разреши его в настройках сайта.' : 'Микрофон не найден или занят.'); }
  const parts = [], mr = new MediaRecorder(ms); let gone = false; mr.ondataavailable = e => { if(e.data.size) parts.push(e.data); };
  const t = setTimeout(() => recStop && recStop(), 5000); recStop = () => { recStop = null; clearTimeout(t); gone = !b.isConnected; try{ mr.stop(); }catch(e){} };
  mr.onstop = async () => {
    ms.getTracks().forEach(x => x.stop()); if(gone || !b.isConnected) return; b.textContent = 'Записать ещё раз'; box.innerHTML = '<p>Сравниваю…</p>';
    try{
      const C = window.AudioContext || window.webkitAudioContext, ac = new C(), dec = x => new Promise((r, j) => ac.decodeAudioData(x, r, j)), blob = new Blob(parts, { type: mr.mimeType }), v = voiceNow();
      const me = await dec(await blob.arrayBuffer()), ref = await dec(await rawClip(v[2] + speedNow(), it.id)); ac.close(); const a = f0Contour(f0Track(me.getChannelData(0), me.sampleRate)), r = f0Contour(f0Track(ref.getChannelData(0), ref.sampleRate));
      if(!a) return sayFail('Голоса почти не слышно. Говори ближе к микрофону.'); if(!r) return sayFail('У этой записи слишком мало звонких звуков для сравнения.');
      const s = dtwScore(r, a, 12), all = r.concat(a), lo = Math.min(...all), hi = Math.max(...all), P = c => c.map((y, i) => (i ? 'L' : 'M') + (8 + i * 304 / (c.length - 1)).toFixed(1) + ' ' + (112 - (y - lo) / Math.max(0.5, hi - lo) * 104).toFixed(1)).join(''), u = URL.createObjectURL(blob);
      box.innerHTML = `<h2 style="margin-top:0">${s.pct >= 70 ? 'Интонация близка' : s.pct >= 40 ? 'Местами расходится' : 'Интонация другая'}: ${s.pct} %</h2><svg class="pitch" viewBox="0 0 320 120" fill="none" role="img" aria-label="Кривые высоты голоса: диктор и ты"><path d="${P(r)}" stroke="var(--line)" stroke-width="6" stroke-linecap="round"/><path d="${P(a)}" stroke="var(--blue)" stroke-width="3" stroke-linecap="round"/></svg><p class="sm"><b class="mut">Толстая серая</b> — диктор, <b style="color:var(--blue)">синяя</b> — ты.</p><p><button type="button" class="lnk" id="mine">Послушать себя</button></p>`;
      $('#mine').onclick = () => { stopSound(); player.onended = player.onerror = null; player.src = u; player.playbackRate = 1; player.play().catch(() => {}); };
    }catch(e){ sayFail(e && e.message === 'noclip' ? 'Для этой фразы нет записи диктора.' : 'Не удалось обработать запись.'); }
  };
  mr.start(); b.textContent = 'Стоп'; box.innerHTML = '<p>Говори, запись идёт до пяти секунд.</p>';
}
function recognize(it){
  stopSound(); const r = new SRec(), box = $('#rr'); r.lang = 'zh-CN'; r.maxAlternatives = 3; box.innerHTML = '<p>Слушаю…</p>'; let got = false;
  r.onresult = e => { got = true; const want = [...expectedHz11(it)], best = [...e.results[0]].map(x => onlyHz11(x.transcript)).map(t => [t, lcsMark(want, [...t])]).sort((a, b) => b[1].filter(Boolean).length - a[1].filter(Boolean).length)[0], n = best[1].filter(Boolean).length; if(!box.isConnected) return; box.innerHTML = `<h2 style="margin-top:0">Распознано ${n} из ${want.length}</h2><p class="zh big-zh" lang="zh-CN">${want.map((c, i) => `<span class="${best[1][i] ? 't3' : 't1'}" ${best[1][i] ? '' : 'style="text-decoration:underline"'}>${c}</span>`).join('')}</p><p class="mut sm">Услышано: ${zh(best[0] || '—')}</p>`; };
  r.onerror = e => { got = true; if(box.isConnected) sayFail(e.error === 'not-allowed' ? 'Нет доступа к микрофону.' : e.error === 'no-speech' ? 'Речи не слышно. Попробуй ещё раз.' : 'Распознавание сейчас недоступно.'); }; r.onend = () => { if(!got && box.isConnected) sayFail('Речи не слышно. Попробуй ещё раз.'); }; try{ r.start(); }catch(e){}
}

/* Экзамен А1: 30 устных вопросов на одной странице, у каждого — ответ целиком и пояснение. */
const TIPFIX = { 大学生: 'dàxuéshēng', 中学生: 'zhōngxuéshēng', 我的: 'wǒ de', 你的: 'nǐ de' };
const tipPy = t => { const out = []; for(const x of t.split(/(大学生|中学生|我的|你的)/).filter(Boolean)){ if(TIPFIX[x]){ out.push(TIPFIX[x]); continue; } const s = segHz(x); if(!s.every(q => q[1])) return ''; out.push(...s.map(q => q[1])); } return out.join(' '); };
const tipHtml = t => esc(t).replace(/[\u3400-\u9fff][\u3400-\u9fff，。！？、]*/g, m => { const y = tipPy(m.replace(/[，。！？、]/g, '')); return `<span class="zh" lang="zh-CN">${m}</span>${y ? ` <span class="py">${py(y)}</span>` : ''}`; });
// темп: свой, если его двигали; иначе общая скорость из настроек
const exam = { rate: 1 }, examRate = () => { const r = +lsGet('a1-rate'); return r >= 0.75 && r <= 1.15 ? r : { s: 0.75, m: 0.8, n: 1 }[speedNow()]; };
screen('exam', { course: true, own: true, title: () => 'Экзамен А1', view(){
  let tp = ''; const tps = [...new Set(D.a1.map(c => c.topic))]; exam.rate = examRate(); return head('Экзамен А1', 'Устная часть: 30 вопросов и полные ответы на них. Прочитай вопрос, ответь вслух, потом сверь.')
    + `<label class="lb" for="xr">Темп речи: <output id="xo">${String(exam.rate.toFixed(2)).replace('.', ',')}×</output></label><input type="range" id="xr" min="0.75" max="1.15" step="0.05" value="${exam.rate}" style="width:100%;height:44px;accent-color:var(--blue)">`
    + `<label class="lb">Голос</label>` + sw('ev', st.voice === 'f' ? 'f' : 'm', [['m', 'Мужской'], ['f', 'Женский']], 'Голос') + `<div class="sw"><button type="button" id="xh" aria-pressed="false">Показать все ответы</button></div><nav class="idx" aria-label="Темы вопросов">${tps.map((t, i) => `<a href="#xt${i}">${esc(t)}</a>`).join('')}</nav>` + D.a1.map(c => (c.topic !== tp ? `<h2 id="xt${tps.indexOf(c.topic)}">${esc(tp = c.topic)}</h2>` : '') + `<article class="ex exq" id="x${c.id}"><p class="mut sm">Вопрос ${+c.id}</p><div class="q">${zh(c.question)}${exBtn(c.id + 'q', c.question)}</div><p class="py">${py(c.pinyin)}</p><p>${esc(c.translation)}</p><button type="button" class="lnk xo" aria-expanded="false">Показать ответ</button><div class="xa" style="margin-top:12px" hidden><p class="mut sm">Ответ</p><div class="q">${zh(c.answer)}${exBtn(c.id + 'a', c.answer)}</div><p class="py">${py(c.reading)}</p><p>${esc(c.meaning)}</p><p class="mut" style="margin-top:8px">${tipHtml(c.tip)}</p></div></article>`).join('');
}, mount(p, el){
  const r = $('#xr', el); r.oninput = () => { exam.rate = +r.value; $('#xo').textContent = exam.rate.toFixed(2).replace('.', ',') + '×'; lsSet('a1-rate', String(exam.rate)); $$('[data-say]', el).forEach(b => { sayReg[b.dataset.say][1].rate = exam.rate; }); if(sound.state === 'playing') player.playbackRate = exam.rate; };
  const show = (x, on) => { x.hidden = !on; const b = x.previousElementSibling; b.textContent = on ? 'Скрыть ответ' : 'Показать ответ'; b.setAttribute('aria-expanded', on); };
  $('#xh', el).onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $$('.xa', el).forEach(x => show(x, on)); };
  $('.idx', el).addEventListener('click', e => { const a = e.target.closest('a'); if(a){ e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); } });
  el.addEventListener('click', e => { const b = e.target.closest('.xo'); if(b){ const x = b.nextElementSibling; show(x, x.hidden); } });
  wire(el, (k, v) => { stopSound(); st.voice = v; save(); $$('[data-say]', el).forEach(b => { sayReg[b.dataset.say][1].voice = v; }); });
} });
const exBtn = (id, text) => sayBtn({ id: 'x' + id, text }, { exam: true, rate: exam.rate, voice: st.voice === 'f' ? 'f' : 'm', rep: 1 });
