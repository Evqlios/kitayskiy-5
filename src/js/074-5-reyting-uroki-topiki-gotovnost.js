/* ---------- 5. рейтинг: уроки, топики, готовность ---------- */
// Урок «пройден», если пройдены все его доступные разделы (так же считает экран «Путь»).
function lessonsFull10(){
  let n = 0;
  for(let L = 1; L <= NL; L++){ const sg = NODES.filter(([k]) => nodeAv7(L, k)); if(sg.length && sg.every(([k]) => nodeStars(L, k))) n++; }
  return n;
}
// Готовность = среднее двух долей: (уроки ÷ NL + топики ÷ 5) ÷ 2, NL = 15. Пример: 6 уроков и 2 топика → (6 ÷ 15 + 2 ÷ 5) ÷ 2 = (0,4 + 0,4) ÷ 2 = 0,4 → 40%.
const ready10 = (l, p) => Math.round(100 * (l / NL + p / 5) / 2);
function myDoc(sec){
  return { fields: { n: { stringValue: st.nick }, w: { stringValue: weekKey() }, s: intF(Math.min(sec == null ? wkSec() : sec, 360000)), k: intF(Math.min(streakNow(), 1000)), m: intF(Math.min(knownCount(), WCAP)), l: intF(lessonsFull10()), p: intF(topicsDone10()), t: intF(Date.now()) } };
}
/* аудит 1.4: рейтинг читал весь список при каждом показе и переключении вкладок. Теперь копия в памяти на 2 минуты
   (ключ: вход + неделя); «Обновить», первая запись строки и выход из рейтинга сбрасывают её. Расчёт: 200 человек × 200 строк × 2 открытия = 80 000 чтений в день, с копией — не больше одного чтения списка в 2 минуты на человека. */
