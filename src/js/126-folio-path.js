/* «Путь»: хронология книги. 107 остаётся источником уроков, прогресса и кнопок заданий. */
(() => {
  const scrollTo = (el, mode = 'start') => {
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: mode, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const lessonName = L => LESSON13[L]?.ru || 'Урок ' + L;
  const unitAt = L => view.querySelector('.unit107[data-L="' + L + '"]');
  function folioPath() {
    const oldHead = view.querySelector(':scope > .wall107');
    if(!oldHead) return;
    const units = [...view.querySelectorAll(':scope > .unit107')];
    const headings = [...view.querySelectorAll(':scope > .bs107')];
    const nx = nextNode(), current = nx?.L;
    if(!st.open && current && !unitAt(current)?.classList.contains('open')) {
      const open = units.find(u => u.classList.contains('open'));
      const pick = unitAt(current);
      if(open) open.outerHTML = unit107(+open.getAttribute('data-L'), current, nx);
      if(pick) pick.outerHTML = unit107(current, current, nx);
    }
    const active = view.querySelector(':scope > .unit107.open');
    const L = Number(active?.getAttribute('data-L'));
    const fold = document.createElement('section');
    fold.className = 'fp47-map';
    fold.setAttribute('aria-labelledby', 'fp47-title');
    fold.innerHTML = '<div class="fp47-head"><h2 id="fp47-title" tabindex="-1">Карта курса</h2><div class="fp47-sub"><span>' +
      BOOKSEC107.length + ' главы · ' + NL + ' уроков</span><span>' +
      esc(oldHead.querySelector('.wt107 small').textContent) + '</span></div></div>';
    const bar = oldHead.querySelector('.cbar114');
    if(bar) {
      bar.setAttribute('aria-hidden', 'true');
      fold.firstChild.append(bar);
    }
    const jump = document.createElement('div');
    jump.className = 'fp47-index';
    jump.setAttribute('role', 'group');
    jump.setAttribute('aria-label', 'Быстрый переход по главам');
    let jumpCurrent;
    if(current && current !== L) {
      jumpCurrent = document.createElement('button');
      jumpCurrent.type = 'button';
      jumpCurrent.className = 'fp47-jcurrent';
      jumpCurrent.dataset.fpLesson = current;
      jumpCurrent.textContent = 'К текущему уроку · ' + current;
      fold.append(jumpCurrent);
    }
    fold.append(jump);
    oldHead.replaceWith(fold);

    BOOKSEC107.forEach(([first, last, ru, zh], i) => {
      if(first > NL) return;
      const end = Math.min(last, NL);
      const chapter = document.createElement('section');
      const id = 'fp47-chapter-' + (i + 1);
      chapter.className = 'fp47-chapter';
      chapter.setAttribute('aria-labelledby', id);
      const lessonCount = end - first + 1;
      const done = Array.from({length:lessonCount}, (_, j) => unitAt(first + j)?.classList.contains('full')).filter(Boolean).length;
      const heading = headings[i];
      heading.id = id;
      heading.tabIndex = -1;
      heading.className = 'bs107 fp47-chapter-title';
      heading.innerHTML = '<span class="fp47-volume"><span>Глава ' + (i + 1) + ' · уроки ' + first + '–' + end + '</span><span>' + done + '/' + lessonCount +
        ' пройдено</span></span><span class="fp47-chapter-ru">' + esc(ru) + '</span><span lang="zh-CN" class="hz fp47-chapter-zh">' + esc(zh) + '</span>';
      chapter.append(heading);
      const list = document.createElement('ol');
      list.className = 'fp47-rail';
      list.start = first;
      for(let lesson = first; lesson <= end; lesson++) {
        const u = unitAt(lesson), btn = u.querySelector('.uh107'), title = btn.querySelector('.ut107');
        const item = document.createElement('li');
        if(lesson === current) item.classList.add('fp47-current');
        const badge = btn.querySelector('.ub107'), numeral = badge.querySelector('.rl107');
        badge.setAttribute('aria-hidden', 'true');
        numeral.textContent = String(lesson).padStart(2, '0');
        btn.querySelector('.uc107').setAttribute('aria-hidden', 'true');
        title.querySelector('.lp-now')?.remove();
        const colon = title.querySelector('small');
        if(colon) {
          const text = colon.textContent.split(' · ').slice(1).join(' · ');
          if(text) colon.textContent = text; else colon.remove();
        }
        const hz = title.querySelector('.uz107');
        if(hz) hz.setAttribute('lang', 'zh-CN');
        if(lesson === current || u.classList.contains('full')) {
          const status = document.createElement('span');
          status.className = 'fp47-status';
          status.textContent = lesson === current ? 'Текущий урок' : 'Пройден';
          title.prepend(status);
        }
        if(lesson === current) btn.setAttribute('aria-current', 'step');
        const body = u.querySelector('.uby107');
        if(body) {
          body.id = 'fp47-lesson-' + lesson;
          btn.setAttribute('aria-controls', body.id);
          const siblings = document.createElement('div');
          siblings.className = 'fp47-neighbors';
          siblings.setAttribute('role', 'group');
          siblings.setAttribute('aria-label', 'Соседние уроки');
          const neighbor = (n, label, arrow) => n < 1 || n > NL ? '<span class="fp47-neighbor-blank" aria-hidden="true"></span>' :
            '<button type="button" data-fp-lesson="' + n + '"><span>' + arrow + ' ' + label + ' · ' + n +
            '</span><strong>' + esc(lessonName(n)) + '</strong></button>';
          siblings.innerHTML = neighbor(lesson - 1, 'Назад', '←') + neighbor(lesson + 1, 'Дальше', '→');
          body.prepend(siblings);
          const stages = [...body.querySelectorAll('.st107')];
          const resumed = typeof LAST10 !== 'undefined' && LAST10?.L === lesson
            ? stages.find(s => [...s.querySelectorAll('[data-go]')].some(b => b.dataset.go === lesson + ':' + LAST10.node)) : null;
          const defaultStage = resumed || stages.find(s => s.querySelector('.nb107.cur')) ||
            stages.find(s => s.querySelector('.nb107:not(.done)')) || stages[0];
          for(const section of stages) {
            const detail = document.createElement('details'), summary = document.createElement('summary');
            detail.className = 'fp47-stage';
            detail.open = section === defaultStage;
            const h = section.querySelector('h3');
            const nodes = [...section.querySelectorAll('.nb107')];
            const name = h.cloneNode(true); name.querySelector('.sn107')?.remove();
            summary.innerHTML = '<span class="fp47-step">' + esc(h.querySelector('.sn107').textContent) +
              '</span><span class="fp47-stage-name">' + esc(name.textContent) + '</span>' +
              (nodes.length ? '<small>' + nodes.filter(n => n.classList.contains('done')).length + '/' + nodes.length + '</small>' : '') +
              '<span class="fp47-arrow" aria-hidden="true">' + icon('chevron-right') + '</span>';
            for(const node of nodes) {
              node.classList.add('node'); // штатный возврат к упражнению из 071
              node.querySelector('.nc107 em')?.remove();
              const stars = node.querySelector('.ns107');
              if(stars && !stars.textContent && !stars.querySelector('i')) stars.remove();
            }
            h.remove();
            section.replaceWith(detail);
            detail.append(summary, section);
          }
        }
        item.append(u);
        list.append(item);
      }
      chapter.append(list);
      fold.append(chapter);
      const link = document.createElement('button');
      link.type = 'button';
      link.textContent = 'Глава ' + (i + 1);
      link.setAttribute('aria-label', 'Глава ' + (i + 1) + ': ' + ru);
      link.onclick = () => scrollTo(heading);
      jump.append(link);
    });
    const dailyDetails = view.querySelector('.hero107 > .lp-day-metrics');
    if(dailyDetails) fold.after(dailyDetails); // объяснения уровней не отделяют сегодняшний шаг от карты
    const misc = [...view.querySelectorAll(':scope > .place117c, :scope > .login116')];
    misc.forEach(el => fold.after(el));

    const oldClick = view.onclick;
    view.onclick = function(e) {
      const control = e.target.closest('[data-fp-lesson], .uh107[data-les]');
      if(!control) return oldClick?.call(this, e);
      const n = Number(control.getAttribute('data-les') || control.getAttribute('data-fp-lesson'));
      st.open = control.matches('.uh107[aria-expanded="true"]') ? -1 : n;
      save();
      viewPath();
      const btn = unitAt(n)?.querySelector('.uh107');
      if(btn) scrollTo(btn, control.matches('.uh107') ? 'nearest' : 'start');
    };
  }
  const primary = viewPath, map = viewPathMap;
  viewPath = function() { const r = primary.apply(this, arguments); folioPath(); return r; };
  viewPathMap = function() { const r = map.apply(this, arguments); folioPath(); return r; };
})();
