// Новая страница: робот проходит ВСЕ разделы всех уроков нажатиями по настоящим кнопкам — сначала верно, затем с ошибками.
// Проверяет: верный ответ принимается, неверный нет, есть разбор, ровно один верный вариант, нет повторов вариантов, вёрстка не шире экрана, зачёт ставится, прогресс совпадает.
const { chromium } = require('playwright'), { ROOT, serve, open, done } = require('./app_lib.js');
const drive = async mode => {
  const iss = [], wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s); let steps = 0, wrong = 0; const answered = [];
  while(KT.S && !KT.S.end && steps < 400){
    steps++; const t = KT.S.q[0], ok = $('#ok'), sh = $('#sheet'), id = t.k + ' ' + (t.gid || '') + ' ' + (t.hz || t.q || ''); window.__sh += 300;
    const junk = () => { if(/undefined|NaN|\[object|\bnull\b/.test(sh.innerText)) iss.push('мусор в тексте: ' + id); if(document.documentElement.scrollWidth > innerWidth) iss.push('шире экрана: ' + id); }; junk();
    if(t.k !== 'show'){
      if(!ok.disabled) iss.push('кнопка активна до ответа: ' + id);
      const bad = mode === 'bad' && !t.again && steps % 3 === 0;
      if(t.k === 'mc'){ const r = t.opts.findIndex(o => o.ok); if(t.opts.filter(o => o.ok).length !== 1) iss.push('верных вариантов не один: ' + id); if(new Set(t.opts.map(o => o.t)).size !== t.opts.length) iss.push('варианты повторяются: ' + id); sh.querySelectorAll('.ch button')[bad ? (r + 1) % t.opts.length : r].click(); }
      if(t.k === 'build'){ const used = new Set(), tap = x => { const i = t.tiles.findIndex((y, j) => y.t === x && !used.has(j)); if(i < 0) return iss.push('нет плитки ' + x + ': ' + id); used.add(i); $(`[data-p="${i}"]`).click(); }; bad ? tap(t.tiles[0].t === t.acc[0][0] && t.acc[0].length > 1 ? t.acc[0][1] : t.tiles.find(x => x.t !== t.acc[0][0]).t) : t.acc[0].forEach(tap); }
      if(t.k === 'type'){ const i = $('#tw'); i.value = bad ? 'zzz' : t.shown || t.fb.py; i.dispatchEvent(new Event('input', { bubbles: true })); }
      if(ok.disabled) iss.push('кнопка не ожила после ответа: ' + id); ok.click(); window.__sh += 300;
      if(bad && t.k === 'build'){ if(!sh.querySelector('.note')) iss.push('первая ошибка в сборке без подсказки: ' + id); const more = $('#pool .tl:not(.used)'); more ? more.click() : $('#lineup .tl').click(); if(!ok.disabled) ok.click(); window.__sh += 300; }
      const v = sh.querySelector('.note b'), txt = v ? v.innerText : '';
      if(!v) iss.push('нет разбора: ' + id); else if(!bad && !/^Верно/.test(txt)) iss.push('верный ответ отвергнут: ' + id); else if(bad && !/^(Неверно|Верно со второй)/.test(txt)) iss.push('неверный ответ принят: ' + id);
      if(bad) wrong++; if(ok.innerText !== 'Дальше') iss.push('после ответа кнопка «' + ok.innerText + '»'); junk();
    }
    ok.click(); if(steps % 15 === 0) await wait(0);
  }
  await wait(50); const E = KT.S && KT.S.end; if(!E) return { iss: iss.concat('занятие не закончилось, шагов ' + steps), steps };
  if(mode === 'ok' && (E.first !== E.n || !E.pass)) iss.push('всё верно, а итог ' + E.first + ' из ' + E.n); if(mode === 'bad' && E.first !== E.n - wrong) iss.push(`ошибок ${wrong}, а верно ${E.first} из ${E.n}`);
  if(location.hash !== '#/end' || /undefined|NaN|\[object/.test($('#main').innerText)) iss.push('итог: ' + location.hash); return { iss, steps, pass: E.pass };
};
(async () => {
  const srv = await serve(ROOT), br = await chromium.launch(), bad = []; let sections = 0, steps = 0;
  const part = async (Ls, mode) => {
    const p = await open(await br.newContext({ viewport: { width: 320, height: 640 } }), srv.url + 'next.html', null, () => { window.__AUDIO_BASE = '/none/'; window.__sh = 0; const R = Date.now.bind(Date); Date.now = () => R() + window.__sh; });
    await p.evaluate(() => KT.needCourse());
    for(const L of Ls){
      const nodes = L ? await p.evaluate(L => KT.nodesOf(L).map(x => x[0]), L) : ['place'];
      for(const n of nodes){ await p.evaluate(h => { location.hash = h; }, `#/task/${L}/${n}`); await p.waitForFunction(() => KT.S && !KT.S.end && document.querySelector('#ok')); const r = await p.evaluate(drive, mode); sections++; steps += r.steps; [...new Set(r.iss)].slice(0, 5).forEach(x => bad.push(`${mode} ${L}:${n} ${x}`)); }
      if(L && mode === 'ok' && !(await p.evaluate(L => KT.lessonState(L).full, L))) bad.push('урок ' + L + ' не засчитан целиком');
    }
    p.errs.forEach(e => bad.push('ошибка страницы: ' + e)); await p.context().close();
  };
  for(const mode of ['ok', 'bad']) await Promise.all([[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15]].map(x => part(x, mode)));
  await br.close(); srv.close(); done('t_app_play', bad, `разделов ${sections}, заданий и карточек ${steps}`);
})();
