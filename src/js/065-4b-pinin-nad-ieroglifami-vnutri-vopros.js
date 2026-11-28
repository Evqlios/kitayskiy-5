/* ---------- 4б. Пиньинь над иероглифами внутри вопросов и объяснений ---------- */
// «Чем 您好 отличается от 你好?» — иероглифы в тексте получают пиньинь, как и в топиках (если включено в настройках).
const HZRUN = /[\u3400-\u9fff][\u3400-\u9fff，。！？、]*/g;
function rubifyText(el){
  if(!rubyOn() || el.dataset.rb) return; el.dataset.rb = '1';
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; let n;
  while((n = w.nextNode())){
    if(n.parentNode && n.parentNode.closest && n.parentNode.closest('ruby, rt')) continue;   // иероглифы уже внутри <ruby>: второй слой даёт двойной пиньинь
    if(HZRUN.test(n.nodeValue)){ HZRUN.lastIndex = 0; nodes.push(n); }
  }
  nodes.forEach(t => {
    const span = document.createElement('span');
    span.innerHTML = esc(t.nodeValue).replace(HZRUN, m => rubyText(m));
    t.replaceWith(span);
  });
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(nd => {
  if(!nd.querySelectorAll) return;
  (nd.matches('.qtxt,.fb .exp') ? [nd] : []).concat([...nd.querySelectorAll('.qtxt,.fb .exp')]).forEach(rubifyText);
}))).observe(document.body, { childList: true, subtree: true });

