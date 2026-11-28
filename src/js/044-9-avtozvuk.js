/* ---------- 9. Автозвук ----------
   st.auto (по умолчанию вкл.): звук сам при появлении иероглифов и после ответа.
   Если выключен — звучит только то, что нажал сам (кнопка 🔊, слово, плитка).
   Отличаем «нажал сам» по клику по звуковым элементам за последние 0,6 с. */
let manualT = -1e9;
document.addEventListener('click', e => {
  if(e.target.closest && e.target.closest('[data-play],[data-pl],[data-pls],[data-say],.play,#snd,#pall,.tile,[data-open],#dp')) manualT = performance.now();
}, true);
function pa8(id, text, sp){
  if(st.auto === false && performance.now() - manualT > 600) return;
  return playAudio0(id, text, sp);
}

