/* =====================================================================
   v21 — плашка «Новые слова» над заданием (блок B.3 плана).
   Если в задании СГУ / грамматики / фраз есть знаки, которые по данным вводятся в БОЛЕЕ ПОЗДНИХ уроках (или которых нет в словаре),
   над заданием показываем плашку: слово, пиньинь, русское чтение, значение. Так ученик не гадает на незнакомых знаках.
   Значения слов GLOSS21 сверены с учебником (доп. словарь с.120–122, доп. лексика с.37 и 76); где в книге значения нет, на плашке подпись «от сайта».
   Когда учебник целиком будет сверен (чат «Учебник»), эти слова нужно ввести в нужные уроки, а плашка уйдёт сама.
   ===================================================================== */
const GLOSS21 = [
  // [знак/слово, пиньинь, русское чтение, значение, источник]. Значения и пиньинь — из учебника (сверено со сканами, 16.11.2026).
  // Источник пуст — в книге значения нет: пояснение сайта, на плашке подписано.
  ['照片', 'zhàopiàn', 'чжао-пянь', 'фотография', 'учебник, с.122 (доп. словарь), урок 8'],
  ['鼠标', 'shǔbiāo', 'шу-бяо', 'компьютерная мышь', 'учебник, с.76 (доп. лексика), урок 8'],
  ['纸', 'zhǐ', 'чжы', 'бумага', 'учебник, с.57 (сноска), урок 8'],
  ['书', 'shū', 'шу', 'книга', 'учебник, с.37 (доп. лексика), урок 5'],
  ['钱包', 'qiánbāo', 'цянь-бао', 'кошелёк', 'учебник, с.37 (доп. лексика), урок 5'],
  ['铅笔', 'qiānbǐ', 'цянь-би', 'карандаш', 'учебник, с.37 (доп. лексика), урок 5'],
  ['手机', 'shǒujī', 'шоу-цзи', 'мобильный телефон', 'учебник, с.37 (доп. лексика), урок 5'],
  ['棒球', 'bàngqiú', 'бан-цю', 'бейсбол', 'учебник, с.76 (доп. лексика), урок 6'],
  ['再见', 'zàijiàn', 'цзай-цзянь', 'до свидания', 'учебник, с.37 (доп. лексика) и с.17 (комментарий), урок 3; СГУ с.18, упр.11'],
  ['见', 'jiàn', 'цзянь', 'видеть, увидеть', 'учебник, с.37 (доп. лексика) и с.17 (комментарий), урок 3'],
  // В книге этих слов как отдельных статей нет:
  ['难过', 'nánguò', 'нань-го', 'грустно', ''],                      // только в таблице СГУ с.74, упр.13, без перевода
  ['饭', 'fàn', 'фань', 'еда; рис (в слове 米饭 mǐfàn «варёный рис», учебник с.122, урок 10)', ''],  // отдельно 饭 в книге нет
  ['达莎', 'Dáshā', 'да-ша', 'Даша (имя)', '']                         // имя из текста СГУ с.33, упр.14; в словарях учебника нет
];
let FIRST21 = null;
function first21(){            // урок, в котором знак впервые встречается в словаре (слова или знаки)
  if(FIRST21) return FIRST21;
  FIRST21 = {};
  WORDS.forEach(w => [...w.hz].forEach(c => { FIRST21[c] = Math.min(FIRST21[c] || 99, w.L); }));
  CHARS.forEach(c => { FIRST21[c.hz] = Math.min(FIRST21[c.hz] || 99, c.L); });
  return FIRST21;
}
const HAN21 = /[一-鿿]/g;
function taskText21(t){
  const d = document.createElement('div');
  d.innerHTML = (t.q || '') + ' ' + (t.opts || []).map(o => (o.t || '') + (o.h || '') + (o.big || '')).join(' ') + ' ' + (t.tiles || []).map(x => x.t).join(' ') + ' ' + (t.hz || '');
  return d.textContent || '';
}
// список «новых слов» задания для урока L: [{hz, py, rr, ru, own}] (own — пояснение сайта, не из учебника)
function newWords21(t, L){
  const F = first21(), text = taskText21(t), late = new Set((text.match(HAN21) || []).filter(c => (F[c] || 99) > L));
  if(!late.size) return [];
  const used = new Set(), items = [];
  const cands = GLOSS21.map(g => ({ hz: g[0], py: g[1], rr: g[2], ru: g[3], src: g[4], own: !g[4] }))
    .concat(WORDS.map(w => ({ hz: w.hz, py: w.disp || w.py, rr: w.rr, ru: w.ru })))
    .filter(w => w.hz.length > 1 && text.includes(w.hz) && [...w.hz].some(c => late.has(c)))
    .sort((a, b) => b.hz.length - a.hz.length);
  cands.forEach(w => { if([...w.hz].some(c => late.has(c) && !used.has(c))){ items.push(w); [...w.hz].forEach(c => used.add(c)); } });
  late.forEach(c => {
    if(used.has(c)) return;
    const k = cByHz[c], g = GLOSS21.find(x => x[0] === c);
    if(k) items.push({ hz: c, py: k.py, rr: k.rr, ru: k.ru });
    else if(g) items.push({ hz: c, py: g[1], rr: g[2], ru: g[3], src: g[4], own: !g[4] });
    used.add(c);
  });
  return items;
}
function renderTask22(){
  const r = renderTask21.apply(this, arguments);
  const t = SS && SS.q && SS.q[0], box = document.querySelector('#stask');
  if(t && box && SS.L >= 1 && /^(sgu|gram|phon|sent)$/.test(SS.node) && (t.k === 'mc' || t.k === 'build') && t.gid){
    const it = newWords21(t, SS.L);
    if(it.length){
      box.insertAdjacentHTML('afterbegin', '<div class="nw21" role="note"><b>Новые слова в задании</b>' + it.map(x =>
        '<div><span class="hzs">' + esc(x.hz) + '</span> <i>' + esc(x.py) + '</i>' + rrInline(x.rr) + ' — ' + esc(x.ru) + (x.src ? ' <small class="src21">(' + esc(x.src) + ')</small>' : '') + '</div>').join('') +
        (it.some(x => x.own) ? '<small>Слова без ссылки на учебник: значения в книге нет, пояснение от сайта.</small>' : '') + '</div>');
    }
  }
  return r;
}

