/* =====================================================================
   Правило ПЕРЕД заданиями (ночная работа 28–29.11, методика): раньше статьи теории лежали отдельными ссылками, а раздел «Грамматика» сразу
   проверял правило, которое ученик мог ни разу не прочитать. Теперь перед «Грамматикой» и «Фразами» урока (и перед «Фонетикой» — статьи про звучание)
   один раз за вкладку показывается карточка «Правило урока»: заголовок, суть, схема и примеры из статьи теории; полный текст — во вкладке «Теория».
   Карточка считается как «посмотрел» (shows) и в процент точности не входит.
   ===================================================================== */
const RULESEEN112 = new Set();
function rulesFor112(L, node){
  if(typeof THEORY13 === 'undefined') return [];
  const stage = node === 'phon' ? 1 : 2;
  return THEORY13.filter(a => a.L === L && (THSTAGE13[a.id] ?? 2) === stage);
}
{
  const buildSession_rl = buildSession;
  buildSession = function(L, node){
    const out = buildSession_rl.apply(this, arguments);
    if(!Array.isArray(out) || !/^(gram|sent|phon)$/.test(node)) return out;
    const arts = rulesFor112(L, node).filter(x => !RULESEEN112.has(x.id)).slice(0, 1);   // одна карточка за раздел (следующее правило — при следующем заходе); остальные — во вкладке «Теория»
    if(!arts.length) return out;
    return arts.map(x => ({ k: 'show', rulelist: [x], ruleKey: x.id })).concat(out);
  };
  const renderShow_rl = renderShow;
  renderShow = function(t, box){
    if(!t.rulelist){ const r = renderShow_rl.apply(this, arguments); try{ box.classList.add('show107'); }catch(e){} return r; }   // карточки новых слов: пиньинь виден и при «выкл» (его и учим)
    box.innerHTML = '<div class="card rule112"><div class="lbl">Правило урока</div>' + t.rulelist.map(a =>
      '<article class="ra112"><h3>' + esc(a.t) + '</h3>' + a.r.slice(0, 2).map(p => '<p>' + esc(p) + '</p>').join('') +
      (a.sc ? '<div class="th13s">' + esc(a.sc) + '</div>' : '') +
      (a.ex && a.ex.length ? '<div class="th13e">' + a.ex.slice(0, 3).map(e => '<div class="ex13">' + (e[0] ? '<span class="hz">' + esc(e[0]) + '</span>' : '') + '<i>' + esc(e[1]) + '</i><span>' + esc(e[2]) + '</span></div>').join('') + '</div>' : '') +
      '<small class="src112">Учебник, ' + esc(a.src) + '</small></article>').join('') +
      '<p class="small">Полный текст и другие правила — во вкладке «Теория».</p><div class="row"><button class="b pri" id="snx" type="button">Понятно, дальше ▶</button></div></div>';
    $('#snx').onclick = () => {
      RULESEEN112.add(t.ruleKey);
      if(!t.counted){ t.counted = true; SS.answered++; SS.first++; SS.shows++; }
      SS.q.shift(); renderTask();
    };
  };
}
