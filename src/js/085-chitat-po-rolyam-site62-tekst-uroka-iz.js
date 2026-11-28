// ===== «Читать по ролям» (site62): текст урока из учебника по репликам; роль выбирает ученик =====
// Данные: D13.dialogs (по одному объекту на урок: kind 'dialog' с говорящими или 'text' — связный текст). Строки hz/py — как в учебнике;
// русский перевод строк составлен автором сайта (в учебнике его нет), поэтому на экране это написано.
const ROLE13 = { L: 1, role: null, i: 0, rev: false };
function dlgOf13(L){ return ((typeof D13 !== 'undefined' && D13.dialogs) || []).find(d => d.L === L && d.lines && d.lines.length); }
const normHz13 = t => String(t).replace(/[，。？！、,.?!\s]/g, '');
/* site65: пол голоса по персонажу. Берём только то, что сказано в книге: Ван Цзямин, Дима, Женя (他是热尼亚, учебник с. 10), папа — мужской;
   Мэри, соседка Чжан Сяомэй — женский; учитель Линь — женский (в тексте СГУ с. 66: 林老师 … 她). Остальные (учитель без имени, тренер, продавец) и рассказчики
   без имени в книге не определены: читают голосом, который выбрал ученик. Рассказчик — по тому, кто назван в тексте урока (5: Женя, 10: Ван Цзямин, 15: Мэри). */
