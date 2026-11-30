/* =====================================================================
   120 — «Произнеси и сравни» везде, где уместно (по просьбе владельца 30.11): общее окно, которое открывается для слова, знака или фразы
   (из шторки разбора, словаря, карточек, вкладки «Голос»). Ученик записывает себя (до 5 секунд), сайт разбирает ТОНЫ ПО СЛОГАМ и подсказывает,
   что исправить: «слог 2 «hǎo»: нужен 3-й тон (вниз и вверх), у тебя 4-й (падение)». Дополнительно — общая оценка формы кривой (как во вкладке «Голос»).
   Как это считается (на устройстве, запись никуда не уходит и в прогресс не пишется):
   1) высота голоса по 10-мс окнам (f0Track из модуля 018), в полутоны 12·log2(F0);
   2) слоги: если звонкие участки записи разделены паузами и их ровно столько, сколько слогов, берём их; иначе звонкие кадры режутся на столько же равных частей
      (тогда сайт честно пишет, что границы слогов приблизительные);
   3) форма каждого слога: начало, конец, самая низкая точка. Подъём ≥ 1,2 полутона — 2-й тон; падение ≥ 1,2 — 4-й; провал (середина ниже краёв на ≥ 1) — 3-й;
      почти ровно и размах < 2 — 1-й. Нейтральный тон не оцениваем.
   4) ожидаемые тоны берутся из пиньиня слова (syl) или из знаков фразы; правило «3-й + 3-й → первый читается как 2-й» учтено.
   Это приблизительная подсказка, а не экзамен: на коротких слогах и в шумной комнате возможны ошибки. Библиотек нет: чистый JavaScript, микрофон — MediaRecorder.
   ===================================================================== */
{
  const TONE_NAME = ['нейтральный', '1-й (ровно и высоко)', '2-й (вверх)', '3-й (вниз и вверх)', '4-й (резко вниз)'];
  const TONE_TIP = [
    'Нейтральный слог короткий и слабый, без своей мелодии.',
    'Держи голос ровно и высоко, будто тянешь «а-а-а».',
    'Начни ниже и подними голос, как в вопросе «а?».',
    'Опусти голос вниз и в конце слегка подними (перед другим слогом достаточно просто низко).',
    'Резко и коротко вниз, как «а!».'
  ];
  const toneOfPy = py => /[āēīōūǖ]/i.test(py) ? 1 : /[áéíóúǘ]/i.test(py) ? 2 : /[ǎěǐǒǔǚ]/i.test(py) ? 3 : /[àèìòùǜ]/i.test(py) ? 4 : 0;
  const CJK = /[一-鿿]/;
  // слоги, которые должен произнести ученик: [{py, tone}]
  function expectedSyls(it){
    let out = [];
    const fromWord = w => (w && Array.isArray(w.syl) && w.syl.length) ? w.syl.map(py => ({ py, tone: toneOfPy(py) })) : null;
    if(Array.isArray(it.syl) && it.syl.length) out = it.syl.map(py => ({ py, tone: toneOfPy(py) }));
    else if(isChar(it)) out = [{ py: it.py, tone: toneOfPy(it.py) }];
    else {
      const toks = it.tokens && it.tokens.length ? it.tokens : [it.hz];
      for(const t of toks){
        const w = wByHz[t], s = fromWord(w);
        if(s){ out = out.concat(s); continue; }
        for(const ch of String(t)) if(CJK.test(ch)){ const c = cByHz[ch]; if(!c) return null; out.push({ py: c.py, tone: toneOfPy(c.py) }); }
      }
    }
    if(!out.length) return null;
    // 3-й + 3-й: первый читается как 2-й (справа налево)
    for(let i = out.length - 2; i >= 0; i--) if(out[i].tone === 3 && out[i + 1].tone === 3){ out[i].exp = 2; out[i].sandhi = true; }
    out.forEach(s => { if(s.exp === undefined) s.exp = s.tone; });
    return out;
  }
  // форма одного слога по кадрам (полутона) → тон 1..4
  function classify(seg){
    const n = seg.length; if(n < 4) return 0;
    const avg = (a, b) => { const p = seg.slice(a, b); return p.reduce((x, y) => x + y, 0) / Math.max(1, p.length); };
    const k = Math.max(2, Math.round(n * 0.25));
    const start = avg(0, k), end = avg(n - k, n), mn = Math.min(...seg), mx = Math.max(...seg), range = mx - mn, slope = end - start;
    const imin = seg.indexOf(mn) / (n - 1), dip = Math.min(start, end) - mn;
    if(dip >= 1.0 && imin > 0.2 && imin < 0.85 && Math.abs(slope) < 4) return 3;
    if(slope >= 1.2) return 2;
    if(slope <= -1.2) return 4;
    return range < 2 ? 1 : (slope >= 0 ? 2 : 4);
  }
  // сегментация и разбор: f0 — кадры по 10 мс (0 — тишина), N — число слогов. Возвращает {tones:[], approx}
  function analyzeTones(f0, N){
    const fr = f0.map(f => f > 0 ? 12 * Math.log2(f) : 0);
    // звонкие участки с пропусками меньше 6 кадров (60 мс) склеиваем
    const runs = []; let cur = null, gap = 0;
    fr.forEach((v, i) => {
      if(v){ if(!cur) cur = { a: i, b: i }; cur.b = i; gap = 0; }
      else if(cur){ gap++; if(gap > 5){ runs.push(cur); cur = null; gap = 0; } }
    });
    if(cur) runs.push(cur);
    const good = runs.filter(r => r.b - r.a >= 5);
    let segs, approx = false;
    if(good.length === N) segs = good.map(r => fr.slice(r.a, r.b + 1).filter(v => v));
    else {
      const v = fr.filter(x => x); if(v.length < 6 * N) return null;
      approx = true; segs = Array.from({ length: N }, (_, i) => v.slice(Math.floor(i * v.length / N), Math.floor((i + 1) * v.length / N)));
    }
    segs = segs.map(sg => sg.map((t, i) => { const w = sg.slice(Math.max(0, i - 1), i + 2).sort((a, b) => a - b); return w[w.length >> 1]; }));
    return { tones: segs.map(classify), approx };
  }
  window.pronTones120 = analyzeTones; window.pronClassify120 = classify; window.pronSyls120 = expectedSyls;

  // подсказка по слогам
  function hintsHTML(syls, got){
    const bad = [];
    syls.forEach((s, i) => { if(s.exp !== 0 && got.tones[i] !== s.exp) bad.push(i); });
    const ok = syls.length - bad.length - syls.filter(s => s.exp === 0).length;
    let h = '<div class="pn120chips">' + syls.map((s, i) => {
      const g = got.tones[i], cls = s.exp === 0 ? 'neu' : g === s.exp ? 'ok' : 'bad';
      return '<span class="pn120c ' + cls + '"><b>' + esc(s.py) + '</b><small>' + (s.exp === 0 ? 'нейтральный' : g === s.exp ? 'верно' : 'у тебя ' + (g || '?') + '-й') + '</small></span>';
    }).join('') + '</div>';
    if(!bad.length) h += '<div class="pn120v ok">Тоны верные. Теперь повтори ещё раз, не глядя на подсказку.</div>';
    else h += '<div class="pn120v bad">' + bad.slice(0, 3).map(i => {
      const s = syls[i];
      return '<p><b>Слог ' + (i + 1) + ' «' + esc(s.py) + '»:</b> нужен ' + TONE_NAME[s.exp] + (s.sandhi ? ' (перед другим 3-м тоном первый читается как 2-й)' : '') + ', у тебя ' + (got.tones[i] ? TONE_NAME[got.tones[i]] : 'не распознан') + '. ' + TONE_TIP[s.exp] + '</p>';
    }).join('') + '</div>';
    if(got.approx) h += '<p class="small">Границы слогов определены приблизительно: говори слоги чуть раздельнее, с короткими паузами.</p>';
    return h;
  }

  let PR = null;   // состояние окна записи
  function stopStream(){ if(PR){ try{ if(PR.mr && PR.mr.state === 'recording'){ PR.mr.onstop = null; PR.mr.stop(); } }catch(e){} try{ PR.stream && PR.stream.getTracks().forEach(t => t.stop()); }catch(e){} clearTimeout(PR.t); clearInterval(PR.iv); } }
  function closePron(){ stopStream(); PR = null; const d = document.getElementById('pron120'); if(d) d.remove(); document.body.style.overflow = ''; }
  window.closePron120 = closePron;
  const micSvg = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

  window.openPron120 = function(it){
    if(!it) return;
    closePron();
    try{ stopAll(); }catch(e){}
    const syls = expectedSyls(it);
    const d = document.createElement('div'); d.id = 'pron120'; d.className = 'pron120'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'pn120t');
    d.innerHTML = '<div class="pn120b"><button class="pn120x" id="pn120x" type="button" aria-label="Закрыть">✕</button>' +
      '<div class="pn120h"><div class="hz" id="pn120t" lang="zh-CN">' + esc(it.hz) + '</div><div class="py">' + esc(isChar(it) ? it.py : (it.disp || it.py || '')) + '</div><div class="ru">' + esc(it.ru || '') + '</div></div>' +
      '<div class="pn120s">1. Послушай эталон · 2. Нажми на микрофон и произнеси · 3. Разбери подсказку</div>' +
      '<div class="row"><button class="b" id="pn120ref" type="button">🔊 Эталон</button></div>' +
      '<button class="pn120rec" id="pn120rec" type="button">' + micSvg + '<span>Произнести</span></button>' +
      '<div id="pn120res" aria-live="polite"></div>' +
      '<p class="small pn120n">Приблизительная оценка на устройстве: запись никуда не отправляется и в прогресс не идёт.' + (syls ? '' : ' Для этой записи разбор по слогам недоступен, показана только форма мелодии.') + '</p></div>';
    document.body.appendChild(d); document.body.style.overflow = 'hidden';
    d.addEventListener('click', e => { if(e.target === d) closePron(); });
    document.getElementById('pn120x').onclick = closePron;
    document.getElementById('pn120ref').onclick = () => { try{ playItem(it); }catch(e){} };
    const res = document.getElementById('pn120res'), btn = document.getElementById('pn120rec');
    const setBtn = (txt, cls) => { btn.className = 'pn120rec' + (cls ? ' ' + cls : ''); btn.querySelector('span').textContent = txt; };
    btn.onclick = async () => {
      if(PR && PR.mr && PR.mr.state === 'recording'){ try{ PR.mr.stop(); }catch(e){} return; }
      if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder){ res.innerHTML = '<div class="res no">В этом браузере нет записи с микрофона.</div>'; return; }
      stopStream(); PR = { it };
      try{ PR.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
      catch(e){ PR = null; res.innerHTML = '<div class="res no">' + (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'Нет доступа к микрофону: разреши его для этого сайта в настройках браузера.' : 'Микрофон не найден или занят.') + '</div>'; return; }
      const chunks = []; let mr; try{ mr = new MediaRecorder(PR.stream); }catch(e){ stopStream(); PR = null; res.innerHTML = '<div class="res no">Не удалось начать запись.</div>'; return; }
      PR.mr = mr; mr.ondataavailable = ev => { if(ev.data && ev.data.size) chunks.push(ev.data); };
      let left = 5; setBtn('Стоп (' + left + ')', 'rec'); res.innerHTML = '<div class="res mid">Говори…</div>';
      PR.iv = setInterval(() => { left--; if(btn.isConnected) setBtn('Стоп (' + Math.max(left, 0) + ')', 'rec'); }, 1000); PR.t = setTimeout(() => { try{ mr.stop(); }catch(e){} }, 5000);
      mr.onstop = async () => {
        clearTimeout(PR && PR.t); clearInterval(PR && PR.iv); try{ PR.stream.getTracks().forEach(t => t.stop()); }catch(e){}
        setBtn('Ещё раз', '');
        res.innerHTML = '<div class="res mid">Разбираю…</div>';
        try{
          const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); if(!blob.size) throw new Error('empty');
          const mine = await rcDecode(await blob.arrayBuffer()), f0 = f0Track(mine.getChannelData(0), mine.sampleRate);
          const cm = f0Contour(f0);
          if(!cm){ res.innerHTML = '<div class="res no">Не услышал голос: говори ближе к микрофону и громче, в тихой комнате.</div>'; return; }
          let html = '';
          const got = syls ? analyzeTones(f0, syls.length) : null;
          if(syls && got) html += hintsHTML(syls, got);
          else if(syls) html += '<div class="res mid">Слишком мало звонких звуков для разбора слогов: произнеси громче и протяжнее.</div>';
          let ref = null; try{ ref = await rcRefBuffer(it); }catch(e){}
          const cr = ref && f0Contour(f0Track(ref.getChannelData(0), ref.sampleRate));
          if(cr){
            const sc = dtwScore(cr, cm, 12);
            html += '<div class="pn120m">Мелодия целиком похожа на эталон на <b>' + sc.pct + '%</b></div><canvas id="pn120cv" width="320" height="110" style="width:100%;max-width:420px;height:auto;display:block;margin:6px auto 0"></canvas><div class="small" style="text-align:center"><b style="color:var(--mut)">▬</b> эталон · <b style="color:var(--acc)">▬</b> ты</div>';
          }
          const url = URL.createObjectURL(blob); PR.url = url;
          html += '<div class="row"><button class="b" id="pn120my" type="button">▶ Моя запись</button></div>';
          res.innerHTML = html;
          const cv = document.getElementById('pn120cv'); if(cv && cr) rcDraw(cv, cr, cm);
          document.getElementById('pn120my').onclick = () => { try{ stopAll(); }catch(e){} const a = new Audio(url); a.play().catch(() => {}); };
        }catch(e){ res.innerHTML = '<div class="res no">Не удалось обработать запись. Попробуй ещё раз.</div>'; }
      };
      mr.start();
    };
  };
  // кнопка «Произнести» на любой карточке: data-pron="id" (слово, знак или фраза)
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pron]'); if(!b) return;
    e.stopPropagation(); e.preventDefault();
    const it = byId(b.dataset.pron); if(it) window.openPron120(it);
  }, true);
}
