/* ---------- 2. каркас: вкладки и подвкладки ---------- */
// Прежние вкладки «Слова», «Практика», «Топики» теперь — подразделы «Учить» (st.ls).
function fixTab7(){
  if(['words', 'practice', 'topic'].includes(st.tab)){ st.ls = st.tab === 'words' ? (st.sw || 'learn') : st.tab === 'practice' ? (st.sp || 'quiz') : 'topic'; st.tab = 'study'; }
  if(!['path', 'study', 'stats'].includes(st.tab)) st.tab = 'path';
  if(!['learn', 'write', 'wlist', 'quiz', 'build', 'voice', 'topic', 'sit', 'theory', 'dialog13', 'roles13', 'dict'].includes(st.ls)) st.ls = 'learn';
}
fixTab7();
// старое значение области («core» = все уроки) в списке нет — показываем «Все уроки», а не пустое поле
setTimeout(() => { const sel = $('#scopeSel'); if(sel && !sel.value) sel.value = 'all'; }, 0);
/* Навигация (запрос владельца 28.11): пять понятных разделов. «Словарь» и «Теория» — свои вкладки (это подразделы st.ls = 'dict' | 'theory' внутри st.tab = 'study'),
   «Практика» — прежние подразделы «Учить». Кнопки «Продолжить» в панели больше нет: она — большая кнопка вверху «Пути». */
const TABS7 = [['path', 'route', 'Путь', 'path'], ['dict', 'book', 'Словарь', 'dict'], ['theory', 'bulb', 'Теория', 'theory'], ['practice', 'grid', 'Практика', 'practice'], ['stats', 'chart', 'Статистика', 'stats']];
const navKey = () => st.tab === 'path' ? 'path' : st.tab === 'stats' ? 'stats' : st.ls === 'dict' ? 'dict' : st.ls === 'theory' ? 'theory' : 'practice';
const SUBS7 = [['learn', 'Карточки'], ['write', 'Письмо'], ['wlist', 'Списки'], ['quiz', 'Тест'], ['build', 'Фразы'], ['voice', 'Голос'], ['topic', 'Топики']];
function renderNav23(){
  const cur = navKey();
  $('#nav').innerHTML = TABS7.map(([k, i, n]) => '<button class="tab' + (cur === k ? ' on' : '') + '" data-tab="' + k + '"' + (cur === k ? ' aria-current="page"' : '') + '>' + icon(i) + '<span class="nt">' + n + '</span></button>').join('');
}
function renderSub(){
  const el = $('#sub');
  if(st.tab !== 'study' || st.ls === 'dict' || st.ls === 'theory'){ el.style.display = 'none'; return; }   // у «Словаря» и «Теории» свои вкладки внизу
  el.style.display = 'block';
  el.innerHTML = '<div class="seg" role="tablist">' + SUBS7.map(([k, n]) => '<button role="tab" data-sub="' + k + '" class="' + (st.ls === k ? 'on' : '') + '" aria-selected="' + (st.ls === k) + '">' + n + '</button>').join('') + '</div>';
}
function route9(){
  fixTab7(); stopAll(); chainTok++; SS = null; view.onclick = null;
  renderNav(); renderSub(); window.scrollTo(0, 0);
  const t = st.tab, sub = st.ls, inStudy = t === 'study';
  const showDeck = inStudy && (sub === 'learn' || sub === 'quiz');
  const showScope = inStudy && (sub === 'learn' || sub === 'quiz' || sub === 'build');
  $('#ctlbar').style.display = showScope ? 'flex' : 'none';
  $('#deckSeg').style.display = showDeck ? '' : 'none';
  $('#deckSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.d === st.deck));
  updChip();
  const fn = t === 'path' ? viewPath : inStudy ? ({ learn: viewLearn, write: viewWrite, wlist: viewWList, quiz: viewQuiz, build: viewBuild, voice: viewVoice, topic: viewTopic, sit: viewSit12, theory: viewTheory13, dict: viewDict, dialog13: viewDialog13, roles13: viewRoles13 })[sub] : viewStats;
  fn();
  if(t === 'stats'){
    view.insertAdjacentHTML('afterbegin', '<h1 class="ptitle">Статистика</h1>');
    const rb = $('#setRuby'), host = rb && rb.closest('.card');
    if(host){
      host.insertAdjacentHTML('beforeend', themeCard());
      host.querySelector('.themeseg').onclick = e => {
        const b = e.target.closest('button'); if(!b) return;
        st.theme = b.dataset.theme; save(); applyTheme();
        host.querySelectorAll('.themeseg button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      };
    }
  }
}
function navClick(e){
  const b = e.target.closest('button'); if(!b) return;
  const k = b.dataset.tab;
  if(k === 'path' || k === 'stats'){ st.tab = k; }
  else if(k === 'dict' || k === 'theory'){ st.tab = 'study'; st.ls = k; }
  else { st.tab = 'study'; if(st.ls === 'dict' || st.ls === 'theory' || !st.ls) st.ls = (st.lsPrev && st.lsPrev !== 'dict' && st.lsPrev !== 'theory') ? st.lsPrev : 'learn'; }
  save(); route();
}
function subClick(e){
  const b = e.target.closest('button'); if(!b) return;
  st.ls = b.dataset.sub; save(); route();
}

