/* =====================================================================
   115 — короткое введение перед самыми первыми словами (по замечанию аудита): что такое пиньинь и четыре тона.
   Без него слова урока 1 нельзя ни прочитать, ни правильно повторить. Одна карточка перед первой порцией слов урока 1;
   считается как «посмотрел» (так же, как правило или список слов), в зачёт по точности не входит.
   Библиотек не нужно: обычный JavaScript, готовые функции сайта (playAudio, esc, icon).
   ===================================================================== */
{
  const buildSession_pr = buildSession;
  buildSession = function(L, node){
    const out = buildSession_pr.apply(this, arguments);
    if(L === 1 && node === 'intro' && Array.isArray(out) && out.length && !RES18) return [{ k: 'show', primer: true }].concat(out);
    return out;
  };
  const TONES115 = [['mā', '妈', 'мама', '1-й тон: ровный, высокий'], ['má', '麻', 'конопля', '2-й тон: вверх, как вопрос «а?»'], ['mǎ', '马', 'лошадь', '3-й тон: вниз и вверх'], ['mà', '骂', 'ругать', '4-й тон: резко вниз, как «а!»']];
  const renderShow_pr = renderShow;
  renderShow = function(t, box){
    if(!t.primer) return renderShow_pr.apply(this, arguments);
    box.classList.add('show107');                     // пиньинь на этой карточке виден всегда (его и объясняем)
    box.innerHTML = '<div class="card primer115"><div class="lbl">Перед первыми словами</div><h2 style="margin:4px 0 8px">Как читать по-китайски</h2>' +
      '<p style="margin:0 0 8px"><b>Пиньинь</b> — запись звучания латиницей: <span class="py">nǐ hǎo</span>. Над гласной стоит знак тона.</p>' +
      '<p class="small" style="margin:0 0 8px">Тонов четыре, и они меняют значение. Нажми на строку — услышишь:</p>' +
      TONES115.map((x, i) => '<button type="button" class="tn115" data-tn="' + i + '"><span class="py">' + x[0] + '</span><span class="hz">' + x[1] + '</span><span class="ru">' + x[2] + '</span><small>' + x[3] + '</small></button>').join('') +
      '<p class="small" style="margin:10px 0 0">Кнопка «拼» вверху прячет пиньинь, когда будешь готов читать только иероглифы.</p>' +
      '<div class="row"><button class="b pri" id="snx" type="button">Понятно, дальше ▶</button></div></div>';
    box.querySelectorAll('[data-tn]').forEach(b => b.onclick = () => { const x = TONES115[+b.dataset.tn]; try{ playAudio('nw' + x[1], x[1]); }catch(e){} });
    $('#snx').onclick = () => {
      if(!t.counted){ t.counted = true; SS.answered++; SS.first++; SS.shows++; }
      SS.q.shift(); renderTask();
    };
  };
}
