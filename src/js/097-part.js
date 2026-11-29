/* =====================================================================
   v26 — разбор ошибки (site37, круг 2).
   После НЕВЕРНОГО ответа в задании «выбери вариант» под верным ответом показывается блок:
     «Ты выбрал: X» + «Почему не так: …» (если у задания есть поле why).
   Поле why — массив: why[i] объясняет, почему не подходит вариант opts[i+1] (opts[0] — верный).
   Есть у всех заданий «Грамматика» (gr*) и «Фонетика» (pn*); у остальных заданий блок короче: только «Ты выбрал: X».
   Как устроено: обёртка sguTask кладёт в задание список объяснений по ПОКАЗАННОМУ порядку вариантов (варианты перемешаны),
   обёртка nextBtn при неверном ответе находит нажатую кнопку (класс .wrong) и добавляет блок к разбору.
   Откат: убрать вызов patch26.py из build.sh — всё остальное работает как в site36.
   ===================================================================== */
function sguTask(e){
  const t = sguTask26.apply(this, arguments);
  try{
    if(t && t.k === 'mc' && e && e.t === 'mc' && Array.isArray(e.why)){
      // порядок вариантов в t.opts перемешан; находим исходный номер варианта по тексту
      const orig = e.opts.map(o => esc(o));
      // объяснение хранится В САМОМ варианте (o.why): любое перемешивание вариантов (например, в «Повторить ошибки») его не собьёт
      t.opts.forEach(o => {
        const key = o.h != null ? o.h : esc(o.t);
        const k = orig.indexOf(key);
        o.why = k > 0 ? (e.why[k - 1] || '') : '';
      });
    }
  }catch(err){}
  return t;
}
// Панель «Дальше» с разбором ответа. Прежние слои nextBtn10 → nextBtn26 → nextBtn сведены в одну функцию (порядок действий прежний):
// 1) подсказка «Ты выбрал / Почему не так» над разбором; 2) сама панель (карточка разбора, оценка слова, кнопка); 3) прозрачная обёртка и ссылка «Нашли ошибку?».
function nextBtn(t, fbHTML, ok){
  let html = fbHTML;
  try{
    if(!ok && t && t.k === 'mc'){
      const b = document.querySelector('#stask .opt.wrong');
      if(b){
        const j = +b.dataset.k, o = t.opts[j];
        const label = o.h != null ? o.h : esc(o.t);
        const why = o.why;
        // аудит UX 3.1: «Ты выбрал» и «Почему не так» — НАД разбором (раньше уходили под закреплённую кнопку «Дальше»), верный ответ подписан «Правильно:»
        html = '<div class="why26"><div><b>Ты выбрал:</b> ' + label + '</div>' + (why ? '<div><b>Почему не так:</b> ' + esc(why) + '</div>' : '') + '</div><div class="small rightlbl"><b>Правильно:</b></div>' + html;
      }
    }
  }catch(err){}
  fbHTML = html;
  show: {
  const f = document.createElement('div');
    f.innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><div class="t">' + (ok ? 'Верно ✓' : 'Неверно ✗') + '</div>' + fbHTML + whyTask(t) + (t.src ? '<span class="src">Источник: ' + esc(t.src) + '</span>' : '') + '</div>' + (t.gid ? '<div class="rep13" data-rep13="' + esc(String(t.gid)) + '"><button class="rp13" data-rp="open">⚑ Нашли ошибку? Сообщите</button></div>' : '') + '<div class="row"><button class="b pri" id="snx">Дальше ▶</button></div>';   // site55: жалоба в панели ответа — ПЕРЕД рядом кнопок, иначе .row перестаёт быть последним и «Дальше» не липнет к низу (CSS #stask .row:last-child)
    $('#stask').appendChild(f);
    if(t.defer && ok){
      const pv = fsPreview(t.gid);
      f.querySelector('.row').outerHTML = '<div class="row rate">' + [[2, 'Трудно'], [3, 'Нормально'], [4, 'Легко']].map(([r, n]) => '<button class="b' + (r === 3 ? ' pri' : '') + '" data-r="' + r + '">' + n + '<small>' + pv[r] + '</small></button>').join('') + '</div>';
      f.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { grade(t.gid, true, +b.dataset.r); SS.pend = null; t.defer = false; SS.q.shift(); renderTask(); });
      f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      break show;
    }
    if(!ok && t.gid && isWordId(t.gid) && st.prog[t.gid]) f.querySelector('.fb').insertAdjacentHTML('beforeend', '<div class="small" style="margin-top:6px">Повторим через ' + fmtIv(st.prog[t.gid].d - Date.now()) + '</div>');
    $('#snx').onclick = () => { SS.q.shift(); renderTask(); };
    f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  const box = document.getElementById('stask'), f = box && box.lastElementChild;
  if(f && !f.className) f.style.display = 'contents';
  // site62: под разбором ответа — заметная ссылка «Нашли ошибку? Сообщите» (раньше кнопка была только в карточке слова)
  const q = (typeof SS !== 'undefined' && SS && SS.q && SS.q[0]) || t, id = String((q && (q.gid || q.id)) || (t && (t.gid || t.id)) || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  if(box && id && !box.querySelector('.rep13')) box.insertAdjacentHTML('beforeend', '<div class="rep13" data-rep13="' + id + '"><button class="rp13" data-rp="open">⚑ Нашли ошибку? Сообщите</button></div>');
}

