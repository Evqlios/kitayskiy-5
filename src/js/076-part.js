/* ---------------------------------------------------------------------
   3. Умная проверка ответов
   Что умеем понимать (раньше — только «nihao3» в строгом виде):
   • регистр, пробелы, точки, запятые, ！？、，。 «кавычки», апострофы, дефисы — игнорируем;
   • тоны цифрами (ni3), знаками (nǐ) и вперемешку; нейтральный тон — без цифры, 0 или 5;
   • ü = v = u: = ü (lv, lü, lu:);
   • слитно (ni3hao3), через пробел (ni3 hao3) или со знаками без пробелов (nǐhǎo);
   • иероглифы вместо пиньиня — засчитываем, если знаки те же (пунктуацию не требуем);
   • 3+3 → 2+3, 不 и 一 — как и раньше.
   --------------------------------------------------------------------- */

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
const onlyHz11 = s => [...String(s)].filter(c => HZ11.test(c)).join('');

// Упражнение «По памяти» (stRecall) использует checkPy: ok | tone | bad.
function checkPy(it, input){
  const v = String(input == null ? '' : input).trim(); if(!v) return 'bad';
  if(HZ11.test(v)) return onlyHz11(v) === expectedHz11(it) ? 'ok' : 'bad';   // написал знаками — это тоже правильный ответ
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

