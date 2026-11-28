/* ---------- 7. Диктовка с проверкой ----------
   Ввод: пиньинь с цифрами тонов (wo3 jiao4 ma3li4) или иероглифы. Проверка по слогам:
   зелёный — верно, жёлтый — буквы верные, тон нет, красный — ошибка/лишний/пропущен.
   Кнопка «✍ Написать знаками» — пишешь каждый знак пальцем (Hanzi Writer, контура нет). */
function allowedTones(P, i){
  const p = P[i], o = new Set([p.t]);
  if(p.t === 3 && P[i + 1] && P[i + 1].t === 3) o.add(2);                     // 3+3 → 2+3
  if(p.b === 'bu' && (p.t === 2 || p.t === 4)){ o.add(2); o.add(4); }          // 不: bú/bù
  if(p.b === 'yi' && [1, 2, 4].includes(p.t)){ o.add(1); o.add(2); o.add(4); }  // 一
  return o;
}
function sylMarksHTML(r){
  return '<div class="sylm">' + r.E.map((e, i) => '<span class="' + r.marks[i] + '">' + esc(e) + '</span>').join('') + (r.extra ? '<span class="bad">+' + r.extra + ' лишн.</span>' : '') + '</div>' +
    '<div class="small">' + (r.hz ? 'зелёный — знак верный, красный — другой знак или пропущен' : 'зелёный — верно · жёлтый — буквы верные, тон нет · красный — другие буквы или пропущен') + '</div>';
}
function stDict(box){
  const L = topicSents(); let i = 0, ok = 0, hwq = null;
  const show = () => {
    if(i >= L.length){ box.innerHTML = '<div class="res ' + (ok === L.length ? 'ok' : 'mid') + '">Верно записано: ' + ok + ' из ' + L.length + '</div><div class="row"><button class="b pri" id="again">Ещё раз</button></div>'; saveBest('dict', ok, L.length); $('#again').onclick = () => stDict(box); return; }
    const s = L[i]; let done = false;
    box.innerHTML = '<div class="lbl">' + (i + 1) + ' из ' + L.length + '</div><div class="card"><div class="lbl">Послушай и запиши</div><button class="play" id="dp">🔊</button>' +
      '<input type="text" id="di" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="пиньинь: wo3 jiao4 ma3li4 — или иероглифы" style="margin-top:8px">' +
      '<div class="small" style="margin-top:6px">Тон — цифрой после слога: nǐ → ni3, ü → v, нейтральный — без цифры. Слушать можно сколько угодно.</div></div>' +
      '<div id="dhw"></div><div id="dres"></div>' +
      '<div class="row" id="drow"><button class="b" id="dw">✍ Написать знаками</button><button class="b" id="ds">Показать</button><button class="b pri" id="dc">Проверить</button></div>';
    $('#dp').onclick = () => playItem(s); playItem(s);
    const reveal = (good, mk) => {
      if(done) return; done = true; if(hwq) hwq = null;
      grade(s.id, good); if(good) ok++;
      $('#dres').innerHTML = (mk || '') + '<div class="res ' + (good ? 'ok' : 'no') + '">' + (good ? 'Верно ✓' : 'Сверь с ответом') + '</div><div class="card" style="margin-top:8px">' + sentHP(s) + '<div class="rr">' + esc(s.rr) + '</div><div class="ru">' + esc(s.ru) + '</div></div>' + whyFor(s.hz);
      $('#drow').innerHTML = '<button class="b pri" id="dn">Дальше ▶</button>'; $('#dn').onclick = () => { i++; show(); };
      $('#di').disabled = true; playItem(s);
    };
    $('#dc').onclick = () => {
      const v = $('#di').value.trim(); if(!v){ toast('Сначала напиши, что услышал'); return; }
      const r = /[㐀-鿿]/.test(v) ? checkHzIn(s, v) : checkSyl(s, v);
      reveal(r.good, sylMarksHTML(r));
    };
    $('#di').onkeydown = e => { if(e.key === 'Enter') $('#dc').click(); };
    $('#ds').onclick = () => reveal(false, '');
    $('#dw').onclick = () => dictWrite(s, $('#dhw'), (clean, tot) => reveal(clean === tot, '<div class="res ' + (clean === tot ? 'ok' : 'mid') + '">Знаков без ошибок: ' + clean + ' из ' + tot + '</div>'));
  };
  show();
}
// рукописный ввод: знаки предложения по очереди, контура нет (по памяти); промахи считаются
function dictWrite(s, host, onDone){
  const chars = [...s.tokens.join('')].filter(c => HWDATA[c]);
  if(!window.HanziWriter || !chars.length){ toast('Для этих знаков нет данных о чертах'); return; }
  let k = 0, clean = 0;
  const one = () => {
    if(k >= chars.length) return onDone(clean, chars.length);
    const W = Math.min(260, (host.clientWidth || 300) - 20);
    host.innerHTML = '<div class="card" style="margin-top:8px"><div class="lbl">Знак ' + (k + 1) + ' из ' + chars.length + ' · пиши по памяти</div><div id="dbn" class="banner write">✍️ Пиши первую черту</div><div class="pad write" style="width:' + W + 'px;height:' + W + 'px;margin:6px auto"><div id="dhwc"></div></div><div class="row"><button class="b" id="dsk">Не знаю — показать</button></div></div>';
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#000';
    const w = HanziWriter.create($('#dhwc'), chars[k], { width: W, height: W, padding: Math.round(W * .07), showOutline: false, showCharacter: false, strokeColor: ink, drawingColor: ink, highlightColor: '#c23a2e', drawingWidth: Math.round(W / 22), charDataLoader: (c, ok) => ok(HWDATA[c]) });
    const next = good => { if(good) clean++; k++; setTimeout(one, 700); };
    w.quiz({ showHintAfterMisses: 3, leniency: 1.15, highlightOnComplete: true,
      onMistake: st2 => { $('#dbn').className = 'banner bad'; $('#dbn').textContent = '❌ Не та черта (промахов: ' + st2.totalMistakes + ')'; },
      onCorrectStroke: () => { $('#dbn').className = 'banner write'; $('#dbn').textContent = '✅ Верно, дальше'; },
      onComplete: st2 => { $('#dbn').className = 'banner ' + (st2.totalMistakes ? 'bad' : 'good'); $('#dbn').textContent = st2.totalMistakes ? 'Готово, промахов: ' + st2.totalMistakes : '🎉 Без ошибок'; next(st2.totalMistakes === 0); } });
    $('#dsk').onclick = () => { w.cancelQuiz(); w.showCharacter(); next(false); };
  };
  $('#drow').querySelector('#dw').disabled = true;
  one();
}

// пиньинь над вопросом СГУ/грамматики — только если варианты ответа не пиньинь (иначе ruby подскажет ответ)
const PYMARK = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
function qRuby(e, txt){ return (e.opts && e.opts.some(o => PYMARK.test(o) || /\d/.test(o) && /[a-z]/.test(o))) ? esc(txt) : rubyText(txt); }

