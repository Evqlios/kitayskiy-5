/* =====================================================================
   119 — цель на день по выбору (п. 8 плана; пока только на next.html, флаг NEXT): 3, 5, 6 (как раньше), 10 или 15 минут активной работы.
   Серия дней засчитывается, когда набрана выбранная норма. Настройка st.gm (6 хранится как «не задано»). Круг на «Пути» и подписи меняются сами (todayParts).
   Библиотек нет: обычный JavaScript.
   ===================================================================== */
{
  const OPTS = [3, 5, 6, 10, 15];
  const viewStats_gm = viewStats;
  viewStats = function(){
    const r = viewStats_gm.apply(this, arguments);
    try{
      if(FEAT30 && !document.getElementById('gmSeg')){
        const anchor = (document.getElementById('setEr') || document.getElementById('setSfx') || {}).closest && (document.getElementById('setEr') || document.getElementById('setSfx')).closest('label');
        if(anchor){
          const cur = st.gm || 6;
          anchor.insertAdjacentHTML('afterend', '<div class="sl11"><div class="slt11"><span>Цель на день, минут</span></div><div class="seg" id="gmSeg" role="group" aria-label="Цель на день">' + OPTS.map(n => '<button type="button" data-gm="' + n + '" class="' + (n === cur ? 'on' : '') + '">' + n + '</button>').join('') + '</div></div>');
          document.getElementById('gmSeg').onclick = e => {
            const b = e.target.closest('[data-gm]'); if(!b) return;
            const n = +b.dataset.gm; if(n === 6) delete st.gm; else st.gm = n; save();
            document.querySelectorAll('#gmSeg button').forEach(x => x.classList.toggle('on', x === b));
            toast('Цель на день: ' + n + ' мин');
          };
        }
      }
    }catch(e){ console.error('gm119', e); }
    return r;
  };
}
