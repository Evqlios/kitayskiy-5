// Прогресс переживает перезагрузку страницы: слова, знаки, фразы, СГУ, ГРАММАТИКА (gr) и ФОНЕТИКА (pn).
// Регрессия: cleanProg пропускал только [wcsg]+3 цифры, и сроки повторения правил стирались при каждом открытии сайта.
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const b = await chromium.launch(); const bad = [], errs = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(cur.URL); await p.waitForTimeout(700);
  const want = await p.evaluate(() => {
    const ids = [WORDS[0].id, CHARS[0].id, SENTS[0].id, SG[0].id, GRAM[0].id, GRAM[GRAM.length - 1].id, PHON[0].id, PHON[PHON.length - 1].id];
    ids.forEach(id => grade(id, false)); st.prog.zzz = { b: 1 }; flushSave(); return ids;
  });
  await p.reload(); await p.waitForTimeout(700);
  const got = await p.evaluate(ids => ({ miss: ids.filter(id => !st.prog[id] || !(st.prog[id].s > 0) || !(st.prog[id].d > 0)), junk: 'zzz' in st.prog }), want);
  if (got.miss.length) bad.push('после перезагрузки пропало: ' + got.miss); if (got.junk) bad.push('мусорный ключ не отброшен');
  console.log(JSON.stringify({ checked: want, bad, errs })); await b.close(); if (bad.length || errs.length) process.exit(1);
})();
