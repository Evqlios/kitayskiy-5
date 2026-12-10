/* =====================================================================
   123 — экраны «Фонари и панда»: Занятие (шапка, разбор), «Путь» (герой с пандой и фонарями), итог занятия.
   Только представление: данные, зачёты, FSRS, очки и обработчики кнопок прежние. Существующие кнопки не пересоздаются,
   а переносятся в новую разметку вместе со своими обработчиками. Источник макета: path.png, task.png, result.png (eeb2523).
   ===================================================================== */

/* ---------- Занятие: шапка «✕ · полоса · счётчик · 拼 · ⋯» ---------- */
// Скорость звука и «Сообщить об ошибке» уходят в меню «⋯»: функции те же, шапка не тесная на 360 px (аудит §1).
function sessHeadLP(){
  const sh = view.querySelector('.sess .sh'); if(!sh || sh.dataset.lp) return;
  sh.dataset.lp = '1';
  const rate = sh.querySelector('#rate22'), rep = sh.querySelector('.top13');
  if(!rate && !rep) return;
  const wrap = document.createElement('div'); wrap.className = 'lp-more';
  wrap.innerHTML = '<button type="button" class="lp-morebtn" aria-haspopup="true" aria-expanded="false" aria-label="Ещё: скорость звука, сообщить об ошибке"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg></button><div class="lp-menu" role="group" aria-label="Настройки упражнения" hidden></div>';
  const menu = wrap.querySelector('.lp-menu'), btn = wrap.querySelector('.lp-morebtn');
  if(rate){ const l = document.createElement('label'); l.className = 'lp-mrow'; l.innerHTML = '<span>Скорость звука</span>'; l.appendChild(rate); menu.appendChild(l); }
  if(rep){ rep.classList.add('lp-mrow'); rep.innerHTML = icon('shield') + '<span>Сообщить об ошибке в задании</span>'; menu.appendChild(rep); }
  sh.appendChild(wrap);
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.onclick = e => { e.stopPropagation(); const open = menu.hidden; menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if(open){ const f = menu.querySelector('select,button'); if(f) f.focus(); } };
  // The existing report handler captures click before it reaches the menu.
  rep?.addEventListener('report-form-toggled', () => {
    close();
    (view.querySelector('.rep13top [data-rp="type"]') || btn).focus();
  });
  wrap.addEventListener('keydown', e => { if(e.key === 'Escape'){ close(); btn.focus(); } });
}
// одно касание вне меню «⋯» закрывает его (один общий обработчик, а не по одному на каждое задание)
document.addEventListener('click', e => {
  document.querySelectorAll('.lp-more').forEach(w => { if(w.contains(e.target)) return; const m = w.querySelector('.lp-menu'), b = w.querySelector('.lp-morebtn'); if(m && !m.hidden){ m.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
});
// Счётчик — «вопрос на экране», полоска — фактически обработанные шаги (повтор не прибавляет).
function lessonBarLP(S, initial){
  const bar = view.querySelector('.sess .pbar'), fill = bar?.querySelector('i');
  if(!fill || !S || !S.total) return;
  const before = fill.style.width, after = Math.round(100 * S.answered / S.total) + '%';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', 'Выполнено шагов занятия');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', String(S.total));
  bar.setAttribute('aria-valuenow', String(S.answered));
  fill.style.width = after;
  if(!initial && before && before !== after && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    fill.animate([{ width: before }, { width: after }], { duration: 270, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}

// Подпись вопроса без пиньиня в «слепых» заданиях не трогаем: разметку вопроса не меняем, только оформление (CSS).
{
  const renderTask_lp = renderTask;
  let lastSession, lastTask;
  renderTask = function(){
    const oldWidth = view.querySelector('.sess .pbar i')?.style.width;
    const r = renderTask_lp.apply(this, arguments);
    try{
      sessHeadLP();
      const box = view.querySelector('#stask');
      if(box && SS && SS.q[0]){
        const task = SS.q[0], changed = lastSession !== SS || lastTask !== task;
        const sameSession = lastSession === SS;
        const previous = sameSession ? lastTask : null;
        lastSession = SS; lastTask = task;
        lessonBarLP(SS, true);
        const prompt = box.querySelector(':scope > .card');
        if(changed && prompt){
          prompt.classList.add('lp-task-arrival');
          if(sameSession){
            // У нового вопроса сразу видны инструкция и варианты, даже после длинного разбора.
            window.scrollTo({ top: 0, behavior: 'instant' });
            prompt.tabIndex = -1;
            prompt.focus({ preventScroll: true });
          }
          // «Слова» не проходят через nextBtn: их шаг уже зачтён при «Запомнил».
          if(previous?.k === 'show' && oldWidth){
            const fill = view.querySelector('.sess .pbar i');
            if(fill){
              fill.style.width = oldWidth;
              lessonBarLP(SS, false);
            }
          }
        }
      }
      const options = box?.querySelector(':scope > .opts');
      if(options && options.querySelector(':scope > .opt')){
        options.classList.add('lp-answer-list');
        options.setAttribute('role', 'group');
        options.setAttribute('aria-label', 'Варианты ответа');
        const title = document.createElement('p');
        title.className = 'lp-answer-heading';
        title.textContent = 'Выбери один ответ';
        options.before(title);
        options.querySelectorAll(':scope > .opt').forEach((option, i) => {
          const index = document.createElement('span');
          index.className = 'lp-answer-index';
          index.setAttribute('aria-hidden', 'true');
          index.textContent = String(i + 1);
          const content = document.createElement('span');
          content.className = 'lp-answer-content';
          content.append(...option.childNodes);
          option.append(index, content);
        });
      }
    }catch(e){ console.error('courseLessonLP', e); }
    return r;
  };
}
// Разбор ответа: панда «задумалась» у ошибки (макет task.png); у верного ответа — без талисмана, коротко
{
  const nextBtn_lp = nextBtn;
  nextBtn = function(t, fbHTML, ok){
    const r = nextBtn_lp.apply(this, arguments);
    try{
      lessonBarLP(SS, false);
      const fb = [...document.querySelectorAll('#stask .fb')].pop();
      if(fb && !fb.dataset.lp){
        fb.dataset.lp = '1'; fb.classList.add('lp-fb');
        if(fb.classList.contains('no')) fb.insertAdjacentHTML('afterbegin', '<span class="lp-fbav">' + lpPanda('think', 56) + '</span>');
      }
      // ярлыки вариантов: смысл словом и значком, не только цветом (color-not-only)
      document.querySelectorAll('#stask .opt.right, #stask .opt.wrong').forEach(o => {
        if(o.querySelector('.lp-tag')) return;
        const right = o.classList.contains('right');
        o.insertAdjacentHTML('beforeend', '<span class="lp-tag">' + icon(right ? 'check' : 'x') + (right ? 'Верно' : 'Твой ответ') + '</span>');
      });
    }catch(e){ console.error('fbLP', e); }
    return r;
  };
}

/* ---------- «Путь»: герой как в path.png ---------- */
function pathHeroLP(){
  const hero = view.querySelector('.hero107'); if(!hero || hero.dataset.lp) return;
  hero.dataset.lp = '1';
  const cta = hero.querySelector('.cta107'), bub = hero.querySelector('.bub107'), greet = hero.querySelector('.greet107');
  const next = cta?.querySelector('small')?.textContent || '';
  const lesson = /^(Урок \d+) · (.+)$/.exec(next);
  const heading = lesson ? lesson[2] : 'Закрепи пройденное';
  const top = document.createElement('div'); top.className = 'lp-hero';
  top.innerHTML = '<div class="lp-htxt"><span class="lp-eyebrow">' + esc(lesson ? lesson[1] : 'Повторение') +
    '</span><h2 class="lp-title">' + esc(heading) + '</h2><p class="lp-sub">' + esc(bub?.textContent || '') + '</p></div>' +
    '<div class="lp-mascot" aria-hidden="true">' + lpGarland() + lpCloud(116) + lpPanda('hold', 104) + '</div>';
  if(cta){
    cta.querySelector('small')?.setAttribute('aria-hidden', 'true'); // название шага уже вынесено в заголовок
    top.append(cta);
  }
  const title = document.createElement('h1'); title.className = 'lp-today-title'; title.textContent = 'Сегодня';
  hero.prepend(title);
  if(greet) greet.replaceWith(top); else title.after(top);
  const stats = hero.querySelector('.hrow107'), level = hero.querySelector('.lvl107');
  if(stats){
    const goal = stats.querySelector('.hgoal107'), streak = stats.querySelector('.fire'), xp = stats.querySelector('.xp');
    if(goal){ goal.querySelector('small').textContent = 'мин сегодня'; goal.classList.add('lp-daily-goal'); }
    if(streak) streak.classList.add('lp-daily-streak');
    const detail = document.createElement('details'); detail.className = 'lp-day-metrics';
    const summary = document.createElement('summary'); summary.textContent = 'Очки и уровень';
    detail.append(summary);
    if(xp) detail.append(xp);
    if(level) detail.append(level);
    stats.after(detail);
  }
  const exam = view.querySelector(':scope > .a1-entry-group');
  if(exam && exam.nextElementSibling === hero) hero.after(exam); // отдельная задача, не вытесняет «Продолжить»
  const placement = view.querySelector(':scope > .place117c'), course = view.querySelector(':scope > .wall107');
  if(placement && course) course.after(placement); // необязательный тест внутри раздела курса, а не перед ним
  // «Курс»: текущий урок помечен словом «Сейчас» (не только рамкой)
  const nx = view.querySelector('.unit107.next .ut107');
  if(nx && !nx.querySelector('.lp-now')) nx.insertAdjacentHTML('afterbegin', '<em class="lp-now">Сейчас</em>');
}
{
  const viewPath_lp = viewPath;
  viewPath = function(){ const r = viewPath_lp.apply(this, arguments); try{ pathHeroLP(); }catch(e){ console.error('pathHeroLP', e); } return r; };
  const viewPathMap_lp = viewPathMap;   // раскрытие урока перерисовывает «Путь» напрямую через viewPathMap
  viewPathMap = function(){ const r = viewPathMap_lp.apply(this, arguments); try{ pathHeroLP(); }catch(e){ console.error('pathHeroLP', e); } return r; };
}

/* ---------- Итог: тот же результат, совет и реальные кнопки следующего шага ---------- */
function resultLP(S){
  if(!S) return;
  const card = view.querySelector(':scope > .card'), ru = card?.querySelector(':scope > .ru');
  if(!ru || card.dataset.lp) return;
  const mark = card.querySelector('.stars-big, .stars107');
  const next = view.querySelector('#sn, #f20fix, #f20re, #e56re');
  const map = view.querySelector('#sm, #f20map, #e56map');
  if(!mark && !next && !map) return;
  const retry = view.querySelector('#sa, #f20re');
  const oldLabel = card.querySelector(':scope > .lbl');
  const failed = !!oldLabel?.textContent.includes('пока не засчитан');
  const checked = S.total - S.shows, correct = S.first - S.shows, missed = checked - correct;
  const restart = next?.textContent.toLowerCase().includes('тест') ? 'тест' : 'упражнение';
  const text = next?.id === 'f20fix' ? 'Разбери задания, где ошибся, прежде чем пробовать снова.'
    : next?.id === 'f20re' ? (failed ? 'Для зачёта пройди ' + restart + ' заново.' : 'Тренировка ошибок не меняет зачёт. Попробуй пройти ' + restart + ' заново.')
    : next?.id === 'e56re' ? 'В списке ещё есть ошибки. Можешь потренировать их снова.'
    : !next ? (missed > 0 && retry ? 'Можешь пройти этот шаг ещё раз или выбрать другой на карте.' : 'На карте можно выбрать следующее занятие.')
    : checked <= 0 ? 'Ты посмотрел новые слова. Дальше потренируйся узнавать их в заданиях.'
    : missed <= 0 ? 'Все ответы верны с первого раза. Можно идти дальше.'
    : 'Можно идти дальше; задания, где ошибся, стоит повторить.';
  const pose = missed > 0 || failed ? 'think' : checked > 0 ? 'cheer' : 'hold';

  card.dataset.lp = '1';
  card.dataset.end107 = '1'; // этот экран уже оформлен: post107 не нужен и не вставит конфетти
  card.classList.add('lp-end');
  if(mark) card.classList.add('end107');
  const head = document.createElement('h2');
  head.className = 'end-h107'; head.textContent = failed ? 'Занятие пока не засчитано' : 'Занятие завершено';
  const status = document.createElement('span');
  status.className = 'lp-eyebrow'; status.textContent = 'Итог занятия';
  card.prepend(status, head);
  if(oldLabel){
    oldLabel.classList.add('end-l107');
    oldLabel.textContent = oldLabel.textContent.replace(/\s+—\s+(?:пока не засчитан|готово)$/, '');
  }
  ru.classList.add('acc107');
  if(/^Слова просмотрены:/.test(ru.textContent)){
    ru.textContent = 'Слова просмотрены: ' + S.shows;
    if(checked > 0){
      const scored = document.createElement('div'); scored.className = 'lp-result-score';
      scored.textContent = 'С первого раза верно: ' + correct + ' из ' + checked;
      ru.append(scored);
    }
  }
  const recap = document.createElement('div');
  recap.className = 'lp-recap';
  recap.innerHTML = '<div class="lp-rmascot" aria-hidden="true">' + lpCloud(74) + lpPanda(pose, 68) + '</div>' +
    '<div class="lp-recap-copy"><b>Сяо Мао</b><p></p></div>';
  recap.querySelector('p').textContent = text;
  ru.after(recap);

  const points = mark && card.querySelector(':scope > .small');
  let tiles;
  if(points){
    const scores = [...card.querySelectorAll(':scope > .small')];
    const scorePoints = scores.find(el => /^Очки:/.test(el.textContent.trim()));
    const raw = scores.map(el => el.textContent.trim()).join(' ');
    const xp = /Очки:\s*\+(\d+)/.exec(raw), totalXP = /Всего:\s*(\d+)/.exec(raw), k = streakNow();
    tiles = document.createElement('div'); tiles.className = 'lp-trio';
    tiles.innerHTML = '<div class="lp-tile"><span class="lp-sico">' + icon('flame') + '</span><b class="lp-num">' + k + ' ' + plural7(k, 'день', 'дня', 'дней') + '</b><small>серия</small></div>' +
      (xp ? '<div class="lp-tile"><span class="lp-coinbig">' + lpCoin(34, false) + '</span><b class="lp-num">Очки: +' + xp[1] + '</b>' +
        (totalXP ? '<small>всего ' + totalXP[1] + '</small>' : '') + '</div>' : '');
    const more = document.createElement('details'); more.className = 'more107';
    const label = document.createElement('summary'); label.textContent = 'Как считаются звёзды и очки';
    more.append(label, raw); points.replaceChildren(more);
    if(scorePoints && scorePoints !== points) scorePoints.remove();
  }

  // Не меняем обработчики; действие после совета, объяснения и список заданий ниже.
  const primary = next?.closest('.row'), other = map?.closest('.row');
  if(primary){
    primary.classList.add('lp-result-next');
    card.after(primary);
  }
  if(other){
    if(other !== primary) other.classList.add('lp-result-other');
    (primary || card).after(other);
  }
  let tail = other || primary || card;
  if(tiles){ tail.after(tiles); tail = tiles; }
  if(points){ tail.after(points); tail = points; }

  // Словарь ошибок от прежнего результата (незачёт уже показывает полный разбор).
  if(!failed){
    const seen = new Set(), words = [];
    (S.miss20 || []).forEach(t => { const w = t?.gid && WORD_DECK.find(x => x.id === t.gid); if(w && !seen.has(w.id) && words.length < 6){ seen.add(w.id); words.push(w); } });
    if(words.length){
      tail.insertAdjacentHTML('afterend', '<section class="card lp-rev"><b class="lp-h">Повторим</b><div class="lp-rchips">' + words.map(w => '<span class="lp-rc"><b class="hz">' + esc(w.hz) + '</b>' + (w.py ? '<small class="py">' + esc(w.py.replace(/\./g, '')) + '</small>' : '') + '</span>').join('') + '</div></section>');
    }
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  head.tabIndex = -1;
  head.focus({ preventScroll: true });
}
{
  const endSession_lp = endSession;
  endSession = function(){
    const S = SS;
    const r = endSession_lp.apply(this, arguments);
    try{ resultLP(S); }catch(e){ console.error('resultLP', e); }
    return r;
  };
}

/* ---------- «Учить»: заголовок совпадает с названием вкладки ---------- */
// В меню вкладка называется «Учить» (этап 2); раньше экран назывался «Практика» — одно имя на кнопке и на экране (аудит §3).
{
  const viewHub107_lp = viewHub107;
  viewHub107 = function(){
    const r = viewHub107_lp.apply(this, arguments);
    try{ const h = view.querySelector('h1.ptitle'); if(h && h.textContent === 'Практика') h.textContent = 'Учить'; view.classList.add('lp-study'); }catch(e){}
    return r;
  };
}

/* ---------- Первый заход: панда вместо печати «汉», подписи вкладок ---------- */
// Окно строит 058 (hzAuthReady) и перестраивает на шаге 2; оформляем после каждой перестройки (MutationObserver).
// Тексты и обработчики (Начать, вход Google, выбор голоса) прежние; меняется только «в «Профиле»» → «в «Статистике»»: так называется вкладка.
function welcomeLP(w){
  if(!w || w.dataset.lpStep === w.firstElementChild?.outerHTML.length + '') return;
  const seal = w.querySelector('.wh107 .seal');
  if(seal) seal.outerHTML = '<div class="lp-wpanda">' + lpCloud(200) + lpPanda('hold', 132) + '</div>';
  if(!w.querySelector('.lp-garland')) w.insertAdjacentHTML('afterbegin', lpGarland());
  const p = w.querySelector('.wh107 p');
  if(p && p.textContent.includes('в «Профиле»')) p.textContent = p.textContent.replace('в «Профиле»', 'на вкладке «Статистика»');
  w.dataset.lpStep = w.firstElementChild?.outerHTML.length + '';
}
{
  const auth_lp = window.hzAuthReady;
  if(typeof auth_lp === 'function') window.hzAuthReady = function(){
    const r = auth_lp.apply(this, arguments);
    const w = document.getElementById('welcome');
    if(w && !w.dataset.lpObs){
      w.dataset.lpObs = '1';
      try{ welcomeLP(w); }catch(e){ console.error('welcomeLP', e); }
      new MutationObserver(() => { try{ welcomeLP(w); }catch(e){} }).observe(w, { childList: true });
    }
    return r;
  };
}

/* ---------- Диалог подтверждения: Escape, фокус внутри, возврат фокуса, панда ---------- */
// Ответы прежние: «Остаться» → false, «Выйти» → true. Escape = «Остаться» (безопасный выбор), как касание фона в 106.
{
  const confirmDlg_lp = confirmDlg;
  confirmDlg = function(){
    const prev = document.activeElement;
    const pr = confirmDlg_lp.apply(this, arguments);
    try{
      const d = document.getElementById('dlg106'), box = d && d.querySelector('.dlg106-b');
      if(box){
        const h = box.querySelector('h3'), p = box.querySelector('p');
        if(h){ h.id = 'dlg106h'; d.setAttribute('aria-labelledby', 'dlg106h'); }
        if(p && p.textContent){ p.id = 'dlg106p'; d.setAttribute('aria-describedby', 'dlg106p'); }
        box.insertAdjacentHTML('afterbegin', '<span class="lp-dlgav">' + lpPanda('think', 72) + '</span>');
        d.addEventListener('keydown', e => {
          if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); const s = d.querySelector('[data-r="stay"]'); if(s) s.click(); return; }
          if(e.key === 'Tab'){   // фокус не уходит под затемнение
            const f = [...d.querySelectorAll('button')]; if(!f.length) return;
            const i = f.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length;
            e.preventDefault(); f[n].focus();
          }
        });
      }
    }catch(e){ console.error('dlgLP', e); }
    pr.then(() => setTimeout(() => {   // фокус — туда, откуда открыли; если того элемента уже нет (вышли), — на заголовок экрана
      try{
        if(prev && prev.isConnected && prev !== document.body) prev.focus();
        else { const h = view.querySelector('h1,h2'); if(h){ if(!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
      }catch(e){}
    }, 0));
    return pr;
  };
}

/* ---------- Нет сети: короткая плашка, без обещаний о том, что работает ---------- */
{
  const bar = document.createElement('div'); bar.id = 'lpnet'; bar.className = 'lp-net'; bar.setAttribute('role', 'status'); bar.hidden = true;
  bar.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><path d="M3 3l18 18"/></svg><span>Нет подключения к интернету</span>';
  const upd = () => { bar.hidden = navigator.onLine !== false; };
  const add = () => { if(!bar.isConnected) document.body.appendChild(bar); upd(); };
  if(document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  addEventListener('online', upd); addEventListener('offline', upd);
}

/* ---------- Пустой поиск в банке слов: задумчивая панда над прежней подсказкой ---------- */
{
  const emptyLP = () => {
    const r = document.getElementById('dres'); if(!r || r.querySelector('.lp-empty')) return;
    if(r.querySelector('.dr')) return;
    const p = [...r.querySelectorAll('p')].find(x => /Ничего не найдено/.test(x.textContent)); if(!p) return;
    p.insertAdjacentHTML('beforebegin', '<div class="lp-empty" aria-hidden="true">' + lpPanda('think', 96) + '</div>');   // текст-подсказка прежний (p.small)
  };
  new MutationObserver(() => { try{ emptyLP(); }catch(e){} }).observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
}

/* ---------- Кнопка «拼»: видимая надпись входит в доступное имя (WCAG 2.5.3, axe label-content-name-mismatch) ---------- */
// Было на main тоже: имя «Пиньинь: показать или скрыть», а видно «拼 вкл». Имя повторяет видимую надпись («拼 вкл/выкл»)
// и поясняет действие; обновляется, когда 102 меняет «вкл/выкл». Обработчик и aria-pressed прежние.
function pyNameLP(root){
  (root || document).querySelectorAll('.pybtn').forEach(b => {
    const s = b.querySelector('.pyst'), st = s ? s.textContent.trim() : '';
    const name = '拼' + (st ? ' ' + st : '') + ' — пиньинь: показать или скрыть';
    if(b.getAttribute('aria-label') !== name) b.setAttribute('aria-label', name);
  });
}
try{ pyNameLP(); }catch(e){}
new MutationObserver(() => { try{ pyNameLP(document.querySelector('header')); pyNameLP(document.getElementById('view')); }catch(e){} })
  .observe(document.body || document.documentElement, { childList: true, subtree: true });