/* v22: режим раздела — в сессии скрыты шапка и нижняя панель, остаётся только ✕ и прогресс;
   скорость звука подписана и доступна прямо в сессии; в шапке перед списком скорости стоит подпись «Звук». */
const rateOpts22 = () => [['s', 'Медленно'], ['m', 'Средне'], ['n', 'Обычно']]
  .map(([v, n]) => '<option value="' + v + '"' + ((st.speed || 'm') === v ? ' selected' : '') + '>' + n + '</option>').join('');
// Подпись в шапке: без неё «Средне» не понятно, что именно средне (это скорость озвучки).
(function(){
  const r = document.getElementById('rateSel');
  if(!r || document.getElementById('rl22')) return;
  r.setAttribute('aria-label', 'Скорость звука');
  r.insertAdjacentHTML('beforebegin', '<label id="rl22" class="rl22" for="rateSel">Звук</label>');
})();
// Режим раздела: класс на <body> включает CSS, который прячет шапку и nav.
function renderTask(){
  document.body.classList.add('insess22');
  const r = renderTask22.apply(this, arguments);
  const sh = document.querySelector('.sess .sh');
  if(sh && SS && !sh.querySelector('#rate22')){
    sh.insertAdjacentHTML('beforeend', '<select id="rate22" class="rate22" aria-label="Скорость звука">' + rateOpts22() + '</select>');
    $('#rate22').onchange = e => {
      st.speed = e.target.value; save(); loadBin(st.speed).catch(() => {});
      const g = $('#rateSel'); if(g) g.value = st.speed;
      toast('Скорость звука: ' + e.target.selectedOptions[0].textContent);
    };
  }
  return r;
}
function route24(){ document.body.classList.remove('insess22'); return route22.apply(this, arguments); }

