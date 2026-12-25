// Топики, «Пропуски» и «Диктовка»: следующий шаг рисуется с задержкой (0,45 и 0,7 с). Если за это время уйти с экрана,
// старый таймер не должен ни падать, ни трогать новый экран. Находка t_monkey в CI 25.12.2026.
const { chromium } = require('playwright'); const cur = require('./cur.js');
(async () => {
  const b = await chromium.launch(), out = { problems: [] }, wait = ms => new Promise(z => setTimeout(z, ms));
  const part = async (name, f) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on('pageerror', e => out.problems.push(name + ': ' + String(e).slice(0, 160)));
    try {
      await p.goto(cur.URL); await p.evaluate(() => localStorage.setItem('hz5how', '1')); await p.reload(); await p.waitForTimeout(700);
      await p.evaluate(() => { document.getElementById('welcome')?.remove(); stopAll(); st.tab = 'study'; st.ls = 'topic'; route(); }); await f(p);
    } catch (e) { out.problems.push(name + ': ' + String(e.message).split('\n')[0]); }
    await c.close();
  };
  const ex = (p, t, x) => p.evaluate(([t, x]) => { TL10.t = t; TL10.ex = x; viewExtra10(); }, [t, x]);
  // нажимает варианты, пока не попадёт в верный: 'draw' — следующий пропуск ждёт таймера, 'line' — строка закончена, 'none' — верного нет
  const hit = p => p.evaluate(() => { for (const x of [...document.querySelectorAll('#cb .tok')]) { x.click(); if (document.getElementById('nx8')) return 'line'; if (!x.classList.contains('wrong')) return 'draw'; } return 'none'; });
  const toDraw = async p => { for (let i = 0; i < 12; i++) { const r = await hit(p); if (r === 'draw') return; if (r === 'none') break; await p.click('#nx8'); } throw new Error('не нашлась строка с двумя пропусками'); };
  const num = p => p.evaluate(() => +(/Пропуск (\d+)/.exec(document.getElementById('tbody').textContent) || [])[1]);
  await Promise.all([
    part('пропуски, без ухода', async p => { await ex(p, 1, 'cloze'); await toDraw(p); const n = await num(p); await wait(650); const m = await num(p); if (m !== n + 1) out.problems.push('пропуски: после верного ответа ' + n + ' → ' + m); }),
    part('пропуски, уход к списку', async p => { await ex(p, 1, 'cloze'); await toDraw(p); await p.click('#t10x'); await wait(700); if (!await p.locator('[data-x="cloze"]').count()) out.problems.push('пропуски: список упражнений пропал'); }),
    part('пропуски, другой топик', async p => { await ex(p, 1, 'cloze'); await toDraw(p); await ex(p, 2, 'cloze'); await wait(700); const r = await hit(p); if (r === 'none') out.problems.push('пропуски: на новом экране верный ответ не принят, кнопки от старого'); }),
    part('диктовка, без ухода', async p => { await ex(p, 1, 'dict'); await p.click('#dw'); const t = () => p.evaluate(() => (/Знак (\d+)/.exec(document.getElementById('dhw').textContent) || [])[1]); await p.click('#dsk'); await wait(900); if (await t() !== '2') out.problems.push('диктовка: второй знак не появился'); }),
    part('диктовка, уход к списку', async p => { await ex(p, 1, 'dict'); await p.click('#dw'); await p.click('#dsk'); await p.click('#t10x'); await wait(900); if (!await p.locator('[data-x="dict"]').count()) out.problems.push('диктовка: список упражнений пропал'); })
  ]);
  console.log(JSON.stringify(out, null, 1)); await b.close(); if (out.problems.length) process.exit(1);
})();
