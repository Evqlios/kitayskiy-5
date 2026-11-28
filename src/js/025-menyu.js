/* ---------- меню ---------- */
function viewWList(){
  wlKill();
  if(WL.run) return wlShow();
  if(WL.hard) return wlHardShow();
  const all = wlAll(), ids = all.map(c => c.id), cnt = wlCount(ids), ms = wlMilestones();
  const next = ms.find(v => v > cnt), prev = ms.filter(v => v <= cnt).pop() || 0;
  const K = wlPoolK(), pool = wlPool(K), full = Math.floor(pool.length / WLN) * WLN;
  const sizes = []; for(let v = WLN; v <= full; v += WLN) sizes.push(v); if(pool.length > full || !sizes.length) sizes.push(pool.length);
  let size = sizes.includes(st.wls) ? st.wls : (sizes.includes(60) ? 60 : sizes[0]);
  const hsizes = []; for(let v = WLN; v <= Math.max(WLN, Math.min(240, Math.ceil(all.length / WLN) * WLN)); v += WLN) hsizes.push(v); const hsize = hsizes.includes(st.wlh) ? st.wlh : 60;
  const weak = pool.filter(c => wlState(c.id) !== 'ok').sort((a, b) => (wlState(a.id) === 'bad' ? 0 : 1) - (wlState(b.id) === 'bad' ? 0 : 1));
  const lists = []; for(let s = 0; s < all.length; s += WLN) lists.push(all.slice(s, s + WLN));
  const hzRow = L => '<div class="wlhz">' + L.map(c => '<span class="s-' + wlState(c.id) + '">' + esc(c.hz) + '</span>').join('') + '</div>';
  view.innerHTML =
    '<h1 class="ptitle">Письмо по памяти</h1>' +
    '<div class="card wlhero"><div class="lbl">Пишу по памяти верно</div>' +
      '<div class="wlbig"><b>' + cnt + '</b> из ' + all.length + '</div>' +
      '<div class="bar" style="margin:10px 0 6px"><i style="width:' + (next ? Math.round((cnt - prev) / (next - prev) * 100) : 100) + '%;background:var(--good)"></i></div>' +
      '<div class="small">' + (next ? 'Следующий рубеж — ' + next + ': осталось ' + (next - cnt) + ' (' + next + ' − ' + cnt + ')' : 'Все ' + all.length + ' знаков написаны по памяти верно') + '</div>' +
      '<div class="wlms">' + ms.map(v => '<span class="wlc' + (cnt >= v ? ' on' : '') + '">' + v + (cnt >= v ? ' ✓' : '') + '</span>').join('') + '</div></div>' +
    '<p class="small" style="margin:10px 4px">Пишешь знак пальцем (как на бумаге, порядок и направление черт любые), потом сайт накладывает твой рисунок на эталон: красным — чего не хватает, оранжевым пунктиром — лишнее, синим — верно, но неточно. Знак засчитывается, если все черты на месте. «Пишу верно» — знаки, у которых последняя проверка верна.</p>' +
    '<div class="card" style="text-align:left"><div class="lbl">Контрольная как в университете</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0 10px"><span class="small">Знаки из уроков 1–</span><select id="wlk" aria-label="До какого урока брать знаки">' +
        Array.from({ length: NL }, (_, i) => i + 1).map(k => '<option value="' + k + '"' + (k === K ? ' selected' : '') + '>' + k + ' (знаков: ' + wlPool(k).length + ')</option>').join('') + '</select></div>' +
      '<div class="seg wlsz" role="group" aria-label="Сколько знаков">' + sizes.map(v => '<button data-size="' + v + '" class="' + (v === size ? 'on' : '') + '">' + (v === pool.length && v % WLN ? 'все ' + v : v) + '</button>').join('') + '</div>' +
      '<div class="row"><button class="b pri" id="wlgo" style="flex:1">▶ Начать: ' + Math.min(size, pool.length) + ' знаков</button></div></div>' +
    (weak.length ? '<div class="card" style="text-align:left;margin-top:12px"><div class="lbl">Слабые знаки (уроки 1–' + K + ')</div><div class="small">Не пишу пока: ' + weak.length + ' — сначала те, где ты ошибался. За раз — до ' + WLN + '.</div><div class="row"><button class="b pri" id="wlweak" style="flex:1">▶ Учить слабые (' + Math.min(WLN, weak.length) + ')</button></div></div>' : '') +
    '<div class="card" style="text-align:left;margin-top:12px"><div class="lbl">Хард: по памяти, без подсказок</div><div class="small">Никакого перевода, пиньиня и звука: пустое поле и N попыток. Пишешь всё, что помнишь, и жмёшь «Больше не знаю», когда вспомнить нечего. Сайт сам узнаёт знаки по рисунку.</div>' +
      '<div class="seg wlhs" role="group" aria-label="Сколько попыток" style="margin-top:8px">' + hsizes.map(v => '<button data-hsize="' + v + '" class="' + (v === hsize ? 'on' : '') + '">' + v + '</button>').join('') + '</div>' +
      '<div class="row"><button class="b pri" id="wlhard" style="flex:1">▶ Хард: ' + hsize + ' ' + plural7(hsize, 'попытка', 'попытки', 'попыток') + '</button></div></div>' +
    '<div class="lbl" style="margin:18px 4px 6px">Списки по ' + WLN + ' знаков (в порядке курса)</div>' +
    lists.map((L, k) => { const n = wlCount(L.map(c => c.id)), l0 = L[0].L, l1 = L[L.length - 1].L; return '<div class="card wll"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><b>Список ' + (k + 1) + '</b> · знаки ' + (k * WLN + 1) + '–' + (k * WLN + L.length) + '<div class="small">' + (l0 === l1 ? 'урок ' + l0 : 'уроки ' + l0 + '–' + l1) + ' · верно ' + n + ' из ' + L.length + '</div></div><button class="b pri" data-list="' + k + '">Писать</button></div>' +
      '<div class="bar" style="margin:8px 0 6px"><i style="width:' + Math.round(n / L.length * 100) + '%;background:var(--good)"></i></div>' + hzRow(L) + '</div>'; }).join('') +
    '<div class="small" style="margin:6px 4px 0">Цвет знака: <span class="s-ok">зелёный</span> — пишу верно, <span class="s-bad">красный</span> — ошибался, серый — ещё не проверял.</div>' +
    '<div class="card" style="text-align:left;margin-top:14px"><div class="lbl">Настройки</div>' +
      '<div class="small" style="margin-bottom:4px">Что показывать вместо знака</div><div class="seg wlmode" role="group">' + [['py', 'Пиньинь и перевод'], ['ru', 'Только перевод'], ['snd', 'Только звук']].map(([k, n]) => '<button data-mode="' + k + '" class="' + ((st.wlm || 'py') === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' +
      '<div class="small" style="margin:10px 0 4px">Лист бумаги: сетка</div><div class="seg wlgr" role="group">' + WL_GRIDS.map(([k, n]) => '<button data-grid="' + k + '" class="' + ((st.wlg || 'mi') === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' +
      '<div class="small" style="margin:10px 0 4px">Лист бумаги: тон</div><div class="seg wlto" role="group">' + WL_TONES.map(([k, n]) => '<button data-tone="' + k + '" class="' + ((st.wlt || 'auto') === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' +
      '<div class="small" style="margin:10px 0 4px">Порядок знаков в списке</div><div class="seg wlord" role="group">' + [[true, 'Вперемешку'], [false, 'По порядку курса']].map(([k, n]) => '<button data-ord="' + k + '" class="' + ((st.wlr !== false) === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div></div>';
  view.onclick = e => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.size){ st.wls = +b.dataset.size; save(); return viewWList(); }
    if(b.dataset.hsize){ st.wlh = +b.dataset.hsize; save(); return viewWList(); }
    if(b.id === 'wlhard'){ st.wlh = hsize; return wlHardStart(hsize, K); }
    if(b.dataset.mode){ st.wlm = b.dataset.mode; save(); return viewWList(); }
    if(b.dataset.grid){ st.wlg = b.dataset.grid; save(); return viewWList(); }
    if(b.dataset.tone){ st.wlt = b.dataset.tone; save(); return viewWList(); }
    if(b.dataset.ord){ st.wlr = b.dataset.ord === 'true'; save(); return viewWList(); }
    if(b.dataset.list){ const k = +b.dataset.list; return wlStart('Список ' + (k + 1), lists[k]); }
    if(b.id === 'wlgo'){ st.wls = size; return wlStart('Контрольная · ' + Math.min(size, pool.length), wlShuffle(pool).slice(0, size), { keep: true }); }
    if(b.id === 'wlweak') return wlStart('Слабые знаки', weak.slice(0, WLN), { keep: true });
  };
  $('#wlk').onchange = e => { st.wlk = +e.target.value; save(); viewWList(); };
}