/* v23: один вход «Продолжить» (внизу, в центре панели), одна метрика прогресса курса, пояснение — под спойлером. */
// 1) Центральная кнопка панели называется так же, как действие, — «Продолжить»; кнопка в карточке «Сегодня» убрана
function renderNav(){
  const r = renderNav23.apply(this, arguments);
  const t = document.querySelector('#nav .fab .nt'); if(t) t.textContent = 'Продолжить';
  return r;
}
function viewPath(){
  const r = viewPath23.apply(this, arguments);
  const b = view.querySelector('.today .go');
  if(b){
    const m = /урок (\d+), (.+?)\s*▶?$/.exec(b.textContent.trim());
    const p = view.querySelector('.today .tp');
    if(m && p) p.insertAdjacentHTML('afterend', '<p class="tp nx23">Дальше: урок ' + m[1] + ', ' + esc(m[2]) + '</p>');
    if(!m || m[1]) b.remove();
  }
  // метрика курса: одна короткая строка, правила подсчёта — в спойлере
  const sm = view.querySelector('.ptitle + p.small');
  if(sm && !sm.dataset.m23){
    const i = sm.textContent.indexOf('. ');
    if(i > 0){
      const head = sm.textContent.slice(0, i + 1), rest = sm.textContent.slice(i + 2);
      sm.dataset.m23 = '1';
      sm.innerHTML = esc(head) + ' <details class="how23"><summary>Как считается</summary>' + esc(rest) + '</details>';
    }
  }
  return r;
}

/* v24: надёжность.
   1) Если сохранённый прогресс (hz5v1) повреждён или слишком велик — копия сырого текста уходит в hz5bad ДО первой записи, плюс сообщение.
   2) Если браузер не принял запись прогресса (память заполнена) — один раз показываем сообщение, а не молчим.
   3) lang="zh-CN" на китайском тексте, role="status"/aria-live на сообщениях.
   4) Журнал ошибок (hz5err, последние 20): window.onerror и необработанные промисы; в «Статистике» — кнопка «Скопировать журнал», если он не пуст. */
