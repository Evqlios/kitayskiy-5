/* Содержание курса. Файл course.*.json загружается после первого показа страницы; экраны, которым он нужен, ждут needCourse().
   Здесь же индексы: слово по id и по иероглифам, фраза по id, где слово встречается. */
let D = null, WORDS = [], CHARS = [], SENTS = [], WORD_DECK = [], GRAM = [], PHON = [], SG = [], THEORY = [], DIALOGS = [], ANA = {}, LIT = {}, TPY = {};
const [wById, wByHz, cByHz, cById, sById, eById] = Array.from({ length: 6 }, () => Object.create(null));   // без прототипа: адрес #/word/constructor не должен находить «слово»
const isPlain = w => w.kind !== 'name' && w.kind !== 'sample';
let coursePromise = null;
function needCourse(){
  if(coursePromise) return coursePromise;
  return coursePromise = getJson(FILES.course).then(setCourse).catch(e => { coursePromise = null; throw e; });
}
// загрузка с двумя повторами: на мобильной сети первый запрос часто обрывается
async function getJson(url, tries, ms){
  for(let i = 0; ; i++){
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 45000);   // зависшее соединение не должно держать экран вечно
    try{ const r = await fetch(url, { signal: ctl.signal }); if(!r.ok) throw new Error('http ' + r.status); return await r.json(); }
    catch(e){ if(ctl.signal.aborted) e = new Error('timeout'); if(i >= (tries == null ? 2 : tries)) throw e; await new Promise(z => setTimeout(z, 600 * (i + 1))); }
    finally{ clearTimeout(t); }
  }
}
function setCourse(o){
  D = o; WORDS = o.words; CHARS = o.chars; SENTS = o.sents; GRAM = o.gram; PHON = o.phon; SG = o.sgu; THEORY = o.theory; DIALOGS = o.dialogs; ANA = o.ana; LIT = o.lit; TPY = o.tpy;
  WORDS.forEach(w => { wById[w.id] = w; wByHz[w.hz] = w; });
  CHARS.forEach(c => { cById[c.id] = c; cByHz[c.hz] = c; });
  SENTS.forEach(s => { s.L = Math.max(...s.tokens.map(t => wByHz[t].L)); sById[s.id] = s; });
  GRAM.concat(PHON, SG).forEach(e => { eById[e.id] = e; });
  WORDS.forEach(w => { if(!TPY[w.hz]) TPY[w.hz] = w.disp; });
  WORD_DECK = WORDS.filter(w => w.kind !== 'sample');
  return o;
}
const byId = id => wById[id] || cById[id] || sById[id] || null;
const lessonWords = L => WORD_DECK.filter(w => w.L === L && isPlain(w));
const lessonNames = L => WORDS.filter(w => w.L === L && w.kind === 'name');
const lessonGram = L => GRAM.filter(e => e.L === L), lessonPhon = L => PHON.filter(e => e.L === L), lessonSgu = L => SG.filter(e => e.L === L);
const lessonSents = L => SENTS.filter(s => !s.dup && s.L === L);
const lessonTheory = (L, stage) => THEORY.filter(a => a.L === L && (stage == null || (D.thstage[a.id] ?? 2) === stage));
const dialogOf = L => DIALOGS.find(d => d.L === L && d.lines && d.lines.length) || null;
const poolUpTo = L => { const p = WORD_DECK.filter(w => w.L <= L && isPlain(w)); return p.length >= 8 ? p : WORD_DECK.filter(isPlain); };

/* Текст → слова по словарю курса (самое длинное совпадение), у каждого слова его пиньинь. */
function pyTok(t){ const w = wByHz[t]; if(w) return w.disp; if(TPY[t]) return TPY[t]; const c = cByHz[t]; return c ? c.py : ''; }
function segHz(text){
  const a = [...text], out = []; let i = 0;
  while(i < a.length){
    let hit = null;
    for(let L = Math.min(5, a.length - i); L > 0; L--){ const s = a.slice(i, i + L).join(''); if(wByHz[s] || TPY[s] || (L === 1 && cByHz[s])){ hit = s; break; } }
    if(hit){ out.push([hit, pyTok(hit)]); i += [...hit].length; } else { out.push([a[i], '']); i++; }
  }
  return out;
}
const normHz = t => String(t).replace(/[，。？！、,.?!\s]/g, '');
// до трёх фраз учебника с этим словом: сначала законченные, из учебника, короткие
function examplesFor(it){
  if(!it || it.tokens || !it.hz) return [];
  const seen = new Set();
  return SENTS.filter(s => !s.dup && s.hz.includes(it.hz))
    .sort((a, b) => (/[。？！?!]$/.test(a.hz) ? 0 : 1) - (/[。？！?!]$/.test(b.hz) ? 0 : 1) || (a.kind === 'book' ? 0 : 1) - (b.kind === 'book' ? 0 : 1) || a.hz.length - b.hz.length)
    .filter(s => !seen.has(s.hz) && seen.add(s.hz)).slice(0, 3);
}
// разбор: у знака — состав, смысл, звук, как запомнить; у слова — значения знаков. Возвращает пары [подпись, html]
function analysis(it){
  if(!it || it.tokens) return [];
  const a = ANA[it.hz], name = x => `<span class="zh">${esc(x)}</span>` + (D.kru[x] ? ' ' + esc(D.kru[x]) : ''), rows = [];
  if(a){
    if(a.parts && !(a.sem || a.ph)) rows.push(['Состав', a.parts.map(name).join(' + ')]);
    if(a.sem) rows.push(['Смысл', name(a.sem)]);
    if(a.ph) rows.push(['Звучание', name(a.ph) + ', читается похоже']);
    if(a.hint) rows.push(['Как запомнить', zhWrap(a.hint)]);
    if(a.rad && !(a.parts && a.parts.includes(a.rad)) && a.rad !== a.sem) rows.push(['Ключ', name(a.rad)]);
  } else if(it.hz.length > 1){
    const cs = [...it.hz]; if(cs.every(c => cByHz[c])) [...new Set(cs)].forEach(c => rows.push([`<span class="zh">${esc(c)}</span>`, py(cByHz[c].py) + ' ' + esc(LIT[c] ? LIT[c].m : cByHz[c].ru)]));
  }
  return rows;
}
const whyFor = hz => D.why.filter(w => new RegExp(w[0]).test(hz)).slice(0, 2);

/* Поиск: иероглифы, русское значение, пиньинь без тонов («lanqiu»). */
const bare = s => String(s).normalize('NFD').replace(/u\u0308/g, 'v').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
function findItems(q, n){
  q = q.trim().toLowerCase(); if(!q) return [];
  const b = bare(q), hz = HZ_RE.test(q), out = [];
  const rank = w => {
    if(hz) return w.hz === q ? 0 : w.hz.startsWith(q) ? 1 : w.hz.includes(q) ? 2 : 9;
    if(b){ const p = bare(pyOf(w)); return p === b ? 0 : p.startsWith(b) ? 1 : (b.length > 2 && p.includes(b)) ? 3 : 9; }
    const r = w.ru.toLowerCase(); return r === q ? 0 : r.startsWith(q) ? 1 : r.includes(q) ? 3 : 9;
  };
  WORD_DECK.concat(CHARS.filter(c => !wByHz[c.hz])).forEach(w => { const r = rank(w); if(r < 9) out.push([r + w.L / 100, w]); });
  return out.sort((x, y) => x[0] - y[0]).slice(0, n || 12).map(x => x[1]);
}
