/* ---------------------------------------------------------------------
   4. «Статистика» — короче и современнее
   Сверху: три числа (серия, минуты за неделю, слов помню) → готовность → полоски по словам/знакам/фразам →
   рейтинг → настройки. Всё редкое (по урокам, резервный код, проверка звука) свёрнуто.
   Старые блоки «Проверка звука» и «Сохранение прогресса» берём из viewStats0 вместе с кнопками (их обработчики не трогаем).
   --------------------------------------------------------------------- */
function segBar11(s){
  const n = Math.max(1, s.n), kn = Math.round(100 * s.kn / n), lr = Math.round(100 * s.lrn / n);
  return '<div class="sb11" role="img" aria-label="помню ' + s.kn + ', учу ' + s.lrn + ', новых ' + s.nw + '"><i class="k" style="width:' + kn + '%"></i><i class="l" style="width:' + lr + '%"></i></div>';
}
/* site57: «Моя динамика» — мои минуты и слова по неделям (6 последних), вместо только общей таблицы рейтинга. Данные: st.wk (эта неделя) + st.wh (прошлые). */
const MON57 = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
function weekKeyOf57(dn){ const d = new Date(dn * 864e5); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()); }
function weekLabel57(dn, i){
  if(i === 0) return 'Эта неделя'; if(i === 1) return 'Прошлая неделя';
  const a = new Date(dn * 864e5), b = new Date((dn + 6) * 864e5), am = MON57[a.getUTCMonth()], bm = MON57[b.getUTCMonth()];
  return am === bm ? a.getUTCDate() + '–' + b.getUTCDate() + ' ' + bm : a.getUTCDate() + ' ' + am + ' – ' + b.getUTCDate() + ' ' + bm;
}
function weeks57(n){   // n недель, новые первыми: { w, s (секунды), m (слов помню или null), d (прирост слов к предыдущей неделе или null) }
  const H = {}; Object.keys(st.wh || {}).forEach(k => { H[k] = st.wh[k]; });
  if(st.wk && st.wk.w){ const p = H[st.wk.w]; H[st.wk.w] = { s: Math.max(st.wk.s || 0, p ? p.s : 0), m: Math.max(st.wk.m || 0, p ? p.m : 0) }; }
  // после «Сбросить прогресс» слова недель, закончившихся до сброса, не показываем (минуты остаются: это время, а не прогресс)
  const rd = st.reset ? (d0 => dayNum57(d0.getFullYear() + '-' + (d0.getMonth() + 1) + '-' + d0.getDate()))(new Date(st.reset)) : -1;
  const mOk = (h, dn) => h && h.m > 0 && dn + 6 >= rd;
  const base = dayNum57(weekKey()), rows = [];
  for(let i = n - 1; i >= 0; i--){ const w = weekKeyOf57(base - 7 * i), h = H[w]; rows.push({ w, dn: base - 7 * i, s: h ? h.s : 0, m: mOk(h, base - 7 * i) ? h.m : null }); }
  let prev = null; Object.keys(H).sort().forEach(k => { if(k < rows[0].w && mOk(H[k], dayNum57(k))) prev = H[k].m; });   // последний известный итог до окна
  rows.forEach(r => { if(r.m === null) r.m = prev; r.d = (r.m !== null && prev !== null) ? r.m - prev : null; if(r.m !== null) prev = r.m; });
  return rows.reverse().map((r, i) => Object.assign(r, { i }));
}
function freezeLine57(){
  const sk = st.sk; if(!sk || !sk.n || !streakNow()) return 'Серия растёт, когда за день наберётся 6 минут. Один пропущенный день заморозка прощает.';
  if(freezeReady57(sk)){ return 'Заморозка серии готова: один пропущенный день серию не прервёт.'; }
  const left = Math.max(1, dayNum57(sk.f) + FREEZE_GAP57 - dayNum57(today()));
  return 'Заморозка использована, новая будет через ' + days7(left) + '.';
}
function dyn57HTML(){
  const rows = weeks57(6), mx = Math.max.apply(null, rows.map(r => r.s)), has = rows.filter(r => r.s > 0).length;
  const body = has === 0 ? '' : rows.map(r => {      // beta: нет ни одной недели с занятиями — вместо шести пустых строк одно пояснение
    const min = Math.floor(r.s / 60), wd = r.s > 0 ? Math.max(3, Math.round(100 * r.s / mx)) : 0;
    const d = r.d === null || r.d === 0 ? '' : ' <em class="' + (r.d > 0 ? 'up' : 'dn') + '">' + (r.d > 0 ? '+' : '−') + Math.abs(r.d) + '</em>';
    return '<div class="dr57' + (r.i === 0 ? ' now' : '') + '"><div class="dh57"><span>' + weekLabel57(r.dn, r.i) + '</span><b>' + min + ' мин</b></div>' +
      '<div class="db57"><i style="width:' + wd + '%"></i></div>' +
      '<div class="dw57">' + (r.m === null ? 'слов помню: —' : 'слов помню: <b>' + r.m + '</b>' + d) + '</div></div>';
  }).join('');
  return '<div class="card d57" id="dyn57"><b class="h11">Моя динамика</b><p class="small dz57">' + freezeLine57() + '</p>' + body +
    (has === 0 ? '<p class="small">Пока нет занятий. Пройди первое упражнение на «Пути»: здесь появится динамика по неделям.</p>' : has < 2 ? '<p class="small">Прошлые недели появятся здесь, когда позанимаешься неделю.</p>' : '') + '</div>';
}
function viewStats(){
  viewStats0();
  const snd = $('#dg') && $('#dg').closest('.card'), bak = $('#exp') && $('#exp').closest('.card'), dlc = $('#dlpk') && $('#dlpk').closest('.card');   // dlc (site53): карточка «Звук без интернета» переезжает вместе с обработчиком
  [snd, bak, dlc].forEach(c => { if(c) c.remove(); });
  const sw = stat(WORD_DECK), sc = stat(CHARS), ss = stat(SENTS.filter(s => !s.dup));
  const lf = lessonsFull10(), td = topicsDone10(), rd = ready10(lf, td);
  let pt = 0, pd = 0; const lessons = []; for(let L = 1; L <= NL; L++){ const P = lessonParts(L).length, d = partsFrac17(L); pt += P; pd += d; lessons.push('<div class="ls11' + (P && lessonParts(L).every(([n]) => nodeStars(L, n)) ? ' full' : '') + '"><b>' + L + '</b><span>' + fmt17(d) + '/' + P + '</span></div>'); }
  const row = (nm, s) => '<div class="br11"><div class="bt11"><span>' + nm + '</span><b>' + s.kn + '<small> из ' + s.n + '</small></b></div>' + segBar11(s) + '</div>';
  const w = Math.floor(wkSec() / 60);
  wkKnown57();   // site57: сколько слов помню на этой неделе — для «Моей динамики»
  view.innerHTML =
    '<div class="tiles11">' +
      '<div class="t11"><b>' + streakNow() + '</b><span>дней подряд</span></div>' +
      '<div class="t11"><b>' + w + '</b><span>мин за неделю</span></div>' +
      '<div class="t11"><b>' + sw.kn + '</b><span>слов помню</span></div>' +
    '</div>' +
    '<div class="small" style="text-align:center;margin:-4px 0 10px">Очки: ' + (st.xp || 0) + '</div>' +
    dyn57HTML() +
    '<div class="card c11"><div class="rd11"><div class="ring11" style="--p:' + rd + '"><b>' + rd + '%</b></div>' +
      '<div class="rdt11"><b>Готовность к курсу</b><span>уроки ' + lf + ' из ' + NL + ' · топики ' + td + ' из 5</span></div></div></div>' +
    '<div class="card c11">' + row('Слова', sw) + row('Знаки', sc) + row('Фразы', ss) +
      '<div class="br11"><div class="bt11"><span>Пишу по памяти</span><b>' + wlCount(wlAll().map(c => c.id)) + '<small> из ' + wlAll().length + '</small></b></div></div>' +
      '<div class="lg11"><i class="k"></i>помню <i class="l"></i>учу <i class="n"></i>новые</div></div>' +
    '<div class="card c11"><b class="h11">Настройки</b>' +
      '<div class="sl11"><div class="slt11"><span>Голос диктора</span></div>' + voiceListHTML66('voiceSeg') + '<div class="slh11"><span>У реплик мужчин и женщин в ролях свой голос: берётся ваш выбранный из мужских или женских</span></div></div>' +
      '<div class="sl11"><div class="slt11"><span>Тоны в заданиях</span></div><div class="seg" id="ntSeg" role="group" aria-label="Тоны в заданиях" style="display:flex;flex-wrap:wrap">' + [[0, 'Как есть'], [1, 'Без раздела «Пиньинь и тоны»'], [2, 'Без тонов и фонетики']].map(([k, n]) => '<button data-nt="' + k + '" class="' + ((st.nt || 0) === k ? 'on' : '') + '" style="flex:1 0 auto">' + n + '</button>').join('') + '</div><div class="slh11"><span>Скрывает разделы с тонами: «Продолжить» и зачёт урока их не ждут. Ответы пиньинем принимаются без тона, в итоговом тесте нет вопросов про тон. Уже набранные звёзды остаются.</span></div></div>' +
      '<label class="tg11"><input type="checkbox" id="setAuto" ' + (st.auto !== false ? 'checked' : '') + '><span>Звук сам, когда появляются иероглифы</span></label>' +
      '<label class="tg11"><input type="checkbox" id="setRuby" ' + (st.ruby !== false ? 'checked' : '') + '><span>Пиньинь над иероглифами</span></label>' +
      '<div class="sl11"><div class="slt11"><span>Подсветка при озвучке</span><b id="hloV"></b></div><input type="range" id="setHlo" min="-300" max="300" step="25" aria-label="Сдвиг подсветки"><div class="slh11"><span>раньше</span><span>позже</span></div></div></div>' +
    '<details class="dt11"><summary>По урокам</summary><div class="ls-grid11">' + lessons.join('') + '</div><p class="small">Пройдено упражнений в уроках: ' + fmt17(pd) + ' из ' + pt + '</p></details>' +
    '<details class="dt11" id="d11b"><summary>Перенос и сброс данных</summary></details>';
  const host = $('#d11b'); if(dlc) host.appendChild(dlc); if(bak) host.appendChild(bak);   // «Проверку звука» из статистики убрали: пользователю она ничего не говорит
  wireVoice65($('#voiceSeg'));
  document.querySelectorAll('#ntSeg button').forEach(b => { b.onclick = () => { st.nt = +b.dataset.nt; save(); viewStats(); }; });
  $('#setAuto').onchange = e => { st.auto = e.target.checked; save(); };
  $('#setRuby').onchange = e => { st.ruby = e.target.checked; save(); };
  const hl = $('#setHlo'), hv = $('#hloV'), hshow = v => { hv.textContent = (+v > 0 ? '+' : '') + v + ' мс'; };
  hl.value = Math.round(hlOffset11() * 1000); hshow(hl.value);
  hl.oninput = () => { hshow(hl.value); try{ localStorage.setItem('hz5hlo', hl.value); }catch(e){} };
  // карточка рейтинга: v9 вставляет её под заголовок, если её ещё нет; ставим сами — после готовности, до настроек
  if(!document.getElementById('rating')){
    const anchor = view.querySelectorAll('.c11')[1]; if(anchor){ anchor.insertAdjacentHTML('afterend', '<div class="card c11" id="rating" style="text-align:left"></div>'); renderRating(); }
  }
}
// пояснение к «Готов» в рейтинге — под спойлер (текст остаётся, но не лезет в глаза)
async function renderRating(){
  await renderRating11.apply(this, arguments);
  const box = document.getElementById('rating'); if(!box) return;
  const ps = [...box.querySelectorAll(':scope > p.small')].filter(p => /Готов|Минуты — время/.test(p.textContent));
  ps.forEach(p => { const d = document.createElement('details'); d.className = 'dt11 note11'; d.innerHTML = '<summary>Как считается</summary>'; p.replaceWith(d); d.appendChild(p); });
}

