// «Произнеси и сравни»: разбор тонов по слогам на искусственных сигналах с известной мелодией, ожидаемые тоны (в т.ч. правило 3+3), окно записи
// (с поддельным микрофоном Chromium: проверяем, что поток записи доходит до результата без ошибок), кнопки в шторке, карточках и словаре.
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const bad = [], br = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'] }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(cur.URL); await p.waitForTimeout(800); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove());
  // 1) искусственные слоги: форма F0 → тон
  const r = await p.evaluate(() => {
    const sr = 16000, shapes = {
      1: t => 210, 2: t => 160 + 90 * t, 3: t => t < .5 ? 210 - 90 * (t / .5) : 120 + 100 * ((t - .5) / .5) - 0, 4: t => 270 - 120 * t };
    const make = tones => { const parts = []; let ph = 0; tones.forEach((tn, i) => { const n = Math.round(sr * 0.32); for(let k = 0; k < n; k++){ const f = shapes[tn](k / n); ph += 2 * Math.PI * f / sr; parts.push(0.5 * Math.sin(ph) + 0.25 * Math.sin(2 * ph)); } for(let k = 0; k < Math.round(sr * 0.14); k++) parts.push(0); }); return Float32Array.from(parts); };
    const out = {};
    for(const seq of [[1], [2], [3], [4], [2, 3], [4, 4], [3, 1], [1, 2, 4]]){ const f0 = f0Track(make(seq), sr), a = pronTones120(f0, seq.length); out[seq.join('')] = a ? a.tones.join('') + (a.approx ? '~' : '') : null; }
    return out;
  });
  const want = { '1': '1', '2': '2', '3': '3', '4': '4', '23': '23', '44': '44', '31': '31', '124': '124' };
  for (const k of Object.keys(want)) if (!r[k] || r[k].replace('~', '') !== want[k]) bad.push('тоны ' + k + ': получили ' + r[k]);
  // 2) ожидаемые тоны
  const e = await p.evaluate(() => { const g = hz => { const w = WORDS.find(x => x.hz === hz); const s = w && pronSyls120(w); return s && s.map(x => x.exp).join(''); }; return { nihao: g('你好'), xiexie: g('谢谢'), laoshi: g('老师') }; });
  if (e.nihao !== '23') bad.push('你好 ожидаемые тоны ' + e.nihao + ' (нужно 23: 3+3 → 2+3)');
  if (!e.xiexie || !e.laoshi) bad.push('нет ожидаемых тонов: ' + JSON.stringify(e));
  // 3) окно и поддельный микрофон
  await p.evaluate(() => openPron120(WORDS.find(x => x.hz === '你好')));
  if (!(await p.$('#pron120 #pn120rec'))) bad.push('окно записи не открылось');
  await p.click('#pn120rec'); await p.waitForTimeout(1500); await p.click('#pn120rec'); await p.waitForTimeout(2500);
  const res = await p.evaluate(() => (document.getElementById('pn120res') || {}).innerText || '');
  if (!res.trim() || /Разбираю|Говори/.test(res)) bad.push('результат записи не показан: ' + res.slice(0, 60));
  await p.click('#pn120x'); if (await p.$('#pron120')) bad.push('окно не закрылось');
  // 4) кнопки в шторке, словаре и на обороте карточки
  await p.evaluate(() => openSheet(WORDS.find(x => x.hz === '你好').id)); await p.waitForTimeout(300);
  if (!(await p.$('#sbody [data-pron]'))) bad.push('нет кнопки в шторке'); await p.evaluate(() => closeSheet());
  await p.evaluate(() => { st.tab = 'study'; st.ls = 'dict'; route(); }); await p.waitForTimeout(400);
  if (!(await p.$('.dr [data-pron]'))) bad.push('нет кнопки в строке словаря');
  await p.evaluate(() => { st.ls = 'learn'; st.learnMode = 'srs'; route(); }); await p.waitForTimeout(300); await p.click('#flip'); await p.waitForTimeout(300);
  if (!(await p.$('#back [data-pron]'))) bad.push('нет кнопки на обороте карточки');
  if (errs.length) bad.push('ошибки: ' + errs[0]);
  console.log(JSON.stringify({ problems: bad, tones: r, e })); await br.close(); if (bad.length) process.exit(1);
})();
