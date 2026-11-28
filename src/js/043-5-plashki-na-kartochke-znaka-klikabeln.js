/* ---------- 5. Плашки на карточке знака кликабельны ----------
   data-open="w012" — откроет карточку слова/знака (со звуком), data-topic="2" — перейдёт в топик 2. */
const lkW = hz => { const w = wByHz[hz]; return w ? '<button class="lk" data-open="' + w.id + '">' + esc(hz) + '</button>' : '<span class="hzs">' + esc(hz) + '</span>'; };
const lkC = ch => { const c = cByHz[ch]; return c ? '<button class="lk" data-open="' + c.id + '">' + esc(ch) + '</button>' : '<span class="hzs">' + esc(ch) + '</span>'; };
const lkT = T => T.map(k => '<button class="lk" data-topic="' + k + '">' + k + '</button>').join(', ');
function chips8(it){
  const out = [];
  if(it.tokens){ out.push('<span class="chip">' + esc(it.src) + '</span>'); return out.join(''); }
  let where = 'Урок ' + it.L + topicOf(it.L);
  if(isChar(it)){
    where += it.p ? ' · 5 класс учебник, с.' + it.p : (it.firstsrc ? ' · ' + esc(it.firstsrc) : (it.firstw !== it.hz ? ' · из топика' : ''));
    out.push('<span class="chip">' + where + '</span>');
    if(it.firstw !== it.hz) out.push('<span class="chip">в слове ' + lkW(it.firstw) + '</span>');
    if(it.T.length) out.push('<span class="chip">В текстах топиков: ' + lkT(it.T) + '</span>');
    if(it.also.length) out.push('<span class="chip">Ещё в: ' + it.also.map(a => lkW(a.hz) + ' <small>(урок ' + a.L + (a.p ? ', с.' + a.p : '') + ')</small>').join(' · ') + (it.n_words > it.also.length ? ' +' + (it.n_words - it.also.length) : '') + '</span>');
  } else {
    where += it.p ? ' · 5 класс учебник, с.' + it.p : (it.src ? ' · ' + esc(it.src) : '');
    out.push('<span class="chip">' + where + '</span>');
    if(it.T.length) out.push('<span class="chip">В текстах топиков: ' + lkT(it.T) + '</span>');
    if(it.hz.length > 1) out.push('<span class="chip">Знаки в слове: ' + [...it.hz].map(c => lkC(c) + (cByHz[c] ? ' <small>(урок ' + cByHz[c].L + ')</small>' : '')).join(' · ') + '</span>');
    if(it.kind === 'name') out.push('<span class="chip">имя / фамилия</span>');
    if(it.kind === 'sample') out.push('<span class="chip">знак из образцов</span>');
  }
  return out.join('');
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-topic]'); if(!t) return;
  e.stopPropagation();
  SH = []; sheetRender(); stopAll();
  st.tab = 'study'; st.ls = 'topic'; st.ttopic = +t.dataset.topic; st.tcum = false; TS.stage = 'read'; save(); route();
  toast('Топик ' + t.dataset.topic + ': текст целиком');
}, true);

