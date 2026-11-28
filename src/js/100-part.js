/* =====================================================================
   v29 — единый фильтр в «Учить» и вводный экран «Как тут учиться» (site40, круг 5).
   1) Фильтр «урок / группа уроков» (поле сверху) действовал на 5 вкладок («Карточки», «Письмо», «Тест», «Фразы», «Голос»),
      но был виден только на трёх: на «Письме» и «Голосе» он работал скрыто. Теперь панель видна на всех пяти,
      а под ней строка «Сейчас: … — N …» говорит, что именно выбрано и сколько там предметов. Переключатель «Знаки / Слова» —
      только там, где он действует («Карточки», «Тест»). Топики от фильтра не зависят: панели там нет.
   2) Вводный экран «Как тут учиться» — один раз при первом входе во «Учить» (запоминается в этом браузере: localStorage 'hz5how',
      в облако не уходит) и ссылка «? Как тут учиться» под строкой вкладок (не <button>: иначе её посчитают вкладкой), чтобы открыть снова.
   Откат: убрать вызов patch29.py из build.sh.
   ===================================================================== */
const HOW29 = [
  ['Карточки', 'знак или слово со звуком и значением; отвечаешь «Ещё раз / Помню / Легко» — сайт сам решает, когда спросить снова.'],
  ['Письмо', 'пишешь знак по чертам, подсказка показывает порядок.'],
  ['Тест', 'вопрос с вариантами по знакам и словам.'],
  ['Фразы', 'собираешь предложение из плиток.'],
  ['Голос', 'читаешь фразу вслух, нужно распознавание речи (Chrome на Android).'],
  ['Топики', 'учишь рассказ по шагам, пока не сможешь без подсказок.'],
  ['Ситуации', 'фразы из учебника, собранные по случаю.'],
  ['Теория', 'короткие правила из учебника со страницами книги; сначала самые трудные.'],
];
const howSeen29 = () => { try{ return !!localStorage.getItem('hz5how'); }catch(e){ return true; } };
const howMark29 = () => { try{ localStorage.setItem('hz5how', '1'); }catch(e){} };
function howHTML29(){
  return '<section class="card how29" id="how29"><div class="lbl">Как тут учиться</div>' +
    '<ul>' + HOW29.map(([n, t]) => '<li><b>' + n + '</b> — ' + t + '</li>').join('') + '</ul>' +
    '<p class="small"><b>Что учим.</b> Поле сверху выбирает урок или группу уроков; оно действует на «Карточки», «Письмо», «Тест», «Фразы» и «Голос». «Знаки / Слова» переключает набор в «Карточках» и «Тесте».</p>' +
    '<p class="small">Порядок по урокам — на вкладке «Путь», большая кнопка «Продолжить» сама предложит, что делать дальше.</p>' +
    '<div class="row"><button class="b pri" id="how29ok">Понятно</button></div></section>';
}
function scopeName29(){
  const sel = $('#scopeSel'); if(!sel) return '';
  const o = [...sel.options].find(x => x.value === st.scope);       // по значению в st.scope (его же читают все вкладки), а не по тому, что показано в поле
  return o ? o.textContent : 'Все уроки';
}
function filterLine29(){
  const sub = st.ls;
  let n, what;
  if(sub === 'learn' || sub === 'quiz'){ n = deckAll().filter(inScope).length; what = st.deck === 'char' ? 'знаков' : 'слов'; }
  else if(sub === 'write'){ n = CHARS.filter(inScope).length; what = 'знаков'; }
  else if(sub === 'build'){ n = SENTS.filter(s => !s.dup).filter(inScope).length; what = 'фраз'; }
  else if(sub === 'voice'){ n = SENTS.filter(s => !s.dup).filter(inScope).length + WORD_DECK.filter(inScope).filter(w => w.hz.length > 1).length; what = 'фраз и слов'; }
  else return '';
  return 'Сейчас: <b>' + esc(scopeName29()) + '</b> — ' + (n ? n + ' ' + what : 'здесь пока пусто, показано всё');
}
function route(){
  const r = route29.apply(this, arguments);
  try{
    const bar = $('#ctlbar'), inStudy = st.tab === 'study';
    let ln = document.getElementById('flt29');
    if(bar && !ln){ ln = document.createElement('div'); ln.id = 'flt29'; ln.className = 'small'; ln.style.cssText = 'flex:1 1 100%;margin-top:4px'; bar.appendChild(ln); }
    if(inStudy && /^(learn|write|quiz|build|voice)$/.test(st.ls)){
      bar.style.display = 'flex';
      $('#deckSeg').style.display = (st.ls === 'learn' || st.ls === 'quiz') ? '' : 'none';
      if(ln) ln.innerHTML = filterLine29();
    }else if(ln) ln.innerHTML = '';
    if(inStudy && st.ls !== 'dict' && st.ls !== 'theory' && st.ls !== 'hub'){   // у «Словаря» и «Теории» свои вкладки, вводный экран «Как тут учиться» им не нужен
      const sub = $('#sub');
      if(sub && !sub.querySelector('#how29btn')) sub.insertAdjacentHTML('beforeend', '<div class="small" style="margin-top:6px"><span id="how29btn" role="button" tabindex="0" aria-label="Как тут учиться" style="text-decoration:underline;cursor:pointer;padding:8px 0;display:inline-block">? Как тут учиться</span></div>');
      const openHow = () => {
        if(document.getElementById('how29')) return;
        view.insertAdjacentHTML('afterbegin', howHTML29());
        document.getElementById('how29ok').onclick = () => { howMark29(); const c = document.getElementById('how29'); if(c) c.remove(); };
      };
      const hb = document.getElementById('how29btn'); if(hb){ hb.onclick = openHow; hb.onkeydown = e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openHow(); } }; }
      // автоматически «Как тут учиться» больше не открывается: есть меню практики, подсказка — по ссылке «? Как тут учиться»
    }
  }catch(e){}
  return r;
}

