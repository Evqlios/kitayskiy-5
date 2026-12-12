/* Экзамен А1 (12.12.2026, по просьбе Ильи): одна страница — 30 вопросов с полным ответом, «Как ответить» и озвучкой.
   Промежуточный экран, тренировка, работа над ошибками, устный/письменный режим и «Тоны отдельно» удалены.
   Озвучка — голос, выбранный на сайте (мужской Yunyang или женский Xiaoxiao, те же голоса, что в уроках);
   своего переключателя голоса у раздела больше нет. */
function a1EntryLink() {
  return '<section class="a1-entry-group" aria-label="Экзамен А1">'+
    '<a class="a1-entry" href="#oral-a1"><span class="a1-entry-mark" aria-hidden="true">A1</span><span><b>Подготовка к экзамену А1</b><small>30 вопросов с ответами и озвучкой</small></span><span class="a1-entry-arrow" aria-hidden="true">›</span></a></section>';
}

(() => {
  const home = '#oral-a1';
  let playbackRate = 1;
  try {playbackRate=a1Audio.speed(localStorage.getItem('a1-rate'));} catch {}
  const displayRate=value=>Number(value).toFixed(2).replace(/0$/,'').replace(/\.0$/,'').replace('.',',')+'×';
  // Голос сайта: тот же пол, что выбран для уроков (по умолчанию мужской).
  const siteSpeaker = () => { try { return voiceNow65()==='f' ? 'female' : 'male'; } catch { return 'male'; } };
  let soundTicket = 0, soundButton = null;
  const action = (name,label,style='a1-link',extra='') => '<button type="button" data-a1="'+name+'" class="'+style+'" '+extra+'>'+label+'</button>';
  const reading = text => '<span lang="zh-Latn" class="a1-reading">'+esc(text)+'</span>';
  const rateControl = () => '<div class="a1-rate"><label for="a1-rate">Темп</label><input id="a1-rate" type="range" min="0.75" max="1.15" step="0.05" value="'+playbackRate+'" aria-valuetext="'+displayRate(playbackRate)+'">'+
    '<output for="a1-rate">'+displayRate(playbackRate)+'</output></div>';
  // Иероглифы в пояснении «как ответить» получают пиньинь рядом (только если словарь знает каждый знак).
  // Словарь сайта делит 大学生 как 大 + 学生 (xuésheng) и пишет 我的 слитно: здесь берём чтение как в ответах экзамена.
  const tipFix = {'大学生':'dàxuéshēng','中学生':'zhōngxuéshēng','我的':'wǒ de','你的':'nǐ de'};
  const tipPinyin = text => {
    const out = [];
    for (const piece of text.split(/(大学生|中学生|我的|你的)/).filter(Boolean)) {
      if (tipFix[piece]) { out.push(tipFix[piece]); continue; }
      const parts = segHz(piece);
      if (!parts.every(([h,p]) => p)) return '';
      out.push(...parts.map(x=>x[1]));
    }
    return out.join(' ');
  };
  const tipHtml = tip => esc(tip).replace(/[\u3400-\u9fff][\u3400-\u9fff，。！？、]*/g, m => {
    let py = '';
    try { py = tipPinyin(m.replace(/[，。！？、]/g,'')); } catch { py = ''; }
    return '<span lang="zh">'+m+'</span>'+(py?' <span class="a1-tip-py" lang="zh-Latn">'+esc(py)+'</span>':'');
  });
  const inExam = () => location.hash === home || location.hash.startsWith(home+'/');
  function questionList() {
    const sound = (i,part,label,aria) => '<div class="a1-actions">'+action('audio-list',label,'b ghost','data-i="'+i+'" data-part="'+part+'" aria-label="'+aria+'"')+'</div><p class="a1-sound-message" role="status"></p>';
    return '<p class="a1-meta a1-list-intro">30 вопросов экзамена по порядку. У каждого полный ответ, как его построить и озвучка. Ответ — образец: имя и детали можно заменить своими.</p>'+
      '<div class="card a1-card a1-list-controls">'+rateControl()+'</div>'+
      '<ol class="card a1-card a1-question-list a1-qa-list">'+a1Cards.map((c,i)=>
      '<li id="a1-q-'+esc(c.id)+'"><span aria-hidden="true">'+esc(c.id)+'</span><div class="a1-qa">'+
        '<p class="a1-qa-topic">'+esc(c.topic)+'</p>'+
        '<div class="a1-qa-part"><p class="a1-qa-label">Вопрос</p><p class="a1-list-zh" lang="zh">'+esc(c.question)+'</p>'+
          reading(c.pinyin)+'<p class="a1-meta">'+esc(c.translation)+'</p>'+
          sound(i,'q','▶ Вопрос','Послушать вопрос '+c.id)+'</div>'+
        '<div class="a1-qa-part a1-qa-answer"><p class="a1-qa-label">Полный ответ</p><p class="a1-qa-zh" lang="zh">'+esc(c.answer)+'</p>'+
          reading(c.reading)+'<p class="a1-meta">'+esc(c.meaning)+'</p>'+
          sound(i,'a','▶ Ответ','Послушать ответ на вопрос '+c.id)+'</div>'+
        '<p class="a1-qa-how"><b>Как ответить.</b> '+tipHtml(c.tip)+'</p>'+
      '</div></li>').join('')+'</ol>';
  }
  function resetSoundButton() {
    if (!soundButton) return;
    const {button,label,html,aria} = soundButton;
    if (html) button.innerHTML = html; else button.textContent = label;
    if (aria) button.setAttribute('aria-label',aria); else button.removeAttribute('aria-label');
    soundButton = null;
  }
  function stopSound() {
    soundTicket++;
    resetSoundButton();
    a1Audio.stop();
    view.querySelectorAll('.a1-sound-message').forEach(el=>{el.textContent='';});
  }
  async function listen(text, button) {
    if (!text || !button) return;
    if (soundButton?.button===button) return stopSound();
    try { stopAll(); } catch {}   // звук уроков и голос браузера не должны звучать поверх
    stopSound();
    const ticket = soundTicket;
    soundButton = {button,label:button.textContent,html:button.innerHTML,aria:button.getAttribute('aria-label')};
    button.textContent = '■ Стоп'; button.setAttribute('aria-label','Остановить звук');
    const message = button.closest('.a1-actions')?.nextElementSibling;
    const paint = str=>{if(message?.classList.contains('a1-sound-message')) message.textContent=str;};
    paint('Включаю звук…');
    try {
      await a1Audio.play(text,{rate:playbackRate,voice:siteSpeaker(),onPlaying:()=>{if(ticket===soundTicket)paint('');}});
      if (ticket===soundTicket) paint('');
    } catch (error) {
      if (ticket===soundTicket) paint(error?.name==='NotAllowedError' ? 'Браузер не включил звук. Нажми кнопку ещё раз.' : error?.message || 'Не удалось включить звук. Попробуй ещё раз.');
    } finally {
      if (ticket===soundTicket) resetSoundButton();
    }
  }
  function navigate(hash) {
    const depth = inExam() && Number.isInteger(history.state?.a1Depth) ? history.state.a1Depth : 0;
    history.pushState({a1:true,a1Depth:depth+1},'',hash);
    show(true);
  }
  function back() {
    if (history.state?.a1) history.back();
    else {
      history.replaceState(null,'',location.pathname+location.search);
      route();
    }
  }
  function show(focus=false) {
    if (soundButton) stopSound();
    view.onclick = null;
    document.getElementById('sub').innerHTML = '';
    document.getElementById('ctlbar').style.display = 'none';
    view.innerHTML = '<section id="oral-a1"><div class="a1-toolbar">'+
      action('back','‹ '+(st.tab==='path'?'К пути':'К практике'))+'</div>'+
      '<h1 tabindex="-1">Подготовка к экзамену А1</h1>'+questionList()+'</section>';
    const root = view.firstElementChild;
    if (focus) { root.querySelector('h1').focus({preventScroll:true}); window.scrollTo(0,0); }
    root.oninput = e => {
      if (e.target.id!=='a1-rate') return;
      playbackRate=a1Audio.speed(e.target.valueAsNumber);
      const shown=displayRate(playbackRate);
      e.target.setAttribute('aria-valuetext',shown);
      root.querySelector('output[for=a1-rate]').value=shown;
      a1Audio.setRate(playbackRate);
      try{localStorage.setItem('a1-rate',String(playbackRate));}catch{}
    };
    root.onclick = e => {
      const b = e.target.closest('[data-a1]');
      if (!b) return;
      const act = b.dataset.a1;
      if (act==='back') { stopSound(); return back(); }
      if (act==='audio-list') {
        const card = a1Cards[Number(b.dataset.i)];
        return listen(card && (b.dataset.part==='a'?card.answer:card.question),b);
      }
    };
  }
  const shellRoute = route;
  route = function() {
    const result = shellRoute.apply(this,arguments);
    if (inExam()) show();
    else stopSound();
    return result;
  };
  let leavingForNav = false;
  document.addEventListener('click', e => {
    const entry = e.target.closest('.a1-entry');
    if (entry && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault(); navigate(home);
    }
    else if (inExam()) {
      const target = e.target.closest('#nav button, .profbtn, .lp-bank');
      if (!target) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (leavingForNav) return;
      leavingForNav = true;
      const selector = target.matches('.lp-bank') ? '.lp-bank' : target.matches('.profbtn') ? '.profbtn' :
        '#nav button[data-tab="'+CSS.escape(target.dataset.tab || '')+'"]';
      const finish = () => {
        // For a direct link, the original entry belongs to this document, not necessarily to this site.
        if (inExam()) history.replaceState(null,'',location.pathname+location.search);
        stopSound();
        route();
        leavingForNav = false;
        document.querySelector(selector)?.click();
      };
      const depth = history.state?.a1Depth;
      if (Number.isInteger(depth) && depth>0 && depth<history.length) {
        // Remove the whole exam trail before changing sections, not just its topmost hash.
        window.addEventListener('popstate', () => setTimeout(finish,0), {once:true});
        history.go(-depth);
      } else finish();
    }
  },true);
  window.addEventListener('hashchange', () => {
    if (inExam()) show(true);
    else if (view.querySelector('#oral-a1')) { stopSound(); route(); view.querySelector('.a1-entry')?.focus(); }
  });
})();