const ROLEG13 = { '王家明': 'm', '家明': 'm', '季马': 'm', '热尼亚': 'm', '爸爸': 'm', '玛丽': 'f', '林老师': 'f', '邻居': 'f' };
const NARRG13 = { 5: 'm', 10: 'm', 15: 'f' };
const genderOf13 = (x, L) => x && x.who ? (ROLEG13[x.who] || null) : (NARRG13[L] || null);
const lineId13 = (x, L) => { const m = SENTS.find(q => normHz13(q.hz) === normHz13(x.hz)); if(m) return m.id; const d = dlgOf13(L), i = d ? d.lines.indexOf(x) : -1; return i >= 0 ? 'd' + L + '_' + i : 'd13-' + L; };
function playLine13(x, L){ VO13 = genderOf13(x, L); try{ playAudio(lineId13(x, L), x.hz); }finally{ VO13 = null; } }
function viewRoles13(){
  const L = ROLE13.L, d = dlgOf13(L), info = LESSON13[L] || {};
  if(!d){ st.tab = 'path'; st.open = L; save(); route(); return; }
  const back = '<button class="b" data-r13="back" style="margin-bottom:10px">‹ К уроку ' + L + '</button>';
  const head = '<section class="box"><h3>Текст урока ' + L + (info.ru ? ' · ' + esc(info.ru) : '') + '</h3><div class="small">' + esc(d.intro || '') + ' <i>Учебник, с. ' + esc(d.pg) + '. Русский перевод строк составлен автором сайта: в учебнике его нет.</i></div></section>';
  const roles = d.kind === 'dialog' ? (d.roles || []).filter(r => r.who && d.lines.some(x => x.who === r.who)) : [];
  const line = (x, k, hide) => '<div class="card t10line">' + (x.who ? '<div class="small">' + esc(x.who) + '</div>' : '') +
    (hide ? '<div class="lbl">Твоя реплика: скажи по-китайски</div>' + (x.ru ? '<div class="ru">' + esc(x.ru) + '</div>' : '') : '<div class="sent hz m">' + esc(x.hz) + '</div><div class="py">' + esc(x.py) + '</div>' + (x.ru ? '<div class="ru">' + esc(x.ru) + '</div>' : '')) +
    (hide ? '' : '<button class="play sm" data-r13k="' + k + '" aria-label="Звук">🔊</button>') + '</div>';
  if(roles.length && ROLE13.role === null){
    view.innerHTML = back + head + '<section class="box"><h3>Выбери роль</h3><div class="small">Реплики партнёров прозвучат, свои ты скажешь сам и сверишь с книгой.</div><div class="role13">' +
      roles.map(r => '<button class="b" data-r13="role" data-w="' + esc(r.who) + '"><b style="font-size:20px;line-height:1.2;white-space:nowrap;flex:none">' + esc(r.who) + '</b> <span>' + esc(r.name || '') + '</span></button>').join('') +
      '</div><div class="row" style="margin-top:10px"><button class="b" data-r13="all">Только слушать и читать</button></div></section>';
  } else if(!roles.length || ROLE13.role === ''){
    view.innerHTML = back + head + '<div class="row" style="margin-bottom:10px"><button class="b pri" data-r13="playall">▶ Слушать всё</button>' + (roles.length ? '<button class="b" data-r13="other">Выбрать роль</button>' : '') + '</div>' + d.lines.map((x, k) => line(x, k, false)).join('');
  } else {
    const i = ROLE13.i;
    if(i >= d.lines.length){
      view.innerHTML = back + head + '<section class="box"><h3>Готово</h3><div class="small">Ты прошёл всю сцену за роль «' + esc(ROLE13.role) + '».</div><div class="row" style="margin-top:10px"><button class="b pri" data-r13="again">Ещё раз</button><button class="b" data-r13="other">Другая роль</button></div></section>';
    } else {
      const x = d.lines[i], mine = x.who === ROLE13.role, hide = mine && !ROLE13.rev;
      view.innerHTML = back + '<div class="small" style="margin-bottom:8px">Реплика ' + (i + 1) + ' из ' + d.lines.length + ' · твоя роль: ' + esc(ROLE13.role) + '</div>' + line(x, i, hide) +
        '<div class="row" style="margin-top:10px">' + (hide ? '<button class="b pri" data-r13="show">Показать реплику</button>' : '<button class="b pri" data-r13="next">Дальше ▶</button>') + '</div>';
      if(!hide) setTimeout(() => { if(st.ls === 'roles13' && ROLE13.i === i) playLine13(x, L); }, 150);
    }
  }
  window.scrollTo(0, 0);
  view.onclick = e => {
    const k = e.target.closest('[data-r13k]'); if(k){ playLine13(d.lines[+k.dataset.r13k], L); return; }
    const a = e.target.closest('[data-r13]'); if(!a) return; const v = a.dataset.r13;
    if(v === 'back'){ stopAll(); st.tab = 'path'; st.open = L; save(); route(); return; }
    if(v === 'role'){ ROLE13.role = a.dataset.w; ROLE13.i = 0; ROLE13.rev = false; }
    else if(v === 'all'){ ROLE13.role = ''; }
    else if(v === 'other'){ stopAll(); ROLE13.role = null; ROLE13.i = 0; ROLE13.rev = false; }
    else if(v === 'again'){ ROLE13.i = 0; ROLE13.rev = false; }
    else if(v === 'show'){ ROLE13.rev = true; }
    else if(v === 'next'){ ROLE13.i++; ROLE13.rev = false; }
    else if(v === 'playall'){ playChain(d.lines.map(x => { const m = SENTS.find(q => normHz13(q.hz) === normHz13(x.hz)); return Object.assign({ vo: genderOf13(x, L) }, m || { id: lineId13(x, L), hz: x.hz }); })); return; }
    viewRoles13();
  };
}
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('[data-act13]'); if(!a) return;
  e.stopPropagation(); const [kind, l] = a.dataset.act13.split(':'), L = +l;
  st.tab = 'study';
  if(kind === 'warm'){ st.tab = 'path'; startSession(L, 'warm', true); return; }
  if(kind === 'roles'){ ROLE13.L = L; ROLE13.role = null; ROLE13.i = 0; ROLE13.rev = false; st.ls = 'roles13'; }
  else if(kind === 'dlg'){ DLG13.L = L; st.ls = 'dialog13'; }
  else { st.scope = 'l' + L; st.idx = 0; st.ls = kind === 'voice' ? 'voice' : 'write'; }
  save(); route();
  const sel = document.getElementById('scopeSel'); if(sel && kind !== 'dlg') sel.value = st.scope;   // поле области показывает выбранный урок
}, true);
// ссылка «Правило: …» открывает статью в «Теории»; перехватываем раньше обработчика экрана «Путь»
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-th13]'); if(!t) return;
  e.stopPropagation(); TH13ST.open = t.dataset.th13; st.tab = 'study'; st.ls = 'theory'; save(); route();
}, true);

