/* ---------- 3. Озвучка после ответа ---------- */
// Задания «Грамматика», «Фонетика», «СГУ» показывают верный ответ иероглифами, но не звучали. Теперь после ответа он звучит:
// ищем предложение/слово с такой записью (есть своя запись), иначе — голос системы.
let lastSnd = -1e9;
// Воспроизведение звука. Прежние слои playAudio → pa8 сведены в одну функцию: запоминаем время звука; если «звук сам» выключен и это не нажатие
// на кнопку звука (меньше 600 мс назад) — молчим; иначе играем через playAudio0 (009).
function playAudio(id, text, sp){
  lastSnd = performance.now();
  if(st.auto === false && performance.now() - manualT > 600) return;
  return playAudio0(id, text, sp);
}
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

