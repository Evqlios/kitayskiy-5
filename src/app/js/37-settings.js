/* Настройки и профиль. Всё применяется сразу, кнопки «Сохранить» нет. */
const CLOUD_T = { off: '', loading: 'Открываю вход…', sync: 'Сверяю прогресс с облаком…', ok: 'Прогресс сохранён в облаке.', offline: 'Нет связи: прогресс на устройстве, отправлю позже.', error: 'Облако не ответило. Прогресс на устройстве, попробую ещё раз.' };
const accHtml = () => cloud.user ? `<p>${esc(cloud.user.displayName || 'Вход выполнен')}<br><span class="mut sm">${CLOUD_T[cloud.state] || ''}</span></p><div class="btns"><button type="button" class="alt" id="out">Выйти</button></div>`
  : `<p>Войди через Google, чтобы прогресс был на всех устройствах и не пропал вместе с браузером. Без входа всё хранится только здесь.</p><div class="btns"><button type="button" class="go" id="in" ${cloud.state === 'loading' ? 'disabled' : ''}>${cloud.state === 'loading' ? 'Открываю вход…' : 'Войти через Google'}</button></div>`;
const voiceList = g => VOICES.filter(v => v[0] === g).map(v => [v[1], v[3]]);
const undoGet = () => { const u = lsJson('hz5undo', null); return u && Date.now() - u.t < 600000 && (u.u || '') === ((cloud.user || {}).uid || '') ? u : null; };
const undoHtml = () => undoGet() ? '<div class="note f"><b>Прогресс сброшен</b><p>Десять минут его можно вернуть.</p><button type="button" class="alt" id="und">Вернуть прогресс</button></div>' : '';
const KEEP = ['prog', 'pt', 'pp', 'xp', 'sk', 'wr', 'wl', 'tp', 'tl'];
const codeOf = () => btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({ v: 2 }, ...KEEP.map(k => ({ [k]: st[k] === undefined ? (k === 'xp' ? 0 : k === 'sk' ? null : {}) : st[k] })))))));
screen('settings', { course: true, own: true, title: () => 'Настройки', view(){
  const g = st.voice === 'f' ? 'f' : 'm', v = voiceNow(), hlo = +lsGet('hz5hlo') || 0;
  return head('Настройки и профиль') + `<h2>Аккаунт</h2><div id="acc">${accHtml()}</div>
  <h2>Звук</h2><label class="lb">Голос</label>${sw('voice', g, [['m', 'Мужской'], ['f', 'Женский']], 'Голос')}<label class="lb">Диктор</label><div id="vl">${sw('vc', v[1], voiceList(g), 'Диктор')}</div>
  <label class="lb">Скорость</label>${sw('speed', speedNow(), SPEEDS, 'Скорость')}<label class="lb">Громкость</label>${sw('vol', soundPrefs.vol, [[25, '25 %'], [50, '50 %'], [75, '75 %'], [100, '100 %']], 'Громкость')}<label class="lb">Сколько раз читать</label>${sw('rep', soundPrefs.rep, [[1, 'Один'], [2, 'Два'], [3, 'Три']], 'Повторы')}
  <div class="btns"><button type="button" class="alt" id="smp">Послушать пример</button></div><p id="smr" class="mut sm" role="status"></p>
  ${tgl('auto', autoOn(), 'Читать автоматически', 'слово — при показе, фразу — после ответа')}${tgl('sfx', st.sfx !== false, 'Звуки ответа', 'короткий сигнал «верно» и «неверно»')}
  <label class="lb">Подсветка слов при чтении</label>${sw('hlo', hlo, [[-150, 'Раньше'], [0, 'Вовремя'], [150, 'Позже'], [300, 'Ещё позже']], 'Подсветка')}<p class="mut sm">Если наушники запаздывают, выбери «Позже».</p>
  <div class="row"><span>Звук без интернета<small id="pkt">Проверяю…</small></span><button type="button" class="alt" id="pk" disabled>Скачать</button></div>
  <h2>Чтение</h2>${tgl('pm', !noPy(), 'Пиньинь над знаками', 'в диалогах, фразах и вариантах ответа')}<label class="lb">Тема</label>${sw('theme', st.theme || 'auto', [['auto', 'Как в системе'], ['light', 'Светлая'], ['dark', 'Тёмная']], 'Тема')}
  <h2>Занятия</h2><label class="lb">Норма на день</label>${sw('gm', goalMin(), [[3, '3 мин'], [5, '5 мин'], [6, '6 мин'], [10, '10 мин'], [15, '15 мин']], 'Норма на день')}
  <label class="lb">Задания на тоны</label>${sw('nt', toneOff(), [[0, 'Как в учебнике'], [1, 'Без раздела «Тоны»'], [2, 'Без тонов и фонетики']], 'Задания на тоны')}
  <label class="lb">Семестр</label>${sw('sem', semState.cur, SEMS.map(s => [s.id, s.t, lessonsOf(s.id).length ? '' : 'готовится']), 'Семестр')}<p class="mut sm">Выбор семестра хранится на этом устройстве. Прогресс уроков общий для всех устройств.</p><div class="btns"><a class="alt" href="#/task/0/place">Найти свой урок заново</a></div>
  <h2>Данные</h2><div id="und0">${undoHtml()}</div><p>Код прогресса — копия на случай, если браузер очистит память.</p><label class="lb" for="code">Код</label><textarea class="fld" id="code" rows="3" style="padding-top:12px" spellcheck="false" autocomplete="off"></textarea><div class="btns"><button type="button" class="alt" id="cx">Показать мой код</button><button type="button" class="alt" id="ci">Загрузить из поля</button></div>
  ${tgl('er', !!st.er, 'Сообщать автору о сбоях', 'текст ошибки браузера без твоих ответов; только после входа')}
  <div class="btns"><button type="button" class="lnk" id="ej">Скопировать журнал ошибок</button><button type="button" class="lnk bad" id="rs">Сбросить прогресс</button></div>
  <h2>О сайте</h2><p>Задания составлены по учебнику «Время учить китайский!» для 5 класса (А. А. Сизова и др.) и сборнику вуза. Читают синтезированные голоса. Порядок черт — данные Make Me a Hanzi. Повторение — алгоритм FSRS.</p><p class="mut sm">Сборка ${FILES.page}, ${FILES.ver}</p>`;
}, mount(p, el){
  const pack = async () => { const v = voiceNow(), t = $('#pkt'), b = $('#pk'); if(!t) return; const s = await packSaved(v); if(!t.isConnected || b.dataset.busy) return; t.textContent = s ? `голос «${v[3]}» скачан, работает без сети` : `голос «${v[3]}», ${v[5]} МБ, лучше по Wi-Fi`; b.textContent = s ? 'Удалить' : 'Скачать'; b.dataset.s = s ? '1' : ''; b.disabled = !window.caches; };
  pack();
  const sample = () => { const it = sayOf(SENTS.find(s => !s.dup)); $('#smr').textContent = 'Загружаю…'; play(it, { tag: it.id }).then(ok => { const r = $('#smr'); if(r) r.textContent = ok ? (sound.sys ? 'Запись не загрузилась, прочитал голос телефона.' : '') : sound.state === 'error' ? 'Звук не загрузился. Проверь связь.' : ''; }); };
  wire(el, (k, v) => {
    if(k === 'voice'){ st.voice = v; $('#vl').innerHTML = sw('vc', voiceNow()[1], voiceList(v), 'Диктор'); pack(); sample(); } else if(k === 'vc'){ st[st.voice === 'f' ? 'vf' : 'vm'] = v; pack(); sample(); }
    else if(k === 'speed'){ st.speed = v; sample(); } else if(k === 'vol' || k === 'rep'){ soundPrefs[k] = +v; saveSound(); return sample(); } else if(k === 'auto') st.auto = v; else if(k === 'sfx'){ st.sfx = v; if(v) sfx('ok'); }
    else if(k === 'hlo') return lsSet('hz5hlo', v); else if(k === 'pm') return setPinyin(v); else if(k === 'theme'){ st.theme = v; applyTheme(); } else if(k === 'gm'){ if(+v === 6) delete st.gm; else st.gm = +v; } else if(k === 'nt') st.nt = +v; else if(k === 'sem') return setSem(+v); else if(k === 'er') st.er = v;
    save();
  });
  const redraw = () => { if(!$('#acc')) return cloudSubs.delete(redraw); $('#acc').innerHTML = accHtml(); }; cloudSubs.add(redraw);
  el.addEventListener('click', async e => {
    const id = (e.target.closest('button') || {}).id; if(!id) return;
    if(id === 'in') signIn(); if(id === 'smp') sample();
    if(id === 'out' && await ask('Выйти из аккаунта?', '<p>Прогресс останется на этом устройстве и в облаке.</p>', [['y', 'Выйти', 'go'], ['n', 'Остаться']]) === 'y') signOutNow();
    if(id === 'pk'){ const b = $('#pk'), v = voiceNow(); if(b.dataset.s){ await dropPacks(v); return pack(); } b.dataset.busy = '1'; b.disabled = true; try{ await savePacks(v, x => { const t = $('#pkt'); if(t) t.textContent = `Скачиваю: ${Math.round(x * v[5])} из ${v[5]} МБ`; }); }catch(x){ toast('Скачать не получилось. Проверь связь и место в памяти, потом нажми ещё раз.'); } delete b.dataset.busy; pack(); }
    if(id === 'cx'){ const t = $('#code'); t.value = codeOf(); t.select(); try{ await navigator.clipboard.writeText(t.value); toast('Код скопирован'); }catch(x){ toast('Выдели и скопируй код из поля'); } }
    if(id === 'ci'){ let c = null; try{ const raw = $('#code').value.trim(); if(raw.length < 600000 && /^[A-Za-z0-9+/=]+$/.test(raw)){ const o = JSON.parse(decodeURIComponent(escape(atob(raw)))); c = cleanState(o && o.v === 2 ? o : { prog: o }); } }catch(x){} if(!c || !c.prog || !Object.keys(c.prog).length) return toast('Код не распознан. Вставь его в поле целиком.');
      if(await ask('Загрузить прогресс из кода?', `<p>В коде ${count(Object.keys(c.prog).length, 'карточка', 'карточки', 'карточек')}. Они заменят то, что есть сейчас.</p>`, [['y', 'Загрузить', 'go'], ['n', 'Отмена']]) === 'y'){ KEEP.forEach(k => { if(c[k] !== undefined) st[k] = c[k]; }); save(); toast('Прогресс загружен'); } }
    if(id === 'ej'){ const t = JSON.stringify(lsJson('hz5err', [])); try{ await navigator.clipboard.writeText(FILES.page + ' ' + FILES.ver + ' ' + navigator.userAgent + '\n' + t); toast(t === '[]' ? 'Журнал пуст, скопированы только сведения о браузере' : 'Журнал скопирован'); }catch(x){ $('#code').value = t; toast('Журнал в поле «Код»: скопируй его вручную'); } }
    if(id === 'rs' && await ask('Сбросить весь прогресс?', `<p>Пропадут слова, разделы, серия и очки на всех устройствах этого аккаунта. Настройки останутся. Десять минут сброс можно отменить.</p>`, [['n', 'Оставить', 'go'], ['y', 'Сбросить']]) === 'y'){
      lsSet('hz5undo', JSON.stringify({ u: (cloud.user || {}).uid || '', t: Date.now(), d: Object.assign({}, ...KEEP.concat('err', 'sl').map(k => ({ [k]: st[k] }))) }));
      st.prog = {}; st.pt = {}; st.pp = {}; st.xp = 0; st.sk = null; st.wr = {}; st.wl = {}; st.tp = {}; st.tl = {}; delete st.err; delete st.errx; delete st.sl; st.reset = Date.now(); lsDel('hz5rs'); lsDel(RS_KEY); save(); $('#und0').innerHTML = undoHtml(); $('#und0').scrollIntoView({ block: 'center' });
    }
    if(id === 'und'){ const u = undoGet(); if(!u) return; const d = u.d || {}; Object.keys(d.prog || {}).forEach(k => { const c = st.prog[k]; if(!c || (d.prog[k].lr || 0) > (c.lr || 0)) st.prog[k] = d.prog[k]; }); ['pt', 'pp', 'wr', 'wl', 'tp', 'tl'].forEach(k => { st[k] = Object.assign({}, d[k] || {}, st[k] || {}); }); st.xp = (st.xp || 0) + (d.xp || 0); { const x = cleanErr(d.err); if(Object.keys(x).length) st.err = trimErr(Object.assign(x, st.err || {})); } if(d.sl > 1) st.sl = d.sl; if(d.sk && (!st.sk || (st.sk.n || 0) <= (d.sk.n || 0))) st.sk = d.sk; st.reset = Date.now(); lsDel('hz5undo'); save(); $('#und0').innerHTML = ''; toast('Прогресс возвращён'); }
  });
} });
