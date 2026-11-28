/* ---------- 1. омофоны ---------- */
// «Одинаково звучат» = одинаковый пиньинь с тоном (他 и 她: tā). Знаки у таких слов разные, но на слух их не различить.
const snd10 = it => String(it && !it.tokens ? (it.disp || it.py || '') : '').toLowerCase().replace(/[\s'’\-·]/g, '');
const sameSnd10 = (a, b) => { const x = snd10(a), y = snd10(b); return !!x && x === y; };
// Хитрость: у «омофона» ключ такой же, как у правильного ответа, а генератор пропускает варианты с уже виденным ключом.
const noHom10 = (it, key) => key(it) !== it.hz ? key : (x => (x.id !== it.id && sameSnd10(it, x)) ? key(it) : key(x));
function distW(it, n, pool, key){ return distW10(it, n, pool, noHom10(it, key)); }
function distract(it, n, key){ return distract10(it, n, noHom10(it, key)); }