let BOARDC = null;
const BOARD_TTL = 120000;
async function loadBoard(){
  const u0 = rUser(), ck = (u0 ? u0.uid : '') + '|' + weekKey();
  if(BOARDC && BOARDC.k === ck && Date.now() - BOARDC.t < BOARD_TTL) return BOARDC.rows;
  const rows = await loadBoard0();
  BOARDC = { k: ck, t: Date.now(), rows };
  return rows;
}
async function loadBoard0(){
  /* site45: Firestore отдаёт список страницами; раньше читалась только первая (100 записей), участники дальше пропадали.
     Теперь идём по nextPageToken: до 300 записей за запрос (максимум REST) и не больше 10 запросов (3000 человек — защита от бесконечного цикла). */
  const w = weekKey(), docs = []; let tok = '';
  for(let page = 0; page < 10; page++){
    const j = await fsReq('GET', '?pageSize=300' + (tok ? '&pageToken=' + encodeURIComponent(tok) : ''));
    docs.push.apply(docs, j.documents || []);
    tok = j.nextPageToken || ''; if(!tok) break;
  }
  return docs.map(d => { const f = d.fields || {}, g = k => f[k] && (f[k].integerValue !== undefined ? +f[k].integerValue : f[k].stringValue);
    const l = Math.min(NL, +g('l') || 0), p = Math.min(5, +g('p') || 0);
    return { id: d.name.split('/').pop(), n: String(g('n') || '?').slice(0, 20), s: g('w') === w ? (+g('s') || 0) : 0, k: +g('k') || 0, m: +g('m') || 0, l, p, r: ready10(l, p) }; });
}
let RBOX29 = '';   // последняя показанная таблица рейтинга: при повторном открытии показываем её сразу, не «Загружаю…»
let RT10 = 'wk';   // site62: вкладки «Неделя» (по умолчанию) и «Знания»; значение 'all' — «Знания»
async function renderRating11(){
  const box = document.getElementById('rating'); if(!box) return;
  const u = rUser();
  const head = '<div class="rhead"><b>Общий рейтинг</b></div>';
  if(!st.rate || !u){
    // site62: общий рейтинг без кода. Участвовать можно гостем (без входа) или после входа через Google.
    const gU = window.hzGetUser && window.hzGetUser();
    const first = st.nick || cleanNick((((u && u.displayName) || '').split(' ')[0]) || '');
    box.innerHTML = head + '<p class="small">Участие по желанию: все участники в одном общем рейтинге. Другие увидят ник, пройденные уроки, выученные топики, слова, минуты за неделю и серию. Почту и фамилию не показываем. Можно участвовать гостем, без входа: если потом войдёшь через Google, ник и результат перейдут на аккаунт. Выйти из рейтинга можно в любой момент.</p>' +
      '<input type="text" id="rnick" maxlength="20" placeholder="Твой ник" value="' + esc(first) + '" style="font-size:18px;margin:8px 0">' +
      '<div class="row"><button class="b pri" id="rjoin">' + (gU ? 'Участвовать' : 'Участвовать гостем') + '</button>' + (gU ? '' : '<button class="b" id="rlogin">Войти через Google</button>') + '</div>';
    const lg = $('#rlogin'); if(lg) lg.onclick = () => { const a = document.getElementById('acct'); if(a) a.click(); };
    $('#rjoin').onclick = async () => {
      const n = cleanNick($('#rnick').value); if([...n].length < 2){ toast('Ник: от 2 до 20 знаков'); return; }   // site52: считаем знаки как правила Firestore (эмодзи = 1), не единицы UTF-16
      st.nick = n; st.rate = true; PUB = null; save();
      if(!rUser()){
        try{ await guestCreate(); }
        catch(e){ st.rate = false; save(); toast(/guest400/.test(String(e)) ? 'Гостевой вход выключен в настройках сайта. Войди через Google.' : 'Не получилось войти гостем: проверь интернет или войди через Google.'); renderRating(); return; }
      }
      if(!(await publishMe())){ st.rate = false; save(); toast('Не удалось записать результат. Проверь интернет и попробуй ещё раз'); }
      renderRating();
    }; return;
  }
  // не мигаем: пока грузится новая таблица, остаётся прежняя (приглушённая), а не «Загружаю…»
  if(RBOX29 && !box.querySelector('table.rt')) box.innerHTML = RBOX29;
  if(RBOX29 && box.querySelector('table.rt')){ box.style.opacity = '.55'; box.style.pointerEvents = 'none'; } else box.innerHTML = head + '<p class="small">Загружаю…</p>';
  await publishMe();
  let rows; try{ rows = await loadBoard(); }catch(e){ box.style.opacity = ''; box.style.pointerEvents = ''; box.innerHTML = head + '<p class="small">' + (/http403/.test(String(e)) ? 'Нет доступа к рейтингу: правила базы ещё не обновлены.' : 'Не удалось загрузить. Проверь интернет и нажми «Обновить».') + '</p><div class="row"><button class="b" id="rref">Обновить</button><button class="b" id="rout">Выйти из рейтинга</button></div>'; wireRating(); return; }
  const all = RT10 === 'all';
  rows.sort(all ? (a, b) => b.r - a.r || b.p - a.p || b.l - a.l || b.m - a.m : (a, b) => b.s - a.s || b.k - a.k || b.m - a.m);
  const tab = '<div class="seg rtab" role="tablist"><button data-rt="wk" class="' + (all ? '' : 'on') + '">Неделя</button><button data-rt="all" class="' + (all ? 'on' : '') + '">Знания</button></div>';
  const th = all ? '<tr><th>#</th><th>Ник</th><th>Готов</th><th>Уроки</th><th>Топики</th><th>Слов</th></tr>' : '<tr><th>#</th><th>Ник</th><th>Мин.</th><th>Серия, дн.</th></tr>';
  const rowHTML = (r, i) => '<tr' + (r.id === u.uid ? ' class="me"' : '') + '><td>' + (i + 1) + '</td><td>' + esc(r.n) + '</td>' + (all ? '<td><b>' + r.r + '%</b></td><td>' + r.l + '/' + NL + '</td><td>' + r.p + '/5</td><td>' + r.m + '</td>' : '<td>' + Math.floor(r.s / 60) + '</td><td>' + r.k + '</td>') + '</tr>';
  // site45: в таблице первые 100 строк; если ты ниже сотого места — под ними отдельной строкой твоё место (номер настоящий)
  const LIM = 100, mi = rows.findIndex(r => r.id === u.uid);
  const tr = rows.slice(0, LIM).map(rowHTML).join('') + (mi >= LIM ? '<tr><td colspan="' + (all ? 6 : 4) + '" class="small">…</td></tr>' + rowHTML(rows[mi], mi) : '');
  const note = all
    ? '<p class="small">«Готов» = (уроки ÷ 15 + топики ÷ 5) ÷ 2. Пример: 6 уроков и 2 топика → (6 ÷ 15 + 2 ÷ 5) ÷ 2 = (0,4 + 0,4) ÷ 2 = 0,4 → 40%. Урок засчитан, когда пройдены все его разделы; топик — когда рассказан наизусть (не меньше 90% строк). «Слов» — слова, которые ты ответил верно и следующий повтор не раньше чем через 3 дня; при равной готовности выше тот, у кого больше слов.</p>'
    : '<p class="small">Неделя с ' + wkLabel() + '. Минуты — время активной работы на сайте (простой больше 20 секунд не считается).</p>';
  const gnote = u.guest ? '<p class="small">Ты участвуешь как гость. Войди через Google (кнопка в шапке): ник и результат перейдут на аккаунт.</p>' : '';
  box.innerHTML = head + tab + '<table class="rt">' + th + tr + '</table>' + note + gnote + '<div class="row"><button class="b" id="rref">Обновить</button><button class="b" id="rout">Выйти из рейтинга</button></div>';
  box.querySelector('.rtab').onclick = e => { const b = e.target.closest('[data-rt]'); if(!b) return; RT10 = b.dataset.rt; renderRating(); };
  box.style.opacity = ''; box.style.pointerEvents = '';
  RBOX29 = box.innerHTML;
  wireRating();
}

