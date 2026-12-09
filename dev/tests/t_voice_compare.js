const { NAME } = require('./cur.js');
// Запись голоса и сравнение интонации (запрос владельца 28.11): 1) трекер высоты на синтетических сигналах, 2) оценка формы кривой, 3) сквозной сценарий с подставным микрофоном Chromium
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'); const ROOT = path.resolve(__dirname, '..', '..');
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); }
  const st = fs.statSync(f), m = /bytes=(\d+)-(\d+)/.exec(q.headers.range || '');
  if(m){ const a = +m[1], b = Math.min(+m[2], st.size - 1); r.writeHead(206, { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); }
  else { r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : 'audio/mpeg', 'Content-Length': st.size }); fs.createReadStream(f).pipe(r); } });
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, out = { problems: [] }, errs = [];
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'] }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${port}/${NAME}`); await p.waitForTimeout(900); await p.evaluate(() => document.getElementById('welcome') && document.getElementById('welcome').remove());
  const u = await p.evaluate(() => {
    const sr = 44100, N = sr * 1;
    const sweep = (f0, f1) => { const x = new Float32Array(N); let ph = 0; for(let i = 0; i < N; i++){ const f = f0 + (f1 - f0) * i / N; ph += 2 * Math.PI * f / sr; x[i] = 0.5 * Math.sin(ph) + 0.2 * Math.sin(2 * ph); } return x; };
    const c = (f0, f1) => f0Contour(f0Track(sweep(f0, f1), sr));
    const up = c(120, 200), up2 = c(200, 330), down = c(200, 120), flat = c(150, 152);
    const mid = f0Track(sweep(150, 150), sr).filter(f => f > 0); const med = mid.sort((a, b) => a - b)[mid.length >> 1];
    return { med, same: dtwScore(up, up2).pct, opp: dtwScore(up, down).pct, self: dtwScore(up, up).pct, silent: f0Contour(f0Track(new Float32Array(N), sr)) };
  });
  if (Math.abs(u.med - 150) > 4) out.problems.push('F0 150 Гц определён как ' + u.med);
  if (u.self !== 100) out.problems.push('самосравнение ' + u.self);
  if (u.same < 85) out.problems.push('подъём vs подъём в другой тесситуре: ' + u.same);
  if (u.opp > 40) out.problems.push('подъём vs падение слишком похожи: ' + u.opp);
  if (u.silent !== null) out.problems.push('тишина дала контур');
  // сквозной сценарий: вкладка «Голос», запись 2 с подставным сигналом (гудок Chromium), результат — любой из допустимых текстов, без ошибок страницы
  await p.evaluate(() => { st.tab = 'study'; st.ls = 'voice'; V = { it: SENTS.find(s => s.id === 's001'), showPy: true, keep: true }; route(); }); await p.waitForTimeout(700);   // эталон фиксируем: короткие слова дают мало звонких кадров
  const has = await p.$('#rcb'); if (!has) out.problems.push('нет кнопки записи');
  else {
    await p.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { const ac = new AudioContext(), o = ac.createOscillator(), g = ac.createGain(), d = ac.createMediaStreamDestination(); o.type = 'sawtooth'; o.frequency.setValueAtTime(120, ac.currentTime); o.frequency.linearRampToValueAtTime(200, ac.currentTime + 2); g.gain.value = 0.4; o.connect(g); g.connect(d); o.start(); return d.stream; }; });   // подставной «голос»: пила с подъёмом 120→200 Гц
    await p.click('#rcb'); await p.waitForTimeout(800);
    const rec = await p.evaluate(() => document.getElementById('rcres').innerText); if (!/Записываю/.test(rec)) out.problems.push('нет состояния записи: ' + rec);
    await p.waitForTimeout(1200); await p.click('#rcb'); await p.waitForTimeout(3000);
    const res = await p.evaluate(() => document.getElementById('rcres').innerText.replace(/\n+/g, ' | ').slice(0, 200));
    out.res = res; if (!/Интонация[^|]*: \d+%/.test(res)) out.problems.push('нет оценки интонации: ' + res); if (!(await p.$('#rcv'))) out.problems.push('нет графика');
  }
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT, fullPage: true });
  console.log(JSON.stringify(out), JSON.stringify(u), 'errs', errs); await b.close(); srv.close(); if (out.problems.length || errs.length) process.exit(1);
})();
