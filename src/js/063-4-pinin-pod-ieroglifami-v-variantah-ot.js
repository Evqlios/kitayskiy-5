/* ---------- 4. Пиньинь под иероглифами в вариантах ответа ---------- */
// Правило: где пиньинь выдал бы ответ (задание «Послушай и выбери»), он появляется только после ответа.
const ONLY_HZ = /^[㐀-鿿，。！？、\s]+$/;
function decorateOpts(root){
  const wrap = root.nodeType === 1 ? root : null; if(!wrap) return;
  const opts = wrap.matches && wrap.matches('.opt') ? [wrap] : [...wrap.querySelectorAll('.opt')];
  opts.forEach(o => {
    if(o.dataset.py8 || o.querySelector('.p,.d,rt')) return;
    const t = o.textContent.trim(); if(!t || !ONLY_HZ.test(t)) return;
    const holder = o.closest('#view') || document;
    const ear = /Послушай/.test((holder.querySelector('.lbl') || {}).textContent || '');
    const answered = !!holder.querySelector('.opt.right,.opt.wrong');
    if(ear && !answered) return;
    o.dataset.py8 = '1';
    const py = segHz(t).map(x => x[1]).filter(Boolean).join(' ');
    if(py) o.insertAdjacentHTML('beforeend', '<small class="opy">' + esc(py) + '</small>');
  });
}
new MutationObserver(ms => { for(const m of ms){ if(m.type === 'attributes') decorateOpts(m.target.closest('#view') || document.body); else m.addedNodes.forEach(decorateOpts); } })
  .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