const ERRKEY24 = 'hz5err', BADKEY24 = 'hz5bad';
const errRead24 = () => { try{ const a = JSON.parse(lsGet(ERRKEY24) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } };
function errLog24(kind, msg, where){
  try{
    const a = errRead24(), m = String(msg === undefined ? 'без текста' : msg).slice(0, 300), last = a[a.length - 1];
    if(last && last.k === kind && last.m === m) last.n = (last.n || 1) + 1;            // подряд одинаковые — счётчик, а не новые записи
    else a.push({ t: new Date().toISOString().slice(0, 19), k: kind, m, w: String(where || '').slice(0, 120) });
    while(a.length > 20){ const i = a.findIndex(x => x.k !== 'state' && x.k !== 'storage'); a.splice(i < 0 ? 0 : i, 1); }   // важные записи вытесняются последними
    lsSet(ERRKEY24, JSON.stringify(a));
  }catch(e){}
}
window.addEventListener('error', ev => errLog24('error', ev.message, (ev.filename || '').split('/').pop() + ':' + ev.lineno));
window.addEventListener('unhandledrejection', ev => errLog24('promise', ev.reason && ev.reason.message || ev.reason, ''));

// 1) повреждённый прогресс: копия (целиком, без обрезки) уходит напрямую в localStorage до первой перезаписи.
//    Два слота: hz5bad (первая копия) и hz5bad2 (каждая следующая перезаписывает только его). Сообщение «копия лежит» — только если запись удалась.
(function(){
  const raw = lsGet('hz5v1');
  if(!raw) return;
  let bad = '';
  if(raw.length >= 2e6) bad = 'слишком большой';
  else { try{ JSON.parse(raw); }catch(e){ bad = 'не читается'; } }
  if(!bad) return;
  let slot = '';
  try{
    if(raw.length <= 3e6){
      const key = localStorage.getItem(BADKEY24) === null ? BADKEY24 : BADKEY24 + '2';
      localStorage.setItem(key, raw);
      if(localStorage.getItem(key) === raw) slot = key;
    }
  }catch(e){}
  errLog24('state', 'hz5v1 ' + bad + ', длина ' + raw.length + (slot ? ', копия ' + slot : ', копию сохранить не удалось'), 'load');
  setTimeout(() => toast(slot ? 'Сохранённый прогресс повреждён. Копия лежит в браузере (' + slot + '), начинаем с чистого листа.' : 'Сохранённый прогресс повреждён, копию сохранить не удалось. Начинаем с чистого листа.'), 600);
})();

// 2) не приняли запись — сообщаем; «хранилища нет вообще» (приватный режим, песочница) отличаем от «память заполнена»
let quotaToast24 = 0;
const lsDead24 = () => { try{ localStorage.setItem('hz5t', '1'); localStorage.removeItem('hz5t'); return false; }catch(e){ return !/quota/i.test(String(e && (e.name + e.message))) ; } };
// Запись в localStorage (три прежних слоя lsSet18 → lsSet24 → lsSet сведены в один).
// Основной прогресс (hz5v1) важнее снимков: если места в памяти браузера не хватило, удаляем снимки и пишем ещё раз.
function lsSet(k, v){
  let r, done = false;
  if(k === 'hz5v1'){ try{ localStorage.setItem(k, v); mem[k] = v; done = true; }catch(e){ try{ localStorage.removeItem(RS18_KEY); }catch(e2){} } }
  if(!done){ mem[k] = v; try{ localStorage.setItem(k, v); }catch(e){} }
  if(k === 'hz5v1'){
    let saved = false;
    try{ saved = localStorage.getItem(k) === String(v); }catch(e){}
    if(!saved && Date.now() - quotaToast24 > 60000){
      quotaToast24 = Date.now();
      const dead = lsDead24();
      errLog24('storage', (dead ? 'хранилище недоступно' : 'запись hz5v1 не принята') + ', длина ' + String(v).length, 'lsSet');
      toast(dead ? 'Сохранение недоступно в этом режиме: прогресс живёт, пока открыта вкладка.' : 'Память браузера заполнена: прогресс может не сохраниться. Освободи место или войди через Google.');
    }
  }
  return r;
}

// 3) язык и озвучка для скринридера
const a11y24 = () => {
  document.querySelectorAll('.hz:not([lang]),.plate:not([lang]),.cz:not([lang])').forEach(e => e.setAttribute('lang', 'zh-CN'));
  document.querySelectorAll('.fb:not([role])').forEach(e => { e.setAttribute('role', 'status'); e.setAttribute('aria-live', 'polite'); });
};
{
  const t = document.getElementById('toast'); if(t){ t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); }
  let busy = false;
  new MutationObserver(() => { if(busy) return; busy = true; setTimeout(() => { busy = false; a11y24(); }, 0); })
    .observe(document.body, { childList: true, subtree: true });
  a11y24();
}

// 4) журнал ошибок в «Статистике»
function route25(){
  const r = route24.apply(this, arguments);
  if(st.tab === 'stats' && errRead24().length && !document.getElementById('errcp24')){
    (document.getElementById('more114') || view).insertAdjacentHTML('beforeend', '<div class="card" id="errbox24"><div class="lbl">Журнал ошибок: ' + errRead24().length + '</div><button class="b" id="errcp24">Скопировать журнал</button></div>');
    $('#errcp24').onclick = () => {
      const txt = JSON.stringify(errRead24(), null, 1);
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Журнал скопирован'), () => toast('Не удалось скопировать'));
    };
  }
  return r;
}

