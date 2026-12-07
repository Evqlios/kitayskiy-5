// The hash identifies an in-shell screen. Only exam data goes into this store.
(() => {
  const home = '#oral-a1', key = 'exam-a1.v2';
  const ids = a1Cards.map(c => c.id);
  const tracks = {practice:'Тренировка', review:'Работа над ошибками'};
  const formats = {written:'Письменно', oral:'Устно'};
  const state = {marks:{}, errors:{}, runs:{}};
  let track = 'practice', format = '', volatile = false;
  const read = name => {
    try { return JSON.parse(localStorage.getItem(name)) || {}; } catch { return {}; }
  };
  // A file opened directly can receive a fresh storage area on reload in Chromium.
  // The current history entry keeps the in-flight exercise available in that tab.
  const disk = read(key);
  const saved = disk.runs ? disk : history.state?.a1Backup || disk;
  const legacy = read('oral-a1.v1');
  for (const id of ids) {
    const mark = saved.marks?.[id] || legacy.marks?.[id];
    if (['again','ok'].includes(mark)) state.marks[id] = mark;
    if (typeof saved.errors?.[id] === 'string') state.errors[id] = saved.errors[id];
    else if (mark === 'again') state.errors[id] = 'Устная самопроверка';
  }
  function validRun(r) {
    if (!Array.isArray(r?.ids) || !r.ids.length || !r.ids.every(id => ids.includes(id)) ||
        new Set(r.ids).size !== r.ids.length || !Number.isInteger(r.pos) || r.pos < 0 || r.pos > r.ids.length ||
        typeof r.draft !== 'string') return false;
    const t = a1Tasks[Number(r.ids[r.pos])-1];
    if (t?.kind === 'build' && ![...r.draft].every((n,i) => /^\d$/.test(n) && t.words[n] && r.draft.indexOf(n) === i)) return false;
    if (t?.kind === 'choice' && r.draft && !t.options[r.draft]) return false;
    return !r.result || ['open','ok','again'].includes(r.result.status) && typeof r.result.message === 'string';
  }
  for (const t of Object.keys(tracks)) for (const f of Object.keys(formats)) {
    const k = t+'/'+f;
    if (validRun(saved.runs?.[k])) state.runs[k] = saved.runs[k];
  }
  function persist() {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { volatile = true; }
    if (location.protocol==='file:' && inExam()) {
      try { history.replaceState({...history.state,a1Backup:state},''); } catch { /* The disk save is independent. */ }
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
  const radio = (name,value,label,checked) => '<label><input type="radio" name="'+name+'" value="'+value+'" '+(checked?'checked':'')+'><span>'+label+'</span></label>';
  const field = (name,legend,options,selected) => '<fieldset><legend>'+legend+'</legend><div class="a1-options">'+Object.entries(options).map(([k,v]) => radio(name,k,v,k===selected)).join('')+'</div></fieldset>';
  const routeKey = () => location.hash.split('/').slice(1).join('/');
  const inExam = () => location.hash === home || location.hash.startsWith(home+'/');
  function setup() {
    const list = weak(), run = state.runs[track+'/'+format];
    const resume = run && run.pos < run.ids.length && (track === 'practice' || list.includes(run.ids[run.pos]));
    const empty = track === 'review' && !list.length;
    return '<p class="small">Освоено '+ids.filter(id => state.marks[id]==='ok').length+' из 30 · На повторение '+list.length+'</p><div class="card">'+
      field('track','Что потренируем?',tracks,track)+field('format','Формат занятия',formats,format)+
      (empty?'<p>Очередь пуста. Здесь появятся вопросы, которые стоит повторить.</p>':
      track==='review'?'<p class="small">'+esc([...new Set(list.map(id=>state.errors[id]))].join(' · '))+'</p>':'')+
      '<div>'+primary('start',resume?'Продолжить занятие':'Начать занятие',empty || !format)+'</div></div>';
  }
  function resetItem(r) {
    Object.assign(r,{draft:'',hint:0,result:null,mark:'',drill:null});
  }
  function start() {
    const k = track+'/'+format, queue = track==='review'?weak():ids;
    if (!formats[format] || !queue.length) return;
    let r = state.runs[k];
    if (!r || r.pos===r.ids.length || (track==='review' && !queue.includes(r.ids[r.pos]) && !r.result)) {
      r = state.runs[k] = {ids:queue.slice(),pos:0};
      resetItem(r);
    }
    persist();
    navigate(home+'/'+k);
  }
  function navigate(hash) {
    history.pushState(location.protocol==='file:'?{a1:true,a1Backup:state}:{a1:true},'',hash);
    show(true);
  }
  function back() {
    if (history.state?.a1) history.back();
    else {
      history.replaceState(null,'',routeKey()?home:location.pathname+location.search);
      route();
    }
  }
  const ready = (t,r) => t.kind==='build'?r.draft.length===t.words.length:!!r.draft.trim();
  function exercise(t,r) {
    if (t.kind === 'choice') return '<fieldset><legend>'+esc(t.prompt)+'</legend><div class="a1-options">'+t.options.map((w,i)=>radio('answer',i,phrase(w),String(i)===r.draft)).join('')+'</div></fieldset>';
    if (t.kind === 'build') {
      const tiles = indices => indices.map(i=>action('tile', '<span>'+phrase(t.words[i])+'</span>','a1-chip','data-index="'+i+'"')).join('');
      const pool = t.words.map((_,i)=>String(i)).filter(i=>!r.draft.includes(i));
      return '<h2>'+esc(t.prompt)+'</h2><div class="a1-options" aria-label="Собранная фраза">'+(tiles([...r.draft])||'<span class="small">Твоя фраза…</span>')+'</div><div class="a1-options" aria-label="Слова">'+tiles(pool)+'</div>';
    }
    return '<label>'+esc(t.prompt)+'<input type="text" lang="zh" id="a1-input" autocomplete="off" maxlength="160" value="'+esc(r.draft)+'"></label>';
  }
  function mark(r, value, type) {
    const id = r.ids[r.pos];
    state.marks[id] = r.mark = value;
    if (value==='again') state.errors[id] = type;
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
    let html = '<section class="a1-feedback"><h2>'+title+'</h2>'+(reply?'<p>Твой ответ · '+esc(reply)+'</p>':'')+
      '<p>'+esc(result.message)+'</p><p>Пример · '+phrase(example)+'</p><p class="small">'+esc(c.tip)+'</p></section>';
    if (self && !r.mark) return html+'<div class="a1-actions">'+action('again','Хочу повторить','b ghost')+action('ok','Получилось','b pri')+'</div>';
    if (r.mark==='again') {
      const order = Number(c.id)%2?[4,3]:[3,4];
      html += '<section><h2>'+esc(rule[2])+'</h2><div class="a1-options">'+order.map(i=>action('drill','<span>'+phrase(rule[i])+'</span>','a1-chip','data-index="'+i+'"')).join('')+'</div>'+
        (r.drill?'<p role="status">'+(r.drill===3?'Верно. ':'Попробуй ещё. ')+esc(rule[5])+'</p>':'')+'</section>';
    }
    return html+'<div>'+primary('next',r.pos+1===r.ids.length?'Завершить':'Дальше')+'</div>';
  }
  function lesson(r,oral) {
    if (r.pos===r.ids.length) return '<div class="card"><h2>Занятие завершено</h2><p>Пройдено вопросов: '+r.ids.length+'. На повторение: '+weak().length+'.</p></div>';
    const n = Number(r.ids[r.pos])-1, c = a1Cards[n], t = a1Tasks[n], rule = a1Rules[t.rule];
    let body;
    if (r.result) body = feedback(c,t,r,oral);
    else {
      body = oral?'<h2>Ответь вслух</h2>':exercise(t,r);
      body += (r.hint?'<p class="small" role="status">'+esc(rule[r.hint-1])+'</p>':'')+'<div class="a1-actions">'+
        primary('check',oral?'Сверить с примером':'Проверить',!oral && !ready(t,r))+
        (r.hint<2?action('hint',r.hint?'Ещё подсказка':'Подсказка'):'')+'</div>';
    }
    return '<div class="card"><p class="small">'+formats[format]+' · '+esc(c.topic)+' · '+(r.pos+1)+' из '+r.ids.length+'</p><progress aria-label="Пройдено вопросов" value="'+r.pos+'" max="'+r.ids.length+'"></progress>'+
      '<div class="a1-question">'+phrase(c.question+'|'+c.pinyin)+'</div><p class="small">'+esc(c.translation)+'</p>'+body+'</div>';
  }
  function show(focus=false) {
    const k = routeKey(), r = Object.hasOwn(state.runs,k) ? state.runs[k] : null;
    if (r) [track,format] = k.split('/');
    const oral = format==='oral';
    view.onclick = null;
    document.getElementById('sub').innerHTML = '';
    document.getElementById('ctlbar').style.display = 'none';
    view.innerHTML = '<section id="oral-a1">'+action('back','‹ '+(r?'К выбору занятия':st.tab==='path'?'К пути':'К практике'))+
      '<h1 tabindex="-1">'+(r?tracks[track]:'Подготовка к экзамену А1')+'</h1>'+(r?lesson(r,oral):setup())+
      (volatile?'<p role="status">Прогресс доступен до закрытия страницы.</p>':'')+'</section>';
    const root = view.firstElementChild;
    if (focus) { root.querySelector('h1').focus({preventScroll:true}); window.scrollTo(0,0); }
    const t = r && a1Tasks[Number(r.ids[r.pos])-1];
    function updateDraft(value) {
      r.draft = value;
      root.querySelector('[data-a1=check]').disabled = !ready(t,r);
      persist();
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
      if (!r || !t) return;
      if (act==='tile') {
        const i = b.dataset.index;
        r.draft = r.draft.includes(i)?r.draft.replace(i,''):r.draft+i;
      }
      if (act==='hint') r.hint = Math.min(2,r.hint+1);
      if (act==='check') {
        if (!oral && !ready(t,r)) return;
        r.result = oral?{status:'open',message:'Сравни свой устный ответ с примером и отметь, получилось ли выразить тот же смысл.'}:a1Evaluate(t,r.draft);
        if (r.result.status!=='open') mark(r,r.result.status,t.rule);
      }
      if (act==='again' || act==='ok') mark(r,act,oral?'Устная самопроверка':t.rule);
      if (act==='drill') r.drill = Number(b.dataset.index);
      if (act==='next' && r.mark) {
        do { r.pos++; } while (track==='review' && r.pos<r.ids.length && state.marks[r.ids[r.pos]]!=='again');
        resetItem(r);
      }
      persist(); show(act==='next');
      if (act==='tile') {
        const next = view.querySelector('[aria-label="Слова"] button') || view.querySelector('[data-a1=check]');
        next?.focus({preventScroll:true});
      }
      if (act==='check' || act==='hint') {
        const target = view.querySelector(act==='check'?'.a1-feedback':'[role=status]');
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
