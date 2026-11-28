/* ---------- 2. каркас: вкладки и подвкладки ---------- */
// Прежние вкладки «Слова», «Практика», «Топики» теперь — подразделы «Учить» (st.ls).
function fixTab7(){
  if(['words', 'practice', 'topic'].includes(st.tab)){ st.ls = st.tab === 'words' ? (st.sw || 'learn') : st.tab === 'practice' ? (st.sp || 'quiz') : 'topic'; st.tab = 'study'; }
  if(!['path', 'study', 'stats'].includes(st.tab)) st.tab = 'path';
  if(!['learn', 'write', 'wlist', 'quiz', 'build', 'voice', 'topic', 'sit', 'theory', 'dialog13', 'roles13'].includes(st.ls)) st.ls = 'learn';
}
fixTab7();
// старое значение области («core» = все уроки) в списке нет — показываем «Все уроки», а не пустое поле
setTimeout(() => { const sel = $('#scopeSel'); if(sel && !sel.value) sel.value = 'all'; }, 0);
const TABS7 = [['path', 'route', 'Путь'], ['study', 'book', 'Учить'], ['go', 'play', 'Занятие'], ['stats', 'chart', 'Статистика']];
const SUBS7 = [['learn', 'Карточки'], ['write', 'Письмо'], ['wlist', 'Списки'], ['quiz', 'Тест'], ['build', 'Фразы'], ['voice', 'Голос'], ['topic', 'Топики']];
function renderNav23(){
  $('#nav').innerHTML = TABS7.map(([k, i, n]) => k === 'go'
    ? '<button class="fab" data-tab="go" aria-label="Занятие: продолжить"><span class="fb7">' + icon('play') + '</span><span class="nt">' + n + '</span></button>'
    : '<button class="tab' + (st.tab === k ? ' on' : '') + '" data-tab="' + k + '"' + (st.tab === k ? ' aria-current="page"' : '') + '>' + icon(i) + '<span class="nt">' + n + '</span></button>').join('');
}
function renderSub(){
  const el = $('#sub');
  if(st.tab !== 'study'){ el.style.display = 'none'; return; }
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
  const fn = t === 'path' ? viewPath : inStudy ? ({ learn: viewLearn, write: viewWrite, wlist: viewWList, quiz: viewQuiz, build: viewBuild, voice: viewVoice, topic: viewTopic, sit: viewSit12, theory: viewTheory13, dialog13: viewDialog13, roles13: viewRoles13 })[sub] : viewStats;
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
  if(b.dataset.tab === 'go') return goNow();
  st.tab = b.dataset.tab; save(); route();
}
function subClick(e){
  const b = e.target.closest('button'); if(!b) return;
  st.ls = b.dataset.sub; save(); route();
}

