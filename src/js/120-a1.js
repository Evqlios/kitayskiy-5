// A self-contained oral practice dialog. Course state is never used for answers.
(() => {
  const key = 'oral-a1.v1';
  const byId = new Map(a1Cards.map(card => [card.id, card]));
  const all = [...byId.keys()];
  const modes = ['practice', 'repeat', 'control'];
  const labels = { practice: 'Первый прогон', repeat: 'Повторить слабые темы', control: 'Контроль без подсказок' };
  let state = { marks: {}, misses: {}, runs: {}, active: null };
  let volatile = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === 'object') {
      for (const id of all) {
        const miss = saved.misses?.[id];
        if (Number.isSafeInteger(miss?.count) && miss.count > 0 &&
            Number.isSafeInteger(miss.last) && miss.last >= 0) state.misses[id] = { count: miss.count, last: miss.last };
        if (['ok', 'again'].includes(saved.marks?.[id])) state.marks[id] = saved.marks[id];
      }
      for (const mode of modes) {
        const run = saved.runs?.[mode];
        if (!run || !Array.isArray(run.ids) || !run.ids.length || !run.ids.every(id => byId.has(id)) ||
            new Set(run.ids).size !== run.ids.length || ((mode === 'control' && run.ids.join() !== all.join()) || (mode === 'practice' && run.ids.length !== all.length)) ||
            !Number.isInteger(run.pos) || run.pos < 0 || run.pos > run.ids.length ||
            !(mode === 'control' ? ['speak', 'review'] : ['speak', 'explain']).includes(run.phase)) continue;
        state.runs[mode] = { ids: run.ids, pos: run.pos, phase: run.phase };
      }
      if (modes.includes(saved.active) && state.runs[saved.active]) state.active = saved.active;
    }
  } catch (_) { /* An unreadable or malformed save starts a new session. */ }
  function persist() {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch (_) { volatile = true; }
  }
  const dialog = document.createElement('dialog');
  dialog.id = 'oral-a1';
  dialog.setAttribute('aria-labelledby', 'oral-title');
  document.body.append(dialog);
  const button = (action, label) => '<button type="button" data-a1="' + action + '">' + label + '</button>';
  function refreshRepeat() {
    const run = state.runs.repeat;
    if (!run || run.pos === run.ids.length) return;
    const pending = run.ids.slice(run.pos).filter(id => state.marks[id] === 'again');
    if (!pending.length) {
      delete state.runs.repeat;
      if (state.active === 'repeat') state.active = null;
      return;
    }
    if (pending[0] !== run.ids[run.pos]) run.phase = 'speak';
    run.ids = run.ids.slice(0, run.pos).concat(pending);
  }
  refreshRepeat();
  function weakTopics() {
    const counts = new Map();
    for (const id of all.filter(id => state.marks[id] === 'again')) {
      const topic = byId.get(id).topic;
      counts.set(topic, (counts.get(topic) || 0) + 1);
    }
    return counts;
  }
  function ordered(ids) {
    const topics = weakTopics();
    const weight = id => topics.get(byId.get(id).topic) || 0;
    return ids.slice().sort((a, b) => Number(state.marks[b] === 'again') - Number(state.marks[a] === 'again') || weight(b) - weight(a) ||
      (state.misses[b]?.count || 0) - (state.misses[a]?.count || 0) ||
      (state.misses[b]?.last || 0) - (state.misses[a]?.last || 0));
  }
  const withChinese = text => text.replace(/[\u3400-\u9fff]+/g, '<span lang="zh">$&</span>');
  const guide = '<details><summary>Шпаргалка по вопросам</summary>' + withChinese(
    '<p>吗 — вопрос «да или нет». Убери 吗 и ответь целой фразой: 我是学生 или 我不是学生.</p>' +
    '<p>谁 — кто? 什么 — что? Подставь ответ вместо вопросительного слова. Здесь 吗 не нужно. Имя называй с 叫, роль — с 是.</p>' +
    '<p>Есть или нет? Назови место и предмет: 我家有书 или 我家没有书.</p>' +
    '<p>几 — сколько? Сохрани счётное слово: 几个 → 两个. При счёте по порядку «один, два» используй 二.</p>' +
    '<p>Назови действие целиком: 打篮球 — играть в баскетбол, 踢足球 — играть в футбол. О настроении скажи 我很高兴 без 是.</p>') + '</details>';
  function explain(c) {
    const extra = c.id === '30' ? '<h3>По желанию · Почему?</h3><p lang="zh">为什么？</p><p lang="zh-Latn">Wèishénme?</p><p lang="zh">因为朋友来了。</p><p lang="zh-Latn">Yīnwèi péngyou lái le.</p><p>Потому что пришёл друг.</p>' : '';
    return '<section><h3>Разбор</h3><p lang="zh-Latn">' + c.pinyin + '</p><p>' + c.translation +
      '</p><h3>Пример полного ответа</h3><p lang="zh">' + c.answer + '</p><p lang="zh-Latn">' + c.reading + '</p><p>' + c.meaning + '</p><p>' + withChinese(c.tip) + '</p>' + extra + '</section>';
  }
  function render() {
    const mode = state.active, run = state.runs[mode];
    let title = 'Китайский А1 за два дня', body;
    if (!run) {
      const missed = all.filter(id => state.marks[id] === 'again');
      const topics = weakTopics();
      const launch = m => button(m, (state.runs[m]?.pos < state.runs[m]?.ids.length ? 'Продолжить · ' : '') + labels[m]);
      body = '<p>Подготовка по формам вопросов вуза. Это самостоятельные упражнения, не официальный пробник и не HSK. Имена и ситуации в примерах учебные.</p>' +
        '<h3>День 1 · Разобрать формы</h3><p>Ответь вслух, открой разбор и сравни конструкцию. Свои имена и детали можно менять.</p>' + guide + launch('practice') +
        '<h3>День 2 · Закрепить и проверить себя</h3><p>Слабые темы по отметкам «Повторить»: ' +
        ([...topics].map(([name, n]) => name + ' (' + n + ')').join(', ') || 'пока нет') + '.</p>' +
        (missed.length || state.runs.repeat?.pos < state.runs.repeat?.ids.length ? launch('repeat') : '') +
        '<p>В контроле сначала ответь на все 30 вопросов. Разбор и самоотметки откроются в конце.</p>' + launch('control');
    } else if (run.pos === run.ids.length) {
      title = labels[mode] + ' · готово';
      body = '<p>Вопросов пройдено: ' + run.ids.length + '. Отметки «Повторить» собраны в плане второго дня.</p>' + button('plan', 'К плану');
    } else {
      const c = byId.get(run.ids[run.pos]);
      const reviewing = run.phase === 'review';
      title = (reviewing ? 'Разбор контроля' : labels[mode]) + ' · ' + (run.pos + 1) + ' из ' + run.ids.length;
      body = '<p>' + (reviewing ? 'Вспомни свой ответ и сравни форму.' : 'Ответь вслух.') + '</p><p class="a1-question" lang="zh">' + c.question + '</p>';
      if (reviewing || run.phase === 'explain') body += explain(c) + button('ok', 'Ответил') + button('again', 'Повторить');
      else body += mode === 'control' ? button('spoken', 'Ответ дан · дальше') : button('show', 'Открыть разбор');
      body += button('plan', 'К плану');
    }
    dialog.innerHTML = '<h2 id="oral-title" tabindex="-1">' + title + '</h2>' + body +
      button('exit', 'Выйти из подготовки') + (volatile ? '<p role="status">Сохранение недоступно. Позиция хранится до обновления страницы.</p>' : '');
    dialog.querySelector('h2').focus();
    dialog.scrollTop = 0;
  }
  function close() {
    if (location.hash === '#oral-a1') history.replaceState(history.state, '', location.pathname + location.search);
    dialog.close();
  }
  function open() {
    if (!dialog.open) dialog.showModal();
    render();
  }
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  function sync() {
    if (location.hash === '#oral-a1') open();
    else if (dialog.open) dialog.close();
  }
  window.addEventListener('hashchange', sync);
  sync();
  dialog.onclick = event => {
    const action = event.target.closest('button')?.dataset.a1;
    if (!action || event.detail > 1) return;
    if (action === 'exit') { close(); return; }
    const mode = state.active, run = state.runs[mode];
    if (modes.includes(action)) {
      const previous = state.runs[action];
      if (!previous || previous.pos === previous.ids.length) {
        const ids = action === 'repeat' ? ordered(all.filter(id => state.marks[id] === 'again')) : action === 'practice' ? ordered(all) : all;
        if (!ids.length) return;
        state.runs[action] = { ids, phase: 'speak', pos: 0 };
      }
      state.active = action;
    } else if (action === 'plan') state.active = null;
    else if (action === 'show') run.phase = 'explain';
    else if (run) {
      if (action === 'ok' || action === 'again') state.marks[run.ids[run.pos]] = action;
      if (action === 'again') {
        const id = run.ids[run.pos];
        state.misses[id] = { count: (state.misses[id]?.count || 0) + 1, last: Date.now() };
      }
      if (mode !== 'control') run.phase = 'speak';
      run.pos++;
      if (mode === 'control' && run.phase === 'speak' && run.pos === run.ids.length) {
        run.phase = 'review';
        run.pos = 0;
      }
    }
    if (mode !== 'repeat') refreshRepeat();
    persist();
    render();
  };
})();
