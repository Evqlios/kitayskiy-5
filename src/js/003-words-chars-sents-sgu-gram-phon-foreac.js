['words', 'chars', 'sents', 'sgu', 'gram', 'phon'].forEach(k => { if(D13[k]) D[k].push.apply(D[k], D13[k]); });
D.tpy = D.tpy || {}; (D13.words || []).forEach(w => { if(!D.tpy[w.hz]) D.tpy[w.hz] = w.disp; });   // пиньинь над плитками «Собери фразу» для новых слов
const WORDS = D.words, CHARS = D.chars, SENTS = D.sents, L2T = D.l2t;
const wById = {}, wByHz = {}, cByHz = {};
WORDS.forEach(w => { wById[w.id] = w; wByHz[w.hz] = w; });
CHARS.forEach(c => { cByHz[c.hz] = c; });
SENTS.forEach(s => { s.L = Math.max(...s.tokens.map(t => wByHz[t].L)); });
const WORD_DECK = WORDS.filter(w => w.kind !== 'sample');

