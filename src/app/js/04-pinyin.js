/* Пиньинь: разбор слогов, тоны, сандхи, проверка ввода. Перенесён из src/js/013, 076, 015, 098. */
const HZ_RE = /[\u3400-\u9fff]/, isChar = it => !!it && !it.tokens && it.id[0] === 'c', pyOf = it => it.disp || it.py;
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
// Разбор ввода: letters — только латинские буквы (ü → v), tones[i] — тон, найденный на i-й букве.
// Знак тона стоит на гласной (nǐ), цифра — после слога (ni3): цифра «прилипает» к последней букве перед ней.
function parseInput11(s){
  const letters = [], tones = []; let last = -1;
  const src = String(s == null ? '' : s).normalize('NFC').toLowerCase().replace(/u:/g, 'v');
  for(const ch of src){
    if(MARK[ch]){ letters.push(MARK[ch][0]); tones.push(MARK[ch][1]); last = letters.length - 1; }
    else if(ch === 'ü'){ letters.push('v'); tones.push(0); last = letters.length - 1; }
    else if(ch >= 'a' && ch <= 'z'){ letters.push(ch); tones.push(0); last = letters.length - 1; }
    else if(ch >= '0' && ch <= '5'){ if(last >= 0 && !tones[last]) tones[last] = ch === '0' ? 5 : +ch; }
    // всё остальное (пробел, точка, запятая, апостроф, дефис, кавычки, ！？…) — просто разделитель
  }
  return { letters: letters.join(''), tones };
}
// Сопоставление с ожидаемыми слогами: идём по эталону слог за слогом и ищем его буквы в вводе.
// Возвращает: marks[i] = 'ok' (слог и тон верны) | 'tone' (буквы верны, тон нет) | 'bad'; extra — лишние буквы в конце.
function alignSyl11(sylList, input, chars){
  const P = sylList.map(parseSyl), u = parseInput11(input), L = u.letters, marks = [];
  let pos = 0;
  for(let i = 0; i < P.length; i++){
    const b = P[i].b, hit = L.startsWith(b, pos);
    if(hit){
      let t = 0; for(let k = pos; k < pos + b.length; k++) if(u.tones[k]){ t = u.tones[k]; break; }
      if(t === 5) t = 0;                                   // «5» и «0» = нейтральный тон
      const want = allowedTones(P, i, chars);
      // нейтральный тон (в эталоне 0): цифра/знак необязательны; тон 1–4 в эталоне: без тона — «буквы верные, тон нет»
      marks.push(want.has(t) ? 'ok' : 'tone'); pos += b.length;
    } else {
      // слог не найден: пробуем «пересинхронизироваться» — следующий слог эталона может стоять чуть дальше (лишняя/потерянная буква)
      marks.push('bad');
      const nb = P[i + 1] && P[i + 1].b;
      if(nb){ const j = L.indexOf(nb, pos); if(j >= 0 && j - pos <= b.length + 2) pos = j; else pos = Math.min(L.length, pos + b.length); }
    }
  }
  const rest = L.slice(pos), extra = rest ? Math.max(1, (rest.match(/[aeiouv]+/g) || []).length) : 0;   // лишнее в конце — считаем в слогах
  const lettersOk = marks.every(m => m !== 'bad') && extra === 0;
  return { E: sylList, marks, extra, lettersOk, good: lettersOk && marks.every(m => m === 'ok') };
}
// Эталон иероглифами (без знаков препинания)
const expectedHz11 = it => (it.tokens ? it.tokens.join('') : String(it.hz || '')).replace(/[^\u3400-\u9fff]/g, '');
const onlyHz11 = s => [...String(s)].filter(c => HZ_RE.test(c)).join('');
// Упражнение «По памяти» (stRecall) использует checkPy: ok | tone | bad.
function checkPy(it, input){
  const v = String(input == null ? '' : input).trim(); if(!v) return 'bad';
  if(HZ_RE.test(v)) return onlyHz11(v) === expectedHz11(it) ? 'ok' : 'bad';   // написал знаками — это тоже правильный ответ
  const r = alignSyl11(sylListOf(it), v, toneCharacters(it));
  return r.good ? 'ok' : (r.lettersOk ? ((st.nt || 0) >= 1 ? 'ok' : 'tone') : 'bad');   // st.nt ≥ 1: буквы верны, тон не проверяем
}
// «Диктовка»: слоги — по эталону, а не по пробелам, поэтому «ni3hao3» и «nǐhǎo» тоже читаются.
function checkSyl(s, input){
  const r = alignSyl11(sylListOf(s), input, toneCharacters(s));
  return { E: r.E, marks: r.marks, extra: r.extra, good: r.good };
}
// Знаки в диктовке: сравниваем по наибольшей общей подпоследовательности, а не «позиция в позицию»:
// пропущенный или лишний знак больше не сдвигает и не «краснит» всё остальное предложение.
function checkHzIn(s, input){
  const want = [...expectedHz11(s)], got = [...onlyHz11(input)];
  const n = want.length, m = got.length, D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) D[i][j] = want[i] === got[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const marks = new Array(n).fill('bad'); let i = 0, j = 0;
  while(i < n && j < m){ if(want[i] === got[j]){ marks[i] = 'ok'; i++; j++; } else if(D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  const lcs = D[0][0];
  return { E: want, marks, extra: Math.max(0, m - lcs), good: lcs === n && m === n, hz: true };
}
// знак тона над слогом: b = основа, t = тон 1..4
function markSyl(b, t){
  const s = b.replace(/v/g, 'ü'); if(!t) return s;
  let k = -1; const V = 'aeiouü';
  if(s.includes('a')) k = s.indexOf('a'); else if(s.includes('e')) k = s.indexOf('e'); else if(s.includes('ou')) k = s.indexOf('ou');
  else for(let i = s.length - 1; i >= 0; i--) if(V.includes(s[i])){ k = i; break; }
  if(k < 0) return s;
  const base = s[k] === 'ü' ? 'v' : s[k];
  const rep = Object.keys(MARK).find(c => MARK[c][0] === base && MARK[c][1] === t);
  return s.slice(0, k) + rep + s.slice(k + 1);
}
// варианты «какой тон верный»: те же слоги, но с другими тонами
function toneOptions(it){
  let P; try{ P = sylListOf(it).map(parseSyl); }catch(e){ return null; }
  if(P.length > 3 || P.every(p => !p.t)) return null;
  const good = variants(sylListOf(it), toneCharacters(it));
  const dig = ts => P.map((p, i) => p.b + (ts[i] || '')).join('');
  const show = ts => P.map((p, i) => markSyl(p.b, ts[i])).join(' ');
  const base = P.map(p => p.t); const cand = [];
  P.forEach((p, i) => { if(!p.t) return; [1, 2, 3, 4].forEach(x => { if(x !== p.t){ const ts = base.slice(); ts[i] = x; if(!good.includes(dig(ts))) cand.push(ts); } }); });
  if(cand.length < 2) return null;
  const pick = shuffle(cand).slice(0, 3);
  return shuffle([{ ok: true, show: show(base), dig: P.map((p, i) => p.b + (base[i] || '')).join(' ') }]
    .concat(pick.map(ts => ({ ok: false, show: show(ts), dig: P.map((p, i) => p.b + (ts[i] || '')).join(' ') }))));
}
// --- пиньинь цифрами ---
function digits27(syl){          // 'nǐ' → 'ni3', 'qi' → 'qi', 'nǚ' → 'nv3'
  const d = String(syl).normalize('NFD');
  const tone = /\u0304/.test(d) ? 1 : /\u0301/.test(d) ? 2 : /\u030c/.test(d) ? 3 : /\u0300/.test(d) ? 4 : 0;
  const letters = d.toLowerCase().replace(/u\u0308[\u0300-\u0304\u030c]?/g, 'v').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return letters + (tone || '');
}
function norm27(s){              // что ввёл ученик → сравнимая строка (без пробелов; ü = v = u:; цифры 0 и 5 = лёгкий тон = без цифры)
  return String(s).toLowerCase().normalize('NFC').replace(/ü/g, 'v').replace(/u:/g, 'v').replace(/[\s.'’\-·,]/g, '').replace(/[05]/g, '');
}
