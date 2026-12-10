/* 124 — Stats presentation. Existing rating, learning state, account and data handlers remain authoritative. */
{
  const originalView = viewStats, originalRating = renderRating, originalRoute = route;
  let routingStats = false, statsWeek = 0;

  function statsSection(id, title, hint, content){
    const section = document.createElement('details');
    section.id = id;
    section.className = 'fs47-disclosure';
    section.innerHTML = '<summary><span>' + title + '</span><small>' + hint + '</small></summary>';
    if(content) section.append(content);
    return section;
  }

  function statsLayout(){
    const oldTiles = view.querySelector('.tiles11');
    const details = view.querySelector('#more114');
    const rating = view.querySelector('#rating');
    const settings = view.querySelector('#setRuby')?.closest('.card');
    const transfer = view.querySelector('#d11b');
    if(!oldTiles || !details || !rating || !settings || !transfer) return;

    const lvl = view.querySelector('.me107');
    const awards = view.querySelector('.ach107');
    const l = lessonsFull10(), t = topicsDone10(), percent = ready10(l, t);
    const needsReview = dueCount() > 0 || dueGram17().length > 0;
    const [streak, minutes, words] = [...oldTiles.querySelectorAll('b')].map(e => e.textContent);
    const rows = weeks57(6).reverse().map(r => ({
      ...r, recorded: r.i === 0 || st.wk?.w === r.w || Object.hasOwn(st.wh || {}, r.w)
    }));
    const peak = Math.max(0, ...rows.map(r => r.s));
    const scale = Math.max(300, Math.ceil(peak / 300) * 300); // 0–5 мин minimum; use whole 5-minute steps
    const dashboard = document.createElement('div');
    const active = peak > 0 || percent > 0 || +words > 0 || !!st.xp || Object.keys(st.prog || {}).length > 0;
    dashboard.className = 'fs47';
    dashboard.innerHTML =
      '<div class="fs47-head"><div><h1>Статистика</h1><p>Твой прогресс в китайском</p></div><button type="button" class="atlas-tool" id="atlas-settings" aria-controls="fs47-setup" aria-expanded="false">Настройки</button></div>' +
      '<section class="fs47-hero" aria-labelledby="fs47-progress">' +
        '<h2 id="fs47-progress">Готовность по курсу</h2><strong class="fs47-number">' + percent + '<small>%</small></strong>' +
        '<div class="fs47-meter" aria-hidden="true"><i style="width:' + percent + '%"></i></div>' +
        '<div class="fs47-totals"><span>Уроки <b>' + l + ' из ' + NL + '</b></span><span>Топики <b>' + t + ' из 5</b></span></div>' +
        (active ? '' : '<p class="fs47-empty">После первого занятия здесь начнёт собираться твоя статистика.</p>') +
      '<button class="atlas-primary" id="atlas-next" type="button">' + (needsReview ? 'Начать повторение' : 'Перейти к урокам') + '<span aria-hidden="true">→</span></button>' +
      '</section>' +
      '<dl class="fs47-readings"><div><dt>Слов помню</dt><dd>' + words + '</dd></div><div><dt>Мин за неделю</dt><dd>' + (minutes === '0' && wkSec() > 0 ? '&lt;1' : minutes) + '</dd></div><div><dt>Дней подряд</dt><dd>' + streak + '</dd></div></dl>';
    dashboard.insertAdjacentHTML('beforeend', '<div class="atlas-stats-links"><button type="button" class="atlas-tool" id="atlas-rating" aria-controls="fs47-league" aria-expanded="false">' + icon('trophy') + ' Рейтинг группы <span aria-hidden="true">→</span></button></div>');
    if(peak){
      const dateLabel = new Intl.DateTimeFormat('ru-RU', { day:'numeric', month:'short', timeZone:'UTC' });
      const date = r => dateLabel.format(new Date(r.dn * 864e5)).replace('.', '');
      const time = r => (r.s === 0 ? '0' : r.s < 60 ? '<1' : Math.floor(r.s / 60));
      const description = r => (r.i === 0 ? 'Эта неделя' : 'Неделя с ' + date(r)) +
        (r.recorded ? ' · ' + time(r) + ' мин занятий' : ' · Нет записи');
      dashboard.insertAdjacentHTML('beforeend',
        '<figure class="fs47-activity"><figcaption><h2>Время занятий</h2><span>6 недель · шкала до ' + scale / 60 + ' мин · — нет записи</span></figcaption>' +
        '<p id="atlas-week-status" role="status">' + esc(description(rows.find(r => r.i === statsWeek) || rows[rows.length - 1])) + '</p><ul class="fs47-chart" aria-label="Активное время по неделям">' + rows.map(r => {
          const height = r.s ? 100 * r.s / scale : 0;
          return '<li' + (r.i === 0 ? ' class="fs47-current"' : '') + '><button type="button" data-atlas-week="' + r.i + '" aria-pressed="' + (r.i === statsWeek) + '">' +
            '<span class="fs47-chart-date">' + (r.i === 0 ? 'Эта нед.' : date(r)) + '</span>' +
            '<span class="fs47-chart-time">' + (r.recorded ? esc(time(r)) + '<span class="fs47-sr"> мин</span>' : '<span aria-hidden="true">—</span><span class="fs47-sr">Нет записи</span>') + '</span>' +
            '<span class="fs47-chart-bar" aria-hidden="true"><i style="height:' + height + '%"></i></span></button></li>';
        }).join('') + '</ul></figure>');
      const label = dashboard.querySelector('#atlas-week-status');
      dashboard.querySelectorAll('[data-atlas-week]').forEach(button => button.onclick = () => {
        statsWeek = +button.dataset.atlasWeek;
        label.textContent = description(rows.find(r => r.i === statsWeek));
        dashboard.querySelectorAll('[data-atlas-week]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      });
    }

    // Reparent, never clone, controls: the application has already attached listeners to them.
    // The course summary in details includes the original metrics/explanation, but not the duplicate readiness ring.
    details.querySelector('.rd11')?.closest('.card')?.remove();
    details.className = 'fs47-disclosure fs47-reading-details';
    details.querySelector('summary').innerHTML = '<span>Подробнее о прогрессе</span><small>Слова, письмо и динамика</small>';
    transfer.className = 'fs47-disclosure';
    transfer.querySelector('summary').innerHTML = '<span>Данные и офлайн</span><small>Код прогресса, сброс, звук</small>';
    const league = statsSection('fs47-league', 'Общий рейтинг', 'Неделя и знания', rating);
    const setup = statsSection('fs47-setup', 'Настройки', 'Тема, звук и задания', settings);
    const profile = statsSection('fs47-profile', 'Уровень и награды', 'Очки и достижения', lvl);
    if(awards) profile.append(awards);
    const firstGroup = document.createElement('div');
    firstGroup.className = 'fs47-group';
    firstGroup.append(league, details, profile);
    const secondGroup = document.createElement('section');
    secondGroup.className = 'fs47-group fs47-manage';
    secondGroup.setAttribute('aria-labelledby','fs47-controls');
    secondGroup.innerHTML = '<h2 id="fs47-controls">Управление</h2>';
    secondGroup.append(setup, transfer);
    dashboard.append(firstGroup, secondGroup);
    dashboard.querySelector('#atlas-next').onclick = () => {
      if(needsReview) startSession(0, 'rev');
      else view.closest('body').querySelector('#nav [data-tab="path"]')?.click();
    };
    const reveal = (id, section) => {
      const button = dashboard.querySelector(id);
      section.addEventListener('toggle', () => button.setAttribute('aria-expanded', String(section.open)));
      button.onclick = () => {
        section.open = true;
        button.setAttribute('aria-expanded', 'true');
        section.querySelector('summary').focus({preventScroll:true});
        section.scrollIntoView({block:'start'});
      };
    };
    reveal('#atlas-settings', setup);
    reveal('#atlas-rating', league);
    view.replaceChildren(dashboard);
  }

  function restoreStatsFocus(previous, root){
    if(!previous || previous.isConnected || document.activeElement !== document.body) return;
    let match = previous.id && root.querySelector('#' + CSS.escape(previous.id));
    if(!match && previous.matches('[data-nt],[data-rt]')){
      const name = previous.hasAttribute('data-nt') ? 'data-nt' : 'data-rt';
      match = [...root.querySelectorAll('[' + name + ']')].find(el => el.getAttribute(name) === previous.getAttribute(name));
    }
    if(!match && previous.matches('summary')) match = root.querySelector('#' + CSS.escape(previous.parentElement?.id || 'fs47-setup') + ' > summary');
    if(!match && previous.id === 'undoRst') match = root.querySelector('#d11b > summary');
    if(match && match.getClientRects().length) match.focus({ preventScroll: true });
  }

  viewStats = function(){
    const old = view.querySelector('.fs47');
    const prevFocus = old?.contains(document.activeElement) ? document.activeElement : null;
    const open = old ? [...old.querySelectorAll('details[open][id]')].map(d => d.id) : [];
    // A direct viewStats() (tone setting, import, reset, undo) does not run the route decorators.
    const theme = !routingStats && old?.querySelector('.themeseg');
    const version = !routingStats && old?.querySelector('#ver25');
    const errors = !routingStats && old?.querySelector('#errbox24');
    const result = originalView.apply(this, arguments);
    statsLayout();
    const root = view.querySelector('.fs47');
    if(!root) return result;
    open.forEach(id => { const d = root.querySelector('#' + CSS.escape(id)); if(d?.tagName === 'DETAILS') d.open = true; });
    const setup = root.querySelector('#setRuby')?.closest('.card');
    if(theme && setup){
      const group = theme.parentElement;
      setup.append(group);
      // Same theme handler as route9, rebased on this render's controls.
      theme.onclick = e => {
        const b = e.target.closest('button'); if(!b) return;
        st.theme = b.dataset.theme; save(); applyTheme();
        theme.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      };
    }
    if(version && setup) setup.append(version);
    if(errors) root.querySelector('#d11b').append(errors);
    restoreStatsFocus(prevFocus, root);
    return result;
  };
  route = function(){
    routingStats = true;
    const prev = document.activeElement;
    let result;
    try { result = originalRoute.apply(this, arguments); }
    finally { routingStats = false; }
    const root = view.querySelector('.fs47');
    const errors = root?.querySelector('#errbox24');
    if(errors) root.querySelector('#d11b').append(errors);
    if(root && prev?.matches('#nav [data-tab="stats"]') && document.activeElement === document.body){
      const h = root.querySelector('h1');
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
    return result;
  };
  renderRating = async function(){
    const box = view.querySelector('#rating');
    const prev = box?.contains(document.activeElement) ? document.activeElement : null;
    const result = await originalRating.apply(this, arguments);
    if(box?.closest('.fs47') && box.isConnected){
      const nickname = box.querySelector('#rnick');
      if(nickname && !nickname.getAttribute('aria-label')) nickname.setAttribute('aria-label','Твой ник');
      const table = box.querySelector('table.rt');
      if(table && !table.parentElement.classList.contains('fs47-table')){
        const wrapper = document.createElement('div');
        wrapper.className = 'fs47-table';
        wrapper.tabIndex = 0;
        wrapper.setAttribute('role', 'region');
        wrapper.setAttribute('aria-label', 'Таблица рейтинга');
        table.before(wrapper);
        wrapper.append(table);
      }
      box.querySelectorAll('[data-rt]').forEach(b => b.setAttribute('aria-pressed', String(b.classList.contains('on'))));
      restoreStatsFocus(prev, box);
    }
    return result;
  };
}
