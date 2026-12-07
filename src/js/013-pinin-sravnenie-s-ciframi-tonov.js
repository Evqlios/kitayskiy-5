/* ===== пиньинь: сравнение с цифрами тонов ===== */
const MARK = {};
[['a','āáǎà'],['e','ēéěè'],['i','īíǐì'],['o','ōóǒò'],['u','ūúǔù'],['v','ǖǘǚǜ']].forEach(([b, s]) => [...s].forEach((c, k) => MARK[c] = [b, k + 1]));
function parseSyl(s){
  let b = '', t = 0;
  for(const ch of s.toLowerCase()){ if(MARK[ch]){ b += MARK[ch][0]; t = MARK[ch][1]; } else b += ch; }
  return { b: b.replace(/ü/g, 'v'), t };
}
// Only apply character-specific readings where each syllable has a known character.
function toneCharacters(it){
  const parts = it.tokens ? it.tokens.map(hz => wByHz[hz]) : [it];
  return parts.flatMap(part => {
    const chars = Array.from(part.hz || '');
    const count = sylListOf(part).length;
    return chars.length === count && chars.every(c => /[\u3400-\u9fff]/.test(c))
      ? chars : Array(count).fill(null);
  });
}
function allowedTones(P, i, chars){
  const {b, t} = P[i], next = P[i + 1]?.t, tones = new Set([t]);
  if(t === 3 && next === 3) tones.add(2);
  if(chars?.[i] === '不' && b === 'bu' && [2, 4].includes(t) && next === 4){
    tones.add(2); tones.add(4);
  }
  if(chars?.[i] === '一' && b === 'yi' && [1, 2, 4].includes(t) && next){
    tones.add(1); tones.add(next === 4 ? 2 : 4);
  }
  return tones;
}
function variants(sylList, chars){
  const P = sylList.map(parseSyl); let res = [''];
  P.forEach((p, i) => {
    const o = allowedTones(P, i, chars);
    const nx = []; res.forEach(r => o.forEach(t => nx.push(r + p.b + (t ? t : '')))); res = nx.slice(0, 512);
  });
  return res;
}
function sylListOf(it){
  if(it.tokens) return [].concat(...it.tokens.map(t => wByHz[t].syl));
  if(isChar(it)) return [it.py];
  return it.syl;
}
function expectedPy(it){ return variants(sylListOf(it), toneCharacters(it))[0]; }

