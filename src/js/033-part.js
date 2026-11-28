/* ============================================================
   v4: контекст слов, курс «Путь», новый каркас, защита
   ============================================================ */
const cById = {}; CHARS.forEach(c => { cById[c.id] = c; });
const SG = D.sgu || [], TPY = D.tpy || {}, LIT = D.lit || {};
const SGB = {}; SG.forEach(e => { SGB[e.id] = e; });
const byId = id => wById[id] || cById[id] || sById[id] || null;
const hl = (text, sub) => text.split(sub).map(esc).join('<mark>' + esc(sub) + '</mark>');

