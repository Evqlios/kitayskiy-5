/* =====================================================================
   Раздел как в приложении (ночная работа 28–29.11): короткий ответ после задания, подробности — по нажатию, серия верных ответов,
   живые подписи («Отлично!», «Запомни:»), вибрация при ошибке, праздничный экран результата.
   Разбор после ответа раньше был стеной текста (слово, пиньинь, перевод, три «чипа», разбор состава, примеры): теперь сверху ответ и значение,
   а «Подробнее» (источник, где встречается, состав, примеры) свёрнуто.
   ===================================================================== */
/* звуки интерфейса (WebAudio, без файлов): верно / неверно / раздел пройден; выключатель st.sfx === false в «Профиле» */
let AC107 = null;
function sfx107(kind){
  try{
    if(st.sfx === false) return;
    const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return; AC107 = AC107 || new AC(); if(AC107.state === 'suspended') AC107.resume();
    const t0 = AC107.currentTime, tone = (f, at, d, type, vol) => { const o = AC107.createOscillator(), g = AC107.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d); o.connect(g); g.connect(AC107.destination); o.start(t0 + at); o.stop(t0 + at + d + 0.02); };
    if(kind === 'ok'){ tone(660, 0, 0.14); tone(880, 0.09, 0.2); }
    else if(kind === 'no'){ tone(220, 0, 0.18, 'triangle', 0.2); tone(165, 0.12, 0.26, 'triangle', 0.2); }
    else if(kind === 'win'){ [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'sine', 0.2)); }
  }catch(e){}
}
const OKW107 = ['Верно!', 'Отлично!', 'Точно!', 'Так держать!', 'Молодец!', 'Именно так!'];
{
  const afterAnswer_ux = afterAnswer;
  afterAnswer = function(t, ok){
    try{ if(SS && !t.counted){ const first = ok && !t.try18; SS.combo = first ? (SS.combo || 0) + 1 : 0; SS.lastFirst107 = first; } }catch(e){}
    return afterAnswer_ux.apply(this, arguments);
  };
  const nextBtn_ux = nextBtn;
  nextBtn = function(t, fbHTML, ok){
    const r = nextBtn_ux.apply(this, arguments);
    try{
      const fb = document.querySelector('#stask .fb:last-of-type') || [...document.querySelectorAll('#stask .fb')].pop(); if(!fb || fb.dataset.ux107) return r;
      fb.dataset.ux107 = '1';
      const ti = fb.querySelector('.t');
      if(ti){
        const c = SS && SS.combo >= 3 && ok && SS.lastFirst107 ? ' · ' + SS.combo + ' подряд' : '';
        ti.textContent = ok ? OKW107[Math.floor(Math.random() * OKW107.length)] + c : 'Неверно. Запомни:';
      }
      const more = [...fb.querySelectorAll(':scope > .chips, :scope > .ana, :scope > .exs, :scope > .src')];
      if(more.length){
        const d = document.createElement('details'); d.className = 'more107'; d.innerHTML = '<summary>Подробнее</summary>';
        more.forEach(x => d.appendChild(x));
        fb.appendChild(d);
      }
      sfx107(ok ? 'ok' : 'no');
      if(ok && SS && SS.lastFirst107) fb.insertAdjacentHTML('afterbegin', '<span class="xpf107" aria-hidden="true">+2</span>');   // очки за верный с первого раза ответ
      if(!ok){ try{ navigator.vibrate && navigator.vibrate(60); }catch(e){} }
    }catch(e){ console.error('fb107', e); }
    return r;
  };
  const endSession_ux = endSession;
  endSession = function(){
    const r = endSession_ux.apply(this, arguments);
    sfx107('win');
    setTimeout(post107, 60);   // звёзды (.stars107) заменяет наблюдатель за DOM — после него дорабатываем экран
    return r;
  };
  function post107(){
    try{
      const card = view.querySelector('.card .stars107') && view.querySelector('.card .stars107').closest('.card');
      if(card && !card.dataset.end107){
        card.dataset.end107 = '1'; card.classList.add('end107');
        const on = card.querySelectorAll('.stars107 i.on').length, lbl = card.querySelector('.lbl'), small = card.querySelector('.small'), ru = card.querySelector('.ru');
        const head = on === 3 ? 'Блестяще!' : on === 2 ? 'Хорошо!' : 'Упражнение пройдено';
        if(lbl){ card.insertAdjacentHTML('afterbegin', '<h2 class="end-h107">' + head + '</h2>'); lbl.classList.add('end-l107'); }
        if(small){
          const txt = small.textContent, m = /Очки: \+(\d+)/.exec(txt);
          if(m){ card.insertAdjacentHTML('beforeend', '<div class="xp107"><span>' + icon('star') + '+' + m[1] + ' очков</span></div>'); }
          small.innerHTML = '<details class="more107"><summary>Как считаются звёзды и очки</summary>' + esc(txt) + '</details>';
        }
        if(ru) ru.classList.add('acc107');
        for(let i = 0; i < 18; i++){ const c = document.createElement('i'); c.className = 'cf107'; c.style.cssText = 'left:' + Math.round(Math.random() * 100) + '%;background:' + ['#ff7a00', '#e0a100', '#24a06a', '#3b82d6', '#d83a2e'][i % 5] + ';animation-delay:' + (Math.random() * 0.6).toFixed(2) + 's;transform:rotate(' + Math.round(Math.random() * 180) + 'deg)'; card.appendChild(c); }
      }
    }catch(e){ console.error('end107', e); }
  }
}

/* Клавиатура на компьютере (как в приложениях-тренажёрах): Enter — «Дальше» / «Понятно» / «Проверить», цифры 1–4 — вариант ответа. В полях ввода не мешает. */
document.addEventListener('keydown', e => {
  if(!SS || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target && e.target.tagName) || '';
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && e.key !== 'Enter') return;
  if(document.getElementById('dlg106')) return;
  if(e.key === 'Enter'){
    if(tag === 'BUTTON') return;                                     // на кнопке Enter и так нажмёт её
    const btn = document.getElementById('snx') || [...document.querySelectorAll('#view button')].find(b => /^(Дальше|Далее|Итог|Понятно|Проверить)/.test(b.textContent.trim()) && !b.disabled);
    if(btn){ e.preventDefault(); btn.click(); }
  }else if(/^[1-9]$/.test(e.key) && !document.querySelector('#stask .fb')){
    const o = document.querySelectorAll('#view .opts .opt')[+e.key - 1]; if(o){ e.preventDefault(); o.click(); }
  }
});
