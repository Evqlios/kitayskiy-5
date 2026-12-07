// The hash identifies an in-shell screen. Only exam data goes into this store.
(() => {
  const home = '#oral-a1', key = 'exam-a1.v2';
  const ids = a1Cards.map(c => c.id);
  const tracks = {practice:'Тренировка', review:'Работа над ошибками'};
  const formats = {written:'Письменно', oral:'Устно'};
  const state = {marks:{}, errors:{}, runs:{}};
  let track = 'practice', format = '', volatile = false;
  const read = (name, session = false) => {
    try { return JSON.parse((session ? sessionStorage : localStorage).getItem(name)) || {}; }
    catch { return {}; }
  };
  const backup = read(key, true);
  const disk = read(key);
  // A tab-local write failure must not restore an older disk snapshot on reload.
  // file:// can also receive a fresh storage area, so retain a history fallback there.
  const historyBackup = history.state?.a1Backup;
  const saved = historyBackup?.failed ? historyBackup.state :
    backup.runs ? backup : disk.runs ? disk : historyBackup?.state || disk;
  volatile = !!(historyBackup?.failed || backup.runs);
  const legacy = read('oral-a1.v1');
  for (const id of ids) {
    const mark = saved.marks?.[id] || legacy.marks?.[id];
    if (!['again','ok'].includes(mark)) continue;
    state.marks[id] = mark;
    if (mark === 'again') {
      const error = saved.errors?.[id];
      state.errors[id] = Object.hasOwn(a1Rules,error) ? error : 'Устная самопроверка';
    }
  }
  function restoreRun(r, oral) {
    if (!Array.isArray(r?.ids) || !r.ids.length || !r.ids.every(id => ids.includes(id)) ||
        new Set(r.ids).size !== r.ids.length || !Number.isInteger(r.pos) || r.pos < 0 || r.pos > r.ids.length) return null;
    const next = {ids:r.ids,pos:r.pos};
    resetItem(next);
    const t = a1Tasks[Number(r.ids[r.pos])-1];
    if (!t) return next;
    if (!oral && a1ValidDraft(t,r.draft)) next.draft = r.draft;
    if ([0,1,2].includes(r.hint)) next.hint = r.hint;
    if (['open','ok','again'].includes(r.result?.status) && (oral || ready(t,next))) {
      next.result = oral ? oralResult() : a1Evaluate(t,next.draft);
      next.mark = next.result.status==='open' ?
        (['ok','again'].includes(r.mark)?r.mark:'') : next.result.status;
      if (next.mark==='again' && [3,4].includes(r.drill)) next.drill = r.drill;
    }
    return next;
  }
  for (const t of Object.keys(tracks)) for (const f of Object.keys(formats)) {
    const k = t+'/'+f, r = restoreRun(saved.runs?.[k],f==='oral');
    if (r) state.runs[k] = r;
  }
  function persist() {
    const snapshot = JSON.stringify(state);
    try { localStorage.setItem(key,snapshot); volatile = false; } catch { volatile = true; }
    let fallback = false;
    try {
      if (volatile) sessionStorage.setItem(key,snapshot);
      else sessionStorage.removeItem(key);
    } catch { fallback = volatile; }
    if (location.protocol==='file:' || fallback || history.state?.a1Backup) {
      try {
        const nav = {...history.state};
        if (location.protocol==='file:' || fallback) nav.a1Backup = {state,failed:fallback};
        else delete nav.a1Backup;
        history.replaceState(nav,'');
      } catch { /* In-memory progress remains usable. */ }
    }
  }
  const weak = () => ids.filter(id => state.marks[id] === 'again');
  const action = (name,label,style='a1-link',extra='') => '<button type="button" data-a1="'+name+'" class="'+style+'" '+extra+'>'+label+'</button>';
  const primary = (name,label,disabled=false) => action(name,label,'b pri',disabled?'disabled':'');
  const reading = text => '<span lang="zh-Latn" class="a1-reading">'+esc(text)+'</span>';
  const phrase = pair => {
    const [zh,py] = pair.split('|');
    return '<span lang="zh">'+esc(zh)+'</span>'+reading(py);
  };
  const radio = (name,value,label,checked,description='') => {
    const id = 'a1-'+name+'-'+value+'-help';
    return '<label><input type="radio" name="'+name+'" value="'+value+'" '+(checked?'checked':'')+
      (description?' aria-describedby="'+id+'"':'')+'><span class="a1-option-copy">'+label+
      (description?'<small id="'+id+'" aria-hidden="true">'+description+'</small>':'')+'</span></label>';
  };
  const field = (name,legend,options,selected,copy) => '<fieldset><legend>'+legend+'</legend><div class="a1-options a1-picks a1-picks-'+name+'">'+
    Object.entries(options).map(([k,v]) => radio(name,k,v,k===selected,copy[k])).join('')+'</div></fieldset>';
  const routeKey = () => location.hash.split('/').slice(1).join('/');
  const inExam = () => location.hash === home || location.hash.startsWith(home+'/');
  function setup() {
    const list = weak(), run = state.runs[track+'/'+format];
    if (track==='review') skipCleared(run);
    const resume = run && run.pos < run.ids.length;
    const empty = track === 'review' && !list.length && !resume;
    return '<p class="a1-lead">'+ids.length+' вопросов для устного экзамена.</p>'+
      '<div class="a1-stats"><span><b>'+ids.filter(id=>state.marks[id]==='ok').length+' из '+ids.length+'</b> освоено</span>'+
      '<span><b>'+list.length+'</b> на повторение</span></div><div class="card a1-card">'+
      field('track','Что потренируем?',tracks,track,{practice:'Все вопросы',review:'Сложные вопросы'})+
      (empty?'<div class="a1-note"><p><b>Пока нечего повторять</b></p><p>Ответь на несколько вопросов в тренировке. Сложные вопросы появятся здесь.</p>'+
        action('practice','К тренировке')+'</div>':
        field('format','Как ответишь?',formats,format,{written:'С проверкой на сайте',oral:'Сверка с примером'})+
        (track==='review'&&list.length?'<p class="a1-meta">'+esc([...new Set(list.map(id=>state.errors[id]).filter(Boolean))].join(' · '))+'</p>':'')+
        '<div class="a1-footer">'+primary('start',!format?'Выбери формат':resume?'Продолжить занятие':'Начать занятие',!format)+'</div>'+
        (format?'<p class="a1-mobile-format a1-meta">'+(format==='written'?'Сайт проверит типовые ответы.':'Записи нет. Сверишь ответ с примером.')+'</p>':''))+'</div>';
  }
  function resetItem(r) {
    Object.assign(r,{draft:'',hint:0,result:null,mark:'',drill:null});
  }
  function start() {
    const k = track+'/'+format, queue = track==='review'?weak():ids;
    if (!Object.hasOwn(formats,format)) return;
    let r = state.runs[k];
    if (track==='review') skipCleared(r);
    if (!r || r.pos===r.ids.length) {
      if (!queue.length) return;
      r = state.runs[k] = {ids:queue.slice(),pos:0};
      resetItem(r);
    }
    persist();
    navigate(home+'/'+k);
  }
  function navigate(hash) {
    history.pushState({a1:true},'',hash);
    if (location.protocol==='file:' || volatile) persist();
    show(true);
  }
  function back() {
    if (history.state?.a1) history.back();
    else {
      history.replaceState(null,'',routeKey()?home:location.pathname+location.search);
      route();
    }
  }
  function ready(t,r) {
    if (!a1ValidDraft(t,r.draft)) return false;
    return t.kind==='build' ? r.draft.length===t.words.length : !!a1NormalizeAnswer(r.draft);
  }
  function oralResult() {
    return {status:'open',message:'Сравни свой ответ с примером. Смысл и конструкция важнее точного совпадения слов.'};
  }
  function skipCleared(r) {
    if (!r || r.result) return;
    while (r.pos<r.ids.length && state.marks[r.ids[r.pos]]!=='again') {
      r.pos++;
      resetItem(r);
    }
  }
  function exercise(t,r) {
    if (t.kind === 'choice') return '<fieldset><legend>'+esc(t.prompt)+'</legend><div class="a1-options a1-answers">'+t.options.map((w,i)=>radio('answer',i,phrase(w),String(i)===r.draft)).join('')+'</div></fieldset>';
    if (t.kind === 'build') {
      const tiles = indices => indices.map(i=>action('tile', '<span>'+phrase(t.words[i])+'</span>','a1-chip','data-index="'+i+'"')).join('');
      const pool = t.words.map((_,i)=>String(i)).filter(i=>!r.draft.includes(i));
      return '<h2>'+esc(t.prompt)+'</h2><div class="a1-options a1-tiles a1-tile-target" aria-label="Собранная фраза">'+(tiles([...r.draft])||'<span class="small">Твоя фраза…</span>')+'</div><div class="a1-options a1-tiles" aria-label="Слова">'+tiles(pool)+'</div>';
    }
    return '<label class="a1-prompt">'+esc(t.prompt)+'<input type="text" lang="zh" id="a1-input" autocomplete="off" placeholder="Ответ на китайском" maxlength="160" value="'+esc(r.draft)+'"></label>';
  }
  function mark(r, value, type) {
    const id = r.ids[r.pos];
    state.marks[id] = r.mark = value;
    if (value==='again') state.errors[id] = type;
    else delete state.errors[id];
  }
  function feedback(c,t,r,oral) {
    const rule = a1Rules[t.rule], result = r.result;
    let reply = r.draft;
    if (t.kind==='build') reply = [...reply].map(i=>t.words[i].split('|')[0]).join('');
    if (t.kind==='choice' && reply) reply = t.options[reply].split('|')[0];
    const self = result.status==='open';
    const title = self?'Самопроверка':result.status==='ok'?'Верно':'Разберём ответ';
    let example = c.answer+'|'+c.reading;
    if (!oral && t.kind==='choice') example = t.options.find(o=>o.split('|').length===2);
    if (!oral && t.kind==='build') example = [...t.orders[0]].map(i=>t.words[i].split('|')[0]).join('')+'|'+[...t.orders[0]].map(i=>t.words[i].split('|')[1]).join(' ');
    const tone = self?'neutral':result.status==='ok'?'good':'retry';
    let html = '<section class="a1-feedback" data-tone="'+tone+'"><h2>'+title+'</h2>'+
      (reply?'<p class="a1-meta">Твой ответ: <span lang="zh">'+esc(reply)+'</span></p>':'')+
      '<p>'+esc(result.message)+'</p><div class="a1-example"><p class="a1-meta">Пример ответа</p><div>'+phrase(example)+'</div>'+
      (oral || t.kind==='gap' || t.kind==='free'?'<p class="a1-meta">'+esc(c.meaning)+'</p>':'')+'</div>'+
      '<p class="a1-meta">'+esc(c.tip)+'</p></section>';
    if (self && !r.mark) return html+'<div class="a1-actions">'+action('again','Хочу повторить','b ghost')+action('ok','Получилось','b pri')+'</div>';
    if (self && r.mark) html += '<p class="a1-meta" role="status">'+(r.mark==='again'?'Добавлено в работу над ошибками.':'Отмечено как освоенное.')+'</p>';
    if (r.mark==='again') {
      const order = Number(c.id)%2?[4,3]:[3,4];
      html += '<section class="a1-note a1-retry"><p class="a1-meta">Закрепи правило</p><h2>'+esc(rule[2])+'</h2><div class="a1-options">'+order.map(i=>action('drill','<span>'+phrase(rule[i])+'</span>','a1-chip','data-index="'+i+'"')).join('')+'</div>'+
        (r.drill?'<p role="status" tabindex="-1">'+(r.drill===3?'Верно. '+esc(rule[5]):'Не совсем. Попробуй другой вариант.')+'</p>':'')+'</section>';
    }
    return html+'<div class="a1-footer">'+primary('next',r.pos+1===r.ids.length?'Завершить':'Следующий вопрос')+'</div>';
  }
  function lesson(r,oral) {
    if (r.pos===r.ids.length) return '<div class="card a1-card"><h2>Занятие завершено</h2><p>Осталось на повторение: '+weak().length+'.</p><div class="a1-footer">'+primary('back','К выбору занятия')+'</div></div>';
    const n = Number(r.ids[r.pos])-1, c = a1Cards[n], t = a1Tasks[n], rule = a1Rules[t.rule];
    let body;
    if (r.result) body = feedback(c,t,r,oral);
    else {
      body = oral?'<div class="a1-note"><h2>Ответь вслух</h2><p>Записи нет. После ответа открой пример и оцени себя.</p></div>':exercise(t,r);
      body += (r.hint?'<p class="a1-note" role="status"><b>Подсказка.</b> '+esc(rule[r.hint-1])+'</p>':'')+'<div class="a1-actions">'+
        primary('check',oral?'Сверить с примером':'Проверить',!oral && !ready(t,r))+
        (r.hint<2?action('hint',r.hint?'Ещё подсказка':'Подсказка'):'')+'</div>';
    }
    return '<div class="card a1-card"><div class="a1-lesson-meta"><span>'+formats[format]+' · '+esc(c.topic)+'</span><span>Вопрос '+(r.pos+1)+' из '+r.ids.length+'</span></div>'+
      '<progress aria-label="Пройдено вопросов" value="'+r.pos+'" max="'+r.ids.length+'"></progress>'+
      '<div class="a1-stimulus"><div class="a1-question">'+phrase(c.question+'|'+c.pinyin)+'</div><p class="a1-meta">'+esc(c.translation)+'</p></div>'+body+'</div>';
  }
  function show(focus=false) {
    const k = routeKey(), r = Object.hasOwn(state.runs,k) ? state.runs[k] : null;
    if (r) {
      [track,format] = k.split('/');
      if (track==='review') skipCleared(r);
    }
    const oral = format==='oral';
    view.onclick = null;
    document.getElementById('sub').innerHTML = '';
    document.getElementById('ctlbar').style.display = 'none';
    view.innerHTML = '<section id="oral-a1">'+(r && r.pos===r.ids.length?'':action('back','‹ '+(r?'К выбору занятия':st.tab==='path'?'К пути':'К практике')))+
      '<h1 tabindex="-1">'+(r?tracks[track]:'Подготовка к экзамену А1')+'</h1>'+(r?lesson(r,oral):setup())+
      '<div id="a1-save-notice" '+(volatile?'':'hidden')+'><p class="a1-note a1-warning" role="status">Браузер не сохранил прогресс на устройстве. Не закрывай эту вкладку до конца занятия.</p></div></section>';
    const root = view.firstElementChild;
    if (focus) { root.querySelector('h1').focus({preventScroll:true}); window.scrollTo(0,0); }
    const t = r && a1Tasks[Number(r.ids[r.pos])-1];
    function updateDraft(value) {
      r.draft = value;
      root.querySelector('[data-a1=check]').disabled = !ready(t,r);
      persist();
      root.querySelector('#a1-save-notice').hidden = !volatile;
    }
    root.oninput = e => { if (e.target.id==='a1-input') updateDraft(e.target.value); };
    root.onchange = e => {
      const el = e.target;
      if (el.name==='answer') updateDraft(el.value);
      if (el.name==='track' || el.name==='format') {
        if (el.name==='track') track = el.value; else format = el.value;
        show();
        view.querySelector('input[name="'+el.name+'"]:checked').focus();
      }
    };
    root.onkeydown = e => {
      if (e.key==='Enter' && e.target.id==='a1-input' && !e.isComposing && e.keyCode!==229) {
        e.preventDefault(); root.querySelector('[data-a1=check]').click();
      }
    };
    root.onclick = e => {
      const b = e.target.closest('[data-a1]');
      if (!b) return;
      const act = b.dataset.a1;
      if (act==='back') return back();
      if (act==='start') return start();
      if (act==='practice') { track='practice'; show(); view.querySelector('[name=track]:checked').focus(); return; }
      if (!r || !t) return;
      if (act==='tile') {
        const i = b.dataset.index;
        r.draft = r.draft.includes(i)?r.draft.replace(i,''):r.draft+i;
      }
      if (act==='hint') r.hint = Math.min(2,r.hint+1);
      if (act==='check') {
        if (!oral && !ready(t,r)) return;
        r.result = oral?oralResult():a1Evaluate(t,r.draft);
        if (r.result.status!=='open') mark(r,r.result.status,t.rule);
      }
      if (act==='again' || act==='ok') mark(r,act,oral?'Устная самопроверка':t.rule);
      if (act==='drill') r.drill = Number(b.dataset.index);
      if (act==='next' && r.mark) {
        r.pos++;
        resetItem(r);
        if (track==='review') skipCleared(r);
      }
      persist(); show(act==='next');
      if (act==='tile') {
        const next = view.querySelector('[data-a1=tile][data-index="'+b.dataset.index+'"]');
        next?.focus({preventScroll:true});
      }
      if (['check','hint','again','ok','drill'].includes(act)) {
        const selector = {check:'.a1-feedback',hint:'[role=status]',again:'[role=status]',ok:'[role=status]',drill:'.a1-retry [role=status]'}[act];
        const target = view.querySelector(selector);
        if (target) { target.tabIndex=-1; target.focus(); }
      }
    };
  }
  const shellRoute = route;
  route = function() {
    const result = shellRoute.apply(this,arguments);
    if (inExam()) show();
    return result;
  };
  document.addEventListener('click', e => {
    if (e.target.closest('.a1-entry')) { e.preventDefault(); navigate(home); }
    else if (inExam() && e.target.closest('#nav button, .profbtn')) history.replaceState(null,'',location.pathname+location.search);
  },true);
  window.addEventListener('hashchange', () => {
    if (inExam()) show(true);
    else if (view.querySelector('#oral-a1')) { route(); view.querySelector('.a1-entry')?.focus(); }
  });
})();
