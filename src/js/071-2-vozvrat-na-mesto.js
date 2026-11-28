/* ---------- 2. возврат на место ---------- */
let RET10 = null, LAST10 = null, NAV10 = false, KEY10 = '';
function startSession16(L, node){
  const mine = !RET10;
  if(mine) RET10 = { tab: st.tab, ls: st.ls, y: window.scrollY };   // откуда начали (при «Дальше» из итогов не перезаписываем)
  LAST10 = { L, node };
  const r = startSession10.apply(this, arguments);
  if(!SS && mine) RET10 = null;                                        // задание не началось (нет упражнений) — возвращать некуда
  return r;
}
// клики по нижней панели и подвкладкам — осознанный переход: наверх; все остальные перерисовки остаются на месте
document.addEventListener('click', e => { if(e.target.closest && e.target.closest('#nav,#sub')) NAV10 = true; }, true);
function route17(){
  const r = RET10, y0 = window.scrollY, nav = NAV10, was = KEY10;
  RET10 = null; NAV10 = false; TL10.mode = 'list'; TL10.ex = null;
  const now = st.tab + '|' + st.ls;
  const back = r && r.tab === st.tab && r.ls === st.ls;
  if(back && st.tab === 'path' && LAST10 && LAST10.L > 0) st.open = LAST10.L;   // открыть урок, который только что проходил
  route10.apply(this, arguments);
  KEY10 = st.tab + '|' + st.ls;
  if(back){
    const el = st.tab === 'path' && LAST10 ? view.querySelector('.node[data-go="' + LAST10.L + ':' + LAST10.node + '"]') : null;
    if(el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); else window.scrollTo(0, r.y);
  } else if(!nav && was === now) window.scrollTo(0, y0);
}

