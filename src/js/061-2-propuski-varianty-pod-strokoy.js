/* ---------- 2. «Пропуски»: варианты под строкой ---------- */
// Один пропуск за раз: сверху строка с переводом, под ней 4 варианта (верный + 3 других слова топика).
// Верно — слово звучит; когда строка заполнена — звучит вся строка, и кнопка «Дальше» внизу под большим пальцем.
function stCloze(box){
  const L = topicSents();
  const blanks = [];
  L.forEach((s, si) => s.tokens.forEach((t, i) => { if(s.tokens.length === 1 || i % 2 === 1) blanks.push({ si, i, t }); }));
  const pool = [...new Set(L.flatMap(s => s.tokens))];
  let pos = 0, errs = 0;
  const tile = (t, extra) => '<button class="tok" data-t="' + esc(t) + '"' + (extra || '') + '><span class="h">' + esc(t) + '</span><span class="p">' + esc(pyTok(t)) + '</span></button>';
  const draw = () => {
    if(pos >= blanks.length){
      box.innerHTML = '<div class="res ' + (errs ? 'mid' : 'ok') + '">Готово. Ошибок: ' + errs + '</div><div class="row"><button class="b pri" id="again">Ещё раз</button><button class="b" id="pall">Прослушать всё</button></div>';
      saveBest('cloze', Math.max(0, blanks.length - errs), blanks.length);
      $('#again').onclick = () => stCloze(box); $('#pall').onclick = () => playChain(L); return;
    }
    const b = blanks[pos], s = L[b.si];
    const wrong = wrong11(b.t, s, pool), opts = shuffle([b.t].concat(wrong));
    const row = s.tokens.map((t, i) => {
      const bl = blanks.findIndex(x => x.si === b.si && x.i === i);
      if(bl === pos) return '<span class="tok cur"><span class="h">＿＿</span><span class="p">?</span></span>';
      if(bl > pos) return '<span class="tok"><span class="h">＿＿</span><span class="p"> </span></span>';
      return '<span class="tok' + (bl >= 0 ? ' good' : '') + '"><span class="h">' + esc(t) + '</span><span class="p">' + esc(pyTok(t)) + '</span></span>';
    }).join('');
    box.innerHTML = '<div class="lbl">Пропуск ' + (pos + 1) + ' из ' + blanks.length + '</div>' +
      '<div class="card cloze8"><div class="tokrow">' + row + '</div><div class="ru">' + esc(s.ru) + '</div></div>' +
      '<div class="opts8" id="cb">' + opts.map(t => tile(t)).join('') + '</div>';
    $('#cb').onclick = e => {
      const btn = e.target.closest('.tok'); if(!btn) return;
      if(btn.dataset.t === b.t){
        const w = wByHz[b.t]; if(w) playItem(w);
        pos++; const lineDone = !blanks[pos] || blanks[pos].si !== b.si;
        if(!lineDone){ setTimeout(() => { if(btn.isConnected) draw(); }, 450); return; }   // ушли с экрана раньше — рисовать уже негде
        // строка закончена: показываем целиком с пиньинем и переводом, звучит вся строка
        box.innerHTML = '<div class="lbl">Строка готова</div><div class="card">' + sentHP(s) + '<div class="py" style="font-size:18px">' + esc(s.py) + '</div><div class="ru">' + esc(s.ru) + '</div></div>' +
          '<div class="row"><button class="b" id="rp8">Ещё раз послушать</button><button class="b pri" id="nx8">Дальше</button></div>';
        playItem(s); $('#rp8').onclick = () => playItem(s); $('#nx8').onclick = draw;
      } else { errs++; btn.classList.add('wrong'); btn.disabled = true; toast('Не то слово. Попробуй другое'); }
    };
  };
  draw();
}

