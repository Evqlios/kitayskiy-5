/* ===== пиньинь: сравнение с цифрами тонов ===== */
const MARK = {};
[['a','āáǎà'],['e','ēéěè'],['i','īíǐì'],['o','ōóǒò'],['u','ūúǔù'],['v','ǖǘǚǜ']].forEach(([b, s]) => [...s].forEach((c, k) => MARK[c] = [b, k + 1]));
function parseSyl(s){
  let b = '', t = 0;
  for(const ch of s.toLowerCase()){ if(MARK[ch]){ b += MARK[ch][0]; t = MARK[ch][1]; } else b += ch; }
  return { b: b.replace(/ü/g, 'v'), t };
}
function variants(sylList){
  const P = sylList.map(parseSyl); let res = [''];
  P.forEach((p, i) => {
    const o = new Set([p.t]);
    if(p.t === 3 && P[i + 1] && P[i + 1].t === 3) o.add(2);            // 3+3 → 2+3
    if(p.b === 'bu' && (p.t === 2 || p.t === 4)){ o.add(2); o.add(4); }  // 不: bú/bù
    if(p.b === 'yi' && [1, 2, 4].includes(p.t)){ o.add(1); o.add(2); o.add(4); } // 一
    const nx = []; res.forEach(r => o.forEach(t => nx.push(r + p.b + (t ? t : '')))); res = nx.slice(0, 512);
  });
  return res;
}
function sylListOf(it){
  if(it.tokens) return [].concat(...it.tokens.map(t => wByHz[t].syl));
  if(isChar(it)) return [it.py];
  return it.syl;
}
function expectedPy(it){ return variants(sylListOf(it))[0]; }

