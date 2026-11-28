/* =====================================================================
   «Словарь» (своя вкладка) и большая кнопка «Продолжить» на «Пути» (запрос владельца 28.11:
   «нет места, где посмотреть лексику; навигации нет; кнопка „Продолжить“ непонятна»).
   Словарь: поиск по иероглифам, пиньиню (без тонов) и по-русски; фильтр по уроку; слова и знаки; слова из книги вне уроков (GLOSS21).
   Строка: звук, иероглифы, пиньинь, значение, урок; нажатие на строку открывает карточку слова (разбор, примеры). Пиньинь подчиняется переключателю «拼».
   ===================================================================== */
const DS105 = { q: '', L: 'all', kind: 'word' };
function dictRows105(){
  const q = DS105.q.trim().toLowerCase(), qn = pyNorm103(q), latin = /^[a-zA-Züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùü\s]+$/.test(q);
  const match = x => !q || x.hz.includes(q) || (latin && qn && pyNorm103(x.py).includes(qn)) || String(x.ru || '').toLowerCase().includes(q);
  const rows = [];
  if(DS105.kind !== 'char') WORDS.forEach(w => rows.push({ id: w.id, hz: w.hz, py: w.disp || w.py, ru: w.ru, L: w.L, k: 'word' }));
  if(DS105.kind !== 'word') CHARS.forEach(c => rows.push({ id: c.id, hz: c.hz, py: c.py, ru: c.ru, L: c.L, k: 'char' }));
  const known = new Set(rows.map(r => r.hz));
  const extra = (DS105.kind === 'char' ? [] : GLOSS21.filter(g => !known.has(g[0]) && g[0].length > 0).map(g => ({ id: '', hz: g[0], py: g[1], ru: g[3], L: 0, k: 'extra', src: g[4] })));
  return rows.filter(r => (DS105.L === 'all' || r.L === +DS105.L) && match(r)).concat(DS105.L === 'all' ? extra.filter(match) : []);
}
function dictRowHTML105(r){
  return '<div class="dr"' + (r.id ? ' data-open="' + esc(r.id) + '"' : '') + '><button class="play sm" type="button" aria-label="Послушать" ' + (r.id ? 'data-pl="' + esc(r.id) + '"' : 'data-dtts="' + esc(r.hz) + '"') + '>' + icon('volume') + '</button>' +
    '<div class="dm"><span class="hzs">' + esc(r.hz) + '</span> <i class="py">' + esc(r.py) + '</i><div class="ru">' + esc(r.ru || '') + (r.src ? ' <small class="src21">(' + esc(r.src) + ')</small>' : '') + '</div></div>' +
    '<span class="dl">' + (r.L ? 'Урок ' + r.L : 'книга') + '</span></div>';
}
function dictRender105(){
  const rows = dictRows105(), box = document.getElementById('dres'); if(!box) return;
  if(!rows.length){ box.innerHTML = '<p class="small" style="text-align:center;margin:24px 0">Ничего не найдено. Попробуй другое слово или «Все уроки».</p>'; return; }
  const groups = {}; rows.forEach(r => { (groups[r.L] = groups[r.L] || []).push(r); });
  box.innerHTML = '<p class="small">Найдено: ' + rows.length + '. Нажми на строку — откроется карточка слова, на значок — звук.</p>' +
    Object.keys(groups).sort((a, b) => (+a || 99) - (+b || 99)).map(L => '<h3 class="dh">' + (+L ? 'Урок ' + L : 'Слова из книги вне уроков') + ' <small>' + groups[L].length + '</small></h3>' + groups[L].map(dictRowHTML105).join('')).join('');
}
function viewDict(){
  const lessons = Array.from({ length: NL }, (_, i) => i + 1);
  view.innerHTML = '<h1 class="ptitle">Словарь</h1>' +
    '<div class="dsearch"><input id="dq" type="search" inputmode="search" autocomplete="off" placeholder="Найти: иероглиф, пиньинь или по-русски" value="' + esc(DS105.q) + '" aria-label="Поиск по словарю"></div>' +
    '<div class="dfilter"><select id="dlsn" aria-label="Урок"><option value="all">Все уроки</option>' + lessons.map(l => '<option value="' + l + '"' + (String(DS105.L) === String(l) ? ' selected' : '') + '>Урок ' + l + '</option>').join('') + '</select>' +
    '<div class="seg" role="tablist" id="dkind">' + [['word', 'Слова'], ['char', 'Знаки'], ['all', 'Всё']].map(([k, n]) => '<button type="button" data-k="' + k + '" class="' + (DS105.kind === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div></div>' +
    '<div id="dres"></div>';
  $('#dq').oninput = e => { DS105.q = e.target.value; dictRender105(); };
  $('#dlsn').onchange = e => { DS105.L = e.target.value; dictRender105(); };
  $('#dkind').onclick = e => { const b = e.target.closest('button'); if(!b) return; DS105.kind = b.dataset.k; document.querySelectorAll('#dkind button').forEach(x => x.classList.toggle('on', x === b)); dictRender105(); };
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
try{ route(); }catch(e){ console.error('route105', e); }   // первый показ был до подключения этого модуля: перерисовать
