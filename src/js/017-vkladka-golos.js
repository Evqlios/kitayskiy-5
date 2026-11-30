/* ===== вкладка «Голос» ===== */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let V = null, rec = null;
function viewVoice(){
  const pool = shuffle(sentItems().concat(WORD_DECK.filter(inScope).filter(w => w.hz.length > 1)));
  V = V && V.keep ? V : { it: pool[0], showPy: true };
  V.keep = false;
  renderV();
}
function lcsMark(target, said){
  const n = target.length, m = said.length, dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) dp[i][j] = target[i] === said[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array(n).fill(false); let i = 0, j = 0;
  while(i < n && j < m){ if(target[i] === said[j]){ hit[i] = true; i++; j++; } else if(dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return hit;
}
function renderV(){
  const it = V.it; V.showPy = (typeof pmOff === 'function') ? !pmOff() : true;   // пиньинь — по общему переключателю «拼» в шапке, отдельной галочки нет
  view.innerHTML = cardHTML(it, { py: V.showPy, tag: 'Прочитай вслух' }) +
    '<div class="row"><button class="b pri" id="mic">🎤 Говорить</button><button class="b" id="nv">Другая фраза</button></div>' +
    '<div class="row"><button class="b" id="rcb">🎙 Записать себя и сравнить интонацию</button></div><div id="rcres"></div>' +
    (it.id ? '<div class="row"><button class="b" data-pron="' + it.id + '">🎤 Разбор тонов по слогам</button></div>' : '') +
    '<div id="vres"></div>' +
    '<p class="small">Распознаётся текст, а не качество тонов. Но неверный тон часто даёт другой иероглиф, и это видно в результате. Нужен интернет.</p>';
  bindPlay(it);
  rcAbort(); $('#rcb').onclick = () => rcStart(it, $('#rcres'));
  $('#nv').onclick = () => { V = null; viewVoice(); };
  $('#mic').onclick = () => {
    if(!SR){ $('#vres').innerHTML = '<div class="res no">В этом браузере нет распознавания речи (нужен Chrome на Android).</div>'; return; }
    try{
      rec = new SR(); rec.lang = 'zh-CN'; rec.interimResults = false; rec.maxAlternatives = 3;
      $('#vres').innerHTML = '<div class="res mid">Слушаю… говори</div>';
      rec.onresult = ev => {
        const alts = [...ev.results[0]].map(a => a.transcript);
        const clean = s => [...s].filter(c => !'，。、！？；：,.!? '.includes(c));
        const tgt = clean(it.hz); let best = null;
        alts.forEach(a => { const h = lcsMark(tgt, clean(a)); const sc = h.filter(Boolean).length; if(!best || sc > best.sc) best = { a, h, sc }; });
        const full = best.sc === tgt.length && clean(best.a).length === tgt.length;
        $('#vres').innerHTML = '<div class="res ' + (full ? 'ok' : 'mid') + '">' + (full ? 'Распознано полностью ✓' : 'Совпало ' + best.sc + ' из ' + tgt.length) + '</div>' +
          '<div class="card"><div class="lbl">Нужно</div><div class="sent hz">' + tgt.map((c, k) => '<span style="color:var(--' + (best.h[k] ? 'good' : 'bad') + ')">' + esc(c) + '</span>').join('') + '</div><div class="lbl">Услышано</div><div class="sent hz" style="font-size:26px">' + esc(best.a) + '</div></div>';
        if(it.id) grade(it.id, full);
      };
      rec.onerror = ev => {
        const e = ev.error;
        $('#vres').innerHTML = '<div class="res no">' + (e === 'not-allowed' || e === 'service-not-allowed' ? 'Микрофон недоступен в этом окне. Открой тренажёр как отдельную страницу — способ в чате.' : e === 'no-speech' ? 'Ничего не услышал, попробуй ещё раз.' : e === 'network' ? 'Нужен интернет для распознавания.' : 'Ошибка распознавания: ' + esc(e)) + '</div>';
      };
      rec.start();
    }catch(e){ $('#vres').innerHTML = '<div class="res no">Не удалось запустить микрофон.</div>'; }
  };
}

