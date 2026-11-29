/* =====================================================================
   Единый переключатель пиньиня (запрос владельца 28.11): кнопка «拼 Пиньинь вкл/выкл» в шапке и в шапке раздела на каждом экране.
   st.pm = 'on' (по умолчанию: пиньинь виден как раньше) | 'off' (иероглифы без пиньиня: пиньинь скрыт в карточках, вариантах, плитках и над знаками;
   после ответа он показывается в разборе, а в разделах «Фонетика» и «Пиньинь и тоны» и в «Теории» виден всегда, потому что там пиньинь — сам предмет).
   Реализация через класс body.pyoff (CSS) — код экранов не меняется.
   ===================================================================== */
const pmOff = () => st.pm === 'off';
function pmNeed(){
  if(SS && /^(phon|tone|intro[2-4])$/.test(SS.node)) return true;                       // пиньинь — предмет раздела
  return st.tab === 'study' && (st.ls === 'theory' || st.ls === 'quiz' && st.qmode === 'py' || st.ls === 'quiz' && st.qmode === 'tone');
}
function pmApply(){
  document.body.classList.toggle('pyoff', pmOff());
  document.body.classList.toggle('pyneed', pmNeed());
  document.querySelectorAll('.pybtn').forEach(b => { b.setAttribute('aria-pressed', String(!pmOff())); const s = b.querySelector('.pyst'); if(s) s.textContent = pmOff() ? 'выкл' : 'вкл'; });
}
function pmToggle(){
  st.pm = pmOff() ? 'on' : 'off'; save(); pmApply();
  toast(pmOff() ? 'Пиньинь скрыт. Он появится после ответа, в «Теории» и в разделах про тоны.' : 'Пиньинь показан');
}
const pmBtnHTML = () => '<button class="pybtn" type="button" aria-label="Пиньинь: показать или скрыть" title="Показать или скрыть пиньинь"><b>拼</b><span class="pyl">Пиньинь</span><i class="pyst"></i></button>';
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.pybtn'); if(b){ e.preventDefault(); pmToggle(); } });
(function(){
  const top = document.querySelector('header .top'), chip = document.getElementById('chip');
  if(top && !top.querySelector('.pybtn')){ top.insertAdjacentHTML('beforeend', pmBtnHTML()); const b = top.querySelector('.pybtn'), r = document.getElementById('rateSel'); if(r) top.insertBefore(b, r); }
})();
{
  const renderTask_pm = renderTask;
  renderTask = function(){
    const r = renderTask_pm.apply(this, arguments);
    const sh = document.querySelector('.sess .sh');
    if(sh && !sh.querySelector('.pybtn')) sh.insertAdjacentHTML('beforeend', pmBtnHTML());
    pmApply();
    return r;
  };
  const route_pm = route;
  route = function(){ const r = route_pm.apply(this, arguments); pmApply(); return r; };
}
pmApply();
