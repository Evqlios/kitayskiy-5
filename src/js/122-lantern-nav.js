/* =====================================================================
   122 — навигация «Фонари и панда» (только представление; учебная логика не меняется).
   1) Нижняя панель: «Путь» · «Учить» · «Занятие» (центр, коралл) · «Статистика».
      «Занятие» одним касанием запускает следующее упражнение курса — то же, что большая «Продолжить» на «Пути»
      (nextNode → startSession; если курс пройден — повторение 'rev'). Профиль = «Статистика», отдельная кнопка в шапке не нужна.
   2) Банк слов («Слова / Правила») — кнопка-иконка в шапке.
   3) Аппаратный «Назад»: на внутренних страницах (Учить, Статистика, Слова, подразделы) в истории одна своя запись.
      «Назад» снимает её и поднимает на уровень выше (подраздел → «Учить» → «Путь»), а не закрывает сайт.
      Записи упражнения (092, hz17) и экзамена А1 (#oral-a1) не трогаем: их «Назад» работает как раньше.
   Библиотеки не нужны: чистый JavaScript (History API: pushState/popstate).
   ===================================================================== */
const NAVLP = [['path', 'route', 'Путь'], ['practice', 'grid', 'Учить'], ['go', 'play', 'Занятие'], ['stats', 'chart', 'Статистика']];
const inA1LP = () => location.hash === '#oral-a1' || location.hash.startsWith('#oral-a1/');
// какой пункт панели подсвечен: «Слова/Правила» открываются из шапки — в панели тогда ничего не выделено
const navKeyLP = () => st.tab === 'path' ? 'path' : st.tab === 'stats' ? 'stats' : (st.ls === 'dict' || st.ls === 'theory') ? '' : 'practice';
renderNav = function(){
  const cur = navKeyLP(), nav = $('#nav');
  const focused = nav.contains(document.activeElement) && document.activeElement.matches(':focus-visible') ? document.activeElement.dataset.tab : null;
  nav.innerHTML = NAVLP.map(([k, i, n]) => k === 'go'
    ? '<button type="button" class="tab lp-go" data-tab="go" aria-label="Занятие: следующее упражнение курса"><span class="lp-gob">' + icon(i) + '</span><span class="nt">' + n + '</span></button>'
    : '<button type="button" class="tab' + (cur === k ? ' on' : '') + '" data-tab="' + k + '"' + (cur === k ? ' aria-current="page"' : '') + '>' + icon(i) + '<span class="nt">' + n + '</span></button>').join('');
  if(focused) Array.from(nav.querySelectorAll('[data-tab]')).find(b=>b.dataset.tab===focused)?.focus({preventScroll:true});
  const bank = document.querySelector('.lp-bank'); if(bank){ const on = st.tab === 'study' && (st.ls === 'dict' || st.ls === 'theory'); bank.classList.toggle('on', on); bank.setAttribute('aria-pressed', on); }
};
// «Занятие»: то же действие, что «Продолжить» на «Пути». После упражнения «К карте» вернёт на «Путь».
function goLessonLP(){
  LPRefFromHub = false;
  stopAll();
  const nx = nextNode();
  st.tab = 'path'; save();
  if(nx) startSession(nx.L, nx.n); else startSession(0, 'rev');
}
function navClickLP(e){
  const b = e.target.closest('button[data-tab]'); if(!b) return;
  const k = b.dataset.tab;
  LPRefFromHub = false;
  if(k === 'go') return goLessonLP();
  if(k === 'path' || k === 'stats') st.tab = k;
  else { st.tab = 'study'; st.ls = 'hub'; }   // «Учить» открывается меню занятий
  save(); route();
}
$('#nav').onclick = navClickLP;
$('#nav').setAttribute('aria-label', 'Разделы');

// Шапка: кнопка «Слова и правила» (банк слов) вместо логотипа
(function(){
  const top = document.querySelector('header .top'); if(!top || top.querySelector('.lp-bank')) return;
  top.insertAdjacentHTML('beforeend', '<button class="lp-bank" type="button" aria-label="Слова и правила" title="Слова и правила" aria-pressed="false">' + icon('book') + '<span class="folio-bank-label">Слова</span></button>');
  top.querySelector('.lp-bank').onclick = () => { LPRefFromHub = false; st.tab = 'study'; st.ls = st.ls === 'theory' ? 'theory' : 'dict'; save(); route(); };
})();

/* ---------- «Назад» на внутренних страницах ---------- */
let LPH = history.state?.lp === 1, LPIGN = 0, LPRefFromHub = history.state?.refFromHub === true;     // LPH: наша запись истории сейчас стоит; LPIGN: время нашего history.back(), его popstate пропускаем
const depthLP = () => st.tab === 'path' ? 0 : (st.tab === 'study' && !['hub', 'dict', 'theory'].includes(st.ls)) ? 2 : (st.tab === 'study' && st.ls === 'theory' && TH13ST.open) ? 2 : 1;
function syncHistLP(tries){
  tries = tries || 0;
  if(SS || inA1LP()) return;                                              // упражнение и А1 ведут историю сами
  if(typeof POPIGN17 !== 'undefined' && POPIGN17 && Date.now() - POPIGN17 < 4000 && tries < 30){ setTimeout(() => syncHistLP(tries + 1), 120); return; }   // 092 ещё снимает свою запись — ждём
  const d = depthLP();
  const fromHub = st.tab === 'study' && ['dict', 'theory'].includes(st.ls) && LPRefFromHub;
  if(d > 0 && !LPH){ try{ history.pushState({ lp: 1, refFromHub:fromHub }, ''); LPH = true; }catch(e){} }
  else if(d > 0 && history.state?.lp === 1 && !!history.state.refFromHub !== fromHub){
    history.replaceState({...history.state,refFromHub:fromHub},'');
  }
  else if(d === 0 && LPH){ LPH = false; LPIGN = Date.now(); try{ history.back(); }catch(e){ LPIGN = 0; } }
}
{
  const route_lp = route;
  route = function(){ const r = route_lp.apply(this, arguments); try{ syncHistLP(); }catch(e){} return r; };
}
addEventListener('popstate', ev => {
  if(LPIGN && Date.now() - LPIGN < 4000){ LPIGN = 0; return; }          // это наш собственный history.back()
  LPIGN = 0;
  // сняли чужую запись (упражнение, А1): вернулись на нашу. Смотрим ev.state, а не history.state — обработчик 092 мог уже поставить свою запись
  if(ev.state?.lp === 1){ LPH = true; LPRefFromHub = ev.state.refFromHub === true; return; }
  if(!LPH) return;
  LPH = false;
  if(SS || inA1LP()) return;
  if(typeof SH !== 'undefined' && SH.length){ closeSheet(); try{ history.pushState({ lp: 1, refFromHub:LPRefFromHub }, ''); LPH = true; }catch(e){} return; }   // открыта шторка — «Назад» закрывает её
  if(document.getElementById('dlg106')){ document.querySelector('#dlg106 [data-r="stay"]')?.click(); }
  // на уровень выше
  if(st.tab === 'study' && st.ls === 'theory' && TH13ST.open){ TH13ST.open = null; }
  else if(st.tab === 'study' && (LPRefFromHub || !['hub', 'dict', 'theory'].includes(st.ls))){ LPRefFromHub = false; st.ls = 'hub'; }
  else { LPRefFromHub = false; st.tab = 'path'; st.ls = 'hub'; }
  save(); route();
  if(document.activeElement === document.body){
    const heading = view.querySelector('h1, h2');
    if(heading){ heading.tabIndex = -1; heading.focus({preventScroll:true}); }
  }
});
