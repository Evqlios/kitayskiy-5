/* ---------- лист бумаги: сетка и тон фона поля (st.wlg, st.wlt) ---------- */
const WL_GRIDS = [['mi', '米字格'], ['tian', '田字格'], ['cell', 'Клетка'], ['none', 'Чистый лист']], WL_TONES = [['auto', 'как в теме'], ['paper', 'светлый лист']];
const wlPaperCls = () => ' g-' + (st.wlg || 'mi') + ((st.wlt || 'auto') === 'paper' ? ' paperl' : '');
const wlGName = () => (WL_GRIDS.find(x => x[0] === (st.wlg || 'mi')) || WL_GRIDS[0])[1], wlTName = () => (WL_TONES.find(x => x[0] === (st.wlt || 'auto')) || WL_TONES[0])[1];
const wlPaperRow = () => '<div class="wlpp"><button class="b" id="wlpg" aria-label="Сетка листа">Сетка: ' + wlGName() + '</button><button class="b" id="wlpt" aria-label="Тон листа">Лист: ' + wlTName() + '</button></div>';
function wlPaperBind(){                              // кнопки под полем переключают сетку и тон, не перерисовывая экран (рисунок не пропадает)
  const pad = $('#wlpad'), apply = () => { pad.className = pad.className.replace(/\s*\bg-\w+/g, '').replace(/\s*\bpaperl\b/g, '') + wlPaperCls(); $('#wlpg').textContent = 'Сетка: ' + wlGName(); $('#wlpt').textContent = 'Лист: ' + wlTName(); save(); };
  const next = (L, cur) => L[(L.findIndex(x => x[0] === cur) + 1) % L.length][0];
  $('#wlpg').onclick = () => { st.wlg = next(WL_GRIDS, st.wlg || 'mi'); apply(); };
  $('#wlpt').onclick = () => { st.wlt = next(WL_TONES, st.wlt || 'auto'); apply(); };
}

