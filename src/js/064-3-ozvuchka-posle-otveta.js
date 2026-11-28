/* ---------- 3. Озвучка после ответа ---------- */
// Задания «Грамматика», «Фонетика», «СГУ» показывают верный ответ иероглифами, но не звучали. Теперь после ответа он звучит:
// ищем предложение/слово с такой записью (есть своя запись), иначе — голос системы.
let lastSnd = -1e9; function playAudio(){ lastSnd = performance.now(); return pa8.apply(this, arguments); }
function speakHz8(text){
  const t = text.replace(/[，。！？、\s]/g, '');
  const s = SENTS.find(x => x.hz.replace(/[，。！？、\s]/g, '') === t); if(s) return playItem(s);
  const w = wByHz[t]; if(w) return playItem(w);
  playAudio('t8', text);
}
function autoSayAnswer(node){
  if(!node.querySelector) return;
  const a = node.matches && node.matches('.fb') ? node.querySelector('.ans') : node.querySelector('.fb .ans');
  if(!a || a.dataset.said || !ONLY_HZ.test(a.textContent.trim())) return;
  a.dataset.said = '1';
  if(performance.now() - lastSnd > 1500) speakHz(a.textContent.trim());
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(autoSayAnswer))).observe(document.body, { childList: true, subtree: true });

