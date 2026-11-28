/* ===== область занятий ===== */
function inScope(it){
  const s = st.scope;
  if(s === 'core') return it.core;
  if(s === 'all') return true;
  if(s === 'opt') return !it.core;
  return it.L === parseInt(s.slice(1), 10);
}
const deckAll = () => st.deck === 'char' ? CHARS : WORD_DECK;
const deckItems = () => { const a = deckAll().filter(inScope); return a.length ? a : deckAll(); };
const sentItems = () => { const a = SENTS.filter(s => !s.dup && s.tokens.length > 1).filter(inScope); return a.length ? a : SENTS; };

