/* ---------- 5. экран «Путь» ---------- */
function viewPath23(){
  const cur = st.open || firstOpen();
  let tot = 0, got = 0;
  for(let L = 1; L <= NL; L++) NODES.forEach(([n]) => { if(!nodeAv7(L, n)) return; tot++; got += nodeFrac17(L, n); });
  const nx = nextNode(), due = dueCount(), t = todayParts();
  let h = '<section class="today' + (t.done ? ' done' : '') + '"><div class="ring7"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="t" cx="32" cy="32" r="28"/><circle class="v" cx="32" cy="32" r="28" style="stroke-dasharray:176;stroke-dashoffset:176"/></svg><b>' + t.label + '</b></div>' +
    '<div><h2>' + t.h + '</h2><p class="tp">' + t.p + '</p></div>' +
    (nx ? '<button class="b pri go" data-go="' + nx.L + ':' + nx.n + '">Продолжить: урок ' + nx.L + ', ' + esc(nx.nm) + ' ▶</button>' : '<button class="b pri go" data-go="rev">Повторить слова ▶</button>') + '</section>';
  { const dg = dueGram17().length;   // аудит 5.2: «Повторение сегодня» — слова + вопросы грамматики
    if(due || dg) h += '<div class="due7"><div><b>Повторение сегодня</b><span>' + (due ? due + ' ' + plural7(due, 'слово', 'слова', 'слов') : '') + (due && dg ? ' · ' : '') + (dg ? dg + ' ' + plural7(dg, 'вопрос', 'вопроса', 'вопросов') + ' по грамматике' : '') + '</span></div><button class="b" data-go="rev">🔁 Повторить</button></div>'; }
  const ne56 = errCount56();
  if(ne56) h += '<div class="due7"><div><b>Ошибки в заданиях: ' + ne56 + '</b><span>грамматика, фонетика, СГУ</span></div><button class="b" data-go="err">Повторить ошибки</button></div>';   // site56
  h += '<h2 class="ptitle" style="margin-top:32px;margin-bottom:8px">Уроки 1–10</h2><p class="small" style="margin:0">Пройдено упражнений: ' + fmt17(got) + ' из ' + tot + '. Раздел пройден, когда выполнен до конца; начатое засчитывается долей верных ответов (верно с первого раза на половину заданий — 0,5). Открыты все, можно начинать с любого.</p><div class="lessons">';
  for(let L = 1; L <= NL; L++){
    const wl = lessonWords(L), open = cur === L;
    const sg = NODES.filter(([n]) => nodeAv7(L, n)), dn = sg.reduce((a, [n]) => a + nodeFrac17(L, n), 0), full = sg.length && sg.every(([n]) => nodeStars(L, n));
    h += '<section class="les' + (full ? ' full' : '') + (open ? ' openl' : '') + '"><button class="lh" data-les="' + L + '" aria-expanded="' + open + '"><span class="ln">' + L + '</span><span class="lt"><b>Урок ' + L + '</b><span>' +
      esc(LTITLE[L] || wl.slice(0, 5).map(w => w.hz).join(' ') + (topicOf(L) ? ' ·' + topicOf(L) : '')) + '</span></span><span class="lst">' + fmt17(dn) + ' из ' + sg.length + icon('chevron-right') + '</span></button>' +
      '<div class="lpr"><i style="width:' + Math.round(100 * dn / Math.max(1, sg.length)) + '%"></i></div>';
    if(open){
      h += '<div class="nodes">' + NODES.filter(x => (!/^intro[2-4]$/.test(x[0]) || nodeAv7(L, x[0])) && !nodeHid(x[0])).map(([n, ic, nm, ds]) => {
        const s = nodeStars(L, n), av = nodeAv7(L, n);
        return '<button class="node' + (s ? ' done' : '') + (av ? '' : ' off') + '" data-go="' + L + ':' + n + '"><span class="ni2">' + ic + '</span><b>' + nm + '</b><small>' + (av ? ds : 'упражнения этого урока ещё не добавлены') + '</small>' + partBadge17(L, n, s) + '<span class="stars" aria-label="Результат: ' + s + ' из 3">' + [1, 2, 3].map(i => icon(i <= s ? 'dot' : 'ring')).join('') + '</span></button>';
      }).join('') + '</div>';
    }
    h += '</section>';
  }
  h += '</div><p class="small" style="margin-top:16px">Слова и предложения — из учебника «Китайский язык. Второй иностранный язык, 5 класс» и СГУ к нему (кроме нескольких фраз «Для тренировки», составленных по образцу книги); под каждым заданием указан источник. В задания «СГУ» вошли задания сборника с однозначным ответом; открытые (диалоги, свободные тексты, фотографии) не включены — их проверяет только человек.</p>';
  view.innerHTML = h;
  setTimeout(() => { const v = view.querySelector('.today .v'); if(v) v.style.strokeDashoffset = 176 * (1 - t.pc); }, 40);
  view.onclick = e => {
    const g = e.target.closest('[data-go]'); if(g){ const v = g.dataset.go; if(v === 'rev' || v === 'err') startSession(0, v); else { const [L, n] = v.split(':'); startSession(+L, n); } return; }
    const l = e.target.closest('[data-les]'); if(l){ st.open = (+l.dataset.les === cur) ? -1 : +l.dataset.les; save(); viewPath(); }
  };
}

// переключатель голоса и кнопка «Послушать» (настройки и экран входа)
// наборы записей выбранного голоса, которые есть на сервере: мужской s, m, n + новые xs, xm, xn; женский fs, fm, fn
const dlKeys65 = () => ['s', 'm', 'n'].map(x => VK66[voiceId66(voiceNow65())] + x).filter(k => AIDX[k] && Object.keys(AIDX[k]).length);
const VOICES66 = [['f1', 'Женский 1', 'Сяосяо: тёплый, спокойный'], ['f4', 'Женский 2', 'Эмма: ясная, разговорная'], ['m6', 'Мужской 1', 'Юньян: ровный, чёткий'], ['m3', 'Мужской 2', 'Юньцзянь: энергичный'], ['m5', 'Мужской 3', 'Брайан: мягкий, неформальный']];
const curVoice66 = () => voiceId66(voiceNow65());
// список голосов: нажатие выбирает голос и сразу даёт послушать пример; пол голоса (st.voice) и предпочтение по полу (st.vf / st.vm) сохраняются
function voiceListHTML66(id){
  const cur = curVoice66();
  return '<div class="vlist66" id="' + id + '" role="radiogroup" aria-label="Голос диктора">' + VOICES66.map(v =>
    '<button data-v="' + v[0] + '" role="radio" aria-checked="' + (v[0] === cur) + '" class="' + (v[0] === cur ? 'on' : '') + '"><b>' + v[1] + '</b><span>' + v[2] + '</span><i aria-hidden="true">▶</i></button>').join('') + '</div>';
}
function wireVoice65(list){
  if(!list) return;
  list.onclick = e => {
    const b = e.target.closest('button[data-v]'); if(!b) return;
    const v = b.dataset.v; st.voice = v[0]; if(v[0] === 'f') st.vf = v; else st.vm = v; save();
    list.querySelectorAll('button').forEach(x => { x.setAttribute('aria-checked', String(x === b)); x.classList.toggle('on', x === b); });
    sample65();
  };
}
function sample65(){ playAudio0('a1_1', '你好！', null); }
