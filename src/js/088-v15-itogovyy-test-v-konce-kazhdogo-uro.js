// ===== v15: «Итоговый тест» в конце каждого урока (слова + знаки урока, зачёт от 80% с первого раза) =====
// Новый раздел 'test' добавляется последним в NODES: «Путь», счётчики разделов и рейтинг подхватывают его сами.
// Урок считается пройденным полностью только после зачтённого теста.
// Зачёт теста по числу ошибок с первого раза (не по 80%): на коротких уроках 80% слишком жёстко (8 вопросов: 2 ошибки = 75% — незачёт).
const allowErr15 = n => Math.max(1, Math.round(n * 0.2));   // 8 → 2, 10 → 2, 16 → 3
NODES.push(['test', '✅', 'Итоговый тест', 'слова, знаки, грамматика и фразы урока: почти без ошибок']);
// Вопрос про знак (иероглиф урока): значение по знаку или знак по значению. Формат тот же, что у mcWord.
function charTask15(c, pool, mode){
  const fb = '<div class="ans">' + esc(c.hz) + '</div><div class="apy">' + esc(c.py) + (c.rr ? ' · читается: ' + esc(c.rr) : '') + '</div><div class="exp">' + esc(c.ru) + '</div>';
  if(mode === 0){
    const os = shuffle([c].concat(distW(c, 3, pool, x => x.ru)));
    return { k: 'mc', gid: c.id, q: '<div class="lbl">Что значит знак?</div>' + hzBig(c) + '<div class="py" style="font-size:22px;min-height:0">' + esc(c.py) + '</div><button class="play sm" data-pl="' + c.id + '" aria-label="Звук">🔊</button>', cols: 1,
      opts: os.map(o => ({ t: o.ru, ok: o.id === c.id })), fb };
  }
  const os = shuffle([c].concat(distW(c, 3, pool, x => x.hz)));
  return { k: 'mc', gid: c.id, q: '<div class="lbl">Выбери знак</div><div class="qtxt">' + esc(c.ru) + '</div><div class="py" style="font-size:20px;min-height:0">' + esc(c.py) + '</div>', cols: 2,
    opts: os.map(o => ({ h: '<span class="h" style="font-size:30px">' + esc(o.hz) + '</span>', p: o.py, ok: o.id === c.id, hz: true })), fb };
}
function testSession15(L){
  const pool = poolUpTo(L), out = [], modes = (st.nt || 0) >= 1 ? ['ru', 'hz', 'listen', 'lru'] : ['ru', 'hz', 'listen', 'tone'];
  const lw = shuffle(lessonWords(L)).slice(0, 10);
  lw.forEach((w, i) => { const t = mcWord(L, w, modes[i % 4], pool) || mcWord(L, w, 'ru', pool); if(t) out.push(t); });
  const have = new Set(lw.map(w => w.hz));
  const cpool = CHARS.filter(c => c.L <= L);
  const chosen = shuffle(CHARS.filter(c => c.L === L && !have.has(c.hz))).slice(0, 6);
  chosen.forEach((c, i) => out.push(charTask15(c, cpool.length >= 6 ? cpool : CHARS, i % 2)));
  // совсем короткий урок: добираем вопросы по тем же словам другим способом, чтобы было хотя бы 8
  for(let i = 0; out.length < 8 && lw.length && i < 12; i++){ const t = mcWord(L, lw[i % lw.length], modes[(i + 1) % 3], pool); if(t) out.push(t); }
  // Решение Ильи (16.11, вариант «2»): у части знаков в учебнике нет значения (имена, 家 明 …), поэтому вопросы остаются,
  // но сначала каждый знак теста показываем карточкой с разбором (состав, ключ, где встречается). Карточки идут первыми и
  // в зачёт не входят: считаются как «Запомнил» в словах (SS.shows), поэтому процент считается только по вопросам.
  const intro = chosen.map((c, i) => ({ k: 'show', it: c, intro15: true, pos: i + 1, of: chosen.length }));
  // site62: в тест добавлены до 3 вопросов по грамматике урока (если они есть), чтобы «Проверка» проверяла и правило, а не только слова
  const gr = shuffle(lessonGram(L)).slice(0, 3).map(sguTask);
  // site66: до 2 фраз из диалога или текста урока (переводы строк учебника; «собери» или «выбери перевод»), чтобы тест проверял и связную речь
  const dl = typeof dlgOf13 === 'function' ? dlgOf13(L) : null;
  const ds = dl ? dl.lines.map(x => SENTS.find(q => normHz13(q.hz) === normHz13(x.hz))).filter((q, i, a) => q && !q.dup && q.L === L && a.indexOf(q) === i) : [];
  const sn = shuffle(ds.length >= 2 ? ds : lessonSents(L)).slice(0, 2).map(q => sentTask(q, pool)).filter(Boolean);
  return intro.concat(shuffle(out.concat(gr, sn)));
}
// Карточка знака перед тестом: без записи в прогресс (st.prog) — знак попадёт в повторение только после ответа на вопрос
function renderShow(t, box){
  if(!t.intro15) return renderShow15.apply(this, arguments);
  const it = t.it;
  box.innerHTML = cardHTML(it, { tag: 'Знак из теста ' + t.pos + ' из ' + t.of + ' · посмотри до вопросов' }) + ctxHTML(it, { fold: true }) + '<div class="row"><button class="b pri" id="snx">Понятно ▶</button></div>';
  bindPlay(it, box); playItem(it);
  $('#snx').onclick = () => {
    if(!t.counted){ t.counted = true; SS.answered++; SS.first++; SS.shows++; }
    SS.q.shift(); renderTask();
  };
}
function buildSession18(L, node){ return node === 'test' ? testSession15(L) : buildSession15.apply(this, arguments); }
// зачёт: меньше 80% с первого раза — звёзды не ставим, прежнее состояние раздела остаётся
function endSession18(){
  const S = SS; if(!S || S.node !== 'test') return endSession15.apply(this, arguments);
  const nt = S.total - S.shows, acc = nt > 0 ? (S.first - S.shows) / nt : 1, errs15 = nt - (S.first - S.shows), pass = nt <= 0 || errs15 <= allowErr15(nt), k = nodeKey(S.L, 'test');
  const prev = st.pt && st.pt[k] ? JSON.parse(JSON.stringify(st.pt[k])) : null;
  endSession15.apply(this, arguments);                        // рисует итог и пишет звёзды
  if(!pass){
    if(prev) st.pt[k] = prev; else if(st.pt) delete st.pt[k];
    save();
    const card = view.querySelector('.card');
    if(card) card.insertAdjacentHTML('afterbegin', '<div class="fb no" style="margin-bottom:10px"><div class="t">Тест не засчитан</div>Допустимо не больше ' + allowErr15(nt) + ' ошибок с первого раза, у тебя ' + errs15 + '. Повтори слова урока и пройди тест ещё раз: вопросы каждый раз немного другие.</div>');
  } else {
    const card = view.querySelector('.card');
    if(card) card.insertAdjacentHTML('afterbegin', '<div class="fb ok" style="margin-bottom:10px"><div class="t">Урок ' + S.L + ' подтверждён ✓</div>Слова и знаки урока усвоены: ' + Math.round(acc * 100) + '% с первого раза.</div>');
  }
}

