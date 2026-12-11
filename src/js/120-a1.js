function a1EntryLink() {
  return '<section class="a1-entry-group" aria-label="Экзамен А1">'+
    '<a class="a1-entry" href="#oral-a1"><span class="a1-entry-mark" aria-hidden="true">A1</span><span><b>Подготовка к экзамену А1</b><small>Ответить устно или письменно</small></span><span class="a1-entry-arrow" aria-hidden="true">›</span></a>'+
    '<a class="a1-entry-questions" href="#oral-a1/questions"><span>'+(NEXT?'Все 30 вопросов с ответами и озвучкой':'Все 30 вопросов экзамена')+'</span><span aria-hidden="true">›</span></a></section>';
}

// The hash identifies an in-shell screen. Only exam data goes into this store.
(() => {
  const home = '#oral-a1', key = 'exam-a1.v2';
  const ids = a1Cards.map(c => c.id);
  const tracks = {practice:'Тренировка', review:'Работа над ошибками'};
  const formats = {oral:'Устно', written:'Письменно'};
  const tones = [
    {n:1,zh:'妈',py:'mā',label:'Ровно',cue:'Начни комфортно высоко и удержи высоту. Не делай русский ударный скачок.',line:'0,13 24,13 48,13 72,13 96,13'},
    {n:2,zh:'麻',py:'má',label:'Вверх',cue:'Начни со средней высоты и подними голос к концу, как в коротком переспросе.',line:'0,36 24,34 48,27 72,17 96,7'},
    {n:3,zh:'马',py:'mǎ',label:'Низко',cue:'Для отдельного слога опусти голос, задержись низко и мягко подними в конце. В фразе подъём может не звучать.',line:'0,27 24,40 48,45 72,35 96,22'},
    {n:4,zh:'骂',py:'mà',label:'Резко вниз',cue:'Начни выше и быстро опусти голос. Меняй высоту, а не громкость.',line:'0,8 24,19 48,30 72,39 96,44'}
  ];
  let toneIndex = 0, questionVisible = false, autoQuestion = '';
  let voice = {ctx:'',phase:'idle'}, full = {ctx:'',phase:'idle'};
  const readSpeaker = () => { try {return localStorage.getItem('a1-speaker')==='male'?'male':'female';} catch {return 'female';} };
  let speaker = readSpeaker(), playbackRate=1;
  try {playbackRate=a1Audio.speed(localStorage.getItem('a1-rate'));} catch {}
  const displayRate=value=>Number(value).toFixed(2).replace(/0$/,'').replace(/\.0$/,'').replace('.',',')+'×';
  const micActive = () => ['arming','recording'].includes(full.phase) || ['arming','recording'].includes(voice.phase);
  let soundTicket = 0, soundButton = null;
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
      state.errors[id] = Object.hasOwn(a1Rules,error) || error==='Устный ответ' ? error : 'Устная самопроверка';
    }
  }
  function restoreRun(r, oral) {
    if (!Array.isArray(r?.ids) || !r.ids.length || !r.ids.every(id => ids.includes(id)) ||
        new Set(r.ids).size !== r.ids.length || !Number.isInteger(r.pos) || r.pos < 0 || r.pos > r.ids.length) return null;
    const next = {ids:r.ids,pos:r.pos};
    resetItem(next);
    const t = a1Tasks[Number(r.ids[r.pos])-1];
    if (!t || oral) return next; // Do not restore the legacy oral self-assessment screen.
    if (a1ValidDraft(t,r.draft)) next.draft = r.draft;
    if ([0,1,2].includes(r.hint)) next.hint = r.hint;
    if (['open','ok','again'].includes(r.result?.status) && ready(t,next)) {
      next.result = a1Evaluate(t,next.draft);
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
  const speakerPicker = () => '<div class="a1-speaker" aria-label="Голос озвучки" role="group"><span aria-hidden="true">Голос</span>'+
    action('speaker-female','Женский','a1-speaker-choice','aria-pressed="'+(speaker==='female')+'"')+
    action('speaker-male','Мужской','a1-speaker-choice','aria-pressed="'+(speaker==='male')+'"')+'</div>';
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
  const routeKey = () => location.hash.split('/').slice(1).join('/');
  const inExam = () => location.hash === home || location.hash.startsWith(home+'/');
  function setup() {
    const list = weak(), run = state.runs[track+'/'+format];
    if (track==='review') skipCleared(run);
    const resume = run && run.pos < run.ids.length;
    const empty = track === 'review' && !list.length && !resume;
    return action('questions','<span><b>Все 30 вопросов экзамена</b><small>'+(NEXT?'Полный ответ, как отвечать и озвучка':'Посмотреть список с переводом')+'</small></span><span class="a1-browse-chevron" aria-hidden="true">›</span>','card a1-browse-row')+
      '<div class="a1-stats"><span><b>'+ids.filter(id=>state.marks[id]==='ok').length+' / '+ids.length+'</b> освоено</span>'+
      '<span><b>'+list.length+'</b> на повторение</span></div><div class="card a1-card">'+
      field('track','Что тренируем?',tracks,track,{practice:'Все вопросы',review:'Только сложные'})+
      (empty?'<div class="a1-note"><p><b>Пока нечего повторять</b></p><p>Вопросы с ошибками появятся здесь после проверки.</p>'+
        action('practice','К тренировке')+'</div>':
        field('format','Как будешь отвечать?',formats,format,{written:'Задания с проверкой',oral:'Послушать, ответить и получить разбор'})+
        '<div class="a1-footer">'+primary('start',!format?'Выбери формат':resume?'Продолжить занятие':'Начать занятие',!format)+'</div>')+'</div>';
  }
  function questionList() {
    if (NEXT) return answerList();
    return '<p class="a1-meta a1-list-intro">30 экзаменационных вопросов в исходном порядке.</p><ol class="card a1-card a1-question-list">'+a1Cards.map(c=>
      '<li><span aria-hidden="true">'+esc(c.id)+'</span><div><p class="a1-list-zh" lang="zh">'+esc(c.question)+'</p>'+
      reading(c.pinyin)+'<p class="a1-meta">'+esc(c.translation)+'</p></div></li>').join('')+'</ol>';
  }
  function answerList() {
    const sound = (i,part,label,aria) => '<div class="a1-actions">'+action('audio-list',label,'b ghost','data-i="'+i+'" data-part="'+part+'" aria-label="'+aria+'"')+'</div><p class="a1-sound-message" role="status"></p>';
    return '<p class="a1-meta a1-list-intro">30 вопросов экзамена по порядку. У каждого полный ответ, как его построить и озвучка. Ответ — образец: имя и детали можно заменить своими.</p>'+
      '<div class="card a1-card a1-list-controls">'+speakerPicker()+rateControl()+'</div>'+
      '<ol class="card a1-card a1-question-list a1-qa-list">'+a1Cards.map((c,i)=>
      '<li id="a1-q-'+esc(c.id)+'"><span aria-hidden="true">'+esc(c.id)+'</span><div class="a1-qa">'+
        '<p class="a1-qa-topic">'+esc(c.topic)+'</p>'+
        '<div class="a1-qa-part"><p class="a1-qa-label">Вопрос</p><p class="a1-list-zh" lang="zh">'+esc(c.question)+'</p>'+
          reading(c.pinyin)+'<p class="a1-meta">'+esc(c.translation)+'</p>'+
          sound(i,'q','▶ Вопрос','Послушать вопрос '+c.id)+'</div>'+
        '<div class="a1-qa-part a1-qa-answer"><p class="a1-qa-label">Полный ответ</p><p class="a1-list-zh" lang="zh">'+esc(c.answer)+'</p>'+
          reading(c.reading)+'<p class="a1-meta">'+esc(c.meaning)+'</p>'+
          sound(i,'a','▶ Ответ','Послушать ответ на вопрос '+c.id)+'</div>'+
        '<p class="a1-qa-how"><b>Как ответить.</b> '+tipHtml(c.tip)+'</p>'+
      '</div></li>').join('')+'</ol>';
  }
  function graph(line, spoken='') {
    return '<svg class="a1-graph" viewBox="0 0 96 50" preserveAspectRatio="none" role="img" aria-label="'+
      (spoken?'Схема тона и высота твоего голоса':'Условная схема высоты тона')+
      '"><path d="M0 10H96M0 25H96M0 40H96"/> <polyline class="model" points="'+line+'"/>'+
      (spoken?'<polyline class="spoken" points="'+spoken+'"/>':'')+'</svg>';
  }
  function tonesScreen() {
    const t = tones[toneIndex];
    const spoken = voice.contour?.map(([x,y])=>Math.round(x*96)+','+Math.round(47-y*44)).join(' ');
    return '<p class="a1-lead">Тон меняет значение слова. Послушай, затем произнеси один слог, не целую фразу.</p>'+
      '<div class="card a1-card"><fieldset><legend>Какой тон повторить?</legend><div class="a1-tone-picks">'+
      tones.map((item,i)=>radio('tone',i,item.n+' · '+item.py,i===toneIndex)).join('')+
      '</div></fieldset>'+recorder(true)+'<div class="a1-stimulus a1-tone-card"><div><span lang="zh">'+t.zh+'</span> <b>'+t.py+'</b> <span class="a1-meta">· '+t.label+'</span></div>'+
      graph(t.line,spoken)+'<p class="a1-meta">'+(spoken?'Пунктир: схема тона. Сплошная: высота твоего голоса.':'Это схема движения высоты, не запись носителя.')+'</p></div>'+
      '<p>'+t.cue+'</p><p class="a1-meta">Проверка ориентировочная: слышит движение высоты, но не оценивает согласные и гласные.</p></div>'+
      '<div class="a1-side a1-sounds"><div><b>Два звука, на которых легко споткнуться</b><p><b>x</b> в <span lang="zh-Latn">xué</span>: кончик языка у нижних зубов, не русское «ш». <b>q</b> в <span lang="zh-Latn">qiú</span>: близко к мягкому «ч», но с заметным выдохом.</p></div></div>';
  }
  function recorder(tone=false) {
    const reference = tone?action('audio-tone','▶ Эталон','b ghost','aria-label="Послушать эталон слога"'):'';
    const soundMessage = tone?'<p class="a1-sound-message" role="status"></p>':'';
    if (!a1Voice.available()) return '<div class="a1-note">'+
      (tone?'<div class="a1-actions">'+reference+'</div>'+soundMessage:'')+
      '<p>В этом браузере запись недоступна. Можно послушать образец и повторить вслух.</p></div>';
    const active = ['arming','recording'].includes(voice.phase);
    return '<div class="a1-rec" aria-label="'+(tone?'Микрофон для проверки тона':'Микрофон для проверки тонов в ответе')+'">'+
      (voice.phrase?phraseResult(voice.phrase,voice.target):'')+
      (voice.verdict?'<p class="a1-tone-feedback" data-verdict="'+voice.verdict.status+'" role="status">'+esc(voice.verdict.message)+'</p>':'')+
      '<div class="a1-actions a1-rec-actions">'+reference+(active?action('record-stop',voice.phase==='arming'?'Отменить запрос':'Остановить запись','b ghost'):
        action('record',voice.url?'Записать ещё раз':'Записать слог','b pri'))+
      (voice.phase==='recording'?'<span class="a1-recording">● Идёт запись</span>':'')+'</div>'+soundMessage+
      (voice.url?'<audio controls src="'+esc(voice.url)+'" aria-label="Прослушай свою запись"></audio>':'')+
      (voice.message?'<p class="a1-meta" role="status">'+esc(voice.message)+'</p>':'')+
      '<p class="a1-meta">'+('Запись не отправляется с устройства.')+'</p></div>';
  }
  function switchFull(ctx) {
    if (full.ctx===ctx) return;
    full.abort?.abort();
    if (full.url) URL.revokeObjectURL(full.url);
    full={ctx,phase:'idle'};
  }
  function oralExamples(c, report) {
    const examples = report?.examples?.length ? report.examples : [{zh:c.answer,py:c.reading,ru:c.meaning}];
    return '<details class="a1-question-reveal a1-exam-disclosure"><summary>Пример ответа</summary><div class="a1-exam-examples">'+
      examples.map((ex,i)=>'<div class="a1-example">'+phrase(ex.zh+'|'+ex.py)+
        '<p class="a1-meta">'+esc(ex.ru)+'</p>'+
        (i===0?'<div class="a1-actions">'+action('audio-answer','▶ Слушать этот пример','b ghost')+
          '</div><p class="a1-sound-message" role="status"></p>':'')+'</div>').join('')+'</div></details>';
  }
  function fullPanel() {
    const supported = a1Voice.available() && a1ASR.available();
    const active = full.phase !== 'idle', report = full.report;
    const assessment = report ? '<section id="a1-speech-feedback" class="a1-speech-feed" data-state="'+esc(report.kind)+'" aria-label="Разбор ответа" tabindex="-1">'+
      '<h2>'+esc(report.title)+'</h2>'+
      (report.heard?'<p class="a1-heard"><span class="a1-meta">Предположительная расшифровка</span><span lang="zh">'+esc(report.heard)+'</span></p>':'')+
      (report.repair?'<p><b>Что сделать:</b> '+esc(report.repair)+'</p>':'')+
      '<p>'+esc(report.detail)+'</p>'+
      (report.pauses>0?'<p class="a1-meta">Внутри записи есть '+(report.pauses===1?'длинная пауза.':'длинные паузы.')+' Для следующей попытки попробуй начать с короткой фразы, без длинного вступления.</p>':'')+
      '</section>':'';
    return '<section class="a1-speech" aria-labelledby="a1-reply-title"><h2 id="a1-reply-title">'+(report?'Разбор устного ответа':'2. Ответь вслух')+'</h2>'+assessment+
      (!supported?'<p class="a1-meta">Запись в этом браузере недоступна. Можно разобрать пример или вернуться и выбрать письменный формат.</p>':
        '<div class="a1-actions">'+(active?action('full-stop',full.phase==='recording'?'Закончить ответ':'Отменить','b ghost'):
          (report?action('record-answer','Ответить ещё раз','b ghost'):primary('record-answer','Записать ответ',micActive())))+
          (full.phase==='recording'?'<span class="a1-recording" role="status">● Идёт запись</span>':
            active?'<span class="a1-meta" role="status">'+(full.phase==='arming'?'Открываю микрофон…':'Разбираю ответ… При первой проверке это дольше.')+'</span>':'')+'</div>')+
      (!report&&!active&&supported?'<p class="a1-meta">После записи разбор откроется сам.</p>':'')+
      (full.url?'<div class="a1-meta">Твоя запись<audio controls preload="metadata" src="'+esc(full.url)+'" aria-label="Прослушать свой ответ"></audio></div>':'')+
      '<details class="a1-speech-details"><summary>Как работает проверка</summary><p class="a1-meta">При первой проверке скачивается модель распознавания (~40 МБ). Запись остаётся на устройстве. Сайт разбирает услышанные слова, но не выставляет балл за произношение или тоны.</p></details></section>';
  }
  async function recordAnswer(card, run) {
    if (full.phase!=='idle'||micActive()||!a1ASR.available()) return;
    const keep=full, abort=new AbortController();
    keep.abort=abort; keep.phase='arming'; keep.report=null;
    if(keep.url) URL.revokeObjectURL(keep.url);
    keep.url='';
    stopSound(); show();
    try {
      // Start downloading the local model only after microphone permission succeeds.
      const capture=await a1Voice.record({signal:abort.signal,maxMs:12000,transcript:true});
      if(keep!==full||abort.signal.aborted) {capture.cancel();return;}
      keep.capture=capture; keep.phase='recording'; show();
      const result=await capture.done;
      if(keep!==full||abort.signal.aborted) return;
      if(result.replay?.size) keep.url=URL.createObjectURL(result.replay);
      const metrics=a1SpokenAnswer.measurements(result.pcm,result.rate), quality=metrics.quality;
      if(!result.pcm||quality!=='usable') {
        const missing=!result.pcm;
        keep.report={kind:'unclear',title:missing?'Не удалось открыть запись для проверки':quality==='quiet'?'Запись слишком тихая':'Запись слишком короткая',
          detail:missing?'Попробуй ещё раз или открой сайт в другом браузере.':quality==='quiet'?'Поднеси телефон ближе и повтори обычным голосом.':'Дождись надписи «Идёт запись», скажи весь ответ и нажми «Закончить ответ».'};
        return;
      }
      keep.phase='checking'; show();
      const text=await a1ASR.transcribe(result.pcm,result.rate,{signal:abort.signal});
      if(keep===full&&!abort.signal.aborted) {
        keep.report={...a1ExamFeedback.evaluate(card,text),pauses:metrics.pauses};
        const verdict = keep.report.kind;
        if (verdict==='clear' || verdict==='retry') {
          mark(run,verdict==='clear'?'ok':'again','Устный ответ');
          persist();
        }
      }
    } catch(error) {
      if(keep!==full||abort.signal.aborted) return;
      const denied=error?.name==='NotAllowedError', missing=error?.name==='NotFoundError';
      keep.report={kind:'unclear',title:denied?'Нет доступа к микрофону':missing?'Микрофон не найден':'Не удалось проверить запись',
        detail:denied?'Разреши микрофон для сайта в настройках браузера.':missing?'Выбери подключённый микрофон и попробуй ещё раз.':
          keep.phase==='checking'?'При первом запуске нужна загрузка модели (~40 МБ). Проверь соединение и попробуй ещё раз.':'Проверь микрофон и попробуй ещё раз.'};
    } finally {
      if(keep===full&&keep.abort===abort) {
        keep.phase='idle'; keep.capture=null; keep.abort=null;
        if(inExam()) {
          show();
          view.querySelector('#a1-speech-feedback')?.focus();
        }
      }
    }
  }
  function switchVoice(ctx) {
    if (ctx===voice.ctx) return;
    voice.abort?.abort();
    if (voice.url) URL.revokeObjectURL(voice.url);
    voice = {ctx,phase:'idle'};
    stopSound();
  }
  function resetSoundButton() {
    if (!soundButton) return;
    const {button,label,html,aria} = soundButton;
    if (NEXT && html) button.innerHTML = html; else button.textContent = label;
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
    if (!text || !button || micActive()) return;
    if (soundButton?.button===button) return stopSound();
    view.querySelectorAll('#oral-a1 audio').forEach(el=>el.pause());
    stopSound();
    const ticket = soundTicket;
    soundButton = {button,label:button.textContent,html:button.innerHTML,aria:button.getAttribute('aria-label')};
    button.textContent = '■ Стоп'; button.setAttribute('aria-label','Остановить звук');
    const message = button.closest('.a1-actions')?.nextElementSibling;
    const paint = str=>{if(message?.classList.contains('a1-sound-message')) message.textContent=str;};
    paint('Включаю звук…');
    try {
      await a1Audio.play(text,{rate:playbackRate,voice:button.dataset.a1==='audio-tone'?'reference':speaker,onPlaying:()=>{if(ticket===soundTicket)paint('');}});
      if (ticket===soundTicket) paint('');
    } catch (error) {
      if (ticket===soundTicket) paint(error?.name==='NotAllowedError' ? 'Браузер не включил звук сам. Нажми «Слушать вопрос».' : error?.message || 'Не удалось включить звук. Попробуй ещё раз.');
    } finally {
      if (ticket===soundTicket) resetSoundButton();
    }
  }
  async function recordVoice() {
    if (voice.phase!=='idle'||micActive()) return;
    stopSound();
    const keep = voice;
    const abort = new AbortController();
    keep.abort = abort;
    keep.phase = 'arming'; keep.message = ''; keep.verdict = null; keep.contour = null;
    if (keep.url) URL.revokeObjectURL(keep.url);
    keep.url = '';
    show();
    try {
      const capture = await a1Voice.record({signal:abort.signal,maxMs:2700,tone:tones[toneIndex].n});
      if (keep!==voice || abort.signal.aborted) { capture.cancel(); return; }
      keep.capture = capture; keep.phase = 'recording'; show();
      const result = await capture.done;
      if (keep!==voice || abort.signal.aborted) return;
      if (result.blob?.size) keep.url = URL.createObjectURL(result.blob);
      keep.contour = result.contour;
      keep.verdict = result.verdict;
      if (!keep.url && !result.verdict) keep.message = 'Запись не получилась. Попробуй ещё раз.';
    } catch (error) {
      if (keep!==voice || abort.signal.aborted) return;
      keep.message = error?.name==='NotAllowedError'?'Микрофон выключен. Разреши доступ в настройках сайта или продолжи без записи.':
        error?.name==='NotFoundError'?'Микрофон не найден. Можно продолжить без записи.':'Не удалось записать звук. Проверь микрофон и попробуй ещё раз.';
    } finally {
      if (keep===voice && keep.abort===abort) {
        keep.phase = 'idle'; keep.capture = null; keep.abort = null;
        if (inExam()) {
          const restoreFocus = document.activeElement?.matches('[data-a1=record-stop]');
          show();
          if (restoreFocus) {
            const report=view.querySelector('.a1-tone-result,.a1-tone-feedback') || view.querySelector('[data-a1=record]');
            if (report) { report.tabIndex=-1; report.focus({preventScroll:true}); }
          }
        }
      }
    }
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
    const depth = inExam() && Number.isInteger(history.state?.a1Depth) ? history.state.a1Depth : 0;
    history.pushState({a1:true,a1Depth:depth+1},'',hash);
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
  function feedback(c,t,r) {
    const rule = a1Rules[t.rule], result = r.result;
    let reply = r.draft;
    if (t.kind==='build') reply = [...reply].map(i=>t.words[i].split('|')[0]).join('');
    if (t.kind==='choice' && reply) reply = t.options[reply].split('|')[0];
    const self = result.status==='open';
    const title = self?'Самопроверка':result.status==='ok'?'Верно':'Разберём ответ';
    let example = c.answer+'|'+c.reading;
    if (t.kind==='choice') example = t.options.find(o=>o.split('|').length===2);
    if (t.kind==='build') example = [...t.orders[0]].map(i=>t.words[i].split('|')[0]).join('')+'|'+[...t.orders[0]].map(i=>t.words[i].split('|')[1]).join(' ');
    const tone = self?'neutral':result.status==='ok'?'good':'retry';
    let html = '<section class="a1-feedback" data-tone="'+tone+'"><h2>'+title+'</h2>'+
      (reply?'<p class="a1-meta">Твой ответ: <span lang="zh">'+esc(reply)+'</span></p>':'')+
      (result.status!=='ok'?'<p>'+esc(result.message)+'</p>':'')+
      '<div class="a1-example"><p class="a1-meta">Вариант ответа</p><div>'+phrase(example)+'</div>'+
      (t.kind==='gap' || t.kind==='free'?'<p class="a1-meta">'+esc(c.meaning)+'</p>':'')+'</div>'+
      '</section>';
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
    if (oral) {
      const label = full.report?.heard ? (r.pos+1===r.ids.length?'Завершить':'Следующий вопрос') :
        (r.pos+1===r.ids.length?'Завершить без ответа':'Пропустить вопрос');
      body = '<div class="a1-response">'+fullPanel()+
        (full.phase!=='idle'?'':oralExamples(c,full.report)+'<div class="a1-footer a1-exam-nav">'+
          action('oral-next',label,full.report?.heard?'b pri':'a1-link')+'</div>')+'</div>';
    } else if (r.result) body = feedback(c,t,r);
    else body = exercise(t,r)+(r.hint?'<p class="a1-note a1-hint" role="status"><b>Подсказка.</b> '+esc(rule[r.hint-1])+'</p>':'')+
      '<div class="a1-actions">'+primary('check','Проверить',!ready(t,r))+
      (r.hint<2?action('hint',r.hint?'Ещё подсказка':'Нужна подсказка'):'')+'</div>';
    const prompt = '<h2 class="a1-question" lang="zh">'+esc(c.question)+'</h2>'+reading(c.pinyin)+
      '<p class="a1-meta a1-translation">'+esc(c.translation)+'</p>';
    return '<article class="card a1-card a1-lesson"><div class="a1-lesson-meta"><span>Вопрос '+(r.pos+1)+' из '+r.ids.length+'</span>'+
      (!oral?'<span>'+esc(c.topic)+'</span>':'')+'</div>'+
      '<progress aria-label="Пройдено вопросов" value="'+r.pos+'" max="'+r.ids.length+'"></progress>'+
      '<div class="a1-stimulus a1-focus-question">'+(oral?'<h2 class="a1-listening-title">1. Вопрос на слух</h2>':'')+
      '<div class="a1-actions a1-audio-controls">'+action('audio-question','▶ Слушать вопрос','b ghost','aria-label="Послушать вопрос"')+'</div><p class="a1-sound-message" role="status"></p>'+
      '<div class="a1-rate"><label for="a1-rate">Темп</label><input id="a1-rate" type="range" min="0.75" max="1.15" step="0.05" value="'+playbackRate+'" aria-valuetext="'+displayRate(playbackRate)+'">'+
      '<output for="a1-rate">'+displayRate(playbackRate)+'</output></div>'+
      (oral?'<details class="a1-question-reveal" '+(questionVisible?'open':'')+'><summary>Показать текст вопроса</summary><div>'+prompt+'</div></details>':prompt)+speakerPicker()+'</div>'+
      body+'</article>';
  }

  function show(focus=false) {
    if (soundButton) stopSound();
    const k = routeKey(), isTone = k==='tones', isList = k==='questions', r = Object.hasOwn(state.runs,k) ? state.runs[k] : null;
    if (r) {
      [track,format] = k.split('/');
      if (track==='review' && !(full.ctx===k+':'+r.ids[r.pos] && (full.report || full.phase!=='idle'))) skipCleared(r);
    }
    const oral = format==='oral';
    const c = r && a1Cards[Number(r.ids[r.pos])-1];
    const questionKey = oral&&c?k+':'+c.id:'';
    const autoplay = !!questionKey && questionKey!==autoQuestion && !r.result;
    questionVisible=questionKey===autoQuestion && !!view.querySelector('.a1-focus-question .a1-question-reveal')?.open;
    autoQuestion=questionKey;
    switchFull(questionKey);
    switchVoice(isTone?'tone:'+toneIndex:'');
    view.onclick = null;
    document.getElementById('sub').innerHTML = '';
    document.getElementById('ctlbar').style.display = 'none';
    view.innerHTML = '<section id="oral-a1">'+(r && r.pos===r.ids.length?'':'<div class="a1-toolbar">'+
      action('back','‹ '+(isList?'Назад':r||isTone?'К выбору занятия':st.tab==='path'?'К пути':'К практике'))+
      (!r&&!isTone&&!isList?action('tones','Тоны отдельно','a1-link a1-tone-nav'):'')+'</div>')+
      '<h1 tabindex="-1">'+(isTone?'Четыре тона':isList?'Вопросы экзамена':r?(oral?'Устная тренировка':'Письменная тренировка'):'Подготовка к экзамену А1')+'</h1>'+
      (isTone?tonesScreen():isList?questionList():r?lesson(r,oral):setup())+
      '<div id="a1-save-notice" '+(volatile?'':'hidden')+'><p class="a1-note a1-warning" role="status">Браузер не сохранил прогресс на устройстве. Не закрывай эту вкладку до конца занятия.</p></div></section>';
    const root = view.firstElementChild;
    if (micActive() || full.phase==='checking') root.querySelectorAll('[data-a1^=audio-], [data-a1^=speaker-], #a1-rate').forEach(btn=>{btn.disabled=true;});
    if (focus) { root.querySelector('h1').focus({preventScroll:true}); window.scrollTo(0,0); }
    if (autoplay) listen(c.question,root.querySelector('[data-a1=audio-question]'));
    const t = r && a1Tasks[Number(r.ids[r.pos])-1];
    function updateDraft(value) {
      r.draft = value;
      root.querySelector('[data-a1=check]').disabled = !ready(t,r);
      persist();
      root.querySelector('#a1-save-notice').hidden = !volatile;
    }
    root.addEventListener('play',e=>{if(e.target.tagName==='AUDIO') stopSound();},true);
    root.oninput = e => {
      if (e.target.id==='a1-input') updateDraft(e.target.value);
      if (e.target.id==='a1-rate') {
        playbackRate=a1Audio.speed(e.target.valueAsNumber);
        const shown=displayRate(playbackRate);
        e.target.setAttribute('aria-valuetext',shown);
        root.querySelector('output[for=a1-rate]').value=shown;
        a1Audio.setRate(playbackRate);
        try{localStorage.setItem('a1-rate',String(playbackRate));}catch{}
      }
    };
    root.onchange = e => {
      const el = e.target;
      if (el.name==='answer') updateDraft(el.value);
      if (el.name==='tone' && isTone) {
        toneIndex = Number(el.value);
        show();
        view.querySelector('[name=tone]:checked')?.focus();
      }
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
      if (act==='back') { autoQuestion=''; switchVoice(''); switchFull(''); stopSound(); return back(); }
      if (act==='tones') return navigate(home+'/tones');
      if (act==='speaker-female'||act==='speaker-male') {
        speaker=act.slice(8); stopSound();
        try {localStorage.setItem('a1-speaker',speaker);} catch {}
        root.querySelectorAll('[data-a1^=speaker-]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
        if (oral && c) listen(c.question,root.querySelector('[data-a1=audio-question]'));
        return;
      }
      if (act==='questions') return navigate(home+'/questions');
      if (act==='audio-list' && isList) {
        const card = a1Cards[Number(b.dataset.i)];
        return listen(card && (b.dataset.part==='a'?card.answer:card.question),b);
      }
      if (act==='audio-tone' && isTone) return listen(tones[toneIndex].zh,b);
      if (act==='audio-question') return listen(c?.question,b);
      if (act==='audio-answer') return listen(c?.answer,b);
      if (act==='record-answer'&&oral&&c) return recordAnswer(c,r);
      if (act==='full-stop') {
        if(full.phase==='recording'&&full.capture) return full.capture.stop();
        full.abort?.abort(); full.abort=null; full.phase='idle'; return show();
      }
      if (act==='record' && isTone) return recordVoice();
      if (act==='record-stop') {
        if (voice.capture) return voice.capture.stop();
        voice.abort?.abort(); voice.abort=null; voice.phase='idle'; return show();
      }
      if (act==='start') return start();
      if (act==='practice') { track='practice'; show(); view.querySelector('[name=track]:checked').focus(); return; }
      if (!r || !t) return;
      if (oral) {
        if (act==='oral-next' && full.phase==='idle') {
          r.pos++;
          resetItem(r);
          if (track==='review') skipCleared(r);
          persist();
          return show(true);
        }
        return;
      }
      if (act==='tile') {
        const i = b.dataset.index;
        r.draft = r.draft.includes(i)?r.draft.replace(i,''):r.draft+i;
      }
      if (act==='hint') r.hint = Math.min(2,r.hint+1);
      if (act==='check') {
        if (micActive()) return;
        if (!ready(t,r)) return;
        r.result = a1Evaluate(t,r.draft);
        if (r.result.status!=='open') mark(r,r.result.status,t.rule);
      }
      if (act==='again' || act==='ok') mark(r,act,t.rule);
      if (act==='drill') r.drill = Number(b.dataset.index);
      if (act==='next' && r.mark && !micActive()) {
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
        const selector = {check:'.a1-feedback',hint:'.a1-hint',again:'[role=status]',ok:'[role=status]',drill:'.a1-retry [role=status]'}[act];
        const target = view.querySelector(selector);
        if (target) { target.tabIndex=-1; target.focus(); }
      }
    };
  }
  const shellRoute = route;
  route = function() {
    const result = shellRoute.apply(this,arguments);
    if (inExam()) show();
    else { autoQuestion=''; switchVoice(''); switchFull(''); stopSound(); }
    return result;
  };
  let leavingForNav = false;
  document.addEventListener('click', e => {
    const entry = e.target.closest('.a1-entry, .a1-entry-questions');
    if (entry && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault(); navigate(entry.hash);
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
        autoQuestion=''; switchVoice(''); switchFull(''); stopSound();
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
    else if (view.querySelector('#oral-a1')) { switchVoice(''); switchFull(''); stopSound(); route(); view.querySelector('.a1-entry')?.focus(); }
  });
})();
