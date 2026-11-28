/* ===== запись голоса ученика и сравнение интонации (запрос владельца 28.11) =====
   Работает в любом браузере с микрофоном (не нужно распознавание речи, которого нет в Safari и Firefox): ученик записывает слово или фразу,
   сайт находит высоту голоса (F0) у эталона и у записи, строит две кривые в полутонах и сравнивает их по форме.
   Сравниваются именно ФОРМЫ кривых (подъём, падение, провал), а не абсолютная высота: мужской эталон и женский голос ученика сравнимы.
   Это приблизительная оценка интонации, а не проверка произношения слогов; она не пишется в прогресс. Всё считается на устройстве, запись никуда не уходит.
   Шаги: 1) убрать сдвиг и взять 30-мс окна каждые 10 мс; 2) в каждом окне найти период по автокорреляции (70–400 Гц, порог 0,5, тихие окна отбросить);
   3) в полутоны 12·log2(F0), минус медиана, деление на размах-σ (не меньше 1,5 полутона); 4) собрать только звонкие окна и привести к 60 точкам;
   5) DTW (допуск ±12 точек) → средняя разность d в σ; процент = 100 · (1 − d / 1,2), не меньше 0.
   Пример: d = 0,3 → 100 · (1 − 0,3 / 1,2) = 75%. */
