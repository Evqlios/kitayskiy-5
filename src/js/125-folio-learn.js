/* Folio: practice studio and searchable reference. Course and session state
   remain owned by the existing route, flashcard, sheet, and article engines. */
(() => {
  const head = (title, subtitle) => '<div class="fl47-head"><h1 class="ptitle" tabindex="-1">' +
    title + '</h1>' + (subtitle ? '<p>' + subtitle + '</p>' : '') + '</div>';
  const arrow = () => icon('chevron-right');
  const go = ls => { st.tab = 'study'; st.ls = ls; save(); route(); };
  const row = (key, glyph, title, subtitle, attr = 'data-hub') =>
    '<button type="button" class="fl47-row" ' + attr + '="' + key + '">' +
    '<span class="fl47-glyph">' + icon(glyph) + '</span><span class="fl47-copy"><b>' + title +
    '</b><small>' + subtitle + '</small></span>' + arrow() + '</button>';

  viewHub107 = function(){
    const due = dueCount(), grammar = dueGram17().length, errors = errCount56();
    const hasReview = due > 0 || grammar > 0;
    const counts = [
      due ? due + ' ' + plural7(due, 'слово', 'слова', 'слов') : '',
      grammar ? grammar + ' ' + plural7(grammar, 'вопрос', 'вопроса', 'вопросов') + ' по грамматике' : ''
    ].filter(Boolean).join(' · ');
    const lead = hasReview
      ? ['data-go="rev"', 'Повторить сегодня', counts]
      : ['data-hub="learn"', 'Открыть карточки', 'Запоминай слова и знаки со звуком'];
    view.innerHTML = '<section class="fl47 fl47-hub">' +
      head('Учить', 'Выбери навык для тренировки. Уроки по порядку — в «Пути».') +
      '<button type="button" class="fl47-lead" ' + lead[0] + '><span class="fl47-copy"><b>' +
      lead[1] + '</b><small>' + lead[2] + '</small></span>' + icon('arrow-right') + '</button>' +
      '<div class="fl47-quick">' + row('dict', 'book-open', 'Справочник', 'Слова и правила', 'data-fl-ref') +
      (errors ? row('err', 'target', 'Мои ошибки', errors + ' ' + plural7(errors, 'задание', 'задания', 'заданий'), 'data-go') : '') + '</div>' +
      '<div class="fl47-exam">' + a1EntryLink() + '</div>' +
      '<div class="fl47-activities">' +
      '<section aria-labelledby="fl47-symbols"><h2 id="fl47-symbols">Слова и знаки</h2>' +
      (hasReview ? row('learn', 'cards', 'Карточки', 'Запомнить слова и их звучание') : '') +
      row('write', 'pen', 'Письмо', 'Писать знаки по чертам') +
      row('wlist', 'note', 'Списки', 'Писать знаки по памяти, по 30') +
      row('quiz', 'check-circle', 'Тест', 'Проверить слова и знаки') + '</section>' +
      '<section aria-labelledby="fl47-speaking"><h2 id="fl47-speaking">Фразы и речь</h2>' +
      row('build', 'grid', 'Фразы', 'Собрать предложение из слов') +
      row('voice', 'mic', 'Голос', 'Прочитать фразу и сравнить с диктором') +
      row('sit', 'doc', 'Ситуации', 'Подобрать фразы к ситуации') +
      row('topic', 'book', 'Топики', 'Выучить рассказ по шагам') + '</section></div></section>';
    view.onclick = e => {
      const button = e.target.closest('button[data-go],button[data-hub],button[data-fl-ref]');
      if(!button || !view.contains(button)) return;
      if(button.dataset.go) startSession(0, button.dataset.go);
      else {
        if(button.dataset.flRef) LPRefFromHub = true;
        go(button.dataset.hub || button.dataset.flRef);
        const h = view.querySelector('h1');
        if(h){ h.tabIndex = -1; h.focus({preventScroll:true}); }
      }
    };
  };

  const switcher = current => '<div class="fl47-switch" role="group" aria-label="Раздел справочника">' +
    [['dict','Слова','book-open'],['theory','Правила','doc']].map(([key,label,glyph]) =>
      '<button type="button" data-dsw="' + key + '" aria-pressed="' + (key === current) + '">' +
      icon(glyph) + label + '</button>').join('') + '</div>';
  const wireSwitch = root => {
    root.querySelector('.fl47-switch').onclick = e => {
      const b = e.target.closest('[data-dsw]');
      if(!b || b.dataset.dsw === st.ls) return;
      go(b.dataset.dsw);
      view.querySelector('[data-dsw="' + b.dataset.dsw + '"]')?.focus();
    };
  };

  // Keep the original rule: default lists the current lesson; a search
  // expands it to the full course. Explicit lesson choices constrain search.
  dsLesson114 = function(){
    if(DS105.L !== 'cur') return DS105.L;
    if(DS105.q.trim()) return 'all';
    const nx = nextNode();
    return nx && nx.L > 0 ? String(nx.L) : 'all';
  };
  const filter = (id, label, options, choice) => '<label class="fl47-filter"><span>' + label +
    '</span><select id="' + id + '">' + options.map(([key,name]) => '<option value="' + key + '"' +
      (key === choice ? ' selected' : '') + '>' + name + '</option>').join('') + '</select></label>';
  const lessonOptions = [['cur','Авто'],['all','Все уроки']].concat(
    Array.from({length: NL}, (_, i) => [String(i + 1), 'Урок ' + (i + 1)]));
  const kinds = [['word','Слова'],['char','Знаки'],['all','Всё']];
  const progress = [['all','Все'],['learn','Учу'],['new','Новые']];
  const makeWord = r => {
    const title = esc(r.hz), open = r.id ? 'button' : 'div';
    return '<li class="fl47-word"><' + open + ' class="fl47-word-text"' +
      (r.id ? ' type="button" data-open="' + esc(r.id) + '"' : '') + '>' +
      '<span class="fl47-word-title"><span class="hzs" lang="zh-Hans">' + title + '</span>' +
      '<span class="py" lang="zh-Latn">' + esc(r.py) + '</span></span>' +
      '<span class="fl47-meaning">' + esc(r.ru || '') + '</span>' +
      (r.src ? '<small class="fl47-book-source">' + esc(r.src) + '</small>' : '') +
      (r.id ? '<span class="fl47-word-arrow">' + arrow() + '</span>' : '') +
      '</' + open + '><button type="button" class="fl47-audio play sm" aria-label="Послушать: ' + title +
      '" ' + (r.id ? 'data-pl="' + esc(r.id) : 'data-dtts="' + title) + '">' +
      icon('volume') + '</button></li>';
  };
  viewDict = function(){
    view.innerHTML = '<section class="fl47 fl47-ref">' + head('Справочник', 'Ищи по переводу, пиньиню или иероглифу.') + switcher('dict') +
      '<div class="fl47-find"><div class="fl47-search">' + icon('search') +
      '<input id="dq" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="你好, nǐhǎo или привет"' +
      ' aria-label="Поиск: иероглиф, пиньинь или перевод" value="' + esc(DS105.q) + '">' +
      '<button id="fl47-clear" type="button" aria-label="Очистить поиск">' + icon('x') + '</button></div>' +
      '<details class="atlas-filters"><summary>' + icon('filter') + ' Фильтры <span aria-hidden="true">⌄</span></summary><div class="fl47-filters">' + filter('dlsn','Урок',lessonOptions,DS105.L) +
      filter('dkind','Тип',kinds,DS105.kind) + filter('dstt','Статус',progress,DS105.stt) +
      '</div></details><div class="atlas-chips" aria-label="Активные фильтры"></div></div><p id="fl47-count" class="fl47-count" role="status"></p><div id="dres"></div></section>';
    const root = view.querySelector('.fl47-ref'), input = root.querySelector('#dq');
    const clear = root.querySelector('#fl47-clear'), status = root.querySelector('#fl47-count'), out = root.querySelector('#dres');
    const chips = root.querySelector('.atlas-chips');
    const facet = [['dlsn','L','cur',lessonOptions],['dkind','kind','word',kinds],['dstt','stt','all',progress]];
    const render = () => {
      chips.replaceChildren();
      for(const [id,key,base,options] of facet){
        const value = DS105[key];
        if(value === base) continue;
        const chip = document.createElement('button');
        chip.type = 'button';
        const label = options.find(([v])=>v===value)?.[1];
        if(!label) continue;
        chip.dataset.atlasFacet = id;
        chip.textContent = label + ' ×';
        chip.setAttribute('aria-label', 'Убрать фильтр: ' + label);
        chip.onclick = () => {
          DS105[key] = base;
          root.querySelector('#' + id).value = base;
          DS105.lim = 50;
          render();
          (chips.querySelector('button') || root.querySelector('.atlas-filters summary')).focus();
        };
        chips.append(chip);
      }
      chips.hidden = !chips.children.length;
      const rows = dictRows105(), lesson = dsLesson114(), part = rows.slice(0, DS105.lim);
      clear.hidden = !DS105.q;
      status.textContent = (lesson === 'all' ? 'Все уроки' : 'Урок ' + lesson) + ' · Найдено: ' + rows.length;
      if(!rows.length){
        out.innerHTML = '<div class="fl47-empty"><div class="lp-empty" aria-hidden="true">' +
          lpPanda('think', 60) + '</div><h2>Ничего не найдено</h2>' +
          '<p>Попробуй другой запрос или проверь выбранные фильтры.</p>' +
          '<button type="button" class="fl47-ghost" id="fl47-reset">Сбросить поиск и фильтры</button></div>';
        out.querySelector('#fl47-reset').onclick = () => {
          Object.assign(DS105,{q:'',L:'all',kind:'word',stt:'all',lim:50});
          viewDict(); view.querySelector('#dq').focus();
        };
        return;
      }
      const groups = new Map();
      part.forEach(r => { if(!groups.has(r.L)) groups.set(r.L, []); groups.get(r.L).push(r); });
      out.innerHTML = [...groups.entries()].sort(([a],[b]) => (+a || 99) - (+b || 99)).map(([L, group]) =>
        (lesson === 'all' ? '<h2 class="fl47-result-title">' + (L ? 'Урок ' + L : 'Из книги вне уроков') + '</h2>' : '') +
        '<ul class="fl47-words">' + group.map(makeWord).join('') + '</ul>').join('') +
        (rows.length > part.length ? '<button type="button" class="fl47-ghost" id="dmore114">Показать ещё ' +
          Math.min(50, rows.length - part.length) + '</button>' : '');
      const more = out.querySelector('#dmore114');
      if(more) more.onclick = () => {
        DS105.lim += 50;
        render();
        const firstNew = out.querySelectorAll('.fl47-word')[part.length];
        firstNew?.querySelector('button')?.focus();
      };
    };
    wireSwitch(root);
    input.addEventListener('input', () => { DS105.q = input.value; DS105.lim = 50; render(); });
    clear.onclick = () => { input.value = ''; DS105.q = ''; DS105.lim = 50; render(); input.focus(); };
    [['dlsn','L'],['dkind','kind'],['dstt','stt']].forEach(([id,key]) => {
      root.querySelector('#' + id).onchange = e => { DS105[key] = e.target.value; DS105.lim = 50; render(); };
    });
    render();
  };

  // Style the real articles in place. Keep existing article data, previous/
  // next controls, source, error reporting and deep/history navigation.
  const originalTheory = viewTheory13;
  viewTheory13 = function(){
    const previous = view.contains(document.activeElement) ? document.activeElement : null;
    originalTheory.apply(this, arguments);
    const article = view.querySelector('.th13a');
    view.querySelector('.dsw114')?.remove();
    const wrapper = document.createElement('section');
    wrapper.className = 'fl47 fl47-ref fl47-theory';
    if(!article){
      view.querySelector(':scope > .box')?.remove();
      wrapper.innerHTML = head('Справочник', '') + switcher('theory') +
        '<div class="fl47-theory-intro"><h2>Правила по урокам</h2><p>Короткие объяснения с примерами из учебника.</p></div>';
    }
    wrapper.append(...view.children);
    view.append(wrapper);
    if(article){
      const title = article.querySelector('h3');
      title.classList.add('fl47-article-title');
      title.setAttribute('aria-level', '1');
      title.tabIndex = -1;
      if(previous?.matches('[data-th]')) title.focus({preventScroll:true});
    } else {
      wireSwitch(wrapper);
      if(previous?.matches('[data-thback]')) wrapper.querySelector('h1')?.focus({preventScroll:true});
    }
  };

  const originalCards = viewLearn;
  viewLearn = function(){
    originalCards.apply(this, arguments);
    if(!view.querySelector('#grid')) return;
    const wrapper = document.createElement('section');
    wrapper.className = 'fl47 fl47-cards';
    wrapper.append(...view.children);
    view.append(wrapper);
    wrapper.querySelectorAll('[data-lm]').forEach(btn => btn.setAttribute('aria-pressed',
      String(btn.classList.contains('on'))));
  };
})();
