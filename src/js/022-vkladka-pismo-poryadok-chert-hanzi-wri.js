/* ===== вкладка «Письмо» (порядок черт, Hanzi Writer) ===== */
let hwW = null;
const WM = { step: 1 };
function viewWrite(){
  const all = CHARS.filter(inScope); const list = all.length ? all : CHARS;
  if(st.widx == null || st.widx >= list.length || st.widx < 0) st.widx = 0;
  const it = list[st.widx]; const data = HWDATA[it.hz]; const n = data ? data.strokes.length : 0;
  st.wr = st.wr || {}; const done = st.wr[it.id] || 0;
  view.innerHTML =
    '<div class="lbl">Знак ' + (st.widx + 1) + ' из ' + list.length + ' · черт: ' + n + (done ? ' · без ошибок написано: ' + done + ' р.' : '') + '</div>' +
    '<div class="card" style="padding:10px 14px;display:flex;align-items:center;gap:12px;text-align:left"><button class="play sm" data-play="1" aria-label="Звук" style="margin:0;flex:none">🔊</button><div style="flex:1;min-width:0"><div class="py" style="font-size:24px;min-height:0;line-height:1.2">' + esc(it.py) + ' <span class="rr" style="font-size:13px">(' + esc(it.rr) + ')</span></div><div class="ru" style="margin:0;font-size:16px">' + esc(it.ru) + '</div></div></div>' +
    '<div class="step" id="steps" style="margin:10px 0 8px">' +
      '<button data-s="1"><b>👀</b>1 · Смотри</button><button data-s="2"><b>✍️</b>2 · Обводи</button><button data-s="3"><b>🧠</b>3 · По памяти</button></div>' +
    '<div id="banner" class="banner"></div>' +
    '<div class="pad" id="pad"><div id="hw"></div></div>' +
    '<div class="row"><button class="b" id="again">↻ Заново</button><button class="b" id="pv">' + (WM.step > 1 ? '◀ Шаг ' + (WM.step - 1) : '◀ Знак') + '</button><button class="b pri" id="nx">' + (WM.step < 3 ? (WM.step === 1 ? 'Обводи' : 'По памяти') + ' ▶' : 'След. знак ▶') + '</button></div>' +
    '<p class="small" style="text-align:center">1: смотри порядок черт · 2: обводи по контуру · 3: контура нет, пиши сам</p>';
  bindPlay(it); if(WM.say){ WM.say = false; playItem(it); }
  view.querySelectorAll('#steps button').forEach(b => { b.classList.toggle('on', +b.dataset.s === WM.step); b.onclick = () => { WM.step = +b.dataset.s; viewWrite(); }; });
  const pad = $('#pad'), ban = $('#banner');
  const setS = (cls, txt) => { pad.className = 'pad ' + cls; ban.className = 'banner ' + cls; ban.textContent = txt; };
  const go = d => { st.widx = (st.widx + d + list.length) % list.length; save(); viewWrite(); };
  $('#pv').onclick = () => { if(WM.step > 1){ WM.step--; viewWrite(); } else { WM.step = 1; WM.say = true; go(-1); } };
  $('#nx').onclick = () => { if(WM.step < 3){ WM.step++; viewWrite(); } else { WM.step = 1; WM.say = true; go(1); } }; $('#again').onclick = () => viewWrite();
  if(!window.HanziWriter || !data){ setS('', 'Для этого знака нет данных о порядке черт.'); return; }
  const W = pad.clientWidth || 300;
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#000';
  const showOutline = WM.step !== 3;
  hwW = HanziWriter.create($('#hw'), it.hz, { width: W, height: W, padding: Math.round(W * 0.07), showOutline, showCharacter: false,
    strokeColor: ink, outlineColor: '#b8ab92', highlightColor: '#c23a2e', drawingColor: ink, drawingWidth: Math.round(W / 22),
    strokeAnimationSpeed: 1.1, delayBetweenStrokes: 250, charDataLoader: (c, ok) => ok(HWDATA[c]) });
  if(WM.step === 1){
    setS('watch', '👀 Смотри: черты рисуются по порядку. Тапни по полю, чтобы повторить.');
    const run = () => { hwW.hideCharacter({ duration: 0 }); setS('watch', '👀 Идёт показ: черта за чертой…'); hwW.animateCharacter({ onComplete: () => setS('watch', '✅ Запомнил порядок? Тапни по полю ещё раз или иди на шаг 2.') }); };
    pad.onclick = run; run();
  } else {
    const first = WM.step === 2 ? '✍️ Обводи по контуру. Черта 1 из ' + n : '🧠 Контура нет. Пиши по памяти. Черта 1 из ' + n;
    setS('write', first);
    hwW.quiz({
      showHintAfterMisses: WM.step === 2 ? 2 : 3, highlightOnComplete: true, leniency: 1.15,
      onCorrectStroke: s => { setS('write', '✅ Верно! Теперь черта ' + (n - s.strokesRemaining + 1) + ' из ' + n); },
      onMistake: s => { setS('bad', '❌ Не та черта (промахов: ' + s.totalMistakes + '). Пробуй ещё'); setTimeout(() => { if(pad.classList.contains('bad')) setS('write', '✍️ Пиши черту ' + (n - s.strokesRemaining) + ' из ' + n); }, 900); },
      onComplete: s => {
        const clean = s.totalMistakes === 0;
        setS(clean ? 'good' : 'bad', clean ? '🎉 Готово, без ошибок!' : 'Готово, ошибок: ' + s.totalMistakes + '. Попробуй ещё раз.');
        if(WM.step === 3){ if(clean){ st.wr[it.id] = (st.wr[it.id] || 0) + 1; save(); } grade(it.id, clean); }
      } });
  }
}

/*WM-CORE-START*/
