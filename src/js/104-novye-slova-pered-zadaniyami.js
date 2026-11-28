/* =====================================================================
   Объяснение новых слов ДО заданий (запрос владельца 28.11: «дали задание с новой лексикой раньше, чем объяснили, что это»).
   Раньше плашка «Новые слова» висела над каждым заданием и только у заданий с иероглифами. Теперь перед разделами СГУ, грамматики, фонетики и «Фраз»
   сайт собирает ВСЕ новые слова всех заданий раздела (по тем же правилам newWords21: знаки из более поздних уроков или не из словаря) и один раз показывает
   их списком со звуком и значением: «Перед заданиями: новые слова». Такая карточка считается как «посмотрел» (shows), в процент точности не входит.
   Показанные слова с плашек над заданиями убираются. Слова, уже показанные в этой вкладке, повторно не показываются.
   ===================================================================== */
const NWSEEN104 = new Set();
function nwPreface104(tasks, L){
  const seen = new Set(), items = [];
  tasks.forEach(t => { if(!t || t.k === 'show') return; let it = []; try{ it = newWords21(t, L); }catch(e){} it.forEach(x => { if(!seen.has(x.hz) && !NWSEEN104.has(x.hz)){ seen.add(x.hz); items.push(x); } }); });
  return items;
}
{
  const newWords21_pf = newWords21;
  newWords21 = function(t, L){
    const r = newWords21_pf.apply(this, arguments);
    return (SS && SS.nwSeen) ? r.filter(x => !SS.nwSeen.has(x.hz)) : r;
  };
  const buildSession_nw = buildSession;
  buildSession = function(L, node){
    const out = buildSession_nw.apply(this, arguments);
    if(!Array.isArray(out) || !/^(sgu|gram|phon|sent)$/.test(node)) return out;
    let items = []; try{ items = nwPreface104(out, L); }catch(e){ items = []; }
    if(!items.length) return out;
    return [{ k: 'show', nwlist: items, nwL: L }].concat(out);
  };
  const renderShow_nw = renderShow;
  renderShow = function(t, box){
    if(!t.nwlist) return renderShow_nw.apply(this, arguments);
    SS.nwSeen = SS.nwSeen || new Set();
    box.innerHTML = '<div class="card nw21 nwpre"><div class="lbl">Перед заданиями</div><h2 style="margin:4px 0 10px">Новые слова (' + t.nwlist.length + ')</h2>' +
      '<p class="small" style="margin:0 0 10px">Эти слова встретятся в заданиях. Нажми на слово — прозвучит. Потом «Понятно, дальше».</p>' +
      t.nwlist.map((x, i) => '<div class="nwrow" data-nw="' + i + '"><button class="play sm" type="button" aria-label="Послушать" data-nwp="' + i + '">' + icon('volume') + '</button><div><span class="hzs">' + esc(x.hz) + '</span> <i class="py">' + esc(x.py) + '</i>' + (x.rr ? ' <span class="rr">· читается: ' + esc(x.rr) + '</span>' : '') + '<div class="ru">' + esc(x.ru) + (x.src ? ' <small class="src21">(' + esc(x.src) + ')</small>' : '') + '</div></div></div>').join('') +
      (t.nwlist.some(x => x.own) ? '<p class="small">Слова без ссылки на учебник: значения в книге нет, пояснение от сайта.</p>' : '') +
      '<div class="row"><button class="b pri" id="snx">Понятно, дальше ▶</button></div></div>';
    box.querySelectorAll('[data-nwp]').forEach(b => b.onclick = () => { const x = t.nwlist[+b.dataset.nwp], w = wByHz[x.hz]; if(w) playItem(w); else playAudio('nw' + x.hz, x.hz); });
    $('#snx').onclick = () => {
      t.nwlist.forEach(x => { SS.nwSeen.add(x.hz); NWSEEN104.add(x.hz); });
      if(!t.counted){ t.counted = true; SS.answered++; SS.first++; SS.shows++; }
      SS.q.shift(); renderTask();
    };
  };
}
