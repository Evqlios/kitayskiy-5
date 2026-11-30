/* =====================================================================
   «Словарь» (своя вкладка) и большая кнопка «Продолжить» на «Пути» (запрос владельца 28.11:
   «нет места, где посмотреть лексику; навигации нет; кнопка „Продолжить“ непонятна»).
   Словарь: поиск по иероглифам, пиньиню (без тонов) и по-русски; фильтр по уроку; слова и знаки; слова из книги вне уроков (GLOSS21).
   Строка: звук, иероглифы, пиньинь, значение, урок; нажатие на строку открывает карточку слова (разбор, примеры). Пиньинь подчиняется переключателю «拼».
   ===================================================================== */
const DS105 = { q: '', L: 'cur', kind: 'word', stt: 'all', lim: 50 };   // L: 'cur' — урок, на котором сейчас идёт курс (список короткий); stt: все / учу / новые
function dictRows105(){
  const q = DS105.q.trim().toLowerCase(), qn = pyNorm103(q), latin = /^[a-zA-Züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùü\s]+$/.test(q);
  const match = x => !q || x.hz.includes(q) || (latin && qn && pyNorm103(x.py).includes(qn)) || String(x.ru || '').toLowerCase().includes(q);
  const rows = [];
  if(DS105.kind !== 'char') WORDS.forEach(w => rows.push({ id: w.id, hz: w.hz, py: w.disp || w.py, ru: w.ru, L: w.L, k: 'word' }));
  if(DS105.kind !== 'word') CHARS.forEach(c => rows.push({ id: c.id, hz: c.hz, py: c.py, ru: c.ru, L: c.L, k: 'char' }));
  const known = new Set(rows.map(r => r.hz));
  const extra = (DS105.kind === 'char' ? [] : GLOSS21.filter(g => !known.has(g[0]) && g[0].length > 0).map(g => ({ id: '', hz: g[0], py: g[1], ru: g[3], L: 0, k: 'extra', src: g[4] })));
  const L = dsLesson114(), stOk = r => DS105.stt === 'all' || !r.id || (DS105.stt === 'learn') === !!st.prog[r.id];
  return rows.filter(r => (L === 'all' || r.L === +L) && stOk(r) && match(r)).concat(L === 'all' && DS105.stt === 'all' ? extra.filter(match) : []);
}
function dictRowHTML105(r){
  return '<div class="dr"' + (r.id ? ' data-open="' + esc(r.id) + '"' : '') + '><button class="play sm" type="button" aria-label="Послушать" ' + (r.id ? 'data-pl="' + esc(r.id) + '"' : 'data-dtts="' + esc(r.hz) + '"') + '>' + icon('volume') + '</button>' +
    '<div class="dm"><span class="hzs">' + esc(r.hz) + '</span> <i class="py">' + esc(r.py) + '</i><div class="ru">' + esc(r.ru || '') + (r.src ? ' <small class="src21">(' + esc(r.src) + ')</small>' : '') + '</div></div>' +
    (r.id ? '<button class="pn120row" type="button" data-pron="' + esc(r.id) + '" aria-label="Произнести и сравнить">🎤</button>' : '') + '<span class="dl">' + (r.L ? 'Урок ' + r.L : 'книга') + '</span></div>';
}
// выбранный урок: 'cur' заменяем номером текущего урока курса (или «все», если курс не начат)
function dsLesson114(){ if(DS105.q.trim()) return 'all';   // поиск идёт по всем урокам
  if(DS105.L !== 'cur') return DS105.L; try{ const n = nextNode(); return n && n.L > 0 ? String(n.L) : 'all'; }catch(e){ return 'all'; } }
