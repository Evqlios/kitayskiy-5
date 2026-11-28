/* ===== подсказки по тонам и цепочка звука ===== */
const TN = { 1: '1-й ¯ ровный', 2: '2-й ↗ вверх', 3: '3-й ↘↗ с провалом', 4: '4-й ↘ вниз', 0: 'нейтр.' };
function toneHint(it){
  let P; try{ P = sylListOf(it).map(parseSyl); }catch(e){ return ''; }
  if(P.length > 6) return '';
  let s = 'тоны: ' + P.map(p => TN[p.t]).join(' · ');
  P.forEach((p, i) => {
    if(p.t === 3 && P[i + 1] && P[i + 1].t === 3 && !s.includes('3+3')) s += ' — 3+3: первый читается как 2-й';
    if(p.b === 'bu' && p.t === 2 && !s.includes('不')) s += ' — 不 перед 4-м тоном: bú';
  });
  return s;
}
let chainTok = 0;
function playOne(it, done){ tryPlay(audioUrls(it.id, null, it.vo), 0, it.hz, () => setTimeout(done, 350)); }
function playChain(items){
  const tok = ++chainTok; stopAll(); let i = 0;
  const next = () => { if(tok !== chainTok || i >= items.length) return; playOne(items[i++], next); };
  next();
}