function f0Track(x, sr){
  const dec = Math.max(1, Math.round(sr / 11025)), n = Math.floor(x.length / dec), y = new Float32Array(n);
  for(let i = 0; i < n; i++){ let a = 0; for(let k = 0; k < dec; k++) a += x[i * dec + k]; y[i] = a / dec; }
  const r = sr / dec, win = Math.round(r * 0.03), hop = Math.round(r * 0.01), lo = Math.floor(r / 400), hi = Math.min(Math.ceil(r / 70), win - 1);
  let peak = 0; for(let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(y[i]));
  const out = [], gate = Math.max(0.01, peak * 0.08);
  for(let st0 = 0; st0 + win + hi <= n || st0 + 2 * win <= n; st0 += hop){
    let e0 = 0; for(let i = 0; i < win; i++) e0 += y[st0 + i] * y[st0 + i];
    if(Math.sqrt(e0 / win) < gate){ out.push(0); continue; }
    const ac = []; let best = 0;
    for(let l = lo; l <= hi && st0 + win + l <= n; l++){
      let c = 0, e1 = 0; for(let i = 0; i < win; i++){ const b = y[st0 + i + l]; c += y[st0 + i] * b; e1 += b * b; }
      const v = c / (Math.sqrt(e0 * e1) || 1); ac.push(v); if(v > best) best = v;
    }
    // самый короткий период, почти не уступающий лучшему (иначе кратный лаг 2T даёт «октаву вниз»): локальный максимум не ниже 0,9 от лучшего
    let bl = 0; for(let k = 1; k < ac.length - 1; k++){ if(ac[k] >= 0.9 * best && ac[k] >= ac[k - 1] && ac[k] >= ac[k + 1]){ bl = lo + k; break; } }
    out.push(best >= 0.5 && bl ? r / bl : 0);
  }
  return out;
}
function f0Contour(f0, N){
  N = N || 60; const v = f0.filter(f => f > 0); if(v.length < 8) return null;
  let s = v.map(f => 12 * Math.log2(f));
  s = s.map((_, i) => { const w = s.slice(Math.max(0, i - 2), i + 3).sort((a, b) => a - b); return w[w.length >> 1]; });   // медиана из 5: убирает «прыжки» на октаву
  const med = s.slice().sort((a, b) => a - b)[s.length >> 1]; s = s.map(t => t - med);
  const sd = Math.max(1.5, Math.sqrt(s.reduce((a, t) => a + t * t, 0) / s.length)); s = s.map(t => t / sd);
  return Array.from({ length: N }, (_, i) => { const p = i * (s.length - 1) / (N - 1), a = Math.floor(p), b = Math.min(s.length - 1, a + 1); return s[a] + (s[b] - s[a]) * (p - a); });
}
function dtwScore(a, b, band){
  const n = a.length, m = b.length, INF = 1e9; band = band || 12;
  const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(INF)), L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  D[0][0] = 0;
  for(let i = 1; i <= n; i++) for(let j = Math.max(1, i - band); j <= Math.min(m, i + band); j++){
    const c = Math.abs(a[i - 1] - b[j - 1]); let p = D[i - 1][j - 1], pl = L[i - 1][j - 1];
    if(D[i - 1][j] < p){ p = D[i - 1][j]; pl = L[i - 1][j]; } if(D[i][j - 1] < p){ p = D[i][j - 1]; pl = L[i][j - 1]; }
    D[i][j] = p + c; L[i][j] = pl + 1;
  }
  const d = D[n][m] / Math.max(1, L[n][m]);
  return { d, pct: Math.round(100 * Math.max(0, 1 - d / 1.2)) };
}
let RC = null;
function rcAbort(){ if(RC){ try{ if(RC.mr && RC.mr.state === 'recording'){ RC.mr.onstop = null; RC.mr.stop(); } }catch(e){} try{ RC.stream && RC.stream.getTracks().forEach(t => t.stop()); }catch(e){} clearTimeout(RC.t); clearInterval(RC.iv); if(RC.url) URL.revokeObjectURL(RC.url); RC = null; } }
async function rcDecode(ab){
  const AC = window.AudioContext || window.webkitAudioContext; if(!AC) throw new Error('noaudio');
  const ctx = new AC(); try{ return await ctx.decodeAudioData(ab.slice(0)); } finally{ try{ ctx.close(); }catch(e){} }
}
async function rcRefBuffer(it){
  const id = isChar(it) && !it.own && wById[it.rep] ? wById[it.rep].id : it.id;
  for(const [sp, i] of audioUrls(id, 'n')){ if(AIDX[sp] && AIDX[sp][i]){ const u = await blobUrl(sp, i); return rcDecode(await (await fetch(u)).arrayBuffer()); } }
  return null;
}
function rcDraw(cv, ref, me){
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, cs = getComputedStyle(cv);
  g.clearRect(0, 0, w, h);
  const all = ref.concat(me), mn = Math.min(...all), mx = Math.max(...all), rg = Math.max(0.5, mx - mn);
  const line = (a, col, lw) => { g.beginPath(); a.forEach((t, i) => { const x = 8 + i * (w - 16) / (a.length - 1), y = h - 8 - (t - mn) / rg * (h - 16); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
  line(ref, cs.getPropertyValue('--mut').trim() || '#888', 5); line(me, cs.getPropertyValue('--acc').trim() || '#c23a2e', 3);
}
async function rcStart(it, box){
  rcAbort();
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder){ box.innerHTML = '<div class="res no">В этом браузере нет записи с микрофона.</div>'; return; }
  const btn = $('#rcb'); RC = { it };
  try{ RC.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
  catch(e){ RC = null; box.innerHTML = '<div class="res no">' + (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'Нет доступа к микрофону: разреши его для этого сайта в настройках браузера.' : 'Микрофон не найден или занят другим приложением.') + '</div>'; return; }
  const chunks = []; let mr; try{ mr = new MediaRecorder(RC.stream); }catch(e){ rcAbort(); box.innerHTML = '<div class="res no">Не удалось начать запись.</div>'; return; }
  RC.mr = mr; mr.ondataavailable = ev => { if(ev.data && ev.data.size) chunks.push(ev.data); };
  let left = 5; btn.textContent = '⏹ Стоп (' + left + ')'; box.innerHTML = '<div class="res mid">Записываю… говори</div>';
  RC.iv = setInterval(() => { left--; if(btn.isConnected) btn.textContent = '⏹ Стоп (' + Math.max(left, 0) + ')'; }, 1000); RC.t = setTimeout(() => { try{ mr.stop(); }catch(e){} }, 5000);
  btn.onclick = () => { try{ mr.stop(); }catch(e){} };
  mr.onstop = async () => {
    clearTimeout(RC.t); clearInterval(RC.iv); RC.stream.getTracks().forEach(t => t.stop());
    btn.textContent = '🎙 Записать ещё раз'; btn.onclick = () => rcStart(it, box);
    box.innerHTML = '<div class="res mid">Сравниваю…</div>';
    try{
      const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); if(!blob.size) throw new Error('empty');
      const mine = await rcDecode(await blob.arrayBuffer()), ref = await rcRefBuffer(it);
      if(!ref) throw new Error('noref');
      const cm = f0Contour(f0Track(mine.getChannelData(0), mine.sampleRate)), cr = f0Contour(f0Track(ref.getChannelData(0), ref.sampleRate));
      if(!cm){ box.innerHTML = '<div class="res no">Не услышал голос: говори ближе к микрофону и громче.</div>'; return; }
      if(!cr){ box.innerHTML = '<div class="res no">У эталона слишком мало звонких звуков для сравнения интонации.</div>'; return; }
      const sc = dtwScore(cr, cm, 12), url = URL.createObjectURL(blob); if(RC) RC.url = url;
      const cls = sc.pct >= 70 ? 'ok' : sc.pct >= 40 ? 'mid' : 'no', word = sc.pct >= 70 ? 'Интонация близка к эталону' : sc.pct >= 40 ? 'Интонация местами расходится' : 'Интонация сильно отличается';
      box.innerHTML = '<div class="res ' + cls + '">' + word + ': ' + sc.pct + '%</div>' +
        '<div class="card"><canvas id="rcv" width="320" height="120" style="width:100%;max-width:420px;height:auto;display:block;margin:0 auto"></canvas>' +
        '<div class="small" style="text-align:center;margin-top:6px"><b style="color:var(--mut)">▬</b> эталон · <b style="color:var(--acc)">▬</b> твой голос</div>' +
        '<div class="row"><button class="b" id="rcpl">▶ Моя запись</button><button class="b" id="rcpr">🔊 Эталон</button></div>' +
        '<p class="small">Сравнивается форма кривой высоты голоса (подъём, падение), а не слоги. Приблизительная оценка: считается на устройстве, запись никуда не отправляется и в прогресс не идёт. Процент = 100 · (1 − d ÷ 1,2), здесь d = ' + sc.d.toFixed(2) + '.</p></div>';
      rcDraw($('#rcv'), cr, cm);
      $('#rcpl').onclick = () => { stopAll(); const a = new Audio(url); a.play().catch(() => {}); };
      $('#rcpr').onclick = () => playItem(it);
    }catch(e){ box.innerHTML = '<div class="res no">' + (e && e.message === 'noref' ? 'Для этого слова нет записи диктора.' : 'Не удалось обработать запись в этом браузере.') + '</div>'; }
  };
  mr.start();
}