function dictRender105(){
  const rows = dictRows105(), box = document.getElementById('dres'); if(!box) return;
  if(!rows.length){ box.innerHTML = '<p class="small" style="text-align:center;margin:24px 0">Ничего не найдено. Попробуй другое слово, «Все» или другой фильтр.</p>'; return; }
  const part = rows.slice(0, DS105.lim), grouped = dsLesson114() === 'all';
  let h = '<p class="small">Найдено: ' + rows.length + '. Нажми на строку — карточка слова, на значок — звук.</p>';
  if(grouped){
    const groups = {}; part.forEach(r => { (groups[r.L] = groups[r.L] || []).push(r); });
    h += Object.keys(groups).sort((a, b) => (+a || 99) - (+b || 99)).map(L => '<h3 class="dh">' + (+L ? 'Урок ' + L : 'Слова из книги вне уроков') + ' <small>' + groups[L].length + '</small></h3>' + groups[L].map(dictRowHTML105).join('')).join('');
  } else h += part.map(dictRowHTML105).join('');
  if(rows.length > part.length) h += '<button type="button" class="b" id="dmore114" style="width:100%;margin-top:10px">Показать ещё ' + Math.min(50, rows.length - part.length) + ' из ' + (rows.length - part.length) + '</button>';
  box.innerHTML = h;
  const m = document.getElementById('dmore114'); if(m) m.onclick = () => { DS105.lim += 50; dictRender105(); };
}
function viewDict(){
  const cur = dsLesson114(), chips = [['all', 'Все']].concat(Array.from({ length: NL }, (_, i) => [String(i + 1), String(i + 1)]));
  const seg = (id, arr, val) => '<div class="seg" role="group" id="' + id + '">' + arr.map(([k, n]) => '<button type="button" data-k="' + k + '" class="' + (val === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>';
  view.innerHTML = '<div class="dfix114" id="dfix">' +
    '<div class="dsearch"><input id="dq" type="search" inputmode="search" autocomplete="off" placeholder="Найти: иероглиф, пиньинь или по-русски" value="' + esc(DS105.q) + '" aria-label="Поиск по словарю"></div>' +
    '<div class="dchips114" id="dlsn" role="group" aria-label="Урок"><span class="dcl114">Урок</span>' + chips.map(([k, n]) => '<button type="button" data-k="' + k + '" class="' + (cur === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' +
    '<div class="drow114">' + seg('dkind', [['word', 'Слова'], ['char', 'Знаки'], ['all', 'Всё']], DS105.kind) + seg('dstt', [['all', 'Все'], ['learn', 'Учу'], ['new', 'Новые']], DS105.stt) + '</div></div>' +
    '<div id="dres"></div>';
  const hh = document.querySelector('header'); if(hh) $('#dfix').style.top = (hh.offsetHeight - 1) + 'px';
  $('#dq').oninput = e => { DS105.q = e.target.value; DS105.lim = 50; document.querySelectorAll('#dlsn button').forEach(x => x.classList.toggle('on', !DS105.q.trim() && x.dataset.k === dsLesson114())); dictRender105(); };
  const pick = (id, key) => $('#' + id).onclick = e => { const b = e.target.closest('button'); if(!b) return; DS105[key] = b.dataset.k; DS105.lim = 50; document.querySelectorAll('#' + id + ' button').forEach(x => x.classList.toggle('on', x === b)); dictRender105(); };
  pick('dkind', 'kind'); pick('dstt', 'stt'); pick('dlsn', 'L');
  const on = document.querySelector('#dlsn button.on'); if(on) $('#dlsn').scrollLeft = Math.max(0, on.offsetLeft - 60);   // выбранный урок виден в полосе
  dictRender105();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dtts]'); if(b){ e.stopPropagation(); playAudio('nw' + b.dataset.dtts, b.dataset.dtts); } }, true);
{
  const viewPath_ct = viewPath;
  viewPath = function(){
    const r = viewPath_ct.apply(this, arguments);
    const today = view.querySelector('.today');
    if(today && !today.querySelector('.bigcont')){
      const nx = typeof nextNode === 'function' ? nextNode() : null;
      const lab = nx ? 'Продолжить: урок ' + nx.L + ' · ' + nx.nm : 'Повторить слова';
      today.insertAdjacentHTML('afterend', '<button class="b pri bigcont" type="button" data-go="' + (nx ? nx.L + ':' + nx.n : 'rev') + '">' + esc(lab) + ' ▶</button>');
    }
    return r;
  };
}
